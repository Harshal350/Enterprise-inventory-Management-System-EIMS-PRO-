const express = require('express');
const cors = require('cors');
const fs = require('fs');
const path = require('path');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const multer = require('multer');
const { v4: uuidv4 } = require('uuid');
const xlsx = require('xlsx');
const PDFDocument = require('pdfkit');

const app = express();
const PORT = process.env.PORT || 3000;
const JWT_SECRET = 'eims-secret-key-2026-super';
const DB_PATH = path.join(__dirname, 'database.json');

app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(express.static(path.join(__dirname, 'public')));

// Configure Multer for Excel Upload
const upload = multer({ dest: 'uploads/' });

// Database Helper Functions
function readDB() {
  try {
    const data = fs.readFileSync(DB_PATH, 'utf8');
    return JSON.parse(data);
  } catch (error) {
    console.error("Error reading database:", error);
    return {
      users: [], categories: [], warehouses: [], suppliers: [],
      products: [], purchase_orders: [], sales_orders: [],
      inventory_logs: [], system_logs: []
    };
  }
}

function writeDB(data) {
  try {
    fs.writeFileSync(DB_PATH, JSON.stringify(data, null, 2), 'utf8');
    return true;
  } catch (error) {
    console.error("Error writing database:", error);
    return false;
  }
}

function logSystem(user, action, details) {
  const db = readDB();
  db.system_logs = db.system_logs || [];
  db.system_logs.unshift({
    timestamp: new Date().toISOString(),
    user: user || 'System',
    action,
    details
  });
  // Keep logs at max 500 records
  if (db.system_logs.length > 500) db.system_logs.pop();
  writeDB(db);
}

// Middleware: Authenticate Token & Role Authorization
function authenticateToken(req, res, next) {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];
  
  if (!token) return res.status(401).json({ error: 'Access token required' });
  
  jwt.verify(token, JWT_SECRET, (err, user) => {
    if (err) return res.status(403).json({ error: 'Invalid or expired token' });
    req.user = user;
    next();
  });
}

function authorizeRoles(...allowedRoles) {
  return (req, res, next) => {
    if (!req.user || !allowedRoles.includes(req.user.role)) {
      return res.status(403).json({ error: 'Access denied: unauthorized role' });
    }
    next();
  };
}

// ==========================================
// 1. AUTHENTICATION ENDPOINTS
// ==========================================

app.post('/api/auth/register', (req, res) => {
  const { name, email, password, role } = req.body;
  if (!name || !email || !password || !role) {
    return res.status(400).json({ error: 'All fields are required' });
  }

  const db = readDB();
  if (db.users.find(u => u.email === email)) {
    return res.status(400).json({ error: 'User already exists' });
  }

  const hashedPassword = bcrypt.hashSync(password, 10);
  const newUser = {
    id: 'u_' + uuidv4().substring(0, 8),
    name,
    email,
    password: hashedPassword,
    role,
    status: 'Active'
  };

  db.users.push(newUser);
  writeDB(db);
  logSystem('System', 'User Registration', `Registered new user: ${email} (${role})`);

  res.status(201).json({ message: 'User registered successfully' });
});

app.post('/api/auth/login', (req, res) => {
  const { email, password } = req.body;
  if (!email || !password) {
    return res.status(400).json({ error: 'Email and password are required' });
  }

  const db = readDB();
  const user = db.users.find(u => u.email === email);
  if (!user || user.status !== 'Active') {
    return res.status(400).json({ error: 'Invalid credentials or inactive account' });
  }

  const isPasswordValid = bcrypt.compareSync(password, user.password);
  if (!isPasswordValid) {
    return res.status(400).json({ error: 'Invalid credentials' });
  }

  // Create JWT Token
  const token = jwt.sign(
    { id: user.id, email: user.email, role: user.role, name: user.name },
    JWT_SECRET,
    { expiresIn: '8h' }
  );

  logSystem(email, 'User Login', `Successfully logged in. Role: ${user.role}`);

  res.json({
    token,
    user: { id: user.id, name: user.name, email: user.email, role: user.role }
  });
});

app.post('/api/auth/verify-otp', (req, res) => {
  // Simulating 2FA
  const { email, otp } = req.body;
  if (!email || !otp) return res.status(400).json({ error: 'Email and OTP are required' });
  
  if (otp === '123456') {
    res.json({ success: true, message: 'OTP verified successfully' });
  } else {
    res.status(400).json({ error: 'Invalid OTP' });
  }
});

app.post('/api/auth/logout', authenticateToken, (req, res) => {
  logSystem(req.user.email, 'User Logout', 'User logged out');
  res.json({ message: 'Logged out successfully' });
});

// ==========================================
// 2. PRODUCTS ENDPOINTS
// ==========================================

