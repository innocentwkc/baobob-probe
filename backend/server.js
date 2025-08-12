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
      FOREIGN KEY(device_id) REFERENCES devices(id)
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

// Helper function to upsert device
function upsertDevice(deviceData) {
  const sql = `INSERT OR REPLACE INTO devices 
    (ip_address, hostname, mac_address, device_type, os_name, os_version, 
     manufacturer, model, serial_number, last_seen, updated_at) 
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP)`;
  
  db.run(sql, [
    deviceData.ip_address,
    deviceData.hostname,
    deviceData.mac_address,
    deviceData.device_type,
    deviceData.os_name,
    deviceData.os_version,
    deviceData.manufacturer,
    deviceData.model,
    deviceData.serial_number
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
