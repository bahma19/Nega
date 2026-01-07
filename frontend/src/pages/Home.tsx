import React, { useEffect, useState } from 'react';
import { fetchProducts } from '../services/api';
import ProductCard from '../components/ProductCard';
import { Link } from 'react-router-dom';

const Home: React.FC = () => {
    const [products, setProducts] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
    const loadProducts = async () => {
        try {
            const data = await fetchProducts();
            setProducts(data.products ?? []);
        } catch (err) {
            setError('Failed to load products');
        } finally {
            setLoading(false);
        }
    };

    loadProducts();
}, []);


    if (loading) return <div>Loading...</div>;
    if (error) return <div>{error}</div>;

    return (
        <main style={{ maxWidth: 900, margin: '2rem auto', padding: '1rem' }}>
            <h1>Welcome</h1>
            <p>Browse products and start shopping.</p>
            <p>
                <Link to="/products">View products</Link>
            </p>
            <h1>Featured Products</h1>
            <div className="product-list">
                {products.map((product) => (
                    <ProductCard key={product._id} product={product} />
                ))}
            </div>
        </main>
    );
};

export default Home;