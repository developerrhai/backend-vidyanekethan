/**
 * migrate_receipt_fields.js
 * Run once:  node src/db/migrate_receipt_fields.js
 * Adds receipt-related columns to the invoices table.
 */
require("dotenv").config({ path: require("path").resolve(__dirname, "../../.env") });
const mysql = require("mysql2/promise");

const {
  DB_HOST = "localhost",
  DB_PORT = "3306",
  DB_USER = "root",
  DB_PASSWORD = "",
  DB_NAME = "institutems",
} = process.env;

async function migrate() {
  const conn = await mysql.createConnection({
    host: DB_HOST,
    port: parseInt(DB_PORT),
    user: DB_USER,
    password: DB_PASSWORD,
    database: DB_NAME,
    multipleStatements: true,
  });

  console.log("📦 Connected to MySQL");

  // Check which columns already exist on invoices
  const [columns] = await conn.query("SHOW COLUMNS FROM invoices");
  const existing = new Set(columns.map((c) => c.Field));

  const newCols = [
    { name: "receipt_number",          def: "VARCHAR(20) DEFAULT NULL" },
    { name: "offline_receipt_number",  def: "VARCHAR(50) DEFAULT NULL" },
    { name: "transaction_ref",         def: "VARCHAR(100) DEFAULT NULL" },
    { name: "remarks",                 def: "TEXT DEFAULT NULL" },
    { name: "generated_by",           def: "VARCHAR(100) DEFAULT NULL" },
    { name: "scholarship_reason",      def: "VARCHAR(255) DEFAULT NULL" },
  ];

  for (const col of newCols) {
    if (!existing.has(col.name)) {
      await conn.query(`ALTER TABLE invoices ADD COLUMN \`${col.name}\` ${col.def}`);
      console.log(`➕ Added column '${col.name}' to invoices`);
    } else {
      console.log(`⏭️  Column '${col.name}' already exists`);
    }
  }

  // Expand transaction_type from ENUM to VARCHAR so we can support
  // Cash, UPI, Card, Bank Transfer, Cheque without ENUM constraints
  const txCol = columns.find((c) => c.Field === "transaction_type");
  if (txCol && txCol.Type.startsWith("enum")) {
    await conn.query(
      "ALTER TABLE invoices MODIFY COLUMN transaction_type VARCHAR(50) NOT NULL DEFAULT 'Cash'"
    );
    console.log("🔄 Changed transaction_type from ENUM to VARCHAR(50)");
  } else {
    console.log("⏭️  transaction_type is already VARCHAR or doesn't exist");
  }

  await conn.end();
  console.log("\n🎉 Receipt fields migration complete!\n");
}

migrate().catch((err) => {
  console.error("❌ Migration failed:", err.message);
  process.exit(1);
});
