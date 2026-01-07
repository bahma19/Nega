import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { fetchProductById, addToCart } from '../services/api';
import './Product.css';

const Product: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const [product, setProduct] = useState<any>(null);
  const [qty, setQty] = useState(1);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    if (!id) return;
    (async () => {
      try {
        const res = await fetchProductById(id);
        setProduct(res.product || res);
      } catch (e) {
        // ignore
      } finally {
        setLoading(false);
      }
    })();
  }, [id]);

  const handleAdd = async () => {
    if (!product) return;
    try {
      await addToCart(product._id, qty);
      navigate('/cart');
    } catch (err: any) {
      alert(err?.message || 'Failed to add to cart');
    }
  };

  if (loading) return <div style={{ padding: 16 }}>Loading…</div>;
  if (!product) return <div style={{ padding: 16 }}>Product not found</div>;

  return (
    <main style={{ maxWidth: 800, margin: '1.5rem auto', padding: '1rem' }}>
      <h2>{product.name}</h2>
      <div style={{ display: 'flex', gap: 24 }}>
        <div style={{ flex: 1 }}>
          <img src={product.images?.[0] || '/placeholder.png'} alt={product.name} style={{ width: '100%', maxHeight: 420, objectFit: 'contain' }} />
        </div>
        <div style={{ flex: 1 }}>
          <div style={{ fontSize: 20, fontWeight: 700 }}>${product.price?.toFixed(2)}</div>
          <p>{product.description}</p>
          <div>
            <label>
              Qty:
              <input type="number" value={qty} min={1} max={product.stock || 1000} onChange={(e) => setQty(Number(e.target.value))} style={{ width: 64, marginLeft: 8 }} />
            </label>
          </div>
          <div style={{ marginTop: 12 }}>
            <button onClick={handleAdd}>Add to cart</button>
          </div>
        </div>
      </div>
    </main>
  );
};

export default Product;