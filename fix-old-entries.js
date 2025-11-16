import fs from "fs";
import path from "path";

const possiblePaths = [
  "./data/entries.json",
  "./src/data/entries.json",
  "./entries.json",
  "./src/components/entries.json",
  "./src/components/Relay_stock_data_embedded.json"
];

let targetFile = null;

for (const p of possiblePaths) {
  if (fs.existsSync(p)) {
    targetFile = p;
    break;
  }
}

if (!targetFile) {
  console.error("❌ entries.json not found in known locations!");
  process.exit(1);
}

console.log(`🔍 Found entries file at: ${targetFile}`);

let entries = JSON.parse(fs.readFileSync(targetFile, "utf8"));

entries = entries.map((entry) => {
  if (!entry.Warehouse) entry.Warehouse = "Kolkata";
  if (!entry.SavedAtISO) {
    const parsed = new Date(entry.Timestamp);
    entry.SavedAtISO = !isNaN(parsed)
      ? parsed.toISOString()
      : new Date().toISOString();
  }
  entry.StockType = (entry.StockType || entry.Type || "IN").toUpperCase();
  entry.Brand = entry.Brand?.trim() || "Unknown";
  entry.Product = entry.Product?.trim() || entry.ProductCode || "Unnamed";
  return entry;
});

fs.writeFileSync(targetFile, JSON.stringify(entries, null, 2));
console.log(`✅ Fixed ${entries.length} entries successfully!`);
