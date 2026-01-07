import React, { useState } from 'react';
import { createOrder } from '../services/api';
import { useNavigate } from 'react-router-dom';

const Checkout: React.FC = () => {
  const [loading, setLoading] = useState(false);
  const [address, setAddress] = useState({ line1: '', city: '', postal: '' });
  const [error, setError] = useState<string | null>(null);
  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const res = await createOrder({ shippingAddress: address, paymentInfo: { method: 'test' } });
      alert('Order created');
      navigate('/orders' || '/');
    } catch (err: any) {
      setError(err?.message || 'Checkout failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <main style={{ maxWidth: 640, margin: '1.5rem auto', padding: '1rem' }}>
      <h2>Checkout</h2>
      <form onSubmit={handleSubmit}>
        <div>
          <label>
            Address line 1
            <input value={address.line1} onChange={(e) => setAddress({ ...address, line1: e.target.value })} required />
          </label>
        </div>
        <div>
          <label>
            City
            <input value={address.city} onChange={(e) => setAddress({ ...address, city: e.target.value })} required />
          </label>
        </div>
        <div>
          <label>
            Postal
            <input value={address.postal} onChange={(e) => setAddress({ ...address, postal: e.target.value })} required />
          </label>
        </div>
        <div style={{ marginTop: 12 }}>
          <button type="submit" disabled={loading}>{loading ? 'Processing…' : 'Place order'}</button>
          {error && <div style={{ color: 'crimson', marginTop: 8 }}>{error}</div>}
        </div>
      </form>
    </main>
  );
};

export default Checkout;