const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');
const sqlite3 = require('sqlite3').verbose();
const { spawn } = require('child_process');
const path = require('path');
const cron = require('node-cron');

const app = express();
const PORT = process.env.PORT || 3001;

// Middleware
app.use(helmet());
app.use(cors());
app.use(express.json());

// Rate limiting
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100 // limit each IP to 100 requests per windowMs
});
app.use('/api/', limiter);

// Database setup
const db = new sqlite3.Database('./database.db', (err) => {
  if (err) {
    console.error('Error opening database:', err.message);
  } else {
    console.log('Connected to SQLite database');
    initializeDatabase();
  }
});

// Initialize database tables
function initializeDatabase() {
  const tables = [
    `CREATE TABLE IF NOT EXISTS devices (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      ip_address TEXT UNIQUE NOT NULL,
      hostname TEXT,
      mac_address TEXT,
      device_type TEXT,
      os_name TEXT,
      os_version TEXT,
      manufacturer TEXT,
      model TEXT,
      serial_number TEXT,
      asset_tag TEXT,
      location TEXT,
      owner TEXT,
      department TEXT,
      purchase_date DATE,
      warranty_expiry DATE,
      cost DECIMAL(10,2),
      cpu_info TEXT,
      memory_total INTEGER, -- in MB
      disk_total INTEGER, -- in GB
      last_boot DATETIME,
      domain_name TEXT,
      last_seen DATETIME DEFAULT CURRENT_TIMESTAMP,
      status TEXT DEFAULT 'active',
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )`,
    `CREATE TABLE IF NOT EXISTS network_devices (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      ip_address TEXT UNIQUE NOT NULL,
      hostname TEXT,
      device_type TEXT,
      vendor TEXT,
      model TEXT,
      ios_version TEXT,
      uptime TEXT,
      interfaces TEXT, -- JSON string of interfaces
      last_seen DATETIME DEFAULT CURRENT_TIMESTAMP,
      status TEXT DEFAULT 'active',
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )`,
    `CREATE TABLE IF NOT EXISTS scan_history (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      scan_type TEXT NOT NULL,
      target_range TEXT,
      devices_found INTEGER DEFAULT 0,
      scan_duration INTEGER, -- in seconds
      status TEXT DEFAULT 'running',
      started_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      completed_at DATETIME
    )`,
    `CREATE TABLE IF NOT EXISTS software_inventory (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      device_id INTEGER,
      software_name TEXT,
      version TEXT,
      publisher TEXT,
      install_date DATE,
      license_key TEXT,
      license_type TEXT,
      is_licensed BOOLEAN DEFAULT 0,
      FOREIGN KEY(device_id) REFERENCES devices(id)
    )`,
    `CREATE TABLE IF NOT EXISTS user_sessions (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      device_id INTEGER,
      username TEXT,
      domain TEXT,
      login_time DATETIME,
      logout_time DATETIME,
      session_duration INTEGER, -- in minutes
      is_active BOOLEAN DEFAULT 1,
      FOREIGN KEY(device_id) REFERENCES devices(id)
    )`,
    `CREATE TABLE IF NOT EXISTS software_licenses (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      software_name TEXT,
      license_key TEXT,
      license_type TEXT, -- volume, retail, oem, etc.
      seats_total INTEGER,
      seats_used INTEGER DEFAULT 0,
      purchase_date DATE,
      expiry_date DATE,
      cost DECIMAL(10,2),
      vendor TEXT,
      notes TEXT,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )`,
    `CREATE TABLE IF NOT EXISTS device_services (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      device_id INTEGER,
      service_name TEXT,
      display_name TEXT,
      status TEXT, -- running, stopped, disabled
      startup_type TEXT, -- automatic, manual, disabled
      account TEXT,
      description TEXT,
      last_checked DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY(device_id) REFERENCES devices(id)
    )`,
    `CREATE TABLE IF NOT EXISTS device_processes (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      device_id INTEGER,
      process_name TEXT,
      pid INTEGER,
      cpu_usage DECIMAL(5,2),
      memory_usage INTEGER, -- in MB
      command_line TEXT,
      user_name TEXT,
      start_time DATETIME,
      last_checked DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY(device_id) REFERENCES devices(id)
    )`,
    `CREATE TABLE IF NOT EXISTS device_ports (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      device_id INTEGER,
      port_number INTEGER,
      protocol TEXT, -- TCP, UDP
      state TEXT, -- open, closed, filtered
      service TEXT,
      version TEXT,
      last_scanned DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY(device_id) REFERENCES devices(id)
    )`,
    `CREATE TABLE IF NOT EXISTS alerts (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      alert_type TEXT, -- device_offline, software_unlicensed, warranty_expiry, etc.
      device_id INTEGER,
      title TEXT,
      message TEXT,
      severity TEXT, -- low, medium, high, critical
      is_acknowledged BOOLEAN DEFAULT 0,
      acknowledged_by TEXT,
      acknowledged_at DATETIME,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY(device_id) REFERENCES devices(id)
    )`,
    `CREATE TABLE IF NOT EXISTS reports (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      report_name TEXT,
      report_type TEXT, -- inventory, software, licenses, security
      parameters TEXT, -- JSON string
      generated_by TEXT,
      file_path TEXT,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )`
  ];

  tables.forEach(sql => {
    db.run(sql, (err) => {
      if (err) {
        console.error('Error creating table:', err.message);
      }
    });
  });
}

