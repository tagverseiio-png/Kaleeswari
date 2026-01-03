// routes/orders.js
const express = require("express");
const router = express.Router();
const pool = require("./db");
const authenticateToken = require('../middleware/auth');
const {sendOrderMail } = require("../utils/mailer.js");

// POST /orders - Place a new order
router.post('/', async (req, res) => {
  const { customer, items, total } = req.body;

  console.log('Received order request:', JSON.stringify(req.body, null, 2));

  // Enhanced validation
  if (!customer || !items || !Array.isArray(items) || items.length === 0 || typeof total !== 'number') {
    return res.status(400).json({ error: 'Invalid request body' });
  }

  // Validate customer object
  if (!customer.name || !customer.phone || !customer.email || !customer.address) {
    return res.status(400).json({ error: 'Customer information incomplete' });
  }

  let connection;
  try {
    connection = await pool.getConnection();
    console.log('Database connection established');
    
    // Start transaction
    await connection.beginTransaction();
    console.log('Transaction started');

    // First, let's check what menu items exist
    console.log('Checking menu items in database...');
    const allMenuItems = await connection.query('SELECT id, name, price FROM menu_items');
    console.log('Available menu items:', allMenuItems);

    // Check if customer exists, create if not
    console.log('Checking for customer with email:', customer.email);
    const existingCustomers = await connection.query(
      'SELECT id FROM customers WHERE email = ?',
      [customer.email]
    );
    
    let customerId;
    if (existingCustomers && existingCustomers.length > 0) {
      customerId = existingCustomers[0].id;
      console.log('Existing customer found with ID:', customerId);
    } else {
      console.log('Creating new customer...');
      const customerResult = await connection.query(
        'INSERT INTO customers (name, phone, email, address) VALUES (?, ?, ?, ?)',
        [customer.name, customer.phone, customer.email, customer.address]
      );
      customerId = customerResult.insertId;
      console.log('New customer created with ID:', customerId);
    }

    // Generate unique idempotency key
    const idempotencyKey = require('crypto').randomBytes(32).toString('hex');
    console.log('Generated idempotency key');

    // Insert order with initial total (will be updated later)
    console.log('Inserting order for customer ID:', customerId);
    const orderResult = await connection.query(
      'INSERT INTO orders (customer_id, total, idempotency_key) VALUES (?, ?, ?)',
      [customerId, total, idempotencyKey]
    );
    const orderId = orderResult.insertId;
    console.log('Order created with ID:', orderId);

    // Insert order items and verify prices
    let calculatedTotal = 0;
    console.log('Processing', items.length, 'order items...');
    
    for (const item of items) {
      console.log('Processing item:', item);
      
      // Validate item structure
      if (!item.itemId || !item.name || !item.quantity || item.quantity <= 0) {
        throw new Error(`Invalid item structure: ${JSON.stringify(item)}`);
      }

      // Verify item exists and get correct price
      console.log(`Looking up menu item with ID: ${item.itemId} (type: ${typeof item.itemId})`);
      const menuItems = await connection.query(
        'SELECT id, name, price FROM menu_items WHERE id = ?',
        [item.itemId]
      );

      console.log('Query result for menu item:', menuItems);

      if (!menuItems || menuItems.length === 0) {
        // Check if item ID might be a string instead of number
        const menuItemsAsString = await connection.query(
          'SELECT id, name, price FROM menu_items WHERE id = ?',
          [String(item.itemId)]
        );
        
        if (!menuItemsAsString || menuItemsAsString.length === 0) {
          console.error(`Menu item with ID ${item.itemId} not found in database.`);
          console.error('Available menu item IDs:', allMenuItems.map(mi => mi.id));
          throw new Error(`Menu item "${item.name}" (ID: ${item.itemId}) is not available. Please check the menu and try again.`);
        }
        
        const correctPrice = parseFloat(menuItemsAsString[0].price);
        const itemTotal = correctPrice * item.quantity;
        
        await connection.query(
          'INSERT INTO order_items (order_id, item_id, name, quantity, price) VALUES (?, ?, ?, ?, ?)',
          [orderId, menuItemsAsString[0].id, item.name, item.quantity, correctPrice]
        );
        
        calculatedTotal += itemTotal;
      } else {
        const correctPrice = parseFloat(menuItems[0].price);
        const itemTotal = correctPrice * item.quantity;
        
        console.log(`Item found: ${menuItems[0].name}, Price: ${correctPrice}, Quantity: ${item.quantity}, Item Total: ${itemTotal}`);
        
        // Insert order item with correct price from database
        await connection.query(
          'INSERT INTO order_items (order_id, item_id, name, quantity, price) VALUES (?, ?, ?, ?, ?)',
          [orderId, menuItems[0].id, item.name, item.quantity, correctPrice]
        );

        calculatedTotal += itemTotal;
      }

      
    }

    console.log('Calculated total:', calculatedTotal, 'Provided total:', total);

    // Verify total matches calculated value (allow small rounding differences)
    if (Math.abs(total - calculatedTotal) > 0.01) {
      console.warn(`Total mismatch. Provided: ${total}, Calculated: ${calculatedTotal}`);
      // For now, we'll use the calculated total to ensure consistency
      // In production, you might want to be stricter about this
    }

    // Update order with verified total
    await connection.query(
      'UPDATE orders SET total = ? WHERE id = ?',
      [calculatedTotal, orderId]
    );

    await connection.commit();
    console.log('Transaction committed successfully');

    // Generate order ID in format ORD-XXXX
    const orderIdFormatted = `ORD-${String(orderId).padStart(4, '0')}`;
    console.log('Order formatted ID:', orderIdFormatted);

    // Get the created order with timestamp
    const createdOrders = await connection.query(
      'SELECT created_at FROM orders WHERE id = ?',
      [orderId]
    );

    res.status(201).json({
      success: true,
      id: orderIdFormatted,
      customer,
      items: items.map(item => ({
        itemId: item.itemId,
        name: item.name,
        quantity: item.quantity,
        price: item.price
      })),
      total: calculatedTotal,
      date: createdOrders[0]?.created_at || new Date(),
      message: 'Order placed successfully!'
    });


    sendOrderMail({
            id: orderIdFormatted,
            customer,
            items: items.map(i => ({
            name: i.name,
            quantity: i.quantity,
            price: i.price,
            category: i.category
        })),
        total: calculatedTotal
    }); 


  } catch (error) {
    console.error('Error placing order:', error.message);
    console.error('Stack trace:', error.stack);
    
    if (connection) {
      try {
        await connection.rollback();
        console.log('Transaction rolled back');
      } catch (rollbackError) {
        console.error('Rollback error:', rollbackError);
      }
    }
    
    // Provide user-friendly error messages
    if (error.message.includes('Menu item')) {
      res.status(400).json({ 
        error: error.message,
        details: 'Please check if all items are available in the menu.'
      });
    } else if (error.message.includes('Invalid item structure')) {
      res.status(400).json({ error: 'One or more items in your order are invalid.' });
    } else {
      res.status(500).json({ 
        error: 'Failed to place order. Please try again.',
        details: process.env.NODE_ENV === 'development' ? error.message : undefined
      });
    }
  } finally {
    if (connection) {
      try {
        connection.release();
        console.log('Database connection released');
      } catch (releaseError) {
        console.error('Connection release error:', releaseError);
      }
    }
  }

  
});

