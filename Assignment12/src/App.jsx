import React, { useEffect, useState } from "react";
import { Provider, useDispatch, useSelector } from "react-redux";
import { BrowserRouter, Routes, Route, Link, Navigate, useParams, useNavigate } from "react-router-dom";
import { store } from "./store/store";
import {
  fetchProducts, selectFilteredProducts, selectProductById,
  setSearchQuery, setSelectedCategory, setSortBy
} from "./store/productsSlice";
import { addToCart, updateQuantity, applyDiscount, clearCart, selectCartTotals } from "./store/cartSlice";
import { login, logout, placeOrder } from "./store/authAndOrdersSlice";

function Navbar() {
  const { isAuthenticated, user } = useSelector((s) => s.auth);
  const cartCount = useSelector((s) => s.cart.items.reduce((sum, i) => sum + i.quantity, 0));
  const dispatch = useDispatch();

  return (
    <nav style={{ display: "flex", gap: 16, padding: 16, background: "#222", color: "#fff" }}>
      <Link to="/" style={{ color: "#fff" }}>Products</Link>
      <Link to="/cart" style={{ color: "#fff" }}>Cart ({cartCount})</Link>
      <Link to="/orders" style={{ color: "#fff" }}>Orders</Link>
      {isAuthenticated ? (
        <>
          <span>Hi, {user.name}</span>
          <button onClick={() => dispatch(logout())}>Logout</button>
        </>
      ) : (
        <Link to="/login" style={{ color: "#fff" }}>Login</Link>
      )}
    </nav>
  );
}

function ProtectedRoute({ children }) {
  const isAuthenticated = useSelector((s) => s.auth.isAuthenticated);
  return isAuthenticated ? children : <Navigate to="/login" replace />;
}

