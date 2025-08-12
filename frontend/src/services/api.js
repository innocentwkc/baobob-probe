import axios from 'axios'

const api = axios.create({
  baseURL: '/api',
  timeout: 30000,
  headers: {
    'Content-Type': 'application/json'
  }
})

// Request interceptor
api.interceptors.request.use(
  (config) => {
    return config
  },
  (error) => {
    return Promise.reject(error)
  }
)

// Response interceptor with retry logic
api.interceptors.response.use(
  (response) => {
    return response
  },
  (error) => {
    console.error('API Error:', error)
    
    // If it's a connection refused error, the backend might be starting up
    if (error.code === 'ECONNREFUSED' || error.message?.includes('ECONNREFUSED')) {
      console.warn('Backend connection refused - backend may be starting up')
    }
    
    return Promise.reject(error)
  }
)

export const deviceApi = {
  // Get all devices
  getDevices: () => api.get('/devices'),
  
  // Get device by ID
  getDevice: (id) => api.get(`/devices/${id}`),
  
  // Get software inventory for device
  getDeviceSoftware: (id) => api.get(`/devices/${id}/software`),
  
  // Get device services
  getDeviceServices: (id) => api.get(`/devices/${id}/services`),
  
  // Get device processes
  getDeviceProcesses: (id) => api.get(`/devices/${id}/processes`),
  
  // Get device ports
  getDevicePorts: (id) => api.get(`/devices/${id}/ports`),
  
  // Update device asset information
  updateDeviceAsset: (id, data) => api.put(`/devices/${id}/asset`, data),
  
  // Start WMI probe
  startWmiProbe: (ip) => api.post('/scan/wmi', { ip }),
}

export const networkDeviceApi = {
  // Get all network devices
  getNetworkDevices: () => api.get('/network-devices'),
  
  // Start netmiko scan
  startNetmikoScan: (devices) => api.post('/scan/netmiko', { devices }),
}

export const scanApi = {
  // Get scan history
  getScans: () => api.get('/scans'),
  
  // Start network scan
  startNetworkScan: (range) => api.post('/scan/network', { range }),
  
  // Start SNMP scan
  startSNMPScan: (data) => api.post('/scan/snmp', data),
}

// Settings API
export const settingsApi = {
  // Get all settings
  getAll: () => api.get('/settings'),
  
  // Save all settings
  saveAll: (data) => api.post('/settings', data),
  
  // User management
  getUsers: () => api.get('/settings/users'),
  createUser: (data) => api.post('/settings/users', data),
  updateUser: (id, data) => api.put(`/settings/users/${id}`, data),
  deleteUser: (id) => api.delete(`/settings/users/${id}`),
  
  // SSH credentials
  getSSHCredentials: () => api.get('/settings/ssh-credentials'),
  createSSHCredential: (data) => api.post('/settings/ssh-credentials', data),
  updateSSHCredential: (id, data) => api.put(`/settings/ssh-credentials/${id}`, data),
  deleteSSHCredential: (id) => api.delete(`/settings/ssh-credentials/${id}`),
  testSSHConnection: (id) => api.post(`/settings/ssh-credentials/${id}/test`),
  
  // WMI credentials
  getWMICredentials: () => api.get('/settings/wmi-credentials'),
  createWMICredential: (data) => api.post('/settings/wmi-credentials', data),
  updateWMICredential: (id, data) => api.put(`/settings/wmi-credentials/${id}`, data),
  deleteWMICredential: (id) => api.delete(`/settings/wmi-credentials/${id}`),
  testWMIConnection: (id) => api.post(`/settings/wmi-credentials/${id}/test`),
  
  // Subnets
  getSubnets: () => api.get('/settings/subnets'),
  createSubnet: (data) => api.post('/settings/subnets', data),
  updateSubnet: (id, data) => api.put(`/settings/subnets/${id}`, data),
  deleteSubnet: (id) => api.delete(`/settings/subnets/${id}`),
  
  // Scan schedules
  getSchedules: () => api.get('/settings/schedules'),
  createSchedule: (data) => api.post('/settings/schedules', data),
  updateSchedule: (id, data) => api.put(`/settings/schedules/${id}`, data),
  deleteSchedule: (id) => api.delete(`/settings/schedules/${id}`),
  
  // Database management
  getDatabaseInfo: () => api.get('/settings/database/info'),
  backupDatabase: () => api.post('/settings/database/backup'),
  restoreDatabase: (file) => api.post('/settings/database/restore', file),
  optimizeDatabase: () => api.post('/settings/database/optimize'),
  cleanupDatabase: (data) => api.post('/settings/database/cleanup', data)
}

// Alert API
export const alertApi = {
  // Get all alerts
  getAll: (params) => api.get('/alerts', { params }),
  
  // Acknowledge alert
  acknowledge: (id, data) => api.put(`/alerts/${id}/acknowledge`, data)
}

// Session API
export const sessionApi = {
  // Get all user sessions
  getAll: () => api.get('/sessions')
}

// Report API
export const reportApi = {
  // Get all reports
  getAll: () => api.get('/reports'),
  
  // Generate new report
  generate: (data) => api.post('/reports/generate', data)
}

export default api
