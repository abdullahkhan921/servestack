import { ConfigService } from '@nestjs/config';
import { ChatbotService } from './chatbot.service';

describe('ChatbotService (AI + Live DB Grounding)', () => {
  const mockChatRepo = {
    create: jest.fn((v) => v),
    save: jest.fn(async (v) => v),
    find: jest.fn(async () => []),
  };
  const mockMenuRepo = {
    find: jest.fn(async () => [
      {
        id: 1,
        name: 'Bazinga Burger',
        price: 540,
        isAvailable: true,
        description: 'Crispy fried zinger fillet',
        category: { name: 'Burgerz' },
        ingredients: [],
      },
    ]),
  };
  const mockOrderRepo = {
    findOne: jest.fn(async ({ where }: { where: { orderNumber?: string } }) =>
      where.orderNumber === 'ORD-1001'
        ? {
            id: 1,
            orderNumber: 'ORD-1001',
            customerName: 'Ali Raza',
            status: 'PREPARING',
            deliveryStatus: 'ASSIGNED',
            paymentMethod: 'STRIPE',
            paymentStatus: 'PAID',
            total: 1540,
            items: [{ quantity: 1, unitPrice: 540, menuItem: { name: 'Bazinga Burger' } }],
            rider: { user: { name: 'Zunoorain' } },
          }
        : null,
    ),
  };
  const mockPromoRepo = {
    find: jest.fn(async () => [
      {
        id: 1,
        title: 'Flat 20% Off Pizza',
        code: 'PIZZA20',
        discountType: 'PERCENTAGE',
        discountValue: 20,
        minOrderAmount: 500,
        endsAt: new Date('2027-01-01'),
      },
    ]),
  };
  const mockRecommendations = {
    getPersonalized: jest.fn(async () => ({ recommendations: [] })),
  };

  it('returns grounded live order status when ORD-1001 is requested (fallback mode without key)', async () => {
    const config = new ConfigService({});
    const service = new ChatbotService(
      config,
      mockRecommendations as any,
      mockChatRepo as any,
      mockMenuRepo as any,
      mockOrderRepo as any,
      mockPromoRepo as any,
    );

    const res = await service.handleMessage({
      message: 'Where is my order ORD-1001?',
      history: [],
    });

    expect(res.orderFound).toBe('ORD-1001');
    expect(res.reply).toContain('ORD-1001');
    expect(res.reply).toContain('PREPARING');
    expect(res.reply).toContain('Rs. 1540');
    expect(mockMenuRepo.find).toHaveBeenCalled();
    expect(mockPromoRepo.find).toHaveBeenCalled();
  });

  it('returns grounded active promo codes with Rs. formatting', async () => {
    const config = new ConfigService({});
    const service = new ChatbotService(
      config,
      mockRecommendations as any,
      mockChatRepo as any,
      mockMenuRepo as any,
      mockOrderRepo as any,
      mockPromoRepo as any,
    );

    const res = await service.handleMessage({ message: 'Show active deals' });
    expect(res.reply).toContain('PIZZA20');
    expect(res.reply).toContain('Rs. 500');
  });
});
