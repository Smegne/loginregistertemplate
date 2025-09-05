const express = require("express");
const mysql = require("mysql2");
const bodyParser = require("body-parser");
const bcrypt = require("bcryptjs");
const session = require("express-session");
const path = require("path");
const cors= require("cors")

const app = express();
const PORT = 3000;

app.use(cors());
// Middleware
app.use(bodyParser.urlencoded({ extended: true }));
app.use(express.static(path.join(__dirname, "public")));
app.use(
  session({
    secret: "secret-key",
    resave: false,
    saveUninitialized: true,
  })
);

// DB Connection
const db = mysql.createConnection({
  host: "localhost",
  user: "root",   // change if you set password
  password: "",
  database: "register_login_db",
});

db.connect((err) => {
  if (err) throw err;
  console.log("✅ MySQL Connected!");
});

// Routes
app.get("/", (req, res) => {
  res.sendFile(path.join(__dirname, "public/index.html"));
});

// Register
app.post("/register", async (req, res) => {
  const { fullname, email, password } = req.body;
  const hashedPassword = await bcrypt.hash(password, 10);

  db.query(
    "INSERT INTO users (fullname, email, password) VALUES (?, ?, ?)",
    [fullname, email, hashedPassword],
    (err) => {
      if (err) return res.send("❌ Error: " + err.message);
      res.send("✅ Registered successfully! <a href='/'>Go back</a>");
    }
  );
});

// Login
app.post("/login", (req, res) => {
  const { email, password } = req.body;

  db.query("SELECT * FROM users WHERE email = ?", [email], async (err, result) => {
    if (err) throw err;
    if (result.length === 0) {
      return res.send("❌ No user found!");
    }

    const user = result[0];
    const isMatch = await bcrypt.compare(password, user.password);

    if (!isMatch) return res.send("❌ Incorrect password!");

    req.session.user = user;
    res.send("✅ Login successful! Welcome " + user.fullname);
  });
});


// Fetch all users
app.get("/users", (req, res) => {
  db.query("SELECT id, fullname, email FROM users", (err, results) => {
    if (err) throw err;
    res.json(results); // send data as JSON
  });
});


// Start server
app.listen(PORT, () => {
  console.log(`🚀 Server running at http://localhost:${PORT}`);
});