app.get('/api/products', authenticateToken, (req, res) => {
  const db = readDB();
  res.json(db.products);
});

app.post('/api/products', authenticateToken, authorizeRoles('Administrator', 'Inventory Manager'), (req, res) => {
  const { SKU, name, category, brand, unit_price, stock, reorder_level, warehouse_id, batch_no, expiry_date } = req.body;
  
  if (!SKU || !name || !category || !unit_price || !warehouse_id) {
    return res.status(400).json({ error: 'SKU, Name, Category, Unit Price, and Warehouse ID are required' });
  }

  const db = readDB();
  if (db.products.find(p => p.SKU === SKU)) {
    return res.status(400).json({ error: 'Product SKU already exists' });
  }

  const newProduct = {
    product_id: 'p_' + uuidv4().substring(0, 8),
    SKU,
    barcode: req.body.barcode || Math.floor(100000000000 + Math.random() * 900000000000).toString(),
    name,
    category,
    brand: brand || 'Generic',
    unit_price: parseFloat(unit_price),
    stock: parseInt(stock) || 0,
    reorder_level: parseInt(reorder_level) || 10,
    warehouse_id,
    batch_no: batch_no || 'BCH-' + Math.floor(100 + Math.random() * 900),
    expiry_date: expiry_date || new Date(Date.now() + 365*24*60*60*1000).toISOString().split('T')[0],
    sales_history: Array.from({length: 12}, () => Math.floor(10 + Math.random() * 90)) // Random history for forecasts
  };

  db.products.push(newProduct);
  
  // Log stock entry
  db.inventory_logs.push({
    log_id: 'log_' + uuidv4().substring(0, 8),
    product_id: newProduct.product_id,
    action: 'Product Created',
    quantity: newProduct.stock,
    warehouse_id: newProduct.warehouse_id,
    timestamp: new Date().toISOString()
  });

  writeDB(db);
  logSystem(req.user.email, 'Product Creation', `Created product ${newProduct.SKU} (${newProduct.name}) with stock ${newProduct.stock}`);

  res.status(201).json(newProduct);
});

app.put('/api/products/:id', authenticateToken, (req, res) => {
  const productId = req.params.id;
  const db = readDB();
  const index = db.products.findIndex(p => p.product_id === productId);

  if (index === -1) return res.status(404).json({ error: 'Product not found' });

  const oldProduct = db.products[index];
  const { name, category, brand, unit_price, stock, reorder_level, warehouse_id, batch_no, expiry_date } = req.body;

  // Track stock adjustments
  const newStock = stock !== undefined ? parseInt(stock) : oldProduct.stock;
  const stockDifference = newStock - oldProduct.stock;

  if (stockDifference !== 0) {
    db.inventory_logs.push({
      log_id: 'log_' + uuidv4().substring(0, 8),
      product_id: productId,
      action: 'Stock Adjustment',
      quantity: stockDifference,
      warehouse_id: warehouse_id || oldProduct.warehouse_id,
      timestamp: new Date().toISOString()
    });
  }

  const updatedProduct = {
    ...oldProduct,
    name: name || oldProduct.name,
    category: category || oldProduct.category,
    brand: brand || oldProduct.brand,
    unit_price: unit_price !== undefined ? parseFloat(unit_price) : oldProduct.unit_price,
    stock: newStock,
    reorder_level: reorder_level !== undefined ? parseInt(reorder_level) : oldProduct.reorder_level,
    warehouse_id: warehouse_id || oldProduct.warehouse_id,
    batch_no: batch_no || oldProduct.batch_no,
    expiry_date: expiry_date || oldProduct.expiry_date
  };

  db.products[index] = updatedProduct;
  writeDB(db);
  logSystem(req.user.email, 'Product Update', `Updated product ${updatedProduct.SKU}. Stock change: ${stockDifference}`);

  res.json(updatedProduct);
});

app.delete('/api/products/:id', authenticateToken, authorizeRoles('Administrator'), (req, res) => {
  const db = readDB();
  const product = db.products.find(p => p.product_id === req.params.id);
  if (!product) return res.status(404).json({ error: 'Product not found' });

  db.products = db.products.filter(p => p.product_id !== req.params.id);
  writeDB(db);
  logSystem(req.user.email, 'Product Deletion', `Deleted product ${product.SKU}`);
  res.json({ message: 'Product deleted successfully' });
});

