const reloadBtn = document.getElementById("reloadBtn");
const ordersBody = document.getElementById("ordersBody");
const ordersStatus = document.getElementById("ordersStatus");

function renderOrders(rows) {
  ordersBody.innerHTML = "";

  if (!rows.length) {
    ordersBody.innerHTML = "<tr><td colspan='6'>No orders yet.</td></tr>";
    return;
  }

  rows.forEach((order) => {
    const tr = document.createElement("tr");
    const itemCount = order.items.reduce((sum, item) => sum + item.quantity, 0);

    tr.innerHTML = `
      <td>${order.id}</td>
      <td>${order.customerName}</td>
      <td>${order.customerEmail}</td>
      <td>$${order.total}</td>
      <td>${itemCount}</td>
      <td>${new Date(order.createdAt).toLocaleString()}</td>
    `;

    ordersBody.appendChild(tr);
  });
}

async function loadOrders() {
  ordersStatus.textContent = "Loading...";

  try {
    const response = await fetch("/api/orders");
    const data = await response.json();

    if (!response.ok) {
      ordersStatus.textContent = data.error || "Failed to fetch orders.";
      ordersStatus.classList.add("error");
      return;
    }

    ordersStatus.textContent = `Loaded ${data.data.length} orders.`;
    ordersStatus.classList.remove("error");
    renderOrders(data.data || []);
  } catch (error) {
    ordersStatus.textContent = "Server connection failed.";
    ordersStatus.classList.add("error");
  }
}

reloadBtn.addEventListener("click", loadOrders);
loadOrders();
