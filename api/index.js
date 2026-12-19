import express from "express";
import { createServer } from "node:http";
import { httpServerHandler } from "cloudflare:node";
import { env } from "cloudflare:workers";

const app = express();
app.use(express.json());

const SCHEMA_SQL = `
CREATE TABLE IF NOT EXISTS users (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  full_name TEXT NOT NULL,
  email TEXT NOT NULL UNIQUE,
  password_hash TEXT NOT NULL,
  role TEXT NOT NULL DEFAULT 'customer' CHECK (role IN ('customer', 'seller', 'admin')),
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS categories (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL UNIQUE,
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS products (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  code TEXT NOT NULL UNIQUE,
  name TEXT NOT NULL,
  category_id INTEGER NOT NULL REFERENCES categories(id),
  description TEXT NOT NULL DEFAULT '',
  image_url TEXT,
  cost_price_satang INTEGER NOT NULL CHECK (cost_price_satang >= 0),
  sale_price_satang INTEGER NOT NULL CHECK (sale_price_satang >= 0),
  stock INTEGER NOT NULL DEFAULT 0 CHECK (stock >= 0),
  low_stock INTEGER NOT NULL DEFAULT 0 CHECK (low_stock >= 0),
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS orders (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  order_no TEXT NOT NULL UNIQUE,
  user_id INTEGER REFERENCES users(id),
  buyer_name TEXT NOT NULL,
  buyer_phone TEXT NOT NULL,
  buyer_address TEXT NOT NULL,
  note TEXT,
  status TEXT NOT NULL DEFAULT 'รอตรวจสอบ' CHECK (status IN ('รอตรวจสอบ', 'กำลังดำเนินการ', 'สำเร็จ', 'ยกเลิก')),
  total_amount_satang INTEGER NOT NULL DEFAULT 0 CHECK (total_amount_satang >= 0),
  stock_deducted INTEGER NOT NULL DEFAULT 0 CHECK (stock_deducted IN (0, 1)),
  stock_restored INTEGER NOT NULL DEFAULT 0 CHECK (stock_restored IN (0, 1)),
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CHECK (stock_restored = 0 OR stock_deducted = 1)
);

CREATE TABLE IF NOT EXISTS inventory_movements (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  product_id INTEGER NOT NULL REFERENCES products(id),
  movement_type TEXT NOT NULL CHECK (movement_type IN ('in', 'out', 'order', 'return')),
  quantity INTEGER NOT NULL CHECK (quantity > 0),
  unit_cost_satang INTEGER NOT NULL DEFAULT 0 CHECK (unit_cost_satang >= 0),
  order_id INTEGER REFERENCES orders(id),
  reference TEXT,
  note TEXT,
  occurred_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  UNIQUE (order_id, product_id, movement_type),
  CHECK (movement_type NOT IN ('order', 'return') OR order_id IS NOT NULL)
);

CREATE TABLE IF NOT EXISTS addresses (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id INTEGER REFERENCES users(id),
  full_name TEXT NOT NULL,
  phone TEXT NOT NULL,
  address TEXT NOT NULL,
  note TEXT,
  is_default INTEGER NOT NULL DEFAULT 0 CHECK (is_default IN (0, 1)),
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS order_items (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  order_id INTEGER NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
  product_id INTEGER NOT NULL REFERENCES products(id),
  product_code TEXT NOT NULL,
  product_name TEXT NOT NULL,
  quantity INTEGER NOT NULL CHECK (quantity > 0),
  unit_price_satang INTEGER NOT NULL CHECK (unit_price_satang >= 0),
  line_total_satang INTEGER NOT NULL CHECK (line_total_satang >= 0),
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  UNIQUE (order_id, product_id),
  CHECK (line_total_satang = unit_price_satang * quantity)
);

CREATE TABLE IF NOT EXISTS payments (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  order_id INTEGER NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
  method TEXT NOT NULL CHECK (method IN ('cash', 'bank_transfer', 'promptpay', 'card')),
  amount_satang INTEGER NOT NULL CHECK (amount_satang >= 0),
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'paid', 'failed', 'refunded')),
  paid_at TEXT,
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS expenses (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  category TEXT NOT NULL DEFAULT 'ทั่วไป' CHECK (category IN ('ทั่วไป', 'ค่าสินค้า', 'ค่าขนส่ง', 'ค่าเช่า', 'ค่าการตลาด', 'ค่าพนักงาน', 'อื่นๆ')),
  title TEXT NOT NULL,
  amount_satang INTEGER NOT NULL CHECK (amount_satang >= 0),
  spent_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  note TEXT,
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_products_category ON products(category_id);
CREATE INDEX IF NOT EXISTS idx_inventory_product ON inventory_movements(product_id);
CREATE INDEX IF NOT EXISTS idx_inventory_order ON inventory_movements(order_id);
CREATE INDEX IF NOT EXISTS idx_addresses_user ON addresses(user_id);
CREATE INDEX IF NOT EXISTS idx_orders_user ON orders(user_id);
CREATE INDEX IF NOT EXISTS idx_orders_status ON orders(status);
CREATE INDEX IF NOT EXISTS idx_order_items_order ON order_items(order_id);
CREATE INDEX IF NOT EXISTS idx_payments_order ON payments(order_id);
CREATE INDEX IF NOT EXISTS idx_expenses_spent ON expenses(spent_at);
CREATE INDEX IF NOT EXISTS idx_expenses_category ON expenses(category);

CREATE TABLE IF NOT EXISTS reviews (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  product_id INTEGER NOT NULL REFERENCES products(id) ON DELETE CASCADE,
  order_id INTEGER NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
  user_id INTEGER NOT NULL REFERENCES users(id),
  rating INTEGER NOT NULL CHECK (rating BETWEEN 1 AND 5),
  comment TEXT NOT NULL DEFAULT '',
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  UNIQUE (order_id, product_id)
);
CREATE INDEX IF NOT EXISTS idx_reviews_product ON reviews(product_id);

CREATE TABLE IF NOT EXISTS sessions (
  token TEXT PRIMARY KEY,
  user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  expires_at INTEGER NOT NULL,
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE INDEX IF NOT EXISTS idx_sessions_user ON sessions(user_id);
`;