// API Routes

// Get all devices
app.get('/api/devices', (req, res) => {
  const sql = `SELECT * FROM devices ORDER BY last_seen DESC`;
  db.all(sql, [], (err, rows) => {
    if (err) {
      res.status(500).json({ error: err.message });
      return;
    }
    res.json({ devices: rows });
  });
});

// Get all network devices
app.get('/api/network-devices', (req, res) => {
  const sql = `SELECT * FROM network_devices ORDER BY last_seen DESC`;
  db.all(sql, [], (err, rows) => {
    if (err) {
      res.status(500).json({ error: err.message });
      return;
    }
    res.json({ devices: rows });
  });
});

// Get device by ID
app.get('/api/devices/:id', (req, res) => {
  const sql = `SELECT * FROM devices WHERE id = ?`;
  db.get(sql, [req.params.id], (err, row) => {
    if (err) {
      res.status(500).json({ error: err.message });
      return;
    }
    if (!row) {
      res.status(404).json({ error: 'Device not found' });
      return;
    }
    res.json({ device: row });
  });
});

// Get software inventory for a device
app.get('/api/devices/:id/software', (req, res) => {
  const sql = `SELECT * FROM software_inventory WHERE device_id = ? ORDER BY software_name`;
  db.all(sql, [req.params.id], (err, rows) => {
    if (err) {
      res.status(500).json({ error: err.message });
      return;
    }
    res.json({ software: rows });
  });
});

// Start network scan
app.post('/api/scan/network', (req, res) => {
  const { range } = req.body;
  if (!range) {
    return res.status(400).json({ error: 'Network range is required' });
  }

  // Insert scan record
  const insertScan = `INSERT INTO scan_history (scan_type, target_range, status) VALUES (?, ?, ?)`;
  db.run(insertScan, ['network', range, 'running'], function(err) {
    if (err) {
      return res.status(500).json({ error: err.message });
    }

    const scanId = this.lastID;
    
    // Start Python network scanner
    const pythonScript = path.join(__dirname, '..', 'python-probe', 'network_scanner.py');
    const scanner = spawn('python', [pythonScript, range]);

    scanner.stdout.on('data', (data) => {
      try {
        const deviceData = JSON.parse(data.toString());
        upsertDevice(deviceData);
      } catch (e) {
        console.log('Scanner output:', data.toString());
      }
    });

    scanner.stderr.on('data', (data) => {
      console.error('Scanner error:', data.toString());
    });

    scanner.on('close', (code) => {
      const updateScan = `UPDATE scan_history SET status = ?, completed_at = CURRENT_TIMESTAMP WHERE id = ?`;
      db.run(updateScan, [code === 0 ? 'completed' : 'failed', scanId]);
    });

    res.json({ message: 'Network scan started', scanId });
  });
});

// Start WMI probe on specific IP
app.post('/api/scan/wmi', (req, res) => {
  const { ip } = req.body;
  if (!ip) {
    return res.status(400).json({ error: 'IP address is required' });
  }

  // Start Python WMI probe
  const pythonScript = path.join(__dirname, '..', 'python-probe', 'wmi_probe.py');
  const probe = spawn('python', [pythonScript, ip]);

  probe.stdout.on('data', (data) => {
    try {
      const deviceData = JSON.parse(data.toString());
      upsertDevice(deviceData);
    } catch (e) {
      console.log('Probe output:', data.toString());
    }
  });

  probe.stderr.on('data', (data) => {
    console.error('Probe error:', data.toString());
  });

  res.json({ message: 'WMI probe started for ' + ip });
});

