function addToCart(name, price) {
  let cart = JSON.parse(localStorage.getItem("cart")) || [];
  cart.push({ name, price });
  localStorage.setItem("cart", JSON.stringify(cart));
  alert("Added to cart!");
}

window.onload = function () {
  if (document.getElementById("cartItems")) {
    let cart = JSON.parse(localStorage.getItem("cart")) || [];
    let html = "";

    cart.forEach((item, i) => {
      html += `<div class="cart-item">${item.name} - ₹${item.price}</div>`;
    });

    if (cart.length === 0) {
      html = "<p>Your cart is empty</p>";
    }

    document.getElementById("cartItems").innerHTML = html;
  }
};

function checkout() {
  alert("Order placed successfully!");
  localStorage.removeItem("cart");
  window.location.href = "main.html";
}