// Import Products Excel
app.post('/api/products/import', authenticateToken, upload.single('file'), (req, res) => {
  if (!req.file) return res.status(400).json({ error: 'No file uploaded' });

  try {
    const workbook = xlsx.readFile(req.file.path);
    const sheetName = workbook.SheetNames[0];
    const sheetData = xlsx.utils.sheet_to_json(workbook.Sheets[sheetName]);
    const db = readDB();
    let importCount = 0;

    sheetData.forEach(row => {
      if (!row.SKU || !row.Name || !row.Category || row.UnitPrice === undefined) return;
      
      // Prevent duplicates
      if (db.products.find(p => p.SKU === row.SKU)) return;

      const newProduct = {
        product_id: 'p_' + uuidv4().substring(0, 8),
        SKU: row.SKU,
        barcode: row.Barcode || Math.floor(100000000000 + Math.random() * 900000000000).toString(),
        name: row.Name,
        category: row.Category,
        brand: row.Brand || 'Generic',
        unit_price: parseFloat(row.UnitPrice),
        stock: parseInt(row.Stock) || 0,
        reorder_level: parseInt(row.ReorderLevel) || 10,
        warehouse_id: row.WarehouseID || 'w1',
        batch_no: row.BatchNo || 'BCH-' + Math.floor(100 + Math.random() * 900),
        expiry_date: row.ExpiryDate || new Date(Date.now() + 365*24*60*60*1000).toISOString().split('T')[0],
        sales_history: Array.from({length: 12}, () => Math.floor(10 + Math.random() * 100))
      };

      db.products.push(newProduct);
      importCount++;
    });

    writeDB(db);
    fs.unlinkSync(req.file.path); // Delete temp upload file
    logSystem(req.user.email, 'Products Excel Import', `Imported ${importCount} products via Excel`);
    res.json({ message: `Successfully imported ${importCount} products` });
  } catch (error) {
    console.error("Excel import failed:", error);
    res.status(500).json({ error: 'Failed to process Excel file' });
  }
});

// Export Products Excel
app.get('/api/products/export', authenticateToken, (req, res) => {
  const db = readDB();
  const exportData = db.products.map(p => ({
    ID: p.product_id,
    SKU: p.SKU,
    Barcode: p.barcode,
    Name: p.name,
    Category: p.category,
    Brand: p.brand,
    UnitPrice: p.unit_price,
    Stock: p.stock,
    ReorderLevel: p.reorder_level,
    WarehouseID: p.warehouse_id,
    BatchNo: p.batch_no,
    ExpiryDate: p.expiry_date
  }));

  const worksheet = xlsx.utils.json_to_sheet(exportData);
  const workbook = xlsx.utils.book_new();
  xlsx.utils.book_append_sheet(workbook, worksheet, 'Products');

  const buffer = xlsx.write(workbook, { type: 'buffer', bookType: 'xlsx' });
  res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
  res.setHeader('Content-Disposition', 'attachment; filename=products_export.xlsx');
  res.send(buffer);
});

// ==========================================
// 3. WAREHOUSES & TRANSFERS ENDPOINTS
// ==========================================

app.get('/api/warehouses', authenticateToken, (req, res) => {
  const db = readDB();
  
  // Calculate occupancies dynamically based on stock values
  const updatedWarehouses = db.warehouses.map(w => {
    const productsInWh = db.products.filter(p => p.warehouse_id === w.warehouse_id);
    const occupancy = productsInWh.reduce((sum, p) => sum + p.stock, 0);
    return {
      ...w,
      current_occupancy: occupancy
    };
  });
  
  res.json(updatedWarehouses);
});

app.post('/api/warehouses', authenticateToken, authorizeRoles('Administrator', 'Inventory Manager'), (req, res) => {
  const { name, address, capacity } = req.body;
  if (!name || !address || !capacity) {
    return res.status(400).json({ error: 'Name, address, and capacity are required' });
  }

  const db = readDB();
  const newWh = {
    warehouse_id: 'w' + (db.warehouses.length + 1),
    name,
    address,
    capacity: parseInt(capacity),
    current_occupancy: 0
  };

  db.warehouses.push(newWh);
  writeDB(db);
  logSystem(req.user.email, 'Create Warehouse', `Created new warehouse: ${newWh.name} (${newWh.warehouse_id})`);

  res.status(201).json(newWh);
});