// Start network device scan using netmiko
app.post('/api/scan/netmiko', (req, res) => {
  const { devices } = req.body; // Array of {ip, device_type, username, password}
  if (!devices || !Array.isArray(devices)) {
    return res.status(400).json({ error: 'Devices array is required' });
  }

  const pythonScript = path.join(__dirname, '..', 'python-probe', 'netmiko_scanner.py');
  const scanner = spawn('python', [pythonScript, JSON.stringify(devices)]);

  scanner.stdout.on('data', (data) => {
    try {
      const deviceData = JSON.parse(data.toString());
      upsertNetworkDevice(deviceData);
    } catch (e) {
      console.log('Netmiko output:', data.toString());
    }
  });

  scanner.stderr.on('data', (data) => {
    console.error('Netmiko error:', data.toString());
  });

  res.json({ message: 'Network device scan started' });
});

// Get scan history
app.get('/api/scans', (req, res) => {
  const sql = `SELECT * FROM scan_history ORDER BY started_at DESC LIMIT 50`;
  db.all(sql, [], (err, rows) => {
    if (err) {
      res.status(500).json({ error: err.message });
      return;
    }
    res.json({ scans: rows });
  });
});

// === NEW ENHANCED FEATURES API ENDPOINTS ===

// Get software licenses
app.get('/api/licenses', (req, res) => {
  const sql = `SELECT * FROM software_licenses ORDER BY software_name`;
  db.all(sql, [], (err, rows) => {
    if (err) {
      res.status(500).json({ error: err.message });
      return;
    }
    res.json({ licenses: rows });
  });
});

// Add/Update software license
app.post('/api/licenses', (req, res) => {
  const { software_name, license_key, license_type, seats_total, purchase_date, expiry_date, cost, vendor, notes } = req.body;
  
  const sql = `INSERT INTO software_licenses 
    (software_name, license_key, license_type, seats_total, purchase_date, expiry_date, cost, vendor, notes) 
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`;
  
  db.run(sql, [software_name, license_key, license_type, seats_total, purchase_date, expiry_date, cost, vendor, notes], function(err) {
    if (err) {
      return res.status(500).json({ error: err.message });
    }
    res.json({ message: 'License added successfully', id: this.lastID });
  });
});

// Get user sessions
app.get('/api/sessions', (req, res) => {
  const sql = `SELECT s.*, d.hostname, d.ip_address 
               FROM user_sessions s 
               LEFT JOIN devices d ON s.device_id = d.id 
               ORDER BY s.login_time DESC LIMIT 100`;
  db.all(sql, [], (err, rows) => {
    if (err) {
      res.status(500).json({ error: err.message });
      return;
    }
    res.json({ sessions: rows });
  });
});

// Get device services
app.get('/api/devices/:id/services', (req, res) => {
  const sql = `SELECT * FROM device_services WHERE device_id = ? ORDER BY service_name`;
  db.all(sql, [req.params.id], (err, rows) => {
    if (err) {
      res.status(500).json({ error: err.message });
      return;
    }
    res.json({ services: rows });
  });
});

// Get device processes
app.get('/api/devices/:id/processes', (req, res) => {
  const sql = `SELECT * FROM device_processes WHERE device_id = ? ORDER BY cpu_usage DESC LIMIT 50`;
  db.all(sql, [req.params.id], (err, rows) => {
    if (err) {
      res.status(500).json({ error: err.message });
      return;
    }
    res.json({ processes: rows });
  });
});

// Get device ports
app.get('/api/devices/:id/ports', (req, res) => {
  const sql = `SELECT * FROM device_ports WHERE device_id = ? ORDER BY port_number`;
  db.all(sql, [req.params.id], (err, rows) => {
    if (err) {
      res.status(500).json({ error: err.message });
      return;
    }
    res.json({ ports: rows });
  });
});

// Get alerts
app.get('/api/alerts', (req, res) => {
  const { severity, acknowledged } = req.query;
  let sql = `SELECT a.*, d.hostname, d.ip_address 
             FROM alerts a 
             LEFT JOIN devices d ON a.device_id = d.id 
             WHERE 1=1`;
  const params = [];
  
  if (severity) {
    sql += ` AND a.severity = ?`;
    params.push(severity);
  }
  
  if (acknowledged !== undefined) {
    sql += ` AND a.is_acknowledged = ?`;
    params.push(acknowledged === 'true' ? 1 : 0);
  }
  
  sql += ` ORDER BY a.created_at DESC LIMIT 100`;
  
  db.all(sql, params, (err, rows) => {
    if (err) {
      res.status(500).json({ error: err.message });
      return;
    }
    res.json({ alerts: rows });
  });
});

// Acknowledge alert
app.put('/api/alerts/:id/acknowledge', (req, res) => {
  const { acknowledged_by } = req.body;
  const sql = `UPDATE alerts SET is_acknowledged = 1, acknowledged_by = ?, acknowledged_at = CURRENT_TIMESTAMP WHERE id = ?`;
  
  db.run(sql, [acknowledged_by, req.params.id], function(err) {
    if (err) {
      return res.status(500).json({ error: err.message });
    }
    res.json({ message: 'Alert acknowledged successfully' });
  });
});

