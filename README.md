# Baobob Probe

A comprehensive network discovery and inventory management system built with modern web technologies. Baobob Probe provides automated network scanning, device discovery, and detailed system inventory capabilities.

## 🚀 Features

### Network Discovery
- **Network Range Scanning**: Discover devices across IP ranges using nmap
- **WMI Probing**: Detailed Windows system information gathering
- **Network Equipment Scanning**: Connect to routers, switches, and firewalls via SSH/Telnet using netmiko

### Device Management
- **Real-time Device Inventory**: Track computers, network equipment, and other devices
- **Software Inventory**: Detailed software installation tracking for Windows machines
- **Hardware Information**: Manufacturer, model, serial numbers, and specifications
- **Network Interface Details**: Port status, IP addresses, and configuration

### Modern Web Interface
- **Responsive Dashboard**: Overview of network infrastructure
- **Device Management**: Search, filter, and manage discovered devices
- **Scan History**: Track and monitor scanning activities
- **Real-time Updates**: Live status updates and notifications

## 🏗️ Architecture

### Frontend
- **Vue.js 3** - Modern reactive frontend framework
- **Tailwind CSS** - Utility-first CSS framework for beautiful UI
- **Pinia** - State management
- **Vue Router** - Client-side routing
- **Axios** - HTTP client for API communication

### Backend
- **Node.js** with **Express** - RESTful API server
- **SQLite** - Lightweight database for device and scan storage
- **Rate Limiting** - API protection and throttling
- **CORS** - Cross-origin resource sharing support

### Probing Tools
- **Python WMI** - Windows Management Instrumentation for system details
- **Netmiko** - Network device automation and information gathering
- **Python-nmap** - Network discovery and port scanning

## 📋 Prerequisites

### System Requirements
- **Node.js** 16+ and npm
- **Python** 3.7+ with pip
- **Windows** (for WMI probing functionality)
- **Network access** to target devices

### Python Dependencies
```bash
# Core networking and system tools
pywin32==306        # Windows API access
WMI==1.5.1         # Windows Management Instrumentation
netmiko==4.2.0      # Network device automation
python-nmap==0.7.1  # Network discovery
psutil==5.9.6       # System and process utilities
requests==2.31.0    # HTTP library
```

## 🛠️ Installation

### 1. Clone the Repository
```bash
git clone <repository-url>
cd baobob-probe
```

### 2. Install All Dependencies
```bash
# Install all dependencies (Node.js, Python, and frontend)
npm run setup
```

### 3. Manual Installation (Alternative)
If the automated setup fails, install dependencies manually:

```bash
# Install root dependencies
npm install

# Install backend dependencies
cd backend
npm install
cd ..

# Install frontend dependencies
cd frontend
npm install
cd ..

# Install Python dependencies
cd python-probe
pip install -r requirements.txt
cd ..
```

## 🚀 Quick Start

### Development Mode
Run both frontend and backend simultaneously:
```bash
npm run dev
```

This starts:
- **Backend API**: http://localhost:3000
- **Frontend**: http://localhost:8080 (with proxy to backend)

### Production Mode
Build and run in production:
```bash
# Build frontend
cd frontend
npm run build
cd ..

# Start production server
npm start
```

### Individual Components
```bash
# Backend only
npm run backend

# Frontend only
npm run frontend
```

## 📖 Usage Guide

### 1. Network Discovery
1. **Access the Dashboard** at http://localhost:8080
2. **Click "Network Scan"** to discover devices
3. **Enter IP range** (e.g., `192.168.1.0/24`)
4. **Monitor progress** in real-time as devices are discovered

### 2. WMI Probing (Windows Systems)
1. **Navigate to Devices** section
2. **Click "WMI Probe"** for detailed Windows information
3. **Enter target IP** address
4. **View detailed results** including software inventory

### 3. Network Equipment Scanning
1. **Go to Network Equipment** section
2. **Click "Scan Equipment"**
3. **Configure device credentials**:
   - IP address
   - Device type (Cisco IOS, Juniper, etc.)
   - SSH/Telnet credentials
4. **Review interface and configuration details**

### 4. Device Management
- **Search and filter** devices by type, OS, manufacturer
- **View detailed information** for each device
- **Track software installations** and hardware specifications
- **Monitor device status** and last seen timestamps

