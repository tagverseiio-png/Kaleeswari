const express = require("express");
const router = express.Router();
const crypto = require("crypto");
const pool = require("./db");
const authenticateToken = require("../middleware/auth");
const { sendConciergeMail } = require("../utils/mailer");

/**
 * PUBLIC ROUTE: POST /contact
 * Visitor submits a message
 */
router.post("/", async (req, res) => {
  try {
    const { name, email, message } = req.body;

    if (!name || !email || !message) {
      return res.status(400).json({ error: "name, email, and message are required" });
    }

    const id = crypto.randomUUID();
    const date = new Date().toISOString().slice(0, 19).replace("T", " "); // MariaDB-friendly
    const read = false;

    const sql = `
    INSERT INTO contact_submissions (id, name, email, message, date, \`read\`)
    VALUES (?, ?, ?, ?, ?, ?)
    `;
    await pool.query(sql, [id, name, email, message, date, read]);

    res.status(201).json({ id, name, email, message, date, read });

    sendConciergeMail({name, email, message, date});
  } catch (err) {
    console.error("Error saving contact submission:", err);
    res.status(500).json({ error: "Internal server error" });
  }
});

/**
 * ADMIN ROUTE: GET /contact/admin?date=YYYY-MM-DD
 * Fetch all messages for a specific date
 */
router.get("/", authenticateToken, async (req, res) => {
  try {
    const { date } = req.query;

    if (!date) {
      return res.status(400).json({ error: "date query parameter is required" });
    }

    const sql = `
      SELECT id, name, email, message, date, \`read\`
      FROM contact_submissions
      WHERE DATE(date) = ?
      ORDER BY \`read\` ASC, date ASC
    `;

    const rows = await pool.query(sql, [date]);

    res.json(rows); // returns [] if no messages
  } catch (err) {
    console.error("Error fetching contact submissions:", err);
    res.status(500).json({ error: "Internal server error" });
  }
});

module.exports = router;
