import { Body, Controller, Get, Param, Post, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { ChatbotService } from './chatbot.service';
import { SendChatMessageDto } from './dto/chatbot.dto';
import { OptionalJwtAuthGuard } from '../common/guards/optional-jwt-auth.guard';
import { AuthUser, CurrentUser } from '../common/decorators/current-user.decorator';

@ApiTags('In-App AI Chatbot')
@Controller('chat')
export class ChatController {
  constructor(private readonly chatbotService: ChatbotService) {}

  @Post()
  @ApiBearerAuth()
  @ApiOperation({
    summary: 'AI-powered ServeStack Assistant grounded in live menu, promos & orders (Gemini 2.5 Flash)',
  })
  @UseGuards(OptionalJwtAuthGuard)
  chat(@Body() dto: SendChatMessageDto, @CurrentUser() user?: AuthUser) {
    return this.chatbotService.handleMessage(dto, user);
  }
}

@ApiTags('In-App AI Chatbot')
@Controller('chatbot')
export class ChatbotController {
  constructor(private readonly chatbotService: ChatbotService) {}

  @Post('message')
  @ApiBearerAuth()
  @UseGuards(OptionalJwtAuthGuard)
  sendMessage(@Body() dto: SendChatMessageDto, @CurrentUser() user?: AuthUser) {
    return this.chatbotService.handleMessage(dto, user);
  }

  @Get('history/:sessionId')
  getHistory(@Param('sessionId') sessionId: string) {
    return this.chatbotService.getHistory(sessionId);
  }
}
