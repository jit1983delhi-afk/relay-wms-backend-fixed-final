// app.js
import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import multer from "multer";
import fs from "fs";
import path from "path";

import productRoutes from "./routes/products.js";
import inventoryRoutes from "./routes/inventory.js";
import stockRoutes from "./routes/stock.js";
import authRoutes from "./routes/auth.js";
import adminRoutes from "./routes/admin.js";
import changePasswordRoutes from "./routes/changePasswordRoutes.js";

dotenv.config();

const app = express();
app.use(cors());
app.use(express.json({ limit: "20mb" }));
app.use(express.urlencoded({ extended: true }));

// ✅ Mount main routes
app.use("/api/products", productRoutes);
app.use("/api/inventory", inventoryRoutes);
app.use("/api/stock", stockRoutes);
app.use("/api/auth", authRoutes);
app.use("/api/admin", adminRoutes);
app.use("/api/users", changePasswordRoutes);

// ✅ Directories setup
const __dirname = path.resolve();
const podDir = path.join(__dirname, "public", "POD");
if (!fs.existsSync(podDir)) fs.mkdirSync(podDir, { recursive: true });

// ✅ Multer storage configuration
const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, podDir);
  },
  filename: function (req, file, cb) {
    const safeName = file.originalname.replace(/\s+/g, "_");
    const uniqueName = `${Date.now()}-${safeName}`;
    cb(null, uniqueName);
  },
});
const upload = multer({ storage });

// ✅ POD Upload API
app.post("/upload-pod", upload.single("file"), (req, res) => {
  try {
    if (!req.file)
      return res.status(400).json({ success: false, message: "No file uploaded" });

    const filePath = `/POD/${req.file.filename}`;
    const fullUrl = `${req.protocol}://${req.get("host")}${filePath}`;
    console.log("📦 POD Uploaded:", fullUrl);

    res.json({
      success: true,
      fileUrl: fullUrl,
      path: filePath,
      fileName: req.file.filename,
    });
  } catch (err) {
    console.error("❌ POD Upload Error:", err);
    res.status(500).json({ success: false, message: "Upload failed" });
  }
});

// ✅ Serve static PODs publicly
app.use("/POD", express.static(podDir));

// ✅ Health Check
app.get("/", (req, res) => {
  res.send("✅ Relay WMS Backend running successfully!");
});

export default app;