const SCHEMA_STATEMENTS = SCHEMA_SQL.split(";").map((sql) => sql.trim()).filter(Boolean);

const EXPENSE_CATEGORIES = ["ทั่วไป", "ค่าสินค้า", "ค่าขนส่ง", "ค่าเช่า", "ค่าการตลาด", "ค่าพนักงาน", "อื่นๆ"];
const PAYMENT_METHODS = ["cash", "bank_transfer", "promptpay", "card"];
const PAYMENT_STATUSES = ["pending", "paid", "failed", "refunded"];
const ORDER_STATUSES = ["รอตรวจสอบ", "กำลังดำเนินการ", "สำเร็จ", "ยกเลิก"];

let schemaReady = false;

async function ensureSchema() {
  if (schemaReady) {
    return;
  }
  for (const sql of SCHEMA_STATEMENTS) {
    await env.DB.prepare(sql).run();
  }
  schemaReady = true;
}

const SEED_CATEGORIES = [
  { id: 1, name: "เสื้อผ้า" },
  { id: 2, name: "อิเล็กทรอนิกส์" },
  { id: 3, name: "ของใช้ในบ้าน" },
  { id: 4, name: "ความงาม" },
  { id: 5, name: "ของขวัญ" }
];

const SEED_PRODUCTS = [
  { id: 1, code: "PD-001", name: "เสื้อยืดคอกลมผ้าคอตตอน", category_id: 1, description: "เนื้อผ้านุ่ม ระบายอากาศดี ตัดเย็บเรียบร้อย เหมาะสำหรับใส่ทุกวัน มีหลายไซส์ให้เลือก", image_url: "https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?auto=format&fit=crop&w=640&q=80", cost_price_satang: 15000, sale_price_satang: 29000, stock: 21, low_stock: 5 },
  { id: 2, code: "PD-002", name: "หูฟังบลูทูธแบบไร้สาย", category_id: 2, description: "เสียงชัดเจน แบตเตอรี่ใช้งานได้นาน เชื่อมต่อเร็ว รองรับทุกอุปกรณ์", image_url: "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=640&q=80", cost_price_satang: 75000, sale_price_satang: 129000, stock: 9, low_stock: 5 },
  { id: 3, code: "PD-003", name: "ชุดแก้วน้ำสไตล์มินิมอล", category_id: 3, description: "แก้ว ceramic ผิวด้าน รูปทรงเรียบง่าย เหมาะกับทุกสไตล์การตกแต่งบ้าน", image_url: "https://upload.wikimedia.org/wikipedia/commons/thumb/a/ab/Glassware_Set_Owned_by_Pierre_Laclede.jpg/960px-Glassware_Set_Owned_by_Pierre_Laclede.jpg", cost_price_satang: 25000, sale_price_satang: 45000, stock: 30, low_stock: 8 },
  { id: 4, code: "PD-004", name: "โลชั่นบำรุงผิวสูตรธรรมชาติ", category_id: 4, description: "สูตรอ่อนโยน ไม่มีแอลกอฮอล์ ให้ความชุ่มชื้นยาวนาน เหมาะกับทุกสภาพผิว", image_url: "https://upload.wikimedia.org/wikipedia/commons/thumb/1/18/Lotion_02.jpg/960px-Lotion_02.jpg", cost_price_satang: 20000, sale_price_satang: 35000, stock: 8, low_stock: 10 },
  { id: 5, code: "PD-005", name: "กระเป๋าผ้าใส่ของได้หลายใบ", category_id: 1, description: "ผ้าหนาทน ใส่ของได้เยอะ มีช่องซิปด้านใน พกพาสะดวกทุกวัน", image_url: "https://upload.wikimedia.org/wikipedia/commons/thumb/c/c1/Canvas_two-tone_tote_Navy_and_Natural7_%289038437258%29.jpg/960px-Canvas_two-tone_tote_Navy_and_Natural7_%289038437258%29.jpg", cost_price_satang: 18000, sale_price_satang: 35000, stock: 16, low_stock: 5 },
  { id: 6, code: "PD-006", name: "สายชาร์จ TYPE-C ความยาว 1.5 ม.", category_id: 2, description: "ชาร์จเร็ว รองรับกำลังไฟสูง ความยาวกำลังดี ใช้งานได้ทุกอุปกรณ์", image_url: "https://upload.wikimedia.org/wikipedia/commons/thumb/c/c3/USB-C_cable_2017_A.jpg/960px-USB-C_cable_2017_A.jpg", cost_price_satang: 9000, sale_price_satang: 19900, stock: 42, low_stock: 10 },
  { id: 7, code: "PD-007", name: "ปลอกหมอนผ้าฝ้าย 2 ชิ้น", category_id: 3, description: "ผ้าฝ้าย 100% นุ่มสบาย ซักง่าย ไม่ยุบตัว แถมมา 2 ชิ้นในชุดเดียว", image_url: "https://upload.wikimedia.org/wikipedia/commons/thumb/a/a1/Embroidered_pillowcase_01.jpg/960px-Embroidered_pillowcase_01.jpg", cost_price_satang: 16000, sale_price_satang: 29900, stock: 0, low_stock: 5 },
  { id: 8, code: "PD-008", name: "ชุดสติกเกอร์ของขวัญลายน่ารัก", category_id: 5, description: "สติกเกอร์ลายการ์ตูนน่ารัก แกะง่าย ติดแน่น เหมาะสำหรับห่อของขวัญ", image_url: "https://upload.wikimedia.org/wikipedia/commons/thumb/c/cc/Dot_stickers_-_Small_and_large_-_6_sheets.jpg/960px-Dot_stickers_-_Small_and_large_-_6_sheets.jpg", cost_price_satang: 5000, sale_price_satang: 12000, stock: 55, low_stock: 10 }
];

