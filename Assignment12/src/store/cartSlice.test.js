import { describe, it, expect } from "vitest";
import cartReducer, { addToCart, applyDiscount, selectCartTotals } from "./cartSlice";

describe("cartSlice & totals selector", () => {
  it("calculates subtotal, discount, tax, and final total accurately", () => {
    let state = cartReducer(undefined, addToCart({ id: 1, title: "Watch", price: 100 }));
    state = cartReducer(state, addToCart({ id: 1, title: "Watch", price: 100 }));
    state = cartReducer(state, applyDiscount("SAVE10"));

    const totals = selectCartTotals({ cart: state });
    expect(totals.subtotal).toBe(200);
    expect(totals.discount).toBe(20);
    expect(totals.tax).toBe(14.4); // 8% of 180
    expect(totals.finalTotal).toBe(194.4);
  });
});