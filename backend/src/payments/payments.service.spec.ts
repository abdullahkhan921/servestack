import { BadRequestException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { PaymentsService } from './payments.service';
import { PaymentMethod, PaymentStatus } from '../common/enums';

describe('PaymentsService (JazzCash & EasyPaisa Simulator)', () => {
  let service: PaymentsService;
  let mockOrderRepo: any;

  beforeEach(() => {
    mockOrderRepo = {
      findOne: jest.fn(),
      save: jest.fn((o) => Promise.resolve(o)),
    };
    const config = {
      get: (_k: string, d?: string) => d ?? '',
    } as unknown as ConfigService;
    service = new PaymentsService(config, mockOrderRepo);
  });

  it('generates JC- receipt reference and marks order PAID for valid JazzCash payment', async () => {
    const order: any = {
      id: 1,
      orderNumber: 'ORD-1001',
      total: 1480,
      paymentStatus: PaymentStatus.PENDING,
    };
    mockOrderRepo.findOne.mockResolvedValue(order);

    const res = await service.processWalletPayment({
      orderId: 1,
      provider: 'JAZZCASH',
      mobileNumber: '0301-1234567',
      mpin: '1234',
    });

    expect(res.status).toBe('SUCCESS');
    expect(res.transactionReference).toMatch(/^JC-\d{8}-\d{5}$/);
    expect(order.paymentMethod).toBe(PaymentMethod.JAZZCASH);
    expect(order.paymentStatus).toBe(PaymentStatus.PAID);
  });

  it('triggers Insufficient Balance failure for rigged test number 03000000000', async () => {
    const order: any = {
      id: 2,
      orderNumber: 'ORD-1002',
      total: 900,
      paymentStatus: PaymentStatus.PENDING,
    };
    mockOrderRepo.findOne.mockResolvedValue(order);

    await expect(
      service.processWalletPayment({
        orderId: 2,
        provider: 'EASYPAISA',
        mobileNumber: '03000000000',
        mpin: '4321',
      }),
    ).rejects.toThrow(BadRequestException);

    expect(order.paymentStatus).toBe(PaymentStatus.FAILED);
  });
});
