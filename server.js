// -------------------------------------------------------
// Relay WMS Backend – FINAL FIXED SERVER.JS
// -------------------------------------------------------

import express from "express";
import fs from "fs";
import path from "path";
import cors from "cors";
import morgan from "morgan";
import multer from "multer";

const app = express();
app.use(express.json({ limit: "20mb" }));
app.use(cors());
app.use(morgan("dev"));   // log incoming requests (useful while debugging)

// -------- DATA PATHS --------
const DATA_FOLDER = path.join(process.cwd(), "data");
const PARENTS_FILE = path.join(DATA_FOLDER, "parents.json");
const FLAT_FILE = path.join(DATA_FOLDER, "flattened.json");
const ENTRIES_FILE = path.join(DATA_FOLDER, "entries.json");

// ensure directories/files exist
if (!fs.existsSync(DATA_FOLDER)) fs.mkdirSync(DATA_FOLDER);
if (!fs.existsSync(PARENTS_FILE)) fs.writeFileSync(PARENTS_FILE, "[]");
if (!fs.existsSync(FLAT_FILE)) fs.writeFileSync(FLAT_FILE, "[]");
if (!fs.existsSync(ENTRIES_FILE)) fs.writeFileSync(ENTRIES_FILE, "[]");

// -------- POD UPLOAD --------
const uploadFolder = path.join(DATA_FOLDER, "pod");
if (!fs.existsSync(uploadFolder)) fs.mkdirSync(uploadFolder);

const storage = multer.diskStorage({
  destination: uploadFolder,
  filename: function (req, file, cb) {
    const safeName = Date.now() + "_" + file.originalname.replace(/\s+/g, "_");
    cb(null, safeName);
  },
});

const upload = multer({ storage });

// -------------------------------------------------------
// UPLOAD POD
// -------------------------------------------------------
app.post("/upload-pod", upload.single("pod"), (req, res) => {
  try {
    if (!req.file) return res.status(400).json({ error: "No file uploaded" });

    return res.json({
      fileName: req.file.filename,
      url: "/pod/" + req.file.filename,
    });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: "Upload failed" });
  }
});

// serve pod files
app.use("/pod", express.static(uploadFolder));

// -------------------------------------------------------
// SAVE ENTRY (IN or OUT)
// -------------------------------------------------------
app.post("/api/save-entry", async (req, res) => {
  try {
    const parent = req.body;

    // ----------------------
    // Save parent record
    // ----------------------
    let parents = JSON.parse(fs.readFileSync(PARENTS_FILE));
    parents.unshift(parent);
    fs.writeFileSync(PARENTS_FILE, JSON.stringify(parents, null, 2));

    // ----------------------
    // Flatten lines
    // ----------------------
    let flat = JSON.parse(fs.readFileSync(FLAT_FILE));

    const parentMeta = {
      ParentSavedAtISO: parent.SavedAtISO,
      Timestamp: parent.Timestamp,
      Warehouse: parent.Warehouse,
      EntryType: parent.EntryType,
      PO_Number: parent.PO_Number || "",
      GRN_Number: parent.GRN_Number || "",
      ReceivedBy: parent.ReceivedBy || "",
      InvoiceNumber: parent.InvoiceNumber || "",
      InvoiceDate: parent.InvoiceDate || "",
      StockSourceType: parent.StockSourceType || "",

      SalesPlatform: parent.SalesPlatform || "",
      OrderID: parent.OrderID || "",
      OrderDate: parent.OrderDate || "",
      CustomerNameOut: parent.CustomerNameOut || "",
      DeliveredCity: parent.DeliveredCity || "",
      PinCodeOut: parent.PinCodeOut || "",
      OutwardDate: parent.OutwardDate || "",
      DeliveryBy: parent.DeliveryBy || "",
      DeliveryByOther: parent.DeliveryByOther || "",
      DispatchRemarks: parent.DispatchRemarks || "",

      POD_FileName: parent.POD_FileName || "",
      POD_ServerURL: parent.POD_ServerURL || "",
      POD_DataURL: parent.POD_DataURL || "",
    };

    parent.ProductLines.forEach((ln) => {
      flat.unshift({
        ...parentMeta,
        productCode: ln.productCode,
        brand: ln.brand,
        category: ln.category,
        StockCategory: ln.StockCategory,
        Quantity: Number(ln.Quantity),
        StockType: ln.StockType,
      });
    });

    fs.writeFileSync(FLAT_FILE, JSON.stringify(flat, null, 2));
    return res.json({ success: true });
  } catch (err) {
    console.error("SAVE ERROR:", err);
    return res.status(500).json({ error: "Save failed" });
  }
});