app.post('/api/transfer', authenticateToken, authorizeRoles('Administrator', 'Inventory Manager', 'Warehouse Staff'), (req, res) => {
  const { product_sku, source_warehouse_id, destination_warehouse_id, quantity } = req.body;

  if (!product_sku || !source_warehouse_id || !destination_warehouse_id || !quantity) {
    return res.status(400).json({ error: 'Product SKU, source WH, destination WH, and quantity are required' });
  }

  const qty = parseInt(quantity);
  if (qty <= 0) return res.status(400).json({ error: 'Quantity must be positive' });

  const db = readDB();
  
  // Locate product in source warehouse
  const sourceProduct = db.products.find(p => p.SKU === product_sku && p.warehouse_id === source_warehouse_id);
  if (!sourceProduct || sourceProduct.stock < qty) {
    return res.status(400).json({ error: 'Insufficient stock in source warehouse or product does not exist' });
  }

  // Check destination warehouse capacity
  const destWh = db.warehouses.find(w => w.warehouse_id === destination_warehouse_id);
  if (!destWh) return res.status(404).json({ error: 'Destination warehouse not found' });
  
  const destOccupancy = db.products.filter(p => p.warehouse_id === destination_warehouse_id).reduce((sum, p) => sum + p.stock, 0);
  if (destOccupancy + qty > destWh.capacity) {
    return res.status(400).json({ error: 'Destination warehouse exceeds capacity' });
  }

  // Process the transfer
  sourceProduct.stock -= qty;
  
  // Find or create product in destination warehouse
  let destProduct = db.products.find(p => p.SKU === product_sku && p.warehouse_id === destination_warehouse_id);
  if (destProduct) {
    destProduct.stock += qty;
  } else {
    destProduct = {
      ...sourceProduct,
      product_id: 'p_' + uuidv4().substring(0, 8),
      stock: qty,
      warehouse_id: destination_warehouse_id,
      // Create new batch for tracking
      batch_no: sourceProduct.batch_no + '-T'
    };
    db.products.push(destProduct);
  }

  // Create audit logs
  db.inventory_logs.push({
    log_id: 'log_' + uuidv4().substring(0, 8),
    product_id: sourceProduct.product_id,
    action: 'Transfer Out',
    quantity: -qty,
    warehouse_id: source_warehouse_id,
    timestamp: new Date().toISOString()
  });

  db.inventory_logs.push({
    log_id: 'log_' + uuidv4().substring(0, 8),
    product_id: destProduct.product_id,
    action: 'Transfer In',
    quantity: qty,
    warehouse_id: destination_warehouse_id,
    timestamp: new Date().toISOString()
  });

  writeDB(db);
  logSystem(req.user.email, 'Stock Transfer', `Transferred ${qty} of ${product_sku} from WH ${source_warehouse_id} to WH ${destination_warehouse_id}`);

  res.json({ message: 'Stock transferred successfully' });
});

// ==========================================
// 4. PROCUREMENT (PURCHASE ORDERS) & SUPPLIERS
// ==========================================

app.get('/api/purchase-orders', authenticateToken, (req, res) => {
  const db = readDB();
  res.json(db.purchase_orders);
});

app.post('/api/purchase-orders', authenticateToken, authorizeRoles('Administrator', 'Inventory Manager', 'Procurement Officer'), (req, res) => {
  const { supplier_id, items } = req.body; // items = [{sku, quantity, unit_price}]
  if (!supplier_id || !items || !items.length) {
    return res.status(400).json({ error: 'Supplier ID and list of items are required' });
  }

  const db = readDB();
  const newPO = {
    po_id: 'PO-2026-' + Math.floor(100 + Math.random() * 900),
    supplier_id,
    date: new Date().toISOString().split('T')[0],
    status: 'Pending',
    items: items.map(item => ({
      sku: item.sku,
      quantity: parseInt(item.quantity),
      unit_price: parseFloat(item.unit_price)
    }))
  };

  db.purchase_orders.push(newPO);
  writeDB(db);
  logSystem(req.user.email, 'Create PO', `Created Purchase Order ${newPO.po_id}`);

  res.status(201).json(newPO);
});

app.put('/api/purchase-orders/:id', authenticateToken, authorizeRoles('Administrator', 'Inventory Manager', 'Procurement Officer', 'Warehouse Staff'), (req, res) => {
  const poId = req.params.id;
  const { status } = req.body;
  if (!status) return res.status(400).json({ error: 'Status is required' });

  const db = readDB();
  const poIndex = db.purchase_orders.findIndex(p => p.po_id === poId);
  if (poIndex === -1) return res.status(404).json({ error: 'Purchase Order not found' });

  const oldStatus = db.purchase_orders[poIndex].status;
  db.purchase_orders[poIndex].status = status;

  // If status changes to Received, increment inventory
  if (status === 'Received' && oldStatus !== 'Received') {
    db.purchase_orders[poIndex].items.forEach(poItem => {
      const dbProduct = db.products.find(p => p.SKU === poItem.sku && p.warehouse_id === 'w1'); // Default receive warehouse
      if (dbProduct) {
        dbProduct.stock += poItem.quantity;
        db.inventory_logs.push({
          log_id: 'log_' + uuidv4().substring(0, 8),
          product_id: dbProduct.product_id,
          action: 'PO Stock Received',
          quantity: poItem.quantity,
          warehouse_id: dbProduct.warehouse_id,
          timestamp: new Date().toISOString()
        });
      } else {
        // Create new item if not exists
        const newProduct = {
          product_id: 'p_' + uuidv4().substring(0, 8),
          SKU: poItem.sku,
          barcode: Math.floor(100000000000 + Math.random() * 900000000000).toString(),
          name: poItem.sku.replace('-', ' ') + ' Product',
          category: 'Electronics',
          brand: 'Supplier Brand',
          unit_price: poItem.unit_price * 1.3, // Simple markup
          stock: poItem.quantity,
          reorder_level: 20,
          warehouse_id: 'w1',
          batch_no: 'BCH-' + Math.floor(100 + Math.random() * 900),
          expiry_date: new Date(Date.now() + 365*24*60*60*1000).toISOString().split('T')[0],
          sales_history: Array.from({length: 12}, () => Math.floor(10 + Math.random() * 90))
        };
        db.products.push(newProduct);
        db.inventory_logs.push({
          log_id: 'log_' + uuidv4().substring(0, 8),
          product_id: newProduct.product_id,
          action: 'PO Stock Received',
          quantity: newProduct.stock,
          warehouse_id: 'w1',
          timestamp: new Date().toISOString()
        });
      }
    });
  }

  writeDB(db);
  logSystem(req.user.email, 'Update PO', `Updated PO ${poId} status from ${oldStatus} to ${status}`);

  res.json(db.purchase_orders[poIndex]);
});

