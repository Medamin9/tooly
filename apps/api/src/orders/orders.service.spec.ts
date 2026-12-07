import { BadRequestException } from '@nestjs/common';
import { Prisma, OrderStatus, DeliveryMethod } from '@prisma/client';
import { OrdersService } from './orders.service';

describe('OrdersService (Game Top-Up & Player ID validation)', () => {
  let service: OrdersService;
  let prismaMock: any;
  let auditMock: any;

  beforeEach(() => {
    prismaMock = {
      planVariant: {
        findMany: jest.fn(),
      },
      user: {
        findUnique: jest.fn().mockResolvedValue(null),
        findFirst: jest.fn().mockResolvedValue(null),
        create: jest.fn().mockResolvedValue({
          id: 'user-1',
          email: 'guest_21698123456@customer.tooly.tn',
          name: 'Yassine Gamer',
          phone: '+21698123456',
        }),
        update: jest.fn(),
      },
      order: {
        count: jest.fn().mockResolvedValue(5),
      },
      $transaction: jest.fn(),
    };

    auditMock = {
      logAction: jest.fn().mockResolvedValue(undefined),
    };

    service = new OrdersService(prismaMock, auditMock);
  });

  it('rejects GAME_TOPUP order when requiresPlayerId is true and playerAccount is missing', async () => {
    prismaMock.planVariant.findMany.mockResolvedValue([
      {
        id: 'var-ff-310',
        slug: 'free-fire-310-diamonds',
        duration: '310_diamonds',
        price: new Prisma.Decimal(12.5),
        isAvailable: true,
        product: {
          id: 'prod-ff',
          slug: 'free-fire-diamonds',
          productType: 'GAME_TOPUP',
          requiresPlayerId: true,
        },
      },
    ]);

    await expect(
      service.createOrder({
        name: 'Yassine Gamer',
        phone: '+21698123456',
        items: [{ planVariantId: 'var-ff-310', quantity: 1 }],
      }),
    ).rejects.toThrow(BadRequestException);
  });

  it('persists playerAccount snapshot and authoritative TND price when Player ID is supplied', async () => {
    prismaMock.planVariant.findMany.mockResolvedValue([
      {
        id: 'var-ff-310',
        slug: 'free-fire-310-diamonds',
        duration: '310_diamonds',
        price: new Prisma.Decimal(12.5),
        isAvailable: true,
        product: {
          id: 'prod-ff',
          slug: 'free-fire-diamonds',
          productType: 'GAME_TOPUP',
          requiresPlayerId: true,
        },
      },
    ]);

    const createdItemSpy = jest.fn().mockResolvedValue({});
    prismaMock.$transaction.mockImplementation(async (cb: any) => {
      const tx = {
        order: {
          create: jest.fn().mockResolvedValue({ id: 'ord-ff-1' }),
          findUnique: jest.fn().mockResolvedValue({
            id: 'ord-ff-1',
            orderNumber: 'TLY-2026-1006',
            status: OrderStatus.PENDING_PAYMENT,
            currency: 'TND',
            totalAmount: new Prisma.Decimal(12.5),
            customerNotes: null,
            user: {
              id: 'user-1',
              email: 'guest_21698123456@customer.tooly.tn',
              name: 'Yassine Gamer',
              phone: '+21698123456',
            },
            items: [
              {
                id: 'oi-1',
                planVariantId: 'var-ff-310',
                quantity: 1,
                unitPrice: new Prisma.Decimal(12.5),
                productTitle: 'free-fire-diamonds',
                planDuration: '310_diamonds',
                playerAccount: '1984726510',
              },
            ],
            fulfillment: {
              id: 'ful-1',
              status: 'pending_payment_verification',
              method: DeliveryMethod.OFFLINE_TRANSFER,
              instructions: 'Payment arranged outside platform.',
              fulfilledAt: null,
            },
            createdAt: new Date(),
            updatedAt: new Date(),
          }),
        },
        orderItem: {
          create: createdItemSpy,
        },
        fulfillment: {
          create: jest.fn().mockResolvedValue({}),
        },
      };
      return cb(tx);
    });

    const result = await service.createOrder({
      name: 'Yassine Gamer',
      phone: '+21698123456',
      items: [
        {
          planVariantId: 'var-ff-310',
          quantity: 1,
          playerAccount: '  1984726510  ',
        },
      ],
    });

    expect(createdItemSpy).toHaveBeenCalledWith(
      expect.objectContaining({
        data: expect.objectContaining({
          planVariantId: 'var-ff-310',
          playerAccount: '1984726510',
          planDuration: '310_diamonds',
        }),
      }),
    );
    expect(result.totalAmount).toBe(12.5);
    expect(result.items[0].playerAccount).toBe('1984726510');
  });
});