function ProductList() {
  const dispatch = useDispatch();
  const products = useSelector(selectFilteredProducts);
  const { status, error, searchQuery, selectedCategory, sortBy } = useSelector((s) => s.products);

  useEffect(() => {
    if (status === "idle") dispatch(fetchProducts());
  }, [status, dispatch]);

  if (status === "loading") return <p style={{ padding: 20 }}>Loading products...</p>;
  if (status === "failed") return <p style={{ padding: 20, color: "red" }}>Error: {error}</p>;

  return (
    <div style={{ padding: 20 }}>
      <div style={{ display: "flex", gap: 10, marginBottom: 20 }}>
        <input
          placeholder="Search products..."
          value={searchQuery}
          onChange={(e) => dispatch(setSearchQuery(e.target.value))}
        />
        <select value={selectedCategory} onChange={(e) => dispatch(setSelectedCategory(e.target.value))}>
          <option value="all">All Categories</option>
          <option value="electronics">Electronics</option>
          <option value="jewelery">Jewelery</option>
          <option value="men's clothing">Men's Clothing</option>
          <option value="women's clothing">Women's Clothing</option>
        </select>
        <select value={sortBy} onChange={(e) => dispatch(setSortBy(e.target.value))}>
          <option value="default">Sort By</option>
          <option value="price-asc">Price: Low to High</option>
          <option value="price-desc">Price: High to Low</option>
        </select>
      </div>

      {products.length === 0 ? (
        <p>No products match your search.</p>
      ) : (
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(220px, 1fr))", gap: 16 }}>
          {products.map((p) => (
            <div key={p.id} style={{ border: "1px solid #ddd", padding: 12, borderRadius: 8 }}>
              <img src={p.image} alt={p.title} style={{ height: 120, objectFit: "contain", width: "100%" }} />
              <h4>{p.title.slice(0, 40)}...</h4>
              <p>${p.price}</p>
              <Link to={`/product/${p.id}`}>View Details</Link>{" | "}
              <button onClick={() => dispatch(addToCart(p))}>Add to Cart</button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

function ProductDetail() {
  const { id } = useParams();
  const product = useSelector((s) => selectProductById(s, Number(id)));
  const dispatch = useDispatch();
  if (!product) return <p style={{ padding: 20 }}>Product not found.</p>;
  return (
    <div style={{ padding: 20 }}>
      <h2>{product.title}</h2>
      <img src={product.image} alt={product.title} style={{ height: 200 }} />
      <p>{product.description}</p>
      <h3>${product.price}</h3>
      <button onClick={() => dispatch(addToCart(product))}>Add to Cart</button>
    </div>
  );
}

function CartPage() {
  const { items, discountCode } = useSelector((s) => s.cart);
  const totals = useSelector(selectCartTotals);
  const [coupon, setCoupon] = useState(discountCode);
  const dispatch = useDispatch();
  const navigate = useNavigate();

  return (
    <div style={{ padding: 20 }}>
      <h2>Shopping Cart</h2>
      {items.length === 0 ? <p>Your cart is empty.</p> : (
        <>
          {items.map((item) => (
            <div key={item.id} style={{ display: "flex", gap: 12, alignItems: "center", marginBottom: 10 }}>
              <span style={{ width: 250 }}>{item.title}</span>
              <span>${item.price}</span>
              <button onClick={() => dispatch(updateQuantity({ id: item.id, quantity: item.quantity - 1 }))}>-</button>
              <span>{item.quantity}</span>
              <button onClick={() => dispatch(updateQuantity({ id: item.id, quantity: item.quantity + 1 }))}>+</button>
            </div>
          ))}
          <div style={{ marginTop: 16 }}>
            <input placeholder="Coupon (try SAVE10)" value={coupon} onChange={(e) => setCoupon(e.target.value)} />
            <button onClick={() => dispatch(applyDiscount(coupon))}>Apply Coupon</button>
          </div>
          <div style={{ marginTop: 16 }}>
            <p>Subtotal: ${totals.subtotal}</p>
            <p>Discount: -${totals.discount}</p>
            <p>Tax (8%): ${totals.tax}</p>
            <h3>Final Total: ${totals.finalTotal}</h3>
            <button onClick={() => navigate("/checkout")}>Proceed to Checkout</button>
          </div>
        </>
      )}
    </div>
  );
}

function CheckoutPage() {
  const items = useSelector((s) => s.cart.items);
  const totals = useSelector(selectCartTotals);
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const handleConfirm = (e) => {
    e.preventDefault();
    dispatch(placeOrder({ items, total: totals.finalTotal }));
    dispatch(clearCart());
    navigate("/orders");
  };

  return (
    <form onSubmit={handleConfirm} style={{ padding: 20 }}>
      <h2>Checkout</h2>
      <input required placeholder="Shipping Address" style={{ display: "block", marginBottom: 12 }} />
      <p>Payable Amount: <strong>${totals.finalTotal}</strong></p>
      <button type="submit">Confirm Order</button>
    </form>
  );
}

function OrdersPage() {
  const history = useSelector((s) => s.orders.history);
  return (
    <div style={{ padding: 20 }}>
      <h2>Order Confirmation & History</h2>
      {history.length === 0 ? <p>No orders placed yet.</p> : history.map((ord) => (
        <div key={ord.orderId} style={{ border: "1px solid #ccc", padding: 12, marginBottom: 10 }}>
          <strong>{ord.orderId}</strong> — {ord.date} — Total: ${ord.total} ({ord.items.length} items)
        </div>
      ))}
    </div>
  );
}

function LoginPage() {
  const [username, setUsername] = useState("");
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const handleLogin = (e) => {
    e.preventDefault();
    dispatch(login({ username }));
    navigate("/");
  };

  return (
    <form onSubmit={handleLogin} style={{ padding: 20 }}>
      <h2>Simulated Login</h2>
      <input required placeholder="Username" value={username} onChange={(e) => setUsername(e.target.value)} />
      <button type="submit">Login</button>
    </form>
  );
}

export default function App() {
  return (
    <Provider store={store}>
      <BrowserRouter>
        <Navbar />
        <Routes>
          <Route path="/" element={<ProductList />} />
          <Route path="/product/:id" element={<ProductDetail />} />
          <Route path="/cart" element={<CartPage />} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/checkout" element={<ProtectedRoute><CheckoutPage /></ProtectedRoute>} />
          <Route path="/orders" element={<ProtectedRoute><OrdersPage /></ProtectedRoute>} />
        </Routes>
      </BrowserRouter>
    </Provider>
  );
}