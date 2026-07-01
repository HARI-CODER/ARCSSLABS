require("dotenv").config();

const fs = require("fs");
const path = require("path");
const express = require("express");
const helmet = require("helmet");
const cors = require("cors");
const rateLimit = require("express-rate-limit");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const sqlite3 = require("sqlite3").verbose();

const PORT = Number(process.env.PORT || 3000);
const JWT_SECRET = process.env.JWT_SECRET || "dev-secret-change-me";
const DB_PATH = process.env.DB_PATH || "./data/arcsslabs.db";
const TOKEN_TTL = "7d";

const app = express();
const dbAbsolutePath = path.resolve(DB_PATH);
fs.mkdirSync(path.dirname(dbAbsolutePath), { recursive: true });

const db = new sqlite3.Database(dbAbsolutePath, (err) => {
  if (err) {
    console.error("Failed to open database:", err.message);
    process.exit(1);
  }
});

db.serialize(() => {
  db.run(
    `CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      email TEXT NOT NULL UNIQUE,
      password_hash TEXT NOT NULL,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    )`
  );
});

app.use(helmet({ contentSecurityPolicy: false }));
app.use(cors());
app.use(express.json());
app.use(
  rateLimit({
    windowMs: 15 * 60 * 1000,
    max: 200,
    standardHeaders: true,
    legacyHeaders: false
  })
);
app.use(express.static(path.join(__dirname, "public")));

function createToken(user) {
  return jwt.sign({ id: user.id, email: user.email, name: user.name }, JWT_SECRET, {
    expiresIn: TOKEN_TTL
  });
}

function authMiddleware(req, res, next) {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    return res.status(401).json({ message: "Unauthorized" });
  }

  const token = authHeader.split(" ")[1];
  try {
    req.user = jwt.verify(token, JWT_SECRET);
    return next();
  } catch (error) {
    return res.status(401).json({ message: "Invalid or expired token" });
  }
}

app.post("/api/signup", (req, res) => {
  const { name, email, password } = req.body || {};
  const normalizedEmail = String(email || "").trim().toLowerCase();
  const trimmedName = String(name || "").trim();

  if (!trimmedName || !normalizedEmail || !password) {
    return res.status(400).json({ message: "Name, email and password are required" });
  }
  if (String(password).length < 8) {
    return res.status(400).json({ message: "Password must be at least 8 characters" });
  }

  const passwordHash = bcrypt.hashSync(password, 10);

  db.run(
    "INSERT INTO users(name, email, password_hash) VALUES(?, ?, ?)",
    [trimmedName, normalizedEmail, passwordHash],
    function onInsert(err) {
      if (err) {
        if (err.message.includes("UNIQUE constraint failed")) {
          return res.status(409).json({ message: "Email already registered" });
        }
        return res.status(500).json({ message: "Could not create account" });
      }

      const user = { id: this.lastID, name: trimmedName, email: normalizedEmail };
      const token = createToken(user);
      return res.status(201).json({ token, user });
    }
  );
});

app.post("/api/signin", (req, res) => {
  const { email, password } = req.body || {};
  const normalizedEmail = String(email || "").trim().toLowerCase();

  if (!normalizedEmail || !password) {
    return res.status(400).json({ message: "Email and password are required" });
  }

  db.get(
    "SELECT id, name, email, password_hash FROM users WHERE email = ?",
    [normalizedEmail],
    (err, row) => {
      if (err) {
        return res.status(500).json({ message: "Could not sign in" });
      }
      if (!row || !bcrypt.compareSync(password, row.password_hash)) {
        return res.status(401).json({ message: "Invalid credentials" });
      }

      const user = { id: row.id, name: row.name, email: row.email };
      const token = createToken(user);
      return res.status(200).json({ token, user });
    }
  );
});

app.get("/api/me", authMiddleware, (req, res) => {
  res.json({ user: req.user });
});

app.get("/api/health", (_req, res) => {
  res.json({ ok: true, app: "arcsslabs.io" });
});

app.use((_req, res) => {
  res.sendFile(path.join(__dirname, "public", "index.html"));
});

app.listen(PORT, () => {
  console.log(`ARCSSLABS running on http://localhost:${PORT}`);
});