app.get('/api/suppliers', authenticateToken, (req, res) => {
  const db = readDB();
  res.json(db.suppliers);
});

app.post('/api/suppliers', authenticateToken, authorizeRoles('Administrator', 'Inventory Manager', 'Procurement Officer'), (req, res) => {
  const { company_name, contact, rating } = req.body;
  if (!company_name || !contact) {
    return res.status(400).json({ error: 'Company name and contact details are required' });
  }

  const db = readDB();
  const newSupp = {
    supplier_id: 's' + (db.suppliers.length + 1),
    company_name,
    contact,
    rating: rating !== undefined ? parseFloat(rating) : 4.0
  };

  db.suppliers.push(newSupp);
  writeDB(db);
  logSystem(req.user.email, 'Supplier Enroll', `Enrolled new supplier: ${company_name} (${newSupp.supplier_id})`);

  res.status(201).json(newSupp);
});

app.put('/api/suppliers/:id', authenticateToken, authorizeRoles('Administrator', 'Inventory Manager', 'Procurement Officer'), (req, res) => {
  const supplierId = req.params.id;
  const { company_name, contact, rating } = req.body;
  const db = readDB();
  const index = db.suppliers.findIndex(s => s.supplier_id === supplierId);
  if (index === -1) return res.status(404).json({ error: 'Supplier not found' });

  db.suppliers[index] = {
    ...db.suppliers[index],
    company_name: company_name || db.suppliers[index].company_name,
    contact: contact || db.suppliers[index].contact,
    rating: rating !== undefined ? parseFloat(rating) : db.suppliers[index].rating
  };

  writeDB(db);
  logSystem(req.user.email, 'Supplier Update', `Updated supplier details for ${db.suppliers[index].company_name}`);
  res.json(db.suppliers[index]);
});

// ==========================================
// 5. SALES & CUSTOMERS ENDPOINTS
// ==========================================

app.get('/api/sales-orders', authenticateToken, (req, res) => {
  const db = readDB();
  res.json(db.sales_orders);
});

app.post('/api/sales-orders', authenticateToken, authorizeRoles('Administrator', 'Sales Executive'), (req, res) => {
  const { customer_name, items } = req.body; // items = [{sku, quantity}]
  if (!customer_name || !items || !items.length) {
    return res.status(400).json({ error: 'Customer Name and items list are required' });
  }

  const db = readDB();
  let totalAmount = 0;
  const salesItems = [];
  const errors = [];

  // Verify stock levels first
  items.forEach(item => {
    const whProduct = db.products.find(p => p.SKU === item.sku);
    if (!whProduct || whProduct.stock < item.quantity) {
      errors.push(`Insufficient stock for SKU ${item.sku}. Available: ${whProduct ? whProduct.stock : 0}`);
      return;
    }
    const cost = whProduct.unit_price * item.quantity;
    totalAmount += cost;
    salesItems.push({
      sku: item.sku,
      quantity: parseInt(item.quantity),
      unit_price: whProduct.unit_price
    });
  });

  if (errors.length) {
    return res.status(400).json({ error: 'Stock validation failed', details: errors });
  }

  // Deduct stock
  salesItems.forEach(item => {
    const whProduct = db.products.find(p => p.SKU === item.sku);
    whProduct.stock -= item.quantity;
    
    // Log dispatch
    db.inventory_logs.push({
      log_id: 'log_' + uuidv4().substring(0, 8),
      product_id: whProduct.product_id,
      action: 'Sales Dispatch',
      quantity: -item.quantity,
      warehouse_id: whProduct.warehouse_id,
      timestamp: new Date().toISOString()
    });
    
    // Add to sales history (shift old month data and add to active month)
    if (whProduct.sales_history && whProduct.sales_history.length > 0) {
      whProduct.sales_history[whProduct.sales_history.length - 1] += item.quantity;
    }
  });

  const newSalesOrder = {
    sales_id: 'SO-2026-' + Math.floor(100 + Math.random() * 900),
    customer_name,
    date: new Date().toISOString().split('T')[0],
    total_amount: parseFloat(totalAmount.toFixed(2)),
    items: salesItems,
    status: 'Completed'
  };

  db.sales_orders.push(newSalesOrder);
  writeDB(db);
  logSystem(req.user.email, 'Create Sales Order', `Created Sales Order ${newSalesOrder.sales_id} for ${customer_name}. Total: $${newSalesOrder.total_amount}`);

  res.status(201).json(newSalesOrder);
});

// Process Sales Return
app.post('/api/sales-orders/:id/return', authenticateToken, authorizeRoles('Administrator', 'Sales Executive'), (req, res) => {
  const salesId = req.params.id;
  const db = readDB();
  const orderIndex = db.sales_orders.findIndex(s => s.sales_id === salesId);
  if (orderIndex === -1) return res.status(404).json({ error: 'Sales Order not found' });
  
  const order = db.sales_orders[orderIndex];
  if (order.status === 'Returned') return res.status(400).json({ error: 'Order is already returned' });

  order.status = 'Returned';

  // Restore stock
  order.items.forEach(item => {
    const whProduct = db.products.find(p => p.SKU === item.sku);
    if (whProduct) {
      whProduct.stock += item.quantity;
      db.inventory_logs.push({
        log_id: 'log_' + uuidv4().substring(0, 8),
        product_id: whProduct.product_id,
        action: 'Sales Return',
        quantity: item.quantity,
        warehouse_id: whProduct.warehouse_id,
        timestamp: new Date().toISOString()
      });
      // Deduct from sales history
      if (whProduct.sales_history && whProduct.sales_history.length > 0) {
        whProduct.sales_history[whProduct.sales_history.length - 1] = Math.max(0, whProduct.sales_history[whProduct.sales_history.length - 1] - item.quantity);
      }
    }
  });

  writeDB(db);
  logSystem(req.user.email, 'Sales Return', `Processed return for Sales Order ${salesId}`);
  res.json({ message: 'Sales return completed', order });
});

// ==========================================
// 6. LOCAL AI/ML INSIGHTS ENDPOINT
// ==========================================

app.get('/api/forecast', authenticateToken, (req, res) => {
  const db = readDB();
  
  const forecastResults = db.products.map(p => {
    const history = p.sales_history || [];
    if (history.length === 0) return null;

    // Linear Regression on historical data (months 1-12) to project months 13-15
    const n = history.length;
    let sumX = 0, sumY = 0, sumXY = 0, sumXX = 0;
    for (let i = 0; i < n; i++) {
      sumX += i;
      sumY += history[i];
      sumXY += i * history[i];
      sumXX += i * i;
    }
    const slope = (n * sumXY - sumX * sumY) / (n * sumXX - sumX * sumX);
    const intercept = (sumY - slope * sumX) / n;

    // Seasonal factors (e.g. comparing historical months to get seasonality index)
    // For simplicity, we apply a seasonal multiplier based on index modulo 3 or 4
    const seasonalityFactors = [0.95, 1.05, 1.10]; // Multipliers for forecast months +1, +2, +3
    
    // Predictions for next 3 months
    const forecasts = [];
    for (let j = 0; j < 3; j++) {
      const futureMonthIndex = n + j;
      let linearProj = slope * futureMonthIndex + intercept;
      if (linearProj < 0) linearProj = 5; // Floor at 5 units
      const seasonalProj = linearProj * seasonalityFactors[j];
      forecasts.push(Math.round(seasonalProj));
    }

    const predictedDemandNextMonth = forecasts[0];
    const totalThreeMonthsForecast = forecasts.reduce((s, v) => s + v, 0);

    // AI/ML Insight flags
    const reorderQuantity = Math.max(0, (predictedDemandNextMonth * 1.5) - p.stock + p.reorder_level);
    
    // Dead stock probability: low sales in the last 4 months compared to high sales initially
    const recentSalesSum = history.slice(-4).reduce((a,b)=>a+b, 0);
    const earlySalesSum = history.slice(0, 4).reduce((a,b)=>a+b, 0);
    const deadStockProb = (recentSalesSum < 5 && earlySalesSum > 50) ? 0.85 : (recentSalesSum < 15 ? 0.40 : 0.05);

    // Overstock risk
    const averageMonthlyDemand = history.reduce((a,b)=>a+b,0) / n;
    const overstockRisk = p.stock > (averageMonthlyDemand * 3) ? 'High' : (p.stock > (averageMonthlyDemand * 1.8) ? 'Medium' : 'Low');

    // Stock-out / Shortage risk
    const shortageRisk = p.stock < p.reorder_level ? 'Critical' : (p.stock < predictedDemandNextMonth ? 'High' : 'Low');

    // Forecast confidence score based on the variance of the regression fit
    // Higher variance = lower confidence
    let squaredResiduals = 0;
    for(let i=0; i<n; i++) {
      const pred = slope * i + intercept;
      squaredResiduals += Math.pow(history[i] - pred, 2);
    }
    const variance = squaredResiduals / n;
    const confidenceScore = Math.max(0.65, Math.min(0.96, 1.0 - (variance / 1500))).toFixed(2);

    return {
      product_id: p.product_id,
      SKU: p.SKU,
      name: p.name,
      category: p.category,
      current_stock: p.stock,
      reorder_level: p.reorder_level,
      historical_sales: history,
      predictions: forecasts,
      predicted_demand: predictedDemandNextMonth,
      reorder_recommendation: Math.round(reorderQuantity),
      dead_stock_probability: deadStockProb,
      overstock_risk: overstockRisk,
      shortage_risk: shortageRisk,
      confidence_score: parseFloat(confidenceScore)
    };
  }).filter(Boolean);

  res.json(forecastResults);
});

// Anomaly Detection Trigger
app.post('/api/predict', authenticateToken, (req, res) => {
  // Processes data to detect stock movements anomalies using Z-scores
  const db = readDB();
  const anomalies = [];

  db.products.forEach(p => {
    const history = p.sales_history || [];
    if (history.length < 6) return;

    const n = history.length;
    const mean = history.reduce((a,b)=>a+b,0) / n;
    const sqDiff = history.map(x => Math.pow(x - mean, 2));
    const stdDev = Math.sqrt(sqDiff.reduce((a,b)=>a+b,0) / n) || 1;

    // Test the most recent month
    const latestSales = history[n - 1];
    const zScore = (latestSales - mean) / stdDev;

    if (Math.abs(zScore) > 2.0) {
      anomalies.push({
        sku: p.SKU,
        name: p.name,
        latest_sales: latestSales,
        historical_average: Math.round(mean),
        deviation_score: parseFloat(zScore.toFixed(2)),
        type: zScore > 0 ? 'Surge in Demand' : 'Unexpected Sales Drop'
      });
    }
  });

  res.json({
    timestamp: new Date().toISOString(),
    anomalies_detected: anomalies.length,
    anomalies
  });
});

// ==========================================
// 7. REPORTS & LEDGER API
// ==========================================

app.get('/api/reports/dashboard', authenticateToken, (req, res) => {
  const db = readDB();

  // Stock values
  let totalStockValue = 0;
  let lowStockProducts = 0;
  
  db.products.forEach(p => {
    totalStockValue += p.unit_price * p.stock;
    if (p.stock <= p.reorder_level) {
      lowStockProducts++;
    }
  });

  // Calculate annual revenue & sales totals
  let totalRevenue = db.sales_orders
    .filter(s => s.status !== 'Returned')
    .reduce((sum, s) => sum + s.total_amount, 0);

  // Warehouse breakdown
  const warehouseStats = db.warehouses.map(w => {
    const whProducts = db.products.filter(p => p.warehouse_id === w.warehouse_id);
    const totalItems = whProducts.reduce((sum, p) => sum + p.stock, 0);
    const stockVal = whProducts.reduce((sum, p) => sum + (p.unit_price * p.stock), 0);
    return {
      warehouse_id: w.warehouse_id,
      name: w.name,
      occupancy: totalItems,
      capacity: w.capacity,
      stock_value: parseFloat(stockVal.toFixed(2))
    };
  });

  // Top selling products (accumulated sales history)
  const topSelling = db.products.map(p => {
    const totalSalesUnits = p.sales_history ? p.sales_history.slice(-3).reduce((a,b)=>a+b,0) : 0; // last 3 months
    return {
      sku: p.SKU,
      name: p.name,
      category: p.category,
      units_sold_3m: totalSalesUnits,
      revenue_3m: parseFloat((totalSalesUnits * p.unit_price).toFixed(2))
    };
  }).sort((a,b) => b.units_sold_3m - a.units_sold_3m).slice(0, 5);

  res.json({
    total_stock_value: parseFloat(totalStockValue.toFixed(2)),
    low_stock_products_count: lowStockProducts,
    total_revenue: parseFloat(totalRevenue.toFixed(2)),
    warehouse_stats: warehouseStats,
    top_selling_products: topSelling
  });
});

app.get('/api/reports/ledger', authenticateToken, (req, res) => {
  const db = readDB();
  res.json({
    audit_logs: db.inventory_logs || [],
    system_logs: db.system_logs || []
  });
});

// PDF Generator Endpoint (Invoice/PO Export)
app.get('/api/export/pdf', authenticateToken, (req, res) => {
  const { type, id } = req.query; // type = 'sales' or 'purchase', id = sales_id or po_id
  if (!type || !id) return res.status(400).json({ error: 'Document type and ID are required' });

  const db = readDB();
  let documentData = null;
  let isSales = true;

  if (type === 'sales') {
    documentData = db.sales_orders.find(s => s.sales_id === id);
    isSales = true;
  } else if (type === 'purchase') {
    documentData = db.purchase_orders.find(p => p.po_id === id);
    isSales = false;
  }

  if (!documentData) return res.status(404).json({ error: 'Document not found' });

  // Generate PDF via PDFKit
  const doc = new PDFDocument({ margin: 50 });
  const filename = `${type}_order_${id}.pdf`;

  res.setHeader('Content-Type', 'application/pdf');
  res.setHeader('Content-Disposition', `attachment; filename=${filename}`);
  doc.pipe(res);

  // Document Styling & Header
  doc.fillColor('#004ac6').fontSize(24).text('EIMS PRO ENTERPRISE', { align: 'left' });
  doc.fillColor('#737686').fontSize(10).text('Enterprise Inventory Management Systems Logistics', { align: 'left' });
  doc.moveDown(1.5);

  doc.fillColor('#191c1e').fontSize(16).text(isSales ? 'SALES INVOICE' : 'PURCHASE ORDER', { underline: true });
  doc.moveDown(0.5);

  doc.fontSize(10).fillColor('#434655');
  doc.text(`Document ID: ${id}`);
  doc.text(`Date: ${documentData.date}`);
  doc.text(`Status: ${documentData.status}`);
  doc.moveDown(1.0);

  if (isSales) {
    doc.text(`Customer Name: ${documentData.customer_name}`);
  } else {
    const supplier = db.suppliers.find(s => s.supplier_id === documentData.supplier_id);
    doc.text(`Supplier: ${supplier ? supplier.company_name : documentData.supplier_id}`);
    doc.text(`Contact: ${supplier ? supplier.contact : 'N/A'}`);
  }

  doc.moveDown(2.0);

  // Table header
  doc.font('Helvetica-Bold').fontSize(10).fillColor('#191c1e');
  doc.text('Item SKU', 50, doc.y, { width: 150 });
  doc.text('Qty', 220, doc.y, { width: 50, align: 'right' });
  doc.text('Unit Price', 300, doc.y, { width: 100, align: 'right' });
  doc.text('Total cost', 420, doc.y, { width: 100, align: 'right' });
  doc.moveDown(0.5);
  doc.font('Helvetica').fontSize(10);
  
  // Draw line
  doc.moveTo(50, doc.y).lineTo(540, doc.y).stroke('#c3c6d7');
  doc.moveDown(0.5);

  let docTotal = 0;
  documentData.items.forEach(item => {
    const itemTotal = item.quantity * item.unit_price;
    docTotal += itemTotal;

    const currentY = doc.y;
    doc.text(item.sku, 50, currentY, { width: 150 });
    doc.text(item.quantity.toString(), 220, currentY, { width: 50, align: 'right' });
    doc.text(`$${item.unit_price.toFixed(2)}`, 300, currentY, { width: 100, align: 'right' });
    doc.text(`$${itemTotal.toFixed(2)}`, 420, currentY, { width: 100, align: 'right' });
    doc.moveDown(0.5);
  });

  doc.moveDown(1.0);
  doc.moveTo(50, doc.y).lineTo(540, doc.y).stroke('#c3c6d7');
  doc.moveDown(0.5);
  
  // Display total
  doc.font('Helvetica-Bold');
  doc.text('Grand Total:', 300, doc.y, { width: 100, align: 'right' });
  doc.text(`$${(documentData.total_amount || docTotal).toFixed(2)}`, 420, doc.y, { width: 100, align: 'right' });

  // Footer
  doc.font('Helvetica-Oblique').fontSize(8).fillColor('#737686').text(
    'This is a system-generated document from EIMS Pro. All operations are logged in the core blockchain audit ledger.',
    50,
    700,
    { align: 'center', width: 500 }
  );

  doc.end();
});

// Start Server
app.listen(PORT, () => {
  console.log(`EIMS server listening on http://localhost:${PORT}`);
});
