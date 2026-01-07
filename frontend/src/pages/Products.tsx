import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { fetchProducts } from '../services/api';

const Products: React.FC = () => {
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      try {
        const res = await fetchProducts();
        setData(res);
      } catch (e) {
        // ignore for now
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  if (loading) return <div style={{ padding: 16 }}>Loading products…</div>;

  const products = data?.results || [];

  return (
    <main style={{ maxWidth: 1100, margin: '1.5rem auto', padding: '1rem' }}>
      <h2>Products</h2>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill,minmax(220px,1fr))', gap: 16 }}>
        {products.map((p: any) => (
          <article key={p._id} style={{ border: '1px solid #eee', padding: 12, borderRadius: 6 }}>
            <h3 style={{ margin: '0 0 8px' }}>
              <Link to={`/products/${p._id}`}>{p.name}</Link>
            </h3>
            <div style={{ fontWeight: 700, color: '#0b8457' }}>${p.price?.toFixed(2)}</div>
            <p style={{ fontSize: 13, color: '#555' }}>{p.description?.slice(0, 90)}</p>
            <Link to={`/products/${p._id}`}>View</Link>
          </article>
        ))}
      </div>
    </main>
  );
};

export default Products;