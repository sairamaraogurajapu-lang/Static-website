import React from "react";

function ProductList({ products, addToCart, viewDetails }) {
  return (
    <div>
      <h2>Products</h2>
      {products.map((product) => (
        <div key={product.id} style={{ border: "1px solid gray", margin: "10px", padding: "10px" }}>
          <h3>{product.name}</h3>
          <span className="rating">⭐ {p.rating}</span>
          <p>₹{product.price}</p>

          <button onClick={() => viewDetails(product)}>View</button>
          <button onClick={() => addToCart(product)}>Add to Cart</button>
        </div>
      ))}
    </div>
  );
}

export default ProductList;
