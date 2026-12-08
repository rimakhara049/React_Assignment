import { configureStore } from "@reduxjs/toolkit";
import productsReducer from "./productsSlice";
import cartReducer from "./cartSlice";
import { authSlice, ordersSlice } from "./authAndOrdersSlice";

// Custom Analytics & Logging Middleware
const analyticsLoggerMiddleware = (store) => (next) => (action) => {
  console.log(`[Analytics] Action Dispatched: ${action.type}`, action.payload || "");
  const result = next(action);
  if (action.type.startsWith("cart/")) {
    localStorage.setItem("rtk_ecom_cart", JSON.stringify(store.getState().cart.items));
  }
  return result;
};

export const store = configureStore({
  reducer: {
    products: productsReducer,
    cart: cartReducer,
    auth: authSlice.reducer,
    orders: ordersSlice.reducer,
  },
  middleware: (getDefaultMiddleware) => getDefaultMiddleware().concat(analyticsLoggerMiddleware),
});