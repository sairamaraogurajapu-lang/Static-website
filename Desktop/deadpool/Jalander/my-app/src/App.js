import React, { useState, useMemo } from "react";
import "./App.css";

// PRODUCTS
const PRODUCTS = [
  { id: 1, name: "Classic T-Shirt", price: 25, category: "Apparel", rating: 4.3, desc: "100% Cotton", image: "/T-shirt.jpg" },
  { id: 2, name: "Running Shoes", price: 80, category: "Footwear", rating: 4.2, desc: "Built for speed", image: "/shoe.jpg" },
  { id: 3, name: "Leather Wallet", price: 45, category: "Accessories", rating: 4.4, desc: "Genuine leather", image: "/wallet.jpg" },
  { id: 4, name: "Designer Sunglasses", price: 120, category: "Accessories", rating: 4.5, desc: "UV protection", image: "/sunglasses.jpg" },
  { id: 5, name: "Earphones", price: 290, category: "Electronics", rating: 4.6, desc: "Dolby Atmos", image: "/earbuds.jpg" },
  { id: 6, name: "Lenovo Laptop", price: 320, category: "Electronics", rating: 4.7, desc: "Powerful laptop", image: "/lenovo.jpg" },
  { id: 7, name: "Pressure Cooker", price: 123, category: "Cookware", rating: 4.5, desc: "Fast cooking", image: "/cooker.jpg" },
  { id: 8, name: "Colgate", price: 234, category: "Grooming", rating: 4.6, desc: "Toothpaste", image: "/colgate.jpg" },
  { id: 9, name: "Comb", price: 101, category: "Grooming", rating: 4.8, desc: "Hair styling", image: "/comb.jpg" },
  { id: 10, name: "Cap", price: 222, category: "Fashion", rating: 4.9, desc: "Stylish cap", image: "/Cap.jpg" },
];

export default function ShopApp() {
  const [view, setView] = useState("list");
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [cart, setCart] = useState([]);

  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("All");

  // ✅ FIXED (no default 0)
  const [minPrice, setMinPrice] = useState("");
  const [maxPrice, setMaxPrice] = useState("");

  // ⭐ Reviews
  const [reviews, setReviews] = useState({});
  const [reviewText, setReviewText] = useState("");
  const [sentiment, setSentiment] = useState("");

  // STORE BUTTON
  const goToStore = () => {
    setView("list");
    setSearch("");
    setCategory("All");
    setMinPrice("");
    setMaxPrice("");
  };

  // FILTER
  const filteredProducts = useMemo(() => {
    return PRODUCTS.filter((p) => {
      const matchesSearch = p.name.toLowerCase().includes(search.toLowerCase());
      const matchesCat = category === "All" || p.category === category;

      const min = minPrice === "" ? 0 : Number(minPrice);
      const max = maxPrice === "" ? Infinity : Number(maxPrice);

      const matchesPrice = p.price >= min && p.price <= max;

      return matchesSearch && matchesCat && matchesPrice;
    });
  }, [search, category, minPrice, maxPrice]);

  // CART
  const addToCart = (product) => {
    setCart([...cart, product]);
    alert(`${product.name} added to cart!`);
  };

  const cartTotal = cart.reduce((sum, item) => sum + item.price, 0);

  const showDetails = (product) => {
    setSelectedProduct(product);
    setView("details");
    setSentiment("");
    setReviewText("");
  };

  // 😊 SENTIMENT
  const analyzeSentiment = (text) => {
    const positiveWords = ["good", "great", "excellent", "amazing", "love"];
    const negativeWords = ["bad", "worst", "poor", "hate"];

    let score = 0;

    positiveWords.forEach((word) => {
      if (text.toLowerCase().includes(word)) score++;
    });

    negativeWords.forEach((word) => {
      if (text.toLowerCase().includes(word)) score--;
    });

    if (score > 0) return "😊 Positive";
    if (score < 0) return "😡 Negative";
    return "😐 Neutral";
  };

  // SUBMIT REVIEW
  const submitReview = () => {
    if (!reviewText.trim()) return;

    const result = analyzeSentiment(reviewText);
    const productId = selectedProduct.id;

    const newReview = {
      text: reviewText,
      sentiment: result,
    };

    setReviews({
      ...reviews,
      [productId]: [...(reviews[productId] || []), newReview],
    });

    setSentiment(result);
    setReviewText("");
  };

  return (
    <div className="app">

      {/* NAVBAR */}
      <nav className="navbar">
        <button onClick={goToStore}>Store</button>
        <button onClick={() => setView("cart")}>
          Cart ({cart.length})
        </button>
      </nav>

      {/* PRODUCT LIST */}
      {view === "list" && (
        <div className="main-layout">

          {/* SIDEBAR */}
          <div className="sidebar">
            <h3>Filters</h3>

            <label>Category</label>
            <select onChange={(e) => setCategory(e.target.value)}>
              <option value="All">All</option>
              <option value="Apparel">Apparel</option>
              <option value="Footwear">Footwear</option>
              <option value="Accessories">Accessories</option>
              <option value="Electronics">Electronics</option>
              <option value="Grooming">Grooming</option>
            </select>

            <label>Min Price</label>
            <input
              type="number"
              placeholder="Min price"
              value={minPrice}
              onChange={(e) => setMinPrice(e.target.value)}
            />

            <label>Max Price</label>
            <input
              type="number"
              placeholder="Max price"
              value={maxPrice}
              onChange={(e) => setMaxPrice(e.target.value)}
            />
          </div>

          {/* PRODUCTS */}
          <div className="products-section">

            <div className="banner">
              <h1>Welcome to Store</h1>
            </div>

            <input
              className="search"
              placeholder="Search products..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />

            <div className="grid">
              {filteredProducts.map((p) => (
                <div className="card" key={p.id}>
                  <img src={p.image} alt={p.name} />
                  <h3>{p.name}</h3>
                  <span>⭐ {p.rating}</span>
                  <p>${p.price}</p>

                  <div className="buttons">
                    <button onClick={() => showDetails(p)} className="view">
                      View details
                    </button>

                    <button onClick={() => addToCart(p)} className="cart-add">
                      Add to cart
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* DETAILS */}
      {view === "details" && selectedProduct && (
        <div className="details">
          <button onClick={goToStore}>← Back</button>

          <h2>{selectedProduct.name}</h2>
          <img src={selectedProduct.image} alt={selectedProduct.name} />
          <p>⭐ {selectedProduct.rating}</p>
          <p>{selectedProduct.desc}</p>
          <p>${selectedProduct.price}</p>

          <button onClick={() => addToCart(selectedProduct)}>Add</button>

          {/* ⭐ REVIEW SECTION */}
          <div className="review-box">
            <h3>Write a Review</h3>

            <textarea
              placeholder="Write your review..."
              value={reviewText}
              onChange={(e) => setReviewText(e.target.value)}
            />

            <button onClick={submitReview}>Submit Review</button>

            {sentiment && <p>Sentiment: {sentiment}</p>}

            <h3>All Reviews</h3>

            {(reviews[selectedProduct.id] || []).map((r, i) => (
              <div key={i} className="review-item">
                <p>{r.text}</p>
                <span>{r.sentiment}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* CART */}
      {view === "cart" && (
        <div className="cart">
          <h2>Cart</h2>

          {cart.map((item, i) => (
            <p key={i}>{item.name} - ${item.price}</p>
          ))}

          <h3>Total: ${cartTotal}</h3>

          <button onClick={goToStore}>Continue Shopping</button>
        </div>
      )}
    </div>
  );
}