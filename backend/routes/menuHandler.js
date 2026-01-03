const express = require("express");
const router = express.Router();
const pool = require("./db");
const authenticateToken = require('../middleware/auth');


router.get("/", async (req, res) => {
  let conn;
  try {
    conn = await pool.getConnection();
    const rows = await conn.query("SELECT * FROM menu_items;");
    res.status(200).json(rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: err.message });
  } finally {
    if (conn) conn.release();
  }
});



router.post("/", authenticateToken, async(req, res) => {
    let conn;
    try{
        const {category, popular, price, image, name, description} = req.body;
        conn = await pool.getConnection();
        const result = await conn.query(`INSERT INTO menu_items (name, price, category, description, image, popular)
             VALUES (?, ?, ?, ?, ?, ?)`,
            [name, price, category, description, image, popular])

        const insertedId = Number(result.insertId);
        return res.status(200).json({id: insertedId, 
            name: name, price: price, category: category,
             description, popular, image});
    } catch (err){
        console.error(err);
        res.status(500).json({"message": err.message});
    } finally{
        if (conn) conn.release();
    }
})


// PUT route for updating a menu item
router.put("/:id", authenticateToken, async (req, res) => {
  let conn;
  try {
    const id = req.params.id;
    const { category, popular, price, image, name, description } = req.body;

    conn = await pool.getConnection();

    // Check if the menu item exists
    const existingItem = await conn.query(
      "SELECT * FROM menu_items WHERE id = ?",
      [id]
    );

    if (existingItem.length === 0) {
      return res.status(404).json({ message: "Menu item not found" });
    }

    // Update the menu item
    await conn.query(
      `UPDATE menu_items 
       SET name = ?, price = ?, category = ?, description = ?, image = ?, popular = ?
       WHERE id = ?`,
      [name, price, category, description, image, popular, id]
    );

    // Fetch the updated item to return
    const updatedItem = await conn.query(
      "SELECT * FROM menu_items WHERE id = ?",
      [id]
    );

    res.status(200).json(updatedItem[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: err.message });
  } finally {
    if (conn) conn.release();
  }
});

// DELETE route for deleting a menu item
router.delete("/:id", authenticateToken, async (req, res) => {
  let conn;
  try {
    const id = req.params.id;

    conn = await pool.getConnection();

    // Check if the menu item exists
    const existingItem = await conn.query(
      "SELECT * FROM menu_items WHERE id = ?",
      [id]
    );

    if (existingItem.length === 0) {
      return res.status(404).json({ message: "Menu item not found" });
    }

    // Delete the menu item
    await conn.query("DELETE FROM menu_items WHERE id = ?", [id]);

    res.status(200).json({ message: "Menu item deleted successfully" });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: err.message });
  } finally {
    if (conn) conn.release();
  }
});

module.exports = router;
