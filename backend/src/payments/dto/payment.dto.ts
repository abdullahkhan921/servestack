import {
  IsIn,
  IsInt,
  IsOptional,
  IsPositive,
  IsString,
  Matches,
} from 'class-validator';
import { Type } from 'class-transformer';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class CreatePaymentIntentDto {
  @ApiProperty({ example: 1 })
  @Type(() => Number)
  @IsInt()
  @IsPositive()
  orderId: number;
}

export class ConfirmPaymentDto {
  @ApiProperty({ example: 1 })
  @Type(() => Number)
  @IsInt()
  @IsPositive()
  orderId: number;

  @ApiPropertyOptional({ example: 'pi_mock_12345' })
  @IsOptional()
  @IsString()
  paymentIntentId?: string;
}

export class WalletPaymentDto {
  @ApiProperty({ example: 1 })
  @Type(() => Number)
  @IsInt()
  @IsPositive()
  orderId: number;

  @ApiProperty({ enum: ['JAZZCASH', 'EASYPAISA'], example: 'JAZZCASH' })
  @IsIn(['JAZZCASH', 'EASYPAISA'])
  provider: 'JAZZCASH' | 'EASYPAISA';

  @ApiProperty({
    example: '03001234567',
    description:
      '11-digit Pakistani mobile number starting with 03 (use 03000000000 to demo Insufficient Balance failure)',
  })
  @IsString()
  @Matches(/^03\d{2}-?\d{7}$/, {
    message: 'Mobile number must start with 03 and be 11 digits (e.g. 03001234567)',
  })
  mobileNumber: string;

  @ApiProperty({ example: '1234', description: '4-digit wallet MPIN' })
  @IsString()
  @Matches(/^\d{4}$/, { message: 'MPIN must be exactly 4 digits' })
  mpin: string;
}
