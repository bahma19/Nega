import mongoose, { Schema, Document } from 'mongoose';

export interface IProduct extends Document {
    name: string;
    description: string;
    price: number;
    category: string;
    images: string[];
    stock: number;
    shopId: string;
    createdAt?: Date;
    updatedAt?: Date;
}

const productSchema: Schema = new Schema({
    name: { type: String, required: true },
    description: { type: String, required: true },
    price: { type: Number, required: true },
    category: { type: String, required: true },
    images: { type: [String], required: true },
    stock: { type: Number, required: true },
    shopId: { type: String, required: true },
}, {
    timestamps: true,
});

export const Product = mongoose.model<IProduct>('Product', productSchema);