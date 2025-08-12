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
}

// License API
export const licenseApi = {
  // Get all licenses
  getAll: () => api.get('/licenses'),
  
  // Create new license
  create: (data) => api.post('/licenses', data),
  
  // Update license
  update: (id, data) => api.put(`/licenses/${id}`, data),
  
  // Delete license
  delete: (id) => api.delete(`/licenses/${id}`)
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