let seedChecked = false;

async function ensureSeed() {
  if (seedChecked) {
    return;
  }
  seedChecked = true;
  const counts = await env.DB.prepare(
    "SELECT (SELECT COUNT(*) FROM categories) AS categories, (SELECT COUNT(*) FROM products) AS products"
  ).first();
  if (Number(counts.categories) > 0 || Number(counts.products) > 0) {
    return;
  }
  const stmts = SEED_CATEGORIES.map((category) =>
    env.DB.prepare("INSERT INTO categories (id, name) VALUES (?, ?)").bind(category.id, category.name)
  );
  for (const product of SEED_PRODUCTS) {
    stmts.push(env.DB.prepare(
      `INSERT INTO products (id, code, name, category_id, description, image_url, cost_price_satang, sale_price_satang, stock, low_stock)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
    ).bind(product.id, product.code, product.name, product.category_id, product.description,
      product.image_url, product.cost_price_satang, product.sale_price_satang, product.stock, product.low_stock));
  }
  await env.DB.batch(stmts);
}

app.use(async (req, res, next) => {
  try {
    await ensureSchema();
  } catch (error) {
    next(error);
    return;
  }
  try {
    await ensureSeed();
  } catch (error) {
    if (!String(error && error.message).includes("UNIQUE constraint")) {
      next(error);
      return;
    }
  }
  next();
});

const toHex = (buffer) =>
  Array.from(new Uint8Array(buffer)).map((byte) => byte.toString(16).padStart(2, "0")).join("");
const text = (value, max = 200) =>
  typeof value === "string" ? value.trim().slice(0, max) : "";
const asNumber = (value) =>
  typeof value === "number" || (typeof value === "string" && value.trim() !== "") ? Number(value) : NaN;
const satang = (value) => {
  const n = asNumber(value);
  return Number.isInteger(n) && n >= 0 ? n : null;
};
const positiveInt = (value) => {
  const n = asNumber(value);
  return Number.isInteger(n) && n > 0 ? n : null;
};

const normalizeEmail = (value) =>
  String(value === undefined || value === null ? "" : value)
    .replace(/[\u0000-\u001F\u007F\u00AD\u200B-\u200F\u202A-\u202E\u2060-\u2064\uFEFF]/g, "")
    .replace(/[\u0E31\u0E34-\u0E3A\u0E47-\u0E4E]/g, "")
    .toLowerCase()
    .trim()
    .slice(0, 150);

const normalizePassword = (value) =>
  String(value === undefined || value === null ? "" : value)
    .replace(/[\u0000-\u001F\u007F\u00AD\u200B-\u200F\u202A-\u202E\u2060-\u2064\uFEFF]/g, "");

async function hashPassword(password) {
  const salt = crypto.getRandomValues(new Uint8Array(16));
  const key = await crypto.subtle.importKey("raw", new TextEncoder().encode(password), "PBKDF2", false, ["deriveBits"]);
  const bits = await crypto.subtle.deriveBits(
    { name: "PBKDF2", hash: "SHA-256", salt, iterations: 100000 }, key, 256
  );
  return `${toHex(salt)}:${toHex(bits)}`;
}

async function checkPassword(password, stored) {
  const [saltHex, hashHex] = String(stored).split(":");
  if (!saltHex || !hashHex) {
    return false;
  }
  const salt = Uint8Array.from(saltHex.match(/../g).map((byte) => parseInt(byte, 16)));
  const key = await crypto.subtle.importKey("raw", new TextEncoder().encode(password), "PBKDF2", false, ["deriveBits"]);
  const bits = await crypto.subtle.deriveBits(
    { name: "PBKDF2", hash: "SHA-256", salt, iterations: 100000 }, key, 256
  );
  return toHex(bits) === hashHex;
}

async function requireUser(req, res) {
  const header = req.get("authorization") || "";
  const token = header.startsWith("Bearer ") ? header.slice(7) : "";
  if (!token) {
    res.status(401).json({ error: "ต้องเข้าสู่ระบบก่อน" });
    return null;
  }
  const session = await env.DB.prepare("SELECT user_id FROM sessions WHERE token = ? AND expires_at > ?")
    .bind(token, Date.now()).first();
  if (!session) {
    res.status(401).json({ error: "เซสชันไม่ถูกต้องหรือหมดอายุ" });
    return null;
  }
  const user = await env.DB.prepare("SELECT id, full_name, email, role FROM users WHERE id = ?")
    .bind(session.user_id).first();
  if (!user) {
    res.status(401).json({ error: "ไม่พบผู้ใช้" });
    return null;
  }
  return user;
}

function requireSeller(user, res) {
  if (user.role !== "seller" && user.role !== "admin") {
    res.status(403).json({ error: "เฉพาะผู้ขายเท่านั้น" });
    return false;
  }
  return true;
}

app.get("/api/health", (req, res) => res.json({ ok: true }));

app.post("/api/auth/register", async (req, res) => {
  const body = req.body || {};
  const full_name = text(body.full_name, 100);
  const email = normalizeEmail(body.email);
  const password = normalizePassword(body.password);
  if (!full_name || !/^\S+@\S+\.\S+$/.test(email) || password.length < 6) {
    return res.status(400).json({ error: "กรอกชื่อ อีเมล และรหัสผ่านอย่างน้อย 6 ตัวอักษร" });
  }
  const exists = await env.DB.prepare("SELECT id FROM users WHERE email = ?").bind(email).first();
  if (exists) {
    return res.status(409).json({ error: "อีเมลนี้มีอยู่แล้ว" });
  }
  const password_hash = await hashPassword(password);
  const user = await env.DB.prepare(
    "INSERT INTO users (full_name, email, password_hash) VALUES (?, ?, ?) RETURNING id, full_name, email, role, created_at"
  ).bind(full_name, email, password_hash).first();
  res.status(201).json(user);
});

app.post("/api/auth/login", async (req, res) => {
  const body = req.body || {};
  const email = normalizeEmail(body.email);
  const password = normalizePassword(body.password);
  if (!email || !password) {
    return res.status(400).json({ error: "กรอกอีเมลและรหัสผ่าน" });
  }
  const user = await env.DB.prepare(
    "SELECT id, full_name, email, role, password_hash FROM users WHERE email = ?"
  ).bind(email).first();
  if (!user || !(await checkPassword(password, user.password_hash))) {
    return res.status(401).json({ error: "อีเมลหรือรหัสผ่านไม่ถูกต้อง" });
  }
  const token = toHex(crypto.getRandomValues(new Uint8Array(32)));
  await env.DB.prepare("INSERT INTO sessions (token, user_id, expires_at) VALUES (?, ?, ?)")
    .bind(token, user.id, Date.now() + 7 * 24 * 60 * 60 * 1000).run();
  res.json({ token, user: { id: user.id, full_name: user.full_name, email: user.email, role: user.role } });
});

app.get("/api/auth/first-run", async (req, res) => {
  const row = await env.DB.prepare(
    "SELECT COUNT(*) AS count FROM users WHERE role IN ('seller', 'admin')"
  ).first();
  res.json({ open: Number(row.count) === 0 });
});

app.post("/api/auth/register-seller", async (req, res) => {
  const body = req.body || {};
  const full_name = text(body.full_name, 100);
  const email = normalizeEmail(body.email);
  const password = normalizePassword(body.password);
  if (!full_name || !/^\S+@\S+\.\S+$/.test(email) || password.length < 6) {
    return res.status(400).json({ error: "กรอกชื่อ อีเมล และรหัสผ่านอย่างน้อย 6 ตัวอักษร" });
  }
  const claimed = await env.DB.prepare(
    "SELECT COUNT(*) AS count FROM users WHERE role IN ('seller', 'admin')"
  ).first();
  if (Number(claimed.count) > 0) {
    return res.status(403).json({ error: "ร้านนี้มีผู้ขาย/ผู้ดูแลแล้ว การสมัครเจ้าของร้านปิดตัวลงแล้ว" });
  }
  const exists = await env.DB.prepare("SELECT id FROM users WHERE email = ?").bind(email).first();
  if (exists) {
    return res.status(409).json({ error: "อีเมลนี้มีอยู่แล้ว" });
  }
  const password_hash = await hashPassword(password);
  const user = await env.DB.prepare(
    "INSERT INTO users (full_name, email, password_hash, role) VALUES (?, ?, ?, 'seller') RETURNING id, full_name, email, role, created_at"
  ).bind(full_name, email, password_hash).first();
  res.status(201).json(user);
});

app.get("/api/auth/me", async (req, res) => {
  const user = await requireUser(req, res);
  if (user) {
    res.json(user);
  }
});

app.get("/api/users", async (req, res) => {
  const me = await requireUser(req, res);
  if (!me) return;
  if (me.role !== "admin") {
    return res.status(403).json({ error: "เฉพาะผู้ดูแลเท่านั้นที่ดูรายชื่อผู้ใช้ได้" });
  }
  const rows = await env.DB.prepare(
    "SELECT id, full_name, email, role, created_at FROM users ORDER BY id"
  ).all();
  res.json(rows.results);
});

app.put("/api/users/:id/role", async (req, res) => {
  const me = await requireUser(req, res);
  if (!me) return;
  if (me.role !== "admin") {
    return res.status(403).json({ error: "กำหนดบทบาทผู้ใช้ได้เฉพาะผู้ดูแลเท่านั้น ผู้ซื้อและผู้ขายเปลี่ยนบทบาทไม่ได้" });
  }
  if (Number(req.params.id) === Number(me.id)) {
    return res.status(400).json({ error: "ผู้ดูแลเปลี่ยนบทบาทของตัวเองไม่ได้ เพื่อป้องกันการสูญเสียสิทธิ์ผู้ดูแล" });
  }
  const role = text(req.body?.role);
  if (!["customer", "seller", "admin"].includes(role)) {
    return res.status(400).json({ error: "role ไม่ถูกต้อง" });
  }
  const user = await env.DB.prepare(
    "UPDATE users SET role = ? WHERE id = ? RETURNING id, full_name, email, role"
  ).bind(role, req.params.id).first();
  if (!user) {
    return res.status(404).json({ error: "ไม่พบผู้ใช้" });
  }
  res.json(user);
});

app.get("/api/categories", async (req, res) => {
  const rows = await env.DB.prepare("SELECT * FROM categories ORDER BY id").all();
  res.json(rows.results);
});

app.post("/api/categories", async (req, res) => {
  const me = await requireUser(req, res);
  if (!me || !requireSeller(me, res)) return;
  const name = text(req.body?.name, 100);
  if (!name) {
    return res.status(400).json({ error: "ชื่อหมวดหมู่ห้ามว่าง" });
  }
  const row = await env.DB.prepare("INSERT INTO categories (name) VALUES (?) RETURNING *").bind(name).first();
  res.status(201).json(row);
});

app.put("/api/categories/:id", async (req, res) => {
  const me = await requireUser(req, res);
  if (!me || !requireSeller(me, res)) return;
  const name = text(req.body?.name, 100);
  if (!name) {
    return res.status(400).json({ error: "ชื่อหมวดหมู่ห้ามว่าง" });
  }
  const row = await env.DB.prepare("UPDATE categories SET name = ? WHERE id = ? RETURNING *")
    .bind(name, req.params.id).first();
  if (!row) {
    return res.status(404).json({ error: "ไม่พบหมวดหมู่" });
  }
  res.json(row);
});

app.delete("/api/categories/:id", async (req, res) => {
  const me = await requireUser(req, res);
  if (!me || !requireSeller(me, res)) return;
  const row = await env.DB.prepare("DELETE FROM categories WHERE id = ? RETURNING id").bind(req.params.id).first();
  if (!row) {
    return res.status(404).json({ error: "ไม่พบหมวดหมู่" });
  }
  res.status(204).end();
});

app.get("/api/products", async (req, res) => {
  const rows = await env.DB.prepare(
    `SELECT p.*, c.name AS category_name,
      (SELECT COUNT(*) FROM reviews r WHERE r.product_id = p.id) AS review_count,
      (SELECT AVG(r.rating) FROM reviews r WHERE r.product_id = p.id) AS review_average
     FROM products p JOIN categories c ON c.id = p.category_id ORDER BY p.id`
  ).all();
  res.json(rows.results);
});

app.get("/api/products/:id", async (req, res) => {
  const row = await env.DB.prepare(
    `SELECT p.*, c.name AS category_name,
      (SELECT COUNT(*) FROM reviews r WHERE r.product_id = p.id) AS review_count,
      (SELECT AVG(r.rating) FROM reviews r WHERE r.product_id = p.id) AS review_average
     FROM products p JOIN categories c ON c.id = p.category_id WHERE p.id = ?`
  ).bind(req.params.id).first();
  if (!row) {
    return res.status(404).json({ error: "ไม่พบสินค้า" });
  }
  res.json(row);
});

app.get("/api/products/:id/reviews", async (req, res) => {
  const rows = await env.DB.prepare(
    "SELECT id, rating, comment, created_at FROM reviews WHERE product_id = ? ORDER BY id DESC"
  ).bind(req.params.id).all();
  const items = rows.results;
  const count = items.length;
  const average = count ? items.reduce((sum, review) => sum + review.rating, 0) / count : null;
  res.json({
    items: items,
    count: count,
    average: average === null ? null : Math.round(average * 10) / 10
  });
});

app.post("/api/products", async (req, res) => {
  const me = await requireUser(req, res);
  if (!me || !requireSeller(me, res)) return;
  const body = req.body || {};
  const code = text(body.code, 50);
  const name = text(body.name, 150);
  const category_id = positiveInt(body.category_id);
  const cost_price_satang = satang(body.cost_price_satang);
  const sale_price_satang = satang(body.sale_price_satang);
  const stock = body.stock === undefined ? 0 : satang(body.stock);
  const low_stock = body.low_stock === undefined ? 0 : satang(body.low_stock);
  if (!code || !name || !category_id || cost_price_satang === null || sale_price_satang === null || stock === null || low_stock === null) {
    return res.status(400).json({ error: "ข้อมูลสินค้าไม่ถูกต้อง" });
  }
  const category = await env.DB.prepare("SELECT id FROM categories WHERE id = ?").bind(category_id).first();
  if (!category) {
    return res.status(400).json({ error: "ไม่พบหมวดหมู่" });
  }
  const row = await env.DB.prepare(
    `INSERT INTO products (code, name, category_id, description, image_url, cost_price_satang, sale_price_satang, stock, low_stock)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?) RETURNING *`
  ).bind(code, name, category_id, text(body.description, 500), text(body.image_url, 300) || null,
    cost_price_satang, sale_price_satang, stock, low_stock).first();
  res.status(201).json(row);
});

app.put("/api/products/:id", async (req, res) => {
  const me = await requireUser(req, res);
  if (!me || !requireSeller(me, res)) return;
  const current = await env.DB.prepare("SELECT * FROM products WHERE id = ?").bind(req.params.id).first();
  if (!current) {
    return res.status(404).json({ error: "ไม่พบสินค้า" });
  }
  const body = req.body || {};
  const value = (key, parser, old) => (body[key] === undefined ? old : parser(body[key]));
  const code = value("code", (v) => text(v, 50), current.code);
  const name = value("name", (v) => text(v, 150), current.name);
  const category_id = value("category_id", positiveInt, current.category_id);
  const cost_price_satang = value("cost_price_satang", satang, current.cost_price_satang);
  const sale_price_satang = value("sale_price_satang", satang, current.sale_price_satang);
  const low_stock = value("low_stock", satang, current.low_stock);
  if (!code || !name || !category_id || cost_price_satang === null || sale_price_satang === null || low_stock === null) {
    return res.status(400).json({ error: "ข้อมูลสินค้าไม่ถูกต้อง" });
  }
  const row = await env.DB.prepare(
    `UPDATE products SET code = ?, name = ?, category_id = ?, description = ?, image_url = ?,
     cost_price_satang = ?, sale_price_satang = ?, low_stock = ?, updated_at = CURRENT_TIMESTAMP
     WHERE id = ? RETURNING *`
  ).bind(code, name, category_id,
    body.description === undefined ? current.description : text(body.description, 500),
    body.image_url === undefined ? current.image_url : (text(body.image_url, 300) || null),
    cost_price_satang, sale_price_satang, low_stock, req.params.id).first();
  res.json(row);
});

app.delete("/api/products/:id", async (req, res) => {
  const me = await requireUser(req, res);
  if (!me || !requireSeller(me, res)) return;
  const row = await env.DB.prepare("DELETE FROM products WHERE id = ? RETURNING id").bind(req.params.id).first();
  if (!row) {
    return res.status(404).json({ error: "ไม่พบสินค้า" });
  }
  res.status(204).end();
});

app.post("/api/products/:id/stock", async (req, res) => {
  const me = await requireUser(req, res);
  if (!me || !requireSeller(me, res)) return;
  const id = positiveInt(req.params.id);
  const movement_type = text(req.body?.movement_type, 20);
  const quantity = positiveInt(req.body?.quantity);
  const unit_cost_satang = req.body?.unit_cost_satang === undefined ? 0 : satang(req.body?.unit_cost_satang);
  if (!id || !["in", "out"].includes(movement_type) || !quantity || unit_cost_satang === null) {
    return res.status(400).json({ error: "ข้อมูลการเคลื่อนไหวสต็อกไม่ถูกต้อง" });
  }
  const product = await env.DB.prepare("SELECT stock FROM products WHERE id = ?").bind(id).first();
  if (!product) {
    return res.status(404).json({ error: "ไม่พบสินค้า" });
  }
  if (movement_type === "out" && product.stock < quantity) {
    return res.status(400).json({ error: "สต็อกไม่เพียงพอ" });
  }
  const results = await env.DB.batch([
    env.DB.prepare("UPDATE products SET stock = stock + ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?")
      .bind(movement_type === "in" ? quantity : -quantity, id),
    env.DB.prepare(
      `INSERT INTO inventory_movements (product_id, movement_type, quantity, unit_cost_satang, reference, note)
       VALUES (?, ?, ?, ?, ?, ?) RETURNING *`
    ).bind(id, movement_type, quantity, unit_cost_satang,
      text(req.body?.reference, 100) || null, text(req.body?.note, 300) || null)
  ]);
  res.status(201).json(results[1].results[0]);
});

app.get("/api/inventory", async (req, res) => {
  const me = await requireUser(req, res);
  if (!me || !requireSeller(me, res)) return;
  const productId = req.query.product_id === undefined ? null : positiveInt(req.query.product_id);
  if (req.query.product_id !== undefined && !productId) {
    return res.status(400).json({ error: "product_id ไม่ถูกต้อง" });
  }
  const sql = `SELECT m.*, p.name AS product_name FROM inventory_movements m
    JOIN products p ON p.id = m.product_id
    ${productId ? "WHERE m.product_id = ? " : ""}ORDER BY m.id DESC`;
  const stmt = env.DB.prepare(sql);
  const rows = productId ? await stmt.bind(productId).all() : await stmt.all();
  res.json(rows.results);
});

app.get("/api/orders", async (req, res) => {
  const me = await requireUser(req, res);
  if (!me) return;
  const seller = me.role === "seller" || me.role === "admin";
  const stmt = env.DB.prepare(`SELECT * FROM orders ${seller ? "" : "WHERE user_id = ? "}ORDER BY id DESC`);
  const rows = seller ? await stmt.all() : await stmt.bind(me.id).all();
  const orders = rows.results;
  const ids = orders.map((order) => order.id);
  if (ids.length) {
    const placeholders = ids.map(() => "?").join(",");
    const items = await env.DB.prepare(
      `SELECT oi.*, p.image_url FROM order_items oi
       LEFT JOIN products p ON p.id = oi.product_id
       WHERE oi.order_id IN (${placeholders}) ORDER BY oi.id`
    ).bind(...ids).all();
    const grouped = new Map();
    for (const item of items.results) {
      const list = grouped.get(item.order_id) || [];
      list.push(item);
      grouped.set(item.order_id, list);
    }
    for (const order of orders) {
      order.items = grouped.get(order.id) || [];
    }
  }
  res.json(orders);
});

app.get("/api/orders/:id", async (req, res) => {
  const me = await requireUser(req, res);
  if (!me) return;
  const seller = me.role === "seller" || me.role === "admin";
  const order = await env.DB.prepare(`SELECT * FROM orders WHERE id = ? ${seller ? "" : "AND user_id = ?"}`)
    .bind(...(seller ? [req.params.id] : [req.params.id, me.id])).first();
  if (!order) {
    return res.status(404).json({ error: "ไม่พบคำสั่งซื้อ" });
  }
  const items = await env.DB.prepare(
    "SELECT oi.*, p.image_url FROM order_items oi LEFT JOIN products p ON p.id = oi.product_id WHERE oi.order_id = ? ORDER BY oi.id"
  ).bind(order.id).all();
  const payments = await env.DB.prepare("SELECT * FROM payments WHERE order_id = ? ORDER BY id").bind(order.id).all();
  res.json({ ...order, items: items.results, payments: payments.results });
});

app.post("/api/orders", async (req, res) => {
  const me = await requireUser(req, res);
  if (!me) return;
  const body = req.body || {};
  const buyer_name = text(body.buyer_name, 100);
  const buyer_phone = text(body.buyer_phone, 50);
  const buyer_address = text(body.buyer_address, 300);
  const note = text(body.note, 300) || null;
  const items = Array.isArray(body.items) ? body.items : [];
  if (!buyer_name || !buyer_phone || !buyer_address || items.length === 0) {
    return res.status(400).json({ error: "กรอกข้อมูลผู้รับและรายการสินค้า" });
  }
  const seen = new Set();
  const prepared = [];
  for (const item of items) {
    const product_id = positiveInt(item?.product_id);
    const quantity = positiveInt(item?.quantity);
    if (!product_id || !quantity || seen.has(product_id)) {
      return res.status(400).json({ error: "รายการสินค้าไม่ถูกต้องหรือซ้ำกัน" });
    }
    seen.add(product_id);
    const product = await env.DB.prepare("SELECT * FROM products WHERE id = ?").bind(product_id).first();
    if (!product) {
      return res.status(404).json({ error: "ไม่พบสินค้า" });
    }
    if (product.stock < quantity) {
      return res.status(400).json({ error: `สต็อก ${product.name} ไม่เพียงพอ` });
    }
    prepared.push({
      product_id, quantity,
      product_code: product.code,
      product_name: product.name,
      unit_price_satang: product.sale_price_satang,
      line_total_satang: product.sale_price_satang * quantity
    });
  }
  const total = prepared.reduce((sum, item) => sum + item.line_total_satang, 0);
  const order_no = `O${Date.now()}${toHex(crypto.getRandomValues(new Uint8Array(3)))}`;
  const stmts = [
    env.DB.prepare(
      `INSERT INTO orders (order_no, user_id, buyer_name, buyer_phone, buyer_address, note, total_amount_satang, stock_deducted)
       VALUES (?, ?, ?, ?, ?, ?, ?, 1) RETURNING *`
    ).bind(order_no, me.id, buyer_name, buyer_phone, buyer_address, note, total)
  ];
  for (const item of prepared) {
    stmts.push(env.DB.prepare(
      `INSERT INTO order_items (order_id, product_id, product_code, product_name, quantity, unit_price_satang, line_total_satang)
       VALUES ((SELECT id FROM orders WHERE order_no = ?), ?, ?, ?, ?, ?, ?)`
    ).bind(order_no, item.product_id, item.product_code, item.product_name, item.quantity,
      item.unit_price_satang, item.line_total_satang));
    stmts.push(env.DB.prepare("UPDATE products SET stock = stock - ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?")
      .bind(item.quantity, item.product_id));
    stmts.push(env.DB.prepare(
      `INSERT INTO inventory_movements (product_id, movement_type, quantity, order_id, reference)
       VALUES (?, 'order', ?, (SELECT id FROM orders WHERE order_no = ?), ?)`
    ).bind(item.product_id, item.quantity, order_no, order_no));
  }
  const results = await env.DB.batch(stmts);
  res.status(201).json(results[0].results[0]);
});

app.put("/api/orders/:id", async (req, res) => {
  const me = await requireUser(req, res);
  if (!me || !requireSeller(me, res)) return;
  const status = text(req.body?.status, 50);
  if (!ORDER_STATUSES.includes(status) || status === "ยกเลิก") {
    return res.status(400).json({ error: "ใช้ POST /api/orders/:id/cancel เพื่อยกเลิกและคืนสต็อก" });
  }
  const row = await env.DB.prepare(
    "UPDATE orders SET status = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ? RETURNING *"
  ).bind(status, req.params.id).first();
  if (!row) {
    return res.status(404).json({ error: "ไม่พบคำสั่งซื้อ" });
  }
  res.json(row);
});

app.post("/api/orders/:id/cancel", async (req, res) => {
  const me = await requireUser(req, res);
  if (!me || !requireSeller(me, res)) return;
  const order = await env.DB.prepare(
    `UPDATE orders SET status = 'ยกเลิก', stock_restored = 1, updated_at = CURRENT_TIMESTAMP
     WHERE id = ? AND stock_restored = 0 AND stock_deducted = 1 RETURNING *`
  ).bind(req.params.id).first();
  if (!order) {
    return res.status(409).json({ error: "ยกเลิกไม่ได้ หรือคืนสต็อกไปแล้ว" });
  }
  const items = await env.DB.prepare("SELECT product_id, quantity FROM order_items WHERE order_id = ?")
    .bind(order.id).all();
  const stmts = [];
  for (const item of items.results) {
    stmts.push(env.DB.prepare("UPDATE products SET stock = stock + ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?")
      .bind(item.quantity, item.product_id));
    stmts.push(env.DB.prepare(
      `INSERT INTO inventory_movements (product_id, movement_type, quantity, order_id, reference)
       VALUES (?, 'return', ?, ?, ?)`
    ).bind(item.product_id, item.quantity, order.id, `cancel-${order.id}`));
  }
  stmts.push(env.DB.prepare("UPDATE payments SET status = 'refunded' WHERE order_id = ? AND status = 'paid'")
    .bind(order.id));
  await env.DB.batch(stmts);
  res.json(order);
});

app.get("/api/payments", async (req, res) => {
  const me = await requireUser(req, res);
  if (!me) return;
  const seller = me.role === "seller" || me.role === "admin";
  const sql = seller
    ? "SELECT * FROM payments ORDER BY id DESC"
    : `SELECT p.* FROM payments p JOIN orders o ON o.id = p.order_id WHERE o.user_id = ? ORDER BY p.id DESC`;
  const stmt = env.DB.prepare(sql);
  const rows = seller ? await stmt.all() : await stmt.bind(me.id).all();
  res.json(rows.results);
});

app.post("/api/payments", async (req, res) => {
  const me = await requireUser(req, res);
  if (!me || !requireSeller(me, res)) return;
  const order_id = positiveInt(req.body?.order_id);
  const method = text(req.body?.method, 30);
  const amount_satang = satang(req.body?.amount_satang);
  if (!order_id || !PAYMENT_METHODS.includes(method) || amount_satang === null || amount_satang === 0) {
    return res.status(400).json({ error: "ข้อมูลการชำระเงินไม่ถูกต้อง" });
  }
  const order = await env.DB.prepare("SELECT id FROM orders WHERE id = ?").bind(order_id).first();
  if (!order) {
    return res.status(404).json({ error: "ไม่พบคำสั่งซื้อ" });
  }
  const row = await env.DB.prepare(
    "INSERT INTO payments (order_id, method, amount_satang) VALUES (?, ?, ?) RETURNING *"
  ).bind(order_id, method, amount_satang).first();
  res.status(201).json(row);
});

app.put("/api/payments/:id", async (req, res) => {
  const me = await requireUser(req, res);
  if (!me || !requireSeller(me, res)) return;
  const status = text(req.body?.status, 30);
  if (!PAYMENT_STATUSES.includes(status)) {
    return res.status(400).json({ error: "status ไม่ถูกต้อง" });
  }
  const row = await env.DB.prepare(
    `UPDATE payments SET status = ?, paid_at = CASE WHEN ? = 'paid' THEN CURRENT_TIMESTAMP ELSE paid_at END
     WHERE id = ? RETURNING *`
  ).bind(status, status, req.params.id).first();
  if (!row) {
    return res.status(404).json({ error: "ไม่พบรายการชำระเงิน" });
  }
  res.json(row);
});

app.get("/api/expenses", async (req, res) => {
  const me = await requireUser(req, res);
  if (!me || !requireSeller(me, res)) return;
  const rows = await env.DB.prepare("SELECT * FROM expenses ORDER BY spent_at DESC, id DESC").all();
  res.json(rows.results);
});

app.post("/api/expenses", async (req, res) => {
  const me = await requireUser(req, res);
  if (!me || !requireSeller(me, res)) return;
  const category = text(req.body?.category, 50) || "ทั่วไป";
  const title = text(req.body?.title, 150);
  const amount_satang = satang(req.body?.amount_satang);
  if (!EXPENSE_CATEGORIES.includes(category) || !title || amount_satang === null || amount_satang === 0) {
    return res.status(400).json({ error: "ข้อมูลรายจ่ายไม่ถูกต้อง" });
  }
  const row = await env.DB.prepare(
    "INSERT INTO expenses (category, title, amount_satang, spent_at, note) VALUES (?, ?, ?, ?, ?) RETURNING *"
  ).bind(category, title, amount_satang, text(req.body?.spent_at, 30) || new Date().toISOString(),
    text(req.body?.note, 300) || null).first();
  res.status(201).json(row);
});

app.put("/api/expenses/:id", async (req, res) => {
  const me = await requireUser(req, res);
  if (!me || !requireSeller(me, res)) return;
  const current = await env.DB.prepare("SELECT * FROM expenses WHERE id = ?").bind(req.params.id).first();
  if (!current) {
    return res.status(404).json({ error: "ไม่พบรายจ่าย" });
  }
  const body = req.body || {};
  const category = body.category === undefined ? current.category : text(body.category, 50);
  const title = body.title === undefined ? current.title : text(body.title, 150);
  const amount_satang = body.amount_satang === undefined ? current.amount_satang : satang(body.amount_satang);
  if (!EXPENSE_CATEGORIES.includes(category) || !title || amount_satang === null || amount_satang === 0) {
    return res.status(400).json({ error: "ข้อมูลรายจ่ายไม่ถูกต้อง" });
  }
  const row = await env.DB.prepare(
    "UPDATE expenses SET category = ?, title = ?, amount_satang = ?, spent_at = ?, note = ? WHERE id = ? RETURNING *"
  ).bind(category, title, amount_satang,
    body.spent_at === undefined ? current.spent_at : text(body.spent_at, 30),
    body.note === undefined ? current.note : (text(body.note, 300) || null), req.params.id).first();
  res.json(row);
});

app.delete("/api/expenses/:id", async (req, res) => {
  const me = await requireUser(req, res);
  if (!me || !requireSeller(me, res)) return;
  const row = await env.DB.prepare("DELETE FROM expenses WHERE id = ? RETURNING id").bind(req.params.id).first();
  if (!row) {
    return res.status(404).json({ error: "ไม่พบรายจ่าย" });
  }
  res.status(204).end();
});

app.get("/api/reports/summary", async (req, res) => {
  const me = await requireUser(req, res);
  if (!me || !requireSeller(me, res)) return;
  const row = await env.DB.prepare(`
    SELECT
      (SELECT COALESCE(SUM(amount_satang), 0) FROM payments WHERE status = 'paid') AS revenue_satang,
      (SELECT COALESCE(SUM(amount_satang), 0) FROM expenses) AS expense_satang,
      (SELECT COALESCE(SUM(oi.quantity * p.cost_price_satang), 0)
       FROM order_items oi JOIN products p ON p.id = oi.product_id
       JOIN orders o ON o.id = oi.order_id WHERE o.status != 'ยกเลิก') AS cost_satang
  `).first();
  res.json({ ...row, profit_satang: row.revenue_satang - row.expense_satang - row.cost_satang });
});

app.use((err, req, res, next) => {
  const message = String((err && err.message) || err);
  if (message.includes("UNIQUE constraint")) {
    return res.status(409).json({ error: "ข้อมูลซ้ำในฐานข้อมูล" });
  }
  if (message.includes("FOREIGN KEY constraint")) {
    return res.status(400).json({ error: "ข้อมูลอ้างอิงไม่ถูกต้อง" });
  }
  if (message.includes("CHECK constraint")) {
    return res.status(400).json({ error: "ข้อมูลไม่ผ่านเงื่อนไข" });
  }
  res.status(500).json({ error: message });
});

createServer(app).listen(8080);
export default httpServerHandler({ port: 8080 });
