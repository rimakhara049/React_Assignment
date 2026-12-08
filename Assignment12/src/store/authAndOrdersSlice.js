import { createSlice } from "@reduxjs/toolkit";

const savedUser = JSON.parse(localStorage.getItem("rtk_ecom_user") || "null");

export const authSlice = createSlice({
  name: "auth",
  initialState: { user: savedUser, isAuthenticated: Boolean(savedUser) },
  reducers: {
    login: (state, action) => {
      state.user = { name: action.payload.username, token: "mock-jwt-token-2026" };
      state.isAuthenticated = true;
      localStorage.setItem("rtk_ecom_user", JSON.stringify(state.user));
    },
    logout: (state) => {
      state.user = null;
      state.isAuthenticated = false;
      localStorage.removeItem("rtk_ecom_user");
    },
  },
});

export const ordersSlice = createSlice({
  name: "orders",
  initialState: { history: [] },
  reducers: {
    placeOrder: (state, action) => {
      state.history.unshift({
        orderId: `ORD-${Date.now()}`,
        date: new Date().toLocaleString(),
        ...action.payload,
      });
    },
  },
});

export const { login, logout } = authSlice.actions;
export const { placeOrder } = ordersSlice.actions;