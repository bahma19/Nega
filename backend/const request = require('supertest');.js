const request = require('supertest');
const mongoose = require('mongoose');
const app = require('../server');
const User = require('./src/models/User');
const Product = require('./src/models/Product');
const Cart = require('./src/models/Cart');
const Order = require('./src/models/Order');

// language: javascript
/**
 * backend/server.test.js
 *
 * Integration tests covering:
 *  - product creation by shop_owner
 *  - update/delete ownership enforcement
 *  - customer cart operations (add/remove)
 *  - checkout -> order creation and stock decrement
 *  - admin management of products and users
 *
 * Run with:
 * NODE_ENV=test MONGODB_URI="mongodb://localhost:27017" npm test
 *
 * We recommend installing an extension to run jest tests.
 */


jest.setTimeout(30000);

describe('E2E: Products / Cart / Orders / RBAC flows', () => {
    const unique = Date.now();
    const shopOwnerData = { email: `shop${unique}@example.com`, username: `shop${unique}`, password: 'password123', role: 'shop_owner' };
    const otherShopData = { email: `othershop${unique}@example.com`, username: `othershop${unique}`, password: 'password123', role: 'shop_owner' };
    const customerData = { email: `cust${unique}@example.com`, username: `cust${unique}`, password: 'password123', role: 'customer' };
    const adminData = { email: `admin${unique}@example.com`, username: `admin${unique}`, password: 'password123', role: 'admin' };

    let shopOwnerAgent;
    let otherShopAgent;
    let customerAgent;
    let adminAgent;
    let productId;

    beforeAll(async () => {
        const uri = process.env.MONGODB_URI;
        if (!uri) throw new Error('MONGODB_URI must be set for tests');

        // connect to a test-specific DB to avoid collisions
        const dbName = `ecommerce_test_${unique}`;
        if (mongoose.connection.readyState === 0) {
            await mongoose.connect(uri, { dbName, useNewUrlParser: true, useUnifiedTopology: true });
        }

        // create users directly (models should handle password hashing)
        await Promise.all([
            User.create(shopOwnerData),
            User.create(otherShopData),
            User.create(customerData),
            User.create(adminData),
        ]);

        // create agents and login to obtain cookies (httpOnly cookie expected)
        shopOwnerAgent = request.agent(app);
        await shopOwnerAgent.post('/api/auth/login').send({ email: shopOwnerData.email, password: shopOwnerData.password }).expect(200);

        otherShopAgent = request.agent(app);
        await otherShopAgent.post('/api/auth/login').send({ email: otherShopData.email, password: otherShopData.password }).expect(200);

        customerAgent = request.agent(app);
        await customerAgent.post('/api/auth/login').send({ email: customerData.email, password: customerData.password }).expect(200);

        adminAgent = request.agent(app);
        await adminAgent.post('/api/auth/login').send({ email: adminData.email, password: adminData.password }).expect(200);
    });

    afterAll(async () => {
        // cleanup created collections for idempotence
        try {
            await Promise.all([
                User.deleteMany({ email: new RegExp(unique) }),
                Product.deleteMany({}),
                Cart.deleteMany({}),
                Order.deleteMany({}),
            ]);
        } catch (e) {
            // ignore cleanup errors
        }
        await mongoose.disconnect();
    });

    test('shop_owner can create product and other shop_owner cannot edit it', async () => {
        // create product as shop owner
        const createRes = await shopOwnerAgent.post('/api/products').send({
            name: 'Test Product RBAC',
            description: 'A product for testing ownership',
            price: 19.99,
            category: 'testing',
            stock: 10,
            images: [],
        }).expect(201);
        expect(createRes.body).toHaveProperty('product');
        productId = createRes.body.product._id;

        // other shop owner attempts to update -> forbidden (403)
        await otherShopAgent.put(`/api/products/${productId}`).send({ price: 15.0 }).expect(403);

        // admin can update
        await adminAgent.put(`/api/products/${productId}`).send({ price: 12.5 }).expect(200);

        // other shop owner cannot delete
        await otherShopAgent.delete(`/api/products/${productId}`).expect(403);
    });

    test('customer can add product to cart, checkout, and order decrements stock', async () => {
        // add to cart
        const addRes = await customerAgent.post('/api/cart/add').send({
            productId,
            qty: 2,
        }).expect(200);
        expect(addRes.body.cart).toBeDefined();
        expect(Array.isArray(addRes.body.cart.items)).toBe(true);

        // verify cart total and item qty
        const cart = addRes.body.cart;
        const item = cart.items.find((it) => it.productId === productId || it.productId === String(productId));
        expect(item).toBeDefined();
        expect(item.qty).toBe(2);

        // checkout
        const checkoutRes = await customerAgent.post('/api/orders/checkout').send({
            shippingAddress: { line1: '123 Test St', city: 'Testville', postal: '00000' },
            paymentInfo: { method: 'test' },
        }).expect(201);
        expect(checkoutRes.body).toHaveProperty('order');
        const orderId = checkoutRes.body.order._id;

        // product stock should be decremented by 2
        const prod = await Product.findById(productId).lean();
        expect(prod.stock).toBe(8);

        // customer can list own orders
        const listRes = await customerAgent.get('/api/orders').expect(200);
        expect(Array.isArray(listRes.body.results)).toBe(true);
        expect(listRes.body.results.some((o) => o._id === orderId || o._id === String(orderId))).toBe(true);

        // admin can list all orders (should see at least one)
        const adminList = await adminAgent.get('/api/orders').expect(200);
        expect(Array.isArray(adminList.body.results)).toBe(true);
        expect(adminList.body.results.length).toBeGreaterThan(0);
    });

    test('admin can manage products, orders, and users', async () => {
        // admin creates a product
        const adminProduct = await adminAgent.post('/api/products').send({
            name: 'Admin Product',
            description: 'Product created by admin',
            price: 29.99,
            category: 'admin',
            stock: 5,
            images: [],
        }).expect(201);
        expect(adminProduct.body).toHaveProperty('product');
        const adminProductId = adminProduct.body.product._id;

        // admin updates the product
        await adminAgent.put(`/api/products/${adminProductId}`).send({ price: 24.99 }).expect(200);

        // admin deletes the product
        await adminAgent.delete(`/api/products/${adminProductId}`).expect(204);

        // admin can view all users
        const userListRes = await adminAgent.get('/api/users').expect(200);
        expect(Array.isArray(userListRes.body)).toBe(true);
        expect(userListRes.body.length).toBeGreaterThan(0);

        // admin can delete a user (pick one created earlier)
        const userToDelete = userListRes.body.find((u) => u.email && u.email.includes('shop'));
        expect(userToDelete).toBeDefined();
        await adminAgent.delete(`/api/users/${userToDelete._id}`).expect(204);
    });
});