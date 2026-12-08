import { createSlice, createSelector } from "@reduxjs/toolkit";

const loadCart = () => {
  try {
    const saved = localStorage.getItem("rtk_ecom_cart");
    return saved ? JSON.parse(saved) : [];
  } catch {
    return [];
  }
};

const cartSlice = createSlice({
  name: "cart",
  initialState: {
    items: loadCart(),
    discountCode: "",
  },
  reducers: {
    addToCart: (state, action) => {
      const existing = state.items.find((i) => i.id === action.payload.id);
      if (existing) existing.quantity += 1;
      else state.items.push({ ...action.payload, quantity: 1 });
    },
    updateQuantity: (state, action) => {
      const { id, quantity } = action.payload;
      if (quantity <= 0) state.items = state.items.filter((i) => i.id !== id);
      else {
        const item = state.items.find((i) => i.id === id);
        if (item) item.quantity = quantity;
      }
    },
    applyDiscount: (state, action) => {
      state.discountCode = action.payload.trim().toUpperCase();
    },
    clearCart: (state) => {
      state.items = [];
      state.discountCode = "";
    },
  },
});

export const { addToCart, updateQuantity, applyDiscount, clearCart } = cartSlice.actions;

export const selectCartTotals = createSelector(
  [(state) => state.cart.items, (state) => state.cart.discountCode],
  (items, discountCode) => {
    const subtotal = items.reduce((sum, item) => sum + item.price * item.quantity, 0);
    const discountRate = discountCode === "SAVE10" ? 0.1 : 0;
    const discount = subtotal * discountRate;
    const taxable = subtotal - discount;
    const tax = taxable * 0.08; // 8% tax
    const finalTotal = taxable + tax;
    return {
      subtotal: Number(subtotal.toFixed(2)),
      discount: Number(discount.toFixed(2)),
      tax: Number(tax.toFixed(2)),
      finalTotal: Number(finalTotal.toFixed(2)),
    };
  }
);

export default cartSlice.reducer;