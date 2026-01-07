import React, { useEffect, useState } from 'react';
import { getCart, removeFromCart, clearCart } from '../services/api';
import { Link } from 'react-router-dom';

const Cart: React.FC = () => {
  const [cart, setCart] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  const load = async () => {
    try {
      const res = await getCart();
      setCart(res.cart || res);
    } catch (e) {
      setCart({ items: [], totalPrice: 0 });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const handleRemove = async (productId: string) => {
    await removeFromCart(productId);
    await load();
  };

  const handleClear = async () => {
    await clearCart();
    await load();
  };

  if (loading) return <div style={{ padding: 16 }}>Loading cart…</div>;

  const items = cart?.items || [];

  return (
    <main style={{ maxWidth: 900, margin: '1.5rem auto', padding: '1rem' }}>
      <h2>Your cart</h2>
      {items.length === 0 && (
        <div>
          <p>Your cart is empty.</p>
          <p>
            <Link to="/products">Browse products</Link>
          </p>
        </div>
      )}
      {items.length > 0 && (
        <>
          <ul style={{ listStyle: 'none', padding: 0 }}>
            {items.map((it: any) => (
              <li key={String(it.productId)} style={{ display: 'flex', gap: 12, alignItems: 'center', padding: 8, borderBottom: '1px solid #eee' }}>
                <img src={it.imageSnapshot || '/placeholder.png'} alt={it.nameSnapshot} style={{ width: 72, height: 72, objectFit: 'cover' }} />
                <div style={{ flex: 1 }}>
                  <div style={{ fontWeight: 700 }}>{it.nameSnapshot}</div>
                  <div>Qty: {it.qty}</div>
                  <div>Price: ${(it.priceSnapshot * it.qty).toFixed(2)}</div>
                </div>
                <div>
                  <button onClick={() => handleRemove(String(it.productId))}>Remove</button>
                </div>
              </li>
            ))}
          </ul>
          <div style={{ marginTop: 12 }}>
            <button onClick={handleClear}>Clear cart</button>{' '}
            <Link to="/checkout">
              <button>Proceed to checkout</button>
            </Link>
          </div>
        </>
      )}
    </main>
  );
};

export default Cart;