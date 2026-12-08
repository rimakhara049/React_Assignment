import { createSlice, createAsyncThunk, createEntityAdapter, createSelector } from "@reduxjs/toolkit";

const FALLBACK_PRODUCTS = [
  { id: 1, title: "Fjallraven Backpack", price: 109.95, category: "men's clothing", description: "Durable everyday backpack.", image: "https://placehold.co/300x300?text=Backpack" },
  { id: 2, title: "Mens Casual Slim Fit T-Shirt", price: 22.3, category: "men's clothing", description: "Comfortable cotton tee.", image: "https://placehold.co/300x300?text=T-Shirt" },
  { id: 3, title: "Gold Plated Bracelet", price: 168.0, category: "jewelery", description: "Classic chain bracelet.", image: "https://placehold.co/300x300?text=Bracelet" },
  { id: 4, title: "WD 2TB External Hard Drive", price: 64.0, category: "electronics", description: "USB 3.0 fast portable storage.", image: "https://placehold.co/300x300?text=Hard+Drive" },
  { id: 5, title: "Samsung 49-Inch Curved Monitor", price: 999.99, category: "electronics", description: "Super ultrawide QLED gaming monitor.", image: "https://placehold.co/300x300?text=Monitor" },
  { id: 6, title: "Women's Winter Fleece Jacket", price: 56.99, category: "women's clothing", description: "Warm 3-in-1 winter coat.", image: "https://placehold.co/300x300?text=Jacket" },
];

export const fetchProducts = createAsyncThunk("products/fetchProducts", async () => {
  try {
    const res = await fetch("https://dummyjson.com/products?limit=20");
    if (!res.ok) throw new Error("API unavailable");
    const data = await res.json();

    const categoryMap = {
      smartphones: "electronics",
      laptops: "electronics",
      fragrances: "jewelery",
      skincare: "jewelery",
      groceries: "women's clothing",
      "home-decoration": "men's clothing",
    };

    return data.products.map((item) => ({
      id: item.id,
      title: item.title,
      price: item.price,
      description: item.description,
      category: categoryMap[item.category] || "electronics",
      image: item.thumbnail,
    }));
  } catch {
    return FALLBACK_PRODUCTS;
  }
});

const productsAdapter = createEntityAdapter();

const productsSlice = createSlice({
  name: "products",
  initialState: productsAdapter.getInitialState({
    status: "idle",
    error: null,
    searchQuery: "",
    selectedCategory: "all",
    sortBy: "default",
  }),
  reducers: {
    setSearchQuery: (state, action) => { state.searchQuery = action.payload; },
    setSelectedCategory: (state, action) => { state.selectedCategory = action.payload; },
    setSortBy: (state, action) => { state.sortBy = action.payload; },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchProducts.pending, (state) => { state.status = "loading"; state.error = null; })
      .addCase(fetchProducts.fulfilled, (state, action) => {
        state.status = "succeeded";
        productsAdapter.setAll(state, action.payload);
      })
      .addCase(fetchProducts.rejected, (state, action) => {
        state.status = "failed";
        state.error = action.payload;
      });
  },
});

export const { setSearchQuery, setSelectedCategory, setSortBy } = productsSlice.actions;

export const { selectAll: selectAllProducts, selectById: selectProductById } = productsAdapter.getSelectors(
  (state) => state.products
);

export const selectFilteredProducts = createSelector(
  [
    selectAllProducts,
    (state) => state.products.searchQuery,
    (state) => state.products.selectedCategory,
    (state) => state.products.sortBy,
  ],
  (products, searchQuery, selectedCategory, sortBy) => {
    let result = products.filter((p) => {
      const matchesCategory = selectedCategory === "all" || p.category === selectedCategory;
      const matchesSearch = p.title.toLowerCase().includes(searchQuery.toLowerCase());
      return matchesCategory && matchesSearch;
    });

    if (sortBy === "price-asc") result = [...result].sort((a, b) => a.price - b.price);
    if (sortBy === "price-desc") result = [...result].sort((a, b) => b.price - a.price);
    return result;
  }
);

export default productsSlice.reducer;