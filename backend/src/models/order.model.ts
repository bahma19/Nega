import mongoose, { Document, Schema } from 'mongoose';

interface OrderItem {
  productId: string;
  quantity: number;
}

export interface Order extends Document {
  userId: string;
  items: OrderItem[];
  totalPrice: number;
  status: string;
  createdAt: Date;
  updatedAt: Date;
}

const orderItemSchema = new Schema<OrderItem>({
  productId: { type: String, required: true },
  quantity: { type: Number, required: true },
});

const orderSchema = new Schema<Order>({
  userId: { type: String, required: true },
  items: { type: [orderItemSchema], required: true },
  totalPrice: { type: Number, required: true },
  status: { type: String, enum: ['pending', 'completed', 'canceled'], default: 'pending' },
}, { timestamps: true });

const OrderModel = mongoose.model<Order>('Order', orderSchema);

export default OrderModel;