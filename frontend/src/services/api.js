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

// Response interceptor
api.interceptors.response.use(
  (response) => {
    return response
  },
  (error) => {
    console.error('API Error:', error)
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

export default api
