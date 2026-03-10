const express = require("express");
const fs = require("fs");
const path = require("path");

const app = express();
const PORT = process.env.PORT || 3001;

const dataDir = path.join(__dirname, "data");
const productsFile = path.join(dataDir, "products.json");
const ordersFile = path.join(dataDir, "orders.json");

app.use(express.json());
app.use(express.static(__dirname));

function readJson(filePath) {
  return JSON.parse(fs.readFileSync(filePath, "utf8"));
}

function writeJson(filePath, data) {
  fs.writeFileSync(filePath, JSON.stringify(data, null, 2));
}

app.get("/api/health", (_req, res) => {
  res.json({ status: "ok", service: "mini-store" });
});

app.get("/api/products", (_req, res) => {
  const products = readJson(productsFile);
  res.json({ success: true, data: products });
});

app.post("/api/orders", (req, res) => {
  const { customerName, customerEmail, items } = req.body || {};

  if (!customerName || !customerEmail || !Array.isArray(items) || !items.length) {
    return res.status(400).json({ error: "customerName, customerEmail, and items are required." });
  }

  const products = readJson(productsFile);
  const mapById = new Map(products.map((p) => [p.id, p]));

  let total = 0;
  const normalizedItems = [];

  for (const item of items) {
    const product = mapById.get(Number(item.productId));
    const quantity = Number(item.quantity);

    if (!product || !Number.isInteger(quantity) || quantity <= 0) {
      return res.status(400).json({ error: "Invalid product/quantity in items." });
    }

    const lineTotal = product.price * quantity;
    total += lineTotal;

    normalizedItems.push({
      productId: product.id,
      name: product.name,
      unitPrice: product.price,
      quantity,
      lineTotal
    });
  }

  const orders = readJson(ordersFile);
  const nextId = orders.length ? orders[orders.length - 1].id + 1 : 1;

  const order = {
    id: nextId,
    customerName: customerName.toString().trim(),
    customerEmail: customerEmail.toString().trim().toLowerCase(),
    items: normalizedItems,
    total,
    createdAt: new Date().toISOString()
  };

  orders.push(order);
  writeJson(ordersFile, orders);

  return res.status(201).json({ success: true, orderId: order.id, total: order.total });
});

app.get("/api/orders", (_req, res) => {
  const orders = readJson(ordersFile);
  res.json({ success: true, data: orders.slice(-50).reverse() });
});

app.listen(PORT, () => {
  console.log(`Project2 running at http://localhost:${PORT}`);
});
