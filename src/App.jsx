// @author: Nicholas Kulju
import AuthScreen from "./components/AuthScreen";
import useCurrentUser from "./hooks/useCurrentUser";
import AddProductForm from "./components/AddProductForm";
import ProductCard from "./components/ProductCard";
import { useState, useEffect } from "react";
import CheckoutPage from './components/CheckoutPage';
import './App.css';

import { API_URL, AUTH_URL, CART_URL } from './config.js'

function App() {
  const { user, setUser, loading: authLoading } = useCurrentUser();
  const [cart, setCart] = useState(null);
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [uploadError, setUploadError] = useState(null);
  const [view, setView] = useState('shop');
  const cartCount = cart
    ? cart.items.reduce((total, item) => total + item.quantity, 0)
    : 0;

  // Loading, fulfilled, rejected
  useEffect(() => {
    fetch(API_URL)
    .then((res) => {
      if (!res.ok) 
          throw new Error(`status ${res.status}`)
      else 
          return res.json();
    })
    .then(data => setProducts(data))
    .catch(err => setError(err.message))
    .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    if (!user) return; // nobody is logged in yet
    fetch(CART_URL, { credentials: 'include' })
      .then(res => res.json())
      .then(setCart);
  }, [user]); // run again whenever user changes

  // Adds an item to the cart
  async function handleAddToCart(productId) {
    try {
        const res = await fetch(`${CART_URL}/items`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                productId,
                quantity: 1
            }),
            credentials: 'include'
        });

        if (!res.ok) throw new Error('Could not add item to cart');
      
        const updatedCart = await res.json();
        setCart(updatedCart);

    } catch (err) {
        console.error('Error adding item to cart:', err);
    }
  }

  // Adds a product to the catalogue
  function handleAddProduct(newProduct) {
    fetch(API_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(newProduct),
      credentials: 'include'
    })
    .then(res => {
      if (!res.ok) throw new Error('Could not save the product');
      return res.json();
    })
    .then(created => setProducts(prev => [...prev, created]))
    .catch(err => setError(err.message));
  }

  async function handleUploadImage(productId, file) {
    setUploadError(null);
    try {
      const data = new FormData();
      data.append('image', file);
      const url = `${API_URL}/${productId}/image`;
      const res = await fetch(url, { 
        method: 'POST', 
        body: data,
        credentials: 'include'
      });
      const updated = await res.json();
      if (!res.ok) throw new Error(updated.error);
      setProducts(prev => prev.map(product => product._id === updated._id ? updated : product));
    } catch (err) {
      setUploadError(err.message);
    }
  }


async function handleLogout() {
    await fetch(`${AUTH_URL}/logout`, {
        method: "POST",
        credentials: "include",
    }).then(() => {
        setUser(null);
        setCart(null);
        setView('shop');
    });
}



  if (authLoading) return <p>Loading user...</p>;
  if (!user) return <AuthScreen onAuthSuccess={setUser} />;

  return (
    <div className="app">
      <header className="app-header">
        <h1>ShopFront</h1>
        <div className="user-bar">
          <span>{user.email}</span>
          <button type="button" className="btn btn-logout" onClick={handleLogout}>
            Log out
          </button>
        </div>
        <button type="button" className="cart-bar" onClick={() => setView('checkout')}>
          Cart ({cartCount})
        </button>
      </header>

      {view === 'checkout' ? (
        <CheckoutPage
          cart={cart}
          onCartChange={setCart}
          onBack={() => setView('shop')}
        />
      ) : (
        <>
          {/* Status messages displayed on loading and failure */}
          {loading && (<p className="status-message-loading">Loading products...</p>)}
          {error && (<p className="status-message-loading">Could not load products: {error}</p>)}
          {uploadError && (<p className="upload-error-message">Could not upload image:{uploadError}</p>)}

          <div className="product-grid">
            {products.map((product) => (
              <ProductCard
                key={product._id}
                name={product.name}
                price={product.price}
                category={product.category}
                inStock={product.inStock}
                onAddToCart={() => handleAddToCart(product._id)}
                imageFile={product.imageFile}
                onUploadImage={(file) => handleUploadImage(product._id, file)}
              />
            ))}
          </div>
          <AddProductForm
            onAddProduct={handleAddProduct}
          />

        </>
      )}
    </div>
  )
}

export default App
