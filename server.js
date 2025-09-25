// server.js
// Run: npm init -y && npm install express multer xlsx cors
// Start: node server.js

const express = require("express");
const multer = require("multer");
const XLSX = require("xlsx");
const cors = require("cors");

const app = express();

// Configure CORS for React dev server
app.use(
  cors({
    origin: "http://localhost:3000",
    methods: ["GET", "POST", "OPTIONS"],
    allowedHeaders: ["Content-Type"],
  })
);

// Express 5: use a valid catch-all instead of '*' to handle preflight if needed
app.options("/{*splat}", (req, res) => {
  res.header("Access-Control-Allow-Origin", "http://localhost:3000");
  res.header("Access-Control-Allow-Methods", "GET,POST,OPTIONS");
  res.header("Access-Control-Allow-Headers", "Content-Type");
  res.sendStatus(200);
}); // Works on v5; legacy '*' would crash with path-to-regexp error. [web:40][web:38]

// File upload
const upload = multer({ storage: multer.memoryStorage() });

// Health check
app.get("/health", (req, res) => res.json({ ok: true })); // [web:40]

// Upload endpoint
app.post("/upload", upload.single("file"), (req, res) => {
  try {
    if (!req.file) {
      return res
        .status(400)
        .json({ success: false, message: "No file uploaded" });
    }
    const wb = XLSX.read(req.file.buffer, { type: "buffer" });
    const sheetName = wb.SheetNames[0];
    const sheet = wb.Sheets[sheetName];
    const rows = XLSX.utils.sheet_to_json(sheet);

    // Normalize keys to support headers like Name, Address, City, Quantity, Price, Total
    const data = rows.map((r) => ({
      Name: r.Name ?? r.name ?? "",
      Address: r.Address ?? r.address ?? "",
      City: r.City ?? r.city ?? "",
      Quantity: Number(r.Quantity ?? r.quantity ?? 0),
      Price: Number(r.Price ?? r.price ?? 0),
      Total: Number(
        r.Total ??
          r.total ??
          Number(r.Quantity ?? r.quantity ?? 0) *
            Number(r.Price ?? r.price ?? 0)
      ),
    }));

    res.json({ success: true, data });
  } catch (e) {
    console.error(e);
    res.status(500).json({ success: false, message: e.message });
  }
});

// Start server on a port unlikely to conflict with macOS services
const PORT = process.env.PORT || 8081;
const HOST = "127.0.0.1";

const server = app
  .listen(PORT, HOST, () => {
    console.log(`Server running on http://${HOST}:${PORT}`);
  })
  .on("error", (err) => {
    // If port is in use, this will show EADDRINUSE; change port or free it
    console.error("listen error:", err);
    process.exit(1);
  });

module.exports = app;