// GET /orders - Get orders for a specific date
router.get('/', authenticateToken, async (req, res) => {
  const { date } = req.query;

  if (!date) {
    return res.status(400).json({ error: 'Date parameter is required' });
  }

  // Validate date format (YYYY-MM-DD)
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) {
    return res.status(400).json({ error: 'Invalid date format. Expected YYYY-MM-DD' });
  }

  try {
    const orders = await pool.query(`
      SELECT 
        o.id as order_id,
        o.total,
        o.created_at,
        c.name as customer_name,
        c.phone as customer_phone,
        c.email as customer_email,
        c.address as customer_address
      FROM orders o
      JOIN customers c ON o.customer_id = c.id
      WHERE DATE(o.created_at) = ?
      ORDER BY o.created_at DESC
    `, [date]);

    if (!orders || !Array.isArray(orders)) {
      return res.status(500).json({ error: 'Failed to fetch orders' });
    }

    // Fetch order items for each order
    const fullOrders = [];
    for (const order of orders) {
      const items = await pool.query(`
        SELECT item_id, name, quantity, price
        FROM order_items
        WHERE order_id = ?
      `, [Number(order.order_id)]);

      const orderItems = Array.isArray(items) ? items : [];

      fullOrders.push({
        id: `ORD-${String(order.order_id).padStart(4, '0')}`,
        customer: {
          name: order.customer_name,
          phone: order.customer_phone,
          email: order.customer_email,
          address: order.customer_address
        },
        items: orderItems.map(item => ({
          itemId: Number(item.item_id),
          name: item.name,
          quantity: item.quantity,
          price: parseFloat(item.price)
        })),
        total: parseFloat(order.total),
        date: order.created_at
      });
    }

    res.json(fullOrders);
  } catch (error) {
    console.error('Error fetching orders:', error);
    res.status(500).json({ error: 'Failed to fetch orders' });
  }
});

module.exports = router;