// Update device asset information
app.put('/api/devices/:id/asset', (req, res) => {
  const { asset_tag, location, owner, department, purchase_date, warranty_expiry, cost } = req.body;
  const sql = `UPDATE devices SET asset_tag = ?, location = ?, owner = ?, department = ?, 
               purchase_date = ?, warranty_expiry = ?, cost = ?, updated_at = CURRENT_TIMESTAMP 
               WHERE id = ?`;
  
  db.run(sql, [asset_tag, location, owner, department, purchase_date, warranty_expiry, cost, req.params.id], function(err) {
    if (err) {
      return res.status(500).json({ error: err.message });
    }
    res.json({ message: 'Asset information updated successfully' });
  });
});

// Generate report
app.post('/api/reports/generate', (req, res) => {
  const { report_name, report_type, parameters, generated_by } = req.body;
  
  // Insert report record
  const sql = `INSERT INTO reports (report_name, report_type, parameters, generated_by) VALUES (?, ?, ?, ?)`;
  db.run(sql, [report_name, report_type, JSON.stringify(parameters), generated_by], function(err) {
    if (err) {
      return res.status(500).json({ error: err.message });
    }
    
    // Here you would implement actual report generation logic
    // For now, we'll just return a success message
    res.json({ message: 'Report generation started', reportId: this.lastID });
  });
});

// Get reports
app.get('/api/reports', (req, res) => {
  const sql = `SELECT * FROM reports ORDER BY created_at DESC LIMIT 50`;
  db.all(sql, [], (err, rows) => {
    if (err) {
      res.status(500).json({ error: err.message });
      return;
    }
    res.json({ reports: rows });
  });
});

// Helper function to upsert device
function upsertDevice(deviceData) {
  const sql = `INSERT OR REPLACE INTO devices 
    (ip_address, hostname, mac_address, device_type, os_name, os_version, 
     manufacturer, model, serial_number, cpu_info, memory_total, disk_total, 
     last_boot, domain_name, last_seen, updated_at) 
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP)`;
  
  db.run(sql, [
    deviceData.ip_address,
    deviceData.hostname,
    deviceData.mac_address,
    deviceData.device_type,
    deviceData.os_name,
    deviceData.os_version,
    deviceData.manufacturer,
    deviceData.model,
    deviceData.serial_number,
    deviceData.cpu_info,
    deviceData.memory_total,
    deviceData.disk_total,
    deviceData.last_boot,
    deviceData.domain_name
  ], (err) => {
    if (err) {
      console.error('Error upserting device:', err.message);
    }
  });

  // Insert software inventory if provided
  if (deviceData.software && Array.isArray(deviceData.software)) {
    deviceData.software.forEach(software => {
      const softwareSql = `INSERT OR REPLACE INTO software_inventory 
        (device_id, software_name, version, publisher, install_date) 
        VALUES ((SELECT id FROM devices WHERE ip_address = ?), ?, ?, ?, ?)`;
      
      db.run(softwareSql, [
        deviceData.ip_address,
        software.name,
        software.version,
        software.publisher,
        software.install_date
      ]);
    });
  }
}

// Helper function to upsert network device
function upsertNetworkDevice(deviceData) {
  const sql = `INSERT OR REPLACE INTO network_devices 
    (ip_address, hostname, device_type, vendor, model, ios_version, 
     uptime, interfaces, last_seen, updated_at) 
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP)`;
  
  db.run(sql, [
    deviceData.ip_address,
    deviceData.hostname,
    deviceData.device_type,
    deviceData.vendor,
    deviceData.model,
    deviceData.ios_version,
    deviceData.uptime,
    JSON.stringify(deviceData.interfaces || [])
  ], (err) => {
    if (err) {
      console.error('Error upserting network device:', err.message);
    }
  });
}

// Serve static files from frontend dist
app.use(express.static(path.join(__dirname, '..', 'frontend', 'dist')));

// Catch all handler for SPA
app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, '..', 'frontend', 'dist', 'index.html'));
});

// Schedule periodic scans (every 6 hours)
cron.schedule('0 */6 * * *', () => {
  console.log('Running scheduled network scan...');
  // You can add automatic scanning logic here
});

app.listen(PORT, () => {
  console.log(`Baobob Probe server running on port ${PORT}`);
});

// Graceful shutdown
process.on('SIGINT', () => {
  console.log('Shutting down gracefully...');
  db.close((err) => {
    if (err) {
      console.error('Error closing database:', err.message);
    } else {
      console.log('Database connection closed');
    }
    process.exit(0);
  });
});
