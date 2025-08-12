# Changelog

All notable changes to the Baobob Probe project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.0.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [2.0.0] - 2024-12-19

### 🚀 Major Features Added

#### **Asset Management System**
- **Enhanced Device Schema**: Extended device table with comprehensive asset tracking fields
  - Asset tags, locations, owners, departments
  - Purchase dates, warranty expiry, cost tracking
  - CPU info, memory total, disk total, last boot time
  - Domain name support for enterprise environments

#### **Software License Management**
- **New License Tracking System**: Complete software license compliance monitoring
  - License keys, types (volume, retail, OEM, subscription)
  - Seat allocation and usage tracking
  - Purchase and expiry date management
  - Cost tracking and vendor information
  - Compliance status monitoring (compliant, over-used, expiring)

#### **Advanced User Session Tracking**
- **User Session Management**: Monitor user login/logout activity
  - Username, domain, login/logout times
  - Session duration tracking
  - Active session monitoring
  - Device association for sessions

#### **Comprehensive Alerting System**
- **Real-time Alert Management**: Proactive system monitoring
  - Multiple severity levels (critical, high, medium, low)
  - Alert types: device offline, license violations, warranty expiry
  - Acknowledgment system with user tracking
  - Auto-refresh capabilities for real-time monitoring

#### **Advanced Device Monitoring**
- **Service Monitoring**: Track Windows services on devices
  - Service status (running, stopped, disabled)
  - Startup types and account information
  - Service descriptions and dependencies

- **Process Monitoring**: Real-time process tracking
  - CPU and memory usage per process
  - Command line arguments and user context
  - Process start times and PIDs

- **Port Scanning**: Network security assessment
  - Open/closed port detection
  - Service identification and version detection
  - Protocol support (TCP/UDP)

#### **Professional Reporting System**
- **Report Generation**: Comprehensive system reporting
  - Hardware inventory reports
  - Software license compliance reports  
  - Security assessment reports
  - Custom report builder with flexible parameters
  - Multiple export formats (PDF, Excel, CSV)

### 🎨 UI/UX Enhancements

#### **Corporate Design System**
- **IBM Carbon-Inspired Theme**: Professional, enterprise-ready interface
  - Clean, modern aesthetic with subtle creative touches
  - Consistent color palette and typography (IBM Plex fonts)
  - Improved button system with proper padding and alignment
  - Enhanced card designs with accent stripes and hover effects

#### **Enhanced Navigation**
- **Expanded Menu System**: New navigation items for all features
  - Licenses management page
  - Alerts monitoring page
  - Reports generation page
  - User sessions tracking page
  - Improved responsive navigation

#### **Advanced Data Visualization**
- **Statistics Dashboards**: Comprehensive metrics across all modules
  - License compliance statistics
  - Alert severity breakdowns
  - Session activity metrics
  - Device status overviews

### 🔧 Technical Improvements

#### **Database Schema Expansion**
- **New Tables Added**:
  - `software_licenses` - License management
  - `user_sessions` - User activity tracking
  - `device_services` - Windows service monitoring
  - `device_processes` - Process monitoring
  - `device_ports` - Port scan results
  - `alerts` - System alert management
  - `reports` - Report generation history

#### **API Enhancement**
- **New REST Endpoints**:
  - `/api/licenses` - License CRUD operations
  - `/api/sessions` - User session management
  - `/api/alerts` - Alert management and acknowledgment
  - `/api/reports` - Report generation and retrieval
  - `/api/devices/:id/services` - Device service monitoring
  - `/api/devices/:id/processes` - Process monitoring
  - `/api/devices/:id/ports` - Port scan results
  - `/api/devices/:id/asset` - Asset information updates

#### **Enhanced Python Probing**
- **Extended WMI Capabilities**: Deeper system information gathering
  - CPU specifications and core counts
  - Memory module details and speeds
  - Disk drive information and interfaces
  - Enhanced hardware inventory collection

### 🛠️ Infrastructure Updates

#### **Frontend Architecture**
- **New Vue Components**: Modular, reusable interface components
  - License management interface
  - Alert monitoring dashboard
  - Report generation wizard
  - Session tracking interface
  - Enhanced device detail views

#### **State Management**
- **Enhanced API Services**: Comprehensive service layer
  - License API integration
  - Alert management services
  - Session tracking services
  - Report generation services
  - Device asset management

