import { Injectable, NotFoundException, OnModuleInit } from '@nestjs/common';
import { db } from '../db/db';
import { orders, orderItems, addresses, users, cart, orderStatuses } from '../schema/user.schema';
import { eq, and, ne } from 'drizzle-orm';

type AddressRow = typeof addresses.$inferSelect;

@Injectable()
export class OrdersService implements OnModuleInit {
  async onModuleInit() {
    try {
      const existing = await db.select().from(orderStatuses);
      if (existing.length === 0) {
        console.log('Seeding order_statuses table...');
        await db.insert(orderStatuses).values([
          { key: 'ordered', label: 'Ordered', color: '#3b82f6', isStep: true, stepOrder: 1 },
          { key: 'processing', label: 'Processing', color: '#f59e0b', isStep: true, stepOrder: 2 },
          { key: 'shipped', label: 'Shipped', color: '#8b5cf6', isStep: true, stepOrder: 3 },
          { key: 'out_for_delivery', label: 'Out for Delivery', color: '#eab308', isStep: true, stepOrder: 4 },
          { key: 'delivered', label: 'Delivered', color: '#10b981', isStep: true, stepOrder: 5 },
          { key: 'rejected', label: 'Rejected / Cancelled', color: '#ef4444', isStep: false, stepOrder: null },
        ]);
        console.log('order_statuses table seeded successfully.');
      }
    } catch (error) {
      console.error('Error seeding order_statuses:', error);
    }
  }

  async getStatuses() {
    return db.select().from(orderStatuses);
  }

  async createOrder(userId: number, body: any) {
    try {
      const { totalAmount, txnId, paymentMethod, addressId, items } = body;

      console.log('Creating order for userId:', userId);
      console.log('Order data:', JSON.stringify({ totalAmount, txnId, paymentMethod, addressId, items }, null, 2));

      // Insert order without returning
      await db.insert(orders).values({
        userId,
        totalAmount,
        txnId,
        paymentMethod,
        addressId: addressId || null,
        status: 'ordered',
        isActive: true,
      });

      console.log('Order inserted, now fetching ID...');

      // Query for the order we just created using unique txnId
      const createdOrders = await db
        .select()
        .from(orders)
        .where(eq(orders.txnId, txnId))
        .limit(1);

      if (!createdOrders || createdOrders.length === 0) {
        throw new Error('Order was inserted but could not be retrieved');
      }

      const orderId = createdOrders[0].id;
      console.log('Order created with ID:', orderId);

      if (items && items.length > 0) {
        console.log("createOrder items payload:", JSON.stringify(items, null, 2));
        await db.insert(orderItems).values(
          items.map((item: any) => ({
            orderId,
            productId: item.productId || null,
            quantity: item.quantity,
            price: item.price,
            title: item.title,
            thumbnail: item.thumbnail || null,
          }))
        );
        console.log('Order items inserted successfully');
      }

      return { message: 'Order placed successfully', orderId, txnId };
    } catch (error) {
      console.error('Error creating order:', error);
      throw error;
    }
  }

  async getOrders(userId: number, role?: string, search?: string, status?: string, priceMin?: string, priceMax?: string) {
    let userOrders;
    if (role === 'admin') {
      userOrders = await db
        .select()
        .from(orders)
        .orderBy(orders.createdAt);
    } else {
      userOrders = await db
        .select()
        .from(orders)
        .where(eq(orders.userId, userId))
        .orderBy(orders.createdAt);
    }

    const ordersWithItems = await Promise.all(
      userOrders.map(async (order) => {
        const items = await db
          .select()
          .from(orderItems)
          .where(eq(orderItems.orderId, order.id));

        let address: AddressRow | null = null;
        if (order.addressId) {
          const addrRows = await db
            .select()
            .from(addresses)
            .where(eq(addresses.id, order.addressId))
            .limit(1);
          address = addrRows[0] ?? null;
        }

        let orderUser: { name: string; email: string } | null = null;
        if (role === 'admin') {
          const userRows = await db
            .select({ name: users.name, email: users.email })
            .from(users)
            .where(eq(users.id, order.userId))
            .limit(1);
          orderUser = userRows[0] ?? null;
        }

        return { ...order, items, address, user: orderUser };
      })
    );

    // Apply optional filters
    let filtered = ordersWithItems;
    if (search && search.trim() !== '') {
      const lower = search.trim().toLowerCase();
      filtered = filtered.filter((o) => {
        const userInfo = o.user;
        return (
          (userInfo?.name && userInfo.name.toLowerCase().includes(lower)) ||
          (userInfo?.email && userInfo.email.toLowerCase().includes(lower))
        );
      });
    }
    if (status && status.trim() !== '') {
      filtered = filtered.filter((o) => o.status === status.trim());
    }
    return filtered.reverse(); // newest first
  }

  async getOrderById(userId: number, orderId: number, role?: string) {
    const orderRows = await db
      .select()
      .from(orders)
      .where(eq(orders.id, orderId))
      .limit(1);

    if (orderRows.length === 0 || (orderRows[0].userId !== userId && role !== 'admin')) {
      throw new NotFoundException('Order not found');
    }

    const order = orderRows[0];
    const items = await db.select().from(orderItems).where(eq(orderItems.orderId, orderId));

    let address: AddressRow | null = null;
    if (order.addressId) {
      const addrRows = await db.select().from(addresses).where(eq(addresses.id, order.addressId)).limit(1);
      address = addrRows[0] ?? null;
    }

    let orderUser: { name: string; email: string } | null = null;
    if (role === 'admin') {
      const userRows = await db
        .select({ name: users.name, email: users.email })
        .from(users)
        .where(eq(users.id, order.userId))
        .limit(1);
      orderUser = userRows[0] ?? null;
    }

    return { ...order, items, address, user: orderUser };
  }

  async updateOrderStatus(orderId: number, status: string) {
    const dbStatuses = await this.getStatuses();
    const validStatuses = dbStatuses.map((s) => s.key);
    if (!validStatuses.includes(status)) {
      throw new Error('Invalid order status');
    }

    const orderRows = await db
      .select()
      .from(orders)
      .where(eq(orders.id, orderId))
      .limit(1);

    if (orderRows.length === 0) {
      throw new NotFoundException('Order not found');
    }

    const order = orderRows[0];

    await db.update(orders)
      .set({ status })
      .where(eq(orders.id, orderId));

    if (status === 'rejected') {
      const items = await db
        .select()
        .from(orderItems)
        .where(eq(orderItems.orderId, orderId));

      for (const item of items) {
        if (item.productId) {
          const existingCart = await db
            .select()
            .from(cart)
            .where(
              and(
                eq(cart.userId, order.userId),
                eq(cart.productId, item.productId)
              )
            )
            .limit(1);

          if (existingCart.length > 0) {
            await db.update(cart)
              .set({ isActive: false })
              .where(eq(cart.id, existingCart[0].id));
          } else {
            await db.insert(cart).values({
              userId: order.userId,
              productId: item.productId,
              quantity: item.quantity,
              isActive: false
            });
          }
        }
      }
    }

    return { message: 'Order status updated successfully', orderId, status };
  }

  async cancelOrder(userId: number, orderId: number, role?: string) {
    const orderRows = await db
      .select()
      .from(orders)
      .where(eq(orders.id, orderId))
      .limit(1);

    if (orderRows.length === 0 || (orderRows[0].userId !== userId && role !== 'admin')) {
      throw new NotFoundException('Order not found');
    }

    const order = orderRows[0];
    if (order.status === 'delivered' || order.status === 'rejected') {
      throw new Error('Cannot cancel a delivered or already rejected order');
    }

    // 1. Update order status to 'rejected' and isActive to false
    await db.update(orders)
      .set({ status: 'rejected', isActive: false })
      .where(eq(orders.id, orderId));

    // 2. Find items in the order
    const items = await db
      .select()
      .from(orderItems)
      .where(eq(orderItems.orderId, orderId));

    // 3. Set the cart item activity status to false (0) for these products
    for (const item of items) {
      if (item.productId) {
        const existingCart = await db
          .select()
          .from(cart)
          .where(
            and(
              eq(cart.userId, order.userId),
              eq(cart.productId, item.productId)
            )
          )
          .limit(1);

        if (existingCart.length > 0) {
          await db.update(cart)
            .set({ isActive: false })
            .where(eq(cart.id, existingCart[0].id));
        } else {
          await db.insert(cart).values({
            userId: order.userId,
            productId: item.productId,
            quantity: item.quantity,
            isActive: false
          });
        }
      }
    }

    return { message: 'Order cancelled successfully', orderId };
  }
}