## 🔧 Configuration

### Backend Configuration
The backend server can be configured via environment variables:

```bash
# Server port (default: 3000)
PORT=3000

# Database path (default: ./database.db)
DB_PATH=./database.db

# Rate limiting (requests per 15 minutes, default: 100)
RATE_LIMIT=100
```

### Network Scanning Configuration
Modify scanning parameters in the Python scripts:

```python
# python-probe/network_scanner.py
max_threads = 50  # Concurrent scan threads
timeout = 10      # Network timeout in seconds

# python-probe/wmi_probe.py
# Configure WMI connection timeouts and retry logic

# python-probe/netmiko_scanner.py
session_timeout = 30  # SSH session timeout
```

## 📊 API Documentation

### Device Management
```bash
# Get all devices
GET /api/devices

# Get specific device
GET /api/devices/:id

# Get device software inventory
GET /api/devices/:id/software
```

### Network Equipment
```bash
# Get all network devices
GET /api/network-devices
```

### Scanning Operations
```bash
# Start network scan
POST /api/scan/network
Body: { "range": "192.168.1.0/24" }

# Start WMI probe
POST /api/scan/wmi
Body: { "ip": "192.168.1.100" }

# Start netmiko scan
POST /api/scan/netmiko
Body: { "devices": [...] }

# Get scan history
GET /api/scans
```

## 🔒 Security Considerations

### Network Access
- **Firewall Rules**: Ensure appropriate firewall rules for network scanning
- **Credentials**: Store network device credentials securely
- **Rate Limiting**: API rate limiting is enabled by default

### WMI Access
- **Administrative Rights**: WMI probing requires appropriate permissions
- **Network Authentication**: Configure proper network authentication for remote WMI

### Best Practices
- **Scan Responsibly**: Use appropriate scan intervals and thread limits
- **Monitor Resources**: Watch system resources during large scans
- **Secure Credentials**: Never commit credentials to version control

## 🐛 Troubleshooting

### Common Issues

#### Python Dependencies
```bash
# Windows: Install Visual C++ Build Tools if compilation fails
# Alternative: Use pre-compiled packages
pip install --only-binary=all netmiko pywin32
```

#### WMI Connection Issues
```bash
# Enable WMI service on target machines
# Configure Windows Firewall for WMI
# Verify network connectivity and credentials
```

#### Network Scanning Problems
```bash
# Install nmap separately if python-nmap fails
# Check network connectivity and permissions
# Verify firewall rules allow ICMP and TCP scanning
```

#### Database Issues
```bash
# Reset database (WARNING: Deletes all data)
rm backend/database.db

# Check database permissions
ls -la backend/database.db
```

## 🔄 Development

### Project Structure
```
baobob-probe/
├── backend/           # Node.js Express API
│   ├── server.js     # Main server file
│   └── package.json  # Backend dependencies
├── frontend/          # Vue.js frontend
│   ├── src/          # Source code
│   ├── public/       # Static assets
│   └── package.json  # Frontend dependencies
├── python-probe/      # Python scanning tools
│   ├── wmi_probe.py      # Windows WMI probing
│   ├── network_scanner.py # Network discovery
│   ├── netmiko_scanner.py # Network equipment
│   └── requirements.txt   # Python dependencies
└── package.json       # Root project configuration
```

### Adding New Features
1. **Backend**: Add API endpoints in `backend/server.js`
2. **Frontend**: Create Vue components in `frontend/src/components/`
3. **Scanning**: Extend Python scripts in `python-probe/`
4. **Database**: Modify schema in the `initializeDatabase()` function

### Contributing
1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request

## 📝 License

This project is licensed under the MIT License - see the LICENSE file for details.

## 🤝 Support

For support and questions:
- Create an issue in the repository
- Check the troubleshooting section
- Review the API documentation

## 🔮 Future Enhancements

- **SNMP Support**: Add SNMP device discovery and monitoring
- **Agent Deployment**: Remote agent deployment for better WMI access
- **Reporting**: Comprehensive reporting and export capabilities
- **Alerting**: Real-time alerts for device changes and issues
- **Multi-tenancy**: Support for multiple organizations/networks
- **Integration**: REST API for third-party integrations

---

**Baobob Probe** - Making network discovery and inventory management simple and powerful.
