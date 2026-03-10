const productGrid = document.getElementById("productGrid");
const cartList = document.getElementById("cartList");
const totalAmount = document.getElementById("totalAmount");
const checkoutForm = document.getElementById("checkoutForm");
const statusText = document.getElementById("status");

const cart = new Map();
let products = [];

function setStatus(message, isError = false) {
  statusText.textContent = message;
  statusText.classList.toggle("error", isError);
}

function renderProducts() {
  productGrid.innerHTML = "";

  products.forEach((product) => {
    const card = document.createElement("article");
    card.className = "card";
    card.innerHTML = `
      <img src="${product.image}" alt="${product.name}">
      <h3>${product.name}</h3>
      <p>${product.description}</p>
      <p class="price">$${product.price}</p>
      <button data-id="${product.id}">Add to Cart</button>
    `;

    card.querySelector("button").addEventListener("click", () => {
      const existing = cart.get(product.id) || { ...product, quantity: 0 };
      existing.quantity += 1;
      cart.set(product.id, existing);
      renderCart();
    });

    productGrid.appendChild(card);
  });
}

function renderCart() {
  cartList.innerHTML = "";
  let total = 0;

  for (const item of cart.values()) {
    const li = document.createElement("li");
    const line = item.price * item.quantity;
    total += line;

    li.innerHTML = `
      <span>${item.name} x ${item.quantity}</span>
      <div>
        <strong>$${line}</strong>
        <button data-remove="${item.id}">Remove</button>
      </div>
    `;

    li.querySelector("button").addEventListener("click", () => {
      cart.delete(item.id);
      renderCart();
    });

    cartList.appendChild(li);
  }

  totalAmount.textContent = total.toFixed(2);
}

async function loadProducts() {
  const response = await fetch("/api/products");
  const data = await response.json();
  products = data.data || [];
  renderProducts();
}

checkoutForm.addEventListener("submit", async (event) => {
  event.preventDefault();

  if (!cart.size) {
    setStatus("Add at least one product before checkout.", true);
    return;
  }

  const customerName = document.getElementById("customerName").value.trim();
  const customerEmail = document.getElementById("customerEmail").value.trim();

  const payload = {
    customerName,
    customerEmail,
    items: Array.from(cart.values()).map((item) => ({
      productId: item.id,
      quantity: item.quantity
    }))
  };

  try {
    const response = await fetch("/api/orders", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload)
    });

    const data = await response.json();
    if (!response.ok) {
      setStatus(data.error || "Order failed.", true);
      return;
    }

    setStatus(`Order #${data.orderId} placed. Total: $${data.total}`);
    cart.clear();
    checkoutForm.reset();
    renderCart();
  } catch (error) {
    setStatus("Unable to connect to server.", true);
  }
});

loadProducts().catch(() => setStatus("Failed to load products.", true));
