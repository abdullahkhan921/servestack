import { Type } from 'class-transformer';
import {
  IsArray,
  IsIn,
  IsNotEmpty,
  IsOptional,
  IsString,
  MaxLength,
  ValidateNested,
} from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class ChatHistoryItemDto {
  @ApiProperty({ enum: ['user', 'model', 'assistant'] })
  @IsString()
  @IsIn(['user', 'model', 'assistant'])
  role: 'user' | 'model' | 'assistant';

  @ApiProperty({ example: 'What burgers do you have under 600?' })
  @IsString()
  @IsNotEmpty()
  @MaxLength(2000)
  text: string;
}

export class SendChatMessageDto {
  @ApiProperty({ example: 'What burgers do you have under 600?' })
  @IsString()
  @IsNotEmpty()
  @MaxLength(1000)
  message: string;

  @ApiPropertyOptional({ type: [ChatHistoryItemDto] })
  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => ChatHistoryItemDto)
  history?: ChatHistoryItemDto[];

  @ApiPropertyOptional({ example: 'ORD-1001' })
  @IsOptional()
  @IsString()
  @MaxLength(60)
  orderId?: string;

  @ApiPropertyOptional({ example: 'session-abc-123' })
  @IsOptional()
  @IsString()
  @MaxLength(100)
  sessionId?: string;
}
