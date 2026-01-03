const express = require("express");
const app = express();
const jwt = require('jsonwebtoken');
const cors = require('cors');
const path = require('path');  // for static folder

const menuHandler = require("./routes/menuHandler");
const fileUpload = require("./routes/fileUploadHandler");
const pool = require("./routes/db");
const SiteContent = require("./routes/siteContent");
const orderHandler = require("./routes/orderHandler");
const contactSub = require("./routes/contactSub");


require('dotenv').config();



const adminPassword = process.env.ADMIN_PASSWORD;
const PORT = 8000;



app.use(express.json());
app.use(cors());



// Serve static files from /uploads
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));




// routes
app.use("/menu", menuHandler);
app.use("/", fileUpload);
app.use("/site-config", SiteContent);
app.use("/orders", orderHandler);
app.use("/contact", contactSub);




// DB connection test
(async () => {
  let conn;
  try {
    conn = await pool.getConnection();
    console.log('Connected to MariaDB!');
    const rows = await conn.query('SELECT 1 AS test;');
    console.log('Test query result:', rows);
  } catch (err) {
    console.error('MariaDB connection failed:', err.message);
  } finally {
    if (conn) conn.release();
  }
})();



// Admin auth
app.post("/auth", (req, res) => {
  const { password } = req.body;
  if (password === adminPassword) {
    const token = jwt.sign({ time: Date(), userId: 12 }, process.env.JWT_SECRET, { expiresIn: '1h' });
    return res.status(200).json({ token });
  } else {
    return res.status(401).json({ message: "unauthorized" });
  }
});




app.listen(PORT, () => {
  console.log(`app running on http://localhost:${PORT}`);
});
