import React from 'react';
import {  Routes, Route } from 'react-router-dom';
import Header from './components/Header';
import PrivateRoute from './routes/PrivateRoute';
import Login from './pages/Login';
import Register from './pages/Register';
import Home from './pages/Home';
import Products from './pages/Products';
import Product from './pages/Product';
import Cart from './pages/Cart';
import Checkout from './pages/Checkout';
import Footer from './components/Footer';
import { AuthProvider } from './hooks/useAuth';
import './styles/global.css';

const App: React.FC = () => {
  return (
    <AuthProvider>
        <Header />
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />

          <Route path="/products" element={<Products />} />
          <Route path="/products/:id" element={<Product />} />

          {/* Protected routes */}
          <Route element={<PrivateRoute />}>
            <Route path="/cart" element={<Cart />} />
            <Route path="/checkout" element={<Checkout />} />
          </Route>

          <Route path="*" element={<div>Page not found</div>} />
        </Routes>
        <Footer />
      
    </AuthProvider>
  );
};

export default App;