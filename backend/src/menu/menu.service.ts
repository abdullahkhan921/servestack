import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { ILike, Repository } from 'typeorm';
import { Category } from './entities/category.entity';
import { MenuItem } from './entities/menu-item.entity';
import { MenuItemIngredient } from './entities/menu-item-ingredient.entity';
import {
  CreateCategoryDto,
  CreateMenuItemDto,
  UpdateCategoryDto,
  UpdateMenuItemDto,
} from './dto/menu.dto';
import { InventoryItem } from '../inventory/entities/inventory-item.entity';

@Injectable()
export class MenuService {
  private categoriesCache: { data: Category[]; expiresAt: number } | null = null;
  private menuItemsCache: { data: any[]; expiresAt: number } | null = null;
  private readonly cacheTtlMs = 60_000;

  constructor(
    @InjectRepository(Category)
    private readonly categoryRepo: Repository<Category>,
    @InjectRepository(MenuItem)
    private readonly menuItemRepo: Repository<MenuItem>,
    @InjectRepository(MenuItemIngredient)
    private readonly ingredientRepo: Repository<MenuItemIngredient>,
    @InjectRepository(InventoryItem)
    private readonly inventoryRepo: Repository<InventoryItem>,
  ) {}

  private invalidateCache() {
    this.categoriesCache = null;
    this.menuItemsCache = null;
  }

  // ---- Categories ----

  async createCategory(dto: CreateCategoryDto): Promise<Category> {
    const existing = await this.categoryRepo.findOne({
      where: { name: dto.name.trim() },
    });
    if (existing) {
      throw new ConflictException(`Category "${dto.name}" already exists`);
    }
    const category = this.categoryRepo.create({
      name: dto.name.trim(),
      description: dto.description?.trim() ?? null,
      isActive: true,
    });
    const saved = await this.categoryRepo.save(category);
    this.invalidateCache();
    return saved;
  }

  async findAllCategories(activeOnly = false): Promise<Category[]> {
    if (!activeOnly && this.categoriesCache && Date.now() < this.categoriesCache.expiresAt) {
      return this.categoriesCache.data;
    }
    const rows = await this.categoryRepo.find({
      where: activeOnly ? { isActive: true } : {},
      order: { name: 'ASC' },
    });
    if (!activeOnly) {
      this.categoriesCache = { data: rows, expiresAt: Date.now() + this.cacheTtlMs };
    }
    return rows;
  }

  async findOneCategory(id: number): Promise<Category> {
    const category = await this.categoryRepo.findOne({
      where: { id },
    });
    if (!category) {
      throw new NotFoundException(`Category #${id} not found`);
    }
    return category;
  }

  async updateCategory(id: number, dto: UpdateCategoryDto): Promise<Category> {
    const category = await this.findOneCategory(id);
    Object.assign(category, dto);
    const saved = await this.categoryRepo.save(category);
    this.invalidateCache();
    return saved;
  }

  async removeCategory(id: number) {
    const category = await this.findOneCategory(id);
    const linkedItems = await this.menuItemRepo.count({
      where: { categoryId: id },
    });
    if (linkedItems > 0) {
      throw new BadRequestException(
        `Cannot delete category #${id} because ${linkedItems} menu item(s) still depend on it`,
      );
    }
    await this.categoryRepo.remove(category);
    this.invalidateCache();
    return { message: `Category #${id} removed successfully` };
  }

  // ---- Menu Items ----

  async createMenuItem(dto: CreateMenuItemDto): Promise<MenuItem> {
    await this.findOneCategory(dto.categoryId);

    const item = this.menuItemRepo.create({
      categoryId: dto.categoryId,
      name: dto.name.trim(),
      description: dto.description?.trim() ?? null,
      price: dto.price,
      imageUrl: dto.imageUrl ?? null,
      isAvailable: dto.isAvailable ?? true,
      isFeatured: dto.isFeatured ?? false,
    });

    const saved = await this.menuItemRepo.save(item);

    if (dto.ingredients && dto.ingredients.length > 0) {
      await this.replaceIngredients(saved.id, dto.ingredients);
    }

    this.invalidateCache();
    return this.findOneMenuItem(saved.id);
  }

  async findAllMenuItems(filters?: {
    categoryId?: number;
    availableOnly?: boolean;
    search?: string;
  }) {
    const isUnfiltered = !filters?.categoryId && !filters?.availableOnly && !filters?.search?.trim();
    if (isUnfiltered && this.menuItemsCache && Date.now() < this.menuItemsCache.expiresAt) {
      return this.menuItemsCache.data;
    }

    const where: any = {};
    if (filters?.categoryId) where.categoryId = filters.categoryId;
    if (filters?.availableOnly) where.isAvailable = true;
    if (filters?.search && filters.search.trim()) {
      where.name = ILike(`%${filters.search.trim()}%`);
    }

    const items = await this.menuItemRepo.find({
      where,
      relations: ['category'],
      order: { isFeatured: 'DESC', name: 'ASC' },
    });

    const formatted = items.map((item) => ({
      ...item,
      price: Number(item.price),
    }));

    if (isUnfiltered) {
      this.menuItemsCache = { data: formatted, expiresAt: Date.now() + this.cacheTtlMs };
    }
    return formatted;
  }

  async findOneMenuItem(id: number): Promise<MenuItem> {
    const item = await this.menuItemRepo.findOne({
      where: { id },
      relations: ['category', 'ingredients', 'ingredients.inventoryItem'],
    });
    if (!item) {
      throw new NotFoundException(`Menu item #${id} not found`);
    }
    return { ...item, price: Number(item.price) };
  }

  async updateMenuItem(id: number, dto: UpdateMenuItemDto): Promise<MenuItem> {
    const item = await this.menuItemRepo.findOne({ where: { id } });
    if (!item) {
      throw new NotFoundException(`Menu item #${id} not found`);
    }

    if (dto.categoryId) {
      await this.findOneCategory(dto.categoryId);
      item.categoryId = dto.categoryId;
    }
    if (dto.name !== undefined) item.name = dto.name.trim();
    if (dto.description !== undefined) item.description = dto.description;
    if (dto.price !== undefined) item.price = dto.price;
    if (dto.imageUrl !== undefined) item.imageUrl = dto.imageUrl;
    if (dto.isAvailable !== undefined) item.isAvailable = dto.isAvailable;
    if (dto.isFeatured !== undefined) item.isFeatured = dto.isFeatured;

    await this.menuItemRepo.save(item);

    if (dto.ingredients !== undefined) {
      await this.replaceIngredients(id, dto.ingredients);
    }

    this.invalidateCache();
    return this.findOneMenuItem(id);
  }

  /**
   * Deactivates the menu item to prevent breaking historical OrderItem records (FR-06).
   */
  async removeMenuItem(id: number) {
    const item = await this.menuItemRepo.findOne({ where: { id } });
    if (!item) {
      throw new NotFoundException(`Menu item #${id} not found`);
    }
    item.isAvailable = false;
    await this.menuItemRepo.save(item);
    this.invalidateCache();
    return {
      message: `Menu item #${id} deactivated (isAvailable=false) to preserve historical order records`,
      item,
    };
  }

  private async replaceIngredients(
    menuItemId: number,
    ingredients: { inventoryItemId: number; quantityRequired: number }[],
  ) {
    for (const ing of ingredients) {
      const exists = await this.inventoryRepo.findOne({
        where: { id: ing.inventoryItemId },
      });
      if (!exists) {
        throw new NotFoundException(
          `Inventory item #${ing.inventoryItemId} not found`,
        );
      }
    }

    await this.ingredientRepo.delete({ menuItemId });
    const rows = ingredients.map((ing) =>
      this.ingredientRepo.create({
        menuItemId,
        inventoryItemId: ing.inventoryItemId,
        quantityRequired: ing.quantityRequired,
      }),
    );
    await this.ingredientRepo.save(rows);
  }
}