// -------------------------------------------------------
// DELETE ENTRY (PARENT + FLAT CHILDREN)
// -------------------------------------------------------
app.delete("/api/parent/:id", (req, res) => {
  try {
    const id = req.params.id;

    let parents = JSON.parse(fs.readFileSync(PARENTS_FILE));
    let flat = JSON.parse(fs.readFileSync(FLAT_FILE));

    parents = parents.filter((p) => p.SavedAtISO !== id);
    flat = flat.filter((r) => r.ParentSavedAtISO !== id);

    fs.writeFileSync(PARENTS_FILE, JSON.stringify(parents, null, 2));
    fs.writeFileSync(FLAT_FILE, JSON.stringify(flat, null, 2));

    return res.json({ success: true });
  } catch (err) {
    console.error("DELETE ERROR:", err);
    return res.status(500).json({ error: "Delete failed" });
  }
});

// -------------------------------------------------------
// GET ALL PARENTS
// -------------------------------------------------------
app.get("/api/parents", (req, res) => {
  try {
    const parents = JSON.parse(fs.readFileSync(PARENTS_FILE));
    return res.json(parents);
  } catch {
    return res.json([]);
  }
});

// -------------------------------------------------------
// GET FLATTENED
// -------------------------------------------------------
app.get("/api/flattened", (req, res) => {
  try {
    const flat = JSON.parse(fs.readFileSync(FLAT_FILE));
    return res.json(flat);
  } catch {
    return res.json([]);
  }
});

// -------------------------------------------------------
// STOCK SUMMARY (REPORT PAGE) — FINAL FIXED
// -------------------------------------------------------
app.get("/api/stock-summary", (req, res) => {
  try {
    const warehouse = req.query.warehouse || "";
    const start = req.query.start || "1900-01-01";
    const end = req.query.end || "2999-12-31";
    const search = (req.query.search || "").toLowerCase();

    if (!fs.existsSync(FLAT_FILE)) return res.json({ summary: [] });

    let rows = JSON.parse(fs.readFileSync(FLAT_FILE));

    // filter
    rows = rows.filter((r) => r.Warehouse === warehouse);

    rows = rows.filter((r) => {
      const t = new Date(r.Timestamp);
      return t >= new Date(start) && t <= new Date(end);
    });

    if (search) {
      rows = rows.filter(
        (r) =>
          r.productCode.toLowerCase().includes(search) ||
          (r.brand || "").toLowerCase().includes(search) ||
          (r.category || "").toLowerCase().includes(search)
      );
    }

    // group
    const grouped = {};

    rows.forEach((r) => {
      const key = r.productCode;

      if (!grouped[key]) {
        grouped[key] = {
          productCode: r.productCode,
          Brand: r.brand,
          Category: r.category,
          TotalIn: 0,
          TotalOut: 0,
          InHand: 0,
          Fresh: 0,
          BoxDamage: 0,
          MaterialDamage: 0,
          WrongProduct: 0,
          Reject: 0,
        };
      }

      const g = grouped[key];
      const qty = Number(r.Quantity || 0);

      if (r.StockType === "IN") g.TotalIn += qty;
      if (r.StockType === "OUT") g.TotalOut += qty;

      g.InHand = g.TotalIn - g.TotalOut;

      if (r.StockCategory === "A") g.Fresh += qty;
      if (r.StockCategory === "B") g.BoxDamage += qty;
      if (r.StockCategory === "C") g.MaterialDamage += qty;
      if (r.StockCategory === "D") g.WrongProduct += qty;
      if (r.StockCategory === "E") g.Reject += qty;
    });

    return res.json({ summary: Object.values(grouped) });
  } catch (err) {
    console.error("SUMMARY ERROR:", err);
    return res.json({ summary: [] });
  }
});

// -------------------------------------------------------
// START SERVER
// -------------------------------------------------------
const PORT = process.env.PORT || 10000;

app.listen(PORT, "0.0.0.0", () => {
  console.log(`Relay WMS Backend running on port ${PORT}`);
  console.log(`BASE_URL: http://localhost:${PORT}`);
});