#### **Routing System**
- **Extended Route Configuration**: Support for all new features
  - `/licenses` - Software license management
  - `/alerts` - System alert monitoring
  - `/reports` - Report generation and history
  - `/sessions` - User session tracking

### 🔒 Security & Compliance

#### **License Compliance**
- **Automated Monitoring**: Real-time license usage tracking
  - Over-usage detection and alerting
  - Expiry date monitoring
  - Compliance status reporting

#### **Security Monitoring**
- **Port Scanning**: Network security assessment
  - Open port detection
  - Service vulnerability identification
  - Security alert generation

### 📊 Monitoring & Analytics

#### **Real-time Dashboards**
- **Comprehensive Metrics**: Enterprise-grade monitoring
  - Device health monitoring
  - License compliance tracking
  - User activity analytics
  - Security posture assessment

#### **Advanced Filtering**
- **Multi-dimensional Filtering**: Enhanced data exploration
  - Date range filtering
  - Status-based filtering
  - Severity-based alert filtering
  - Domain-based session filtering

### 🎯 LAN Sweeper Feature Parity

This release brings Baobob Probe to near feature parity with commercial LAN Sweeper solutions:

#### **✅ Implemented Features**
- ✅ Hardware asset inventory
- ✅ Software inventory and license tracking
- ✅ User session monitoring
- ✅ Network device discovery
- ✅ Real-time alerting system
- ✅ Comprehensive reporting
- ✅ Asset management (tags, locations, owners)
- ✅ Service and process monitoring
- ✅ Port scanning capabilities
- ✅ Multi-domain support

#### **🔄 Enhanced Over LAN Sweeper**
- **Modern Web Interface**: React-like Vue.js 3 frontend
- **Real-time Updates**: Live dashboard refreshing
- **Professional Design**: IBM Carbon-inspired UI
- **API-First Architecture**: RESTful API for integrations
- **Open Source**: Fully customizable and extensible

### 🚧 Breaking Changes

#### **Database Schema Changes**
- **Extended Device Table**: New columns added for asset management
- **New Required Tables**: Additional tables required for new features
- **Migration Required**: Existing databases need schema updates

#### **API Changes**
- **Enhanced Endpoints**: Extended device endpoints with new data
- **New Response Formats**: Additional fields in device responses

### 📈 Performance Improvements

#### **Frontend Optimization**
- **Component Efficiency**: Optimized Vue components for better performance
- **Pagination**: Implemented across all data tables
- **Lazy Loading**: Improved initial load times

#### **Backend Optimization**
- **Database Indexing**: Optimized queries for better performance
- **API Rate Limiting**: Enhanced security and stability
- **Memory Management**: Improved Python script efficiency

### 🐛 Bug Fixes

#### **Button Alignment Issues**
- **Fixed**: Button padding and icon alignment across all pages
- **Fixed**: Consistent button sizing and spacing
- **Fixed**: Mobile responsiveness for buttons

#### **Navigation Issues**
- **Fixed**: Active state highlighting in navigation
- **Fixed**: Mobile menu responsiveness
- **Fixed**: Route transitions and loading states

### 📚 Documentation

#### **Updated Documentation**
- **README**: Comprehensive setup and usage instructions
- **API Documentation**: Complete endpoint documentation
- **Feature Guide**: Detailed feature explanations
- **Installation Guide**: Step-by-step setup instructions

### 🔮 Future Roadmap

#### **Planned Features**
- **SNMP Support**: Enhanced network device monitoring
- **Agent Deployment**: Remote agent installation
- **Multi-tenancy**: Support for multiple organizations
- **Advanced Reporting**: Custom report templates
- **Integration APIs**: Third-party system integrations
- **Mobile App**: Native mobile application
- **Cloud Deployment**: SaaS version with cloud hosting

---

## [1.0.0] - 2024-12-18

### Initial Release
- Basic network discovery using nmap
- WMI probing for Windows systems
- Network equipment scanning with netmiko
- Vue.js frontend with Tailwind CSS
- Node.js backend with SQLite database
- Basic device and software inventory
- Scan history tracking

---

**Baobob Probe v2.0.0** - A comprehensive, enterprise-ready network discovery and asset management solution that rivals commercial LAN Sweeper products while maintaining the flexibility and cost-effectiveness of an open-source platform.
