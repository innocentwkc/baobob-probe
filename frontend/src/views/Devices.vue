<template>
  <div class="space-y-6">
    <!-- Page header -->
    <div class="flex items-center justify-between">
      <div>
        <h2 class="text-3xl font-bold text-gray-900">Devices</h2>
        <p class="mt-2 text-gray-600">Manage and monitor your network devices</p>
      </div>
      <div class="flex space-x-3">
        <button @click="refreshDevices" class="btn-secondary">
          <svg class="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
          </svg>
          Refresh
        </button>
        <button @click="showScanModal = true" class="btn-primary">
          <svg class="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
          </svg>
          New Scan
        </button>
      </div>
    </div>

    <!-- Filters and Search -->
    <div class="card">
      <div class="card-body">
        <div class="grid grid-cols-1 gap-4 sm:grid-cols-4">
          <div>
            <label class="block text-sm font-medium text-gray-700 mb-1">Search</label>
            <input
              v-model="searchQuery"
              type="text"
              class="form-input"
              placeholder="Search devices..."
            />
          </div>
          <div>
            <label class="block text-sm font-medium text-gray-700 mb-1">Device Type</label>
            <select v-model="filterDeviceType" class="form-select">
              <option value="">All Types</option>
              <option value="Windows Computer">Windows Computer</option>
              <option value="Linux Computer">Linux Computer</option>
              <option value="Mac Computer">Mac Computer</option>
              <option value="Network Device">Network Device</option>
              <option value="Printer">Printer</option>
            </select>
          </div>
          <div>
            <label class="block text-sm font-medium text-gray-700 mb-1">Status</label>
            <select v-model="filterStatus" class="form-select">
              <option value="">All Status</option>
              <option value="active">Active</option>
              <option value="inactive">Inactive</option>
            </select>
          </div>
          <div>
            <label class="block text-sm font-medium text-gray-700 mb-1">OS</label>
            <select v-model="filterOS" class="form-select">
              <option value="">All OS</option>
              <option v-for="os in uniqueOS" :key="os" :value="os">{{ os }}</option>
            </select>
          </div>
        </div>
      </div>
    </div>

    <!-- Devices Table -->
    <div class="card">
      <div class="card-header">
        <h3 class="text-lg font-medium text-gray-900">
          Devices ({{ filteredDevices.length }})
        </h3>
      </div>
      <div class="overflow-hidden">
        <div class="overflow-x-auto">
          <table class="table">
            <thead>
              <tr>
                <th>
                  <button @click="sortBy('hostname')" class="flex items-center space-x-1">
                    <span>Hostname</span>
                    <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M7 16V4m0 0L3 8m4-4l4 4m6 0v12m0 0l4-4m-4 4l-4-4" />
                    </svg>
                  </button>
                </th>
                <th>IP Address</th>
                <th>Device Type</th>
                <th>Operating System</th>
                <th>Manufacturer</th>
                <th>Status</th>
                <th>Last Seen</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="device in paginatedDevices" :key="device.id">
                <td>
                  <div class="flex items-center">
                    <div class="flex-shrink-0 w-2 h-2 rounded-full mr-3" :class="{
                      'bg-success-400': device.status === 'active',
                      'bg-gray-400': device.status !== 'active'
                    }"></div>
                    <div>
                      <div class="text-sm font-medium text-gray-900">
                        {{ device.hostname || 'Unknown' }}
                      </div>
                      <div class="text-sm text-gray-500">{{ device.mac_address }}</div>
                    </div>
                  </div>
                </td>
                <td>
                  <span class="text-sm font-mono text-gray-900">{{ device.ip_address }}</span>
                </td>
                <td>
                  <span class="badge badge-gray">{{ device.device_type || 'Unknown' }}</span>
                </td>
                <td>
                  <div class="text-sm text-gray-900">{{ device.os_name || 'Unknown' }}</div>
                  <div class="text-xs text-gray-500">{{ device.os_version }}</div>
                </td>
                <td>
                  <span class="text-sm text-gray-900">{{ device.manufacturer || 'Unknown' }}</span>
                </td>
                <td>
                  <span :class="{
                    'badge badge-success': device.status === 'active',
                    'badge badge-gray': device.status !== 'active'
                  }">
                    {{ device.status || 'Unknown' }}
                  </span>
                </td>
                <td>
                  <span class="text-sm text-gray-500">{{ formatDate(device.last_seen) }}</span>
                </td>
                <td>
                  <div class="flex space-x-2">
                    <router-link
                      :to="`/devices/${device.id}`"
                      class="text-primary-600 hover:text-primary-900 text-sm"
                    >
                      View
                    </router-link>
                    <button
                      @click="probeDevice(device.ip_address)"
                      class="text-success-600 hover:text-success-900 text-sm"
                    >
                      Probe
                    </button>
                  </div>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
        
        <!-- Empty state -->
        <div v-if="filteredDevices.length === 0" class="text-center py-12">
          <svg class="mx-auto h-12 w-12 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 3v2m6-2v2M9 19v2m6-2v2M5 9H3m2 6H3m18-6h-2m2 6h-2M7 19h10a2 2 0 002-2V7a2 2 0 00-2-2H7a2 2 0 00-2 2v10a2 2 0 002 2zM9 9h6v6H9V9z" />
          </svg>
          <h3 class="mt-2 text-sm font-medium text-gray-900">No devices found</h3>
          <p class="mt-1 text-sm text-gray-500">Start by running a network scan to discover devices.</p>
          <div class="mt-6">
            <button @click="showScanModal = true" class="btn-primary">
              <svg class="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
              </svg>
              Start Network Scan
            </button>
          </div>
        </div>
      </div>
    </div>

    <!-- Pagination -->
    <div v-if="filteredDevices.length > itemsPerPage" class="flex items-center justify-between">
      <div class="text-sm text-gray-700">
        Showing {{ (currentPage - 1) * itemsPerPage + 1 }} to {{ Math.min(currentPage * itemsPerPage, filteredDevices.length) }} of {{ filteredDevices.length }} results
      </div>
      <div class="flex space-x-2">
        <button
          @click="currentPage--"
          :disabled="currentPage === 1"
          class="btn-secondary"
          :class="{ 'opacity-50 cursor-not-allowed': currentPage === 1 }"
        >
          Previous
        </button>
        <button
          @click="currentPage++"
          :disabled="currentPage === totalPages"
          class="btn-secondary"
          :class="{ 'opacity-50 cursor-not-allowed': currentPage === totalPages }"
        >
          Next
        </button>
      </div>
    </div>

    <!-- Network Scan Modal -->
    <NetworkScanModal
      v-model:show="showScanModal"
      @scan-started="onScanStarted"
    />
  </div>
</template>

<script>
import { ref, computed, onMounted } from 'vue'
import { deviceApi } from '../services/api'
import { useAppStore } from '../stores/app'
import NetworkScanModal from '../components/NetworkScanModal.vue'

export default {
  name: 'Devices',
  components: {
    NetworkScanModal
  },
  setup() {
    const appStore = useAppStore()
    const devices = ref([])
    const searchQuery = ref('')
    const filterDeviceType = ref('')
    const filterStatus = ref('')
    const filterOS = ref('')
    const sortField = ref('hostname')
    const sortDirection = ref('asc')
    const currentPage = ref(1)
    const itemsPerPage = ref(20)
    const showScanModal = ref(false)

    const uniqueOS = computed(() => {
      const osSet = new Set()
      devices.value.forEach(device => {
        if (device.os_name) {
          osSet.add(device.os_name)
        }
      })
      return Array.from(osSet).sort()
    })

    const filteredDevices = computed(() => {
      let filtered = devices.value

      // Search filter
      if (searchQuery.value) {
        const query = searchQuery.value.toLowerCase()
        filtered = filtered.filter(device =>
          (device.hostname || '').toLowerCase().includes(query) ||
          device.ip_address.toLowerCase().includes(query) ||
          (device.mac_address || '').toLowerCase().includes(query) ||
          (device.manufacturer || '').toLowerCase().includes(query)
        )
      }

      // Device type filter
      if (filterDeviceType.value) {
        filtered = filtered.filter(device => device.device_type === filterDeviceType.value)
      }

      // Status filter
      if (filterStatus.value) {
        filtered = filtered.filter(device => device.status === filterStatus.value)
      }

      // OS filter
      if (filterOS.value) {
        filtered = filtered.filter(device => device.os_name === filterOS.value)
      }

      // Sort
      filtered.sort((a, b) => {
        const aVal = a[sortField.value] || ''
        const bVal = b[sortField.value] || ''
        
        if (sortDirection.value === 'asc') {
          return aVal.localeCompare(bVal)
        } else {
          return bVal.localeCompare(aVal)
        }
      })

      return filtered
    })

    const totalPages = computed(() => Math.ceil(filteredDevices.value.length / itemsPerPage.value))

    const paginatedDevices = computed(() => {
      const start = (currentPage.value - 1) * itemsPerPage.value
      const end = start + itemsPerPage.value
      return filteredDevices.value.slice(start, end)
    })

    const formatDate = (dateString) => {
      if (!dateString) return 'Never'
      
      const date = new Date(dateString)
      const now = new Date()
      const diffMs = now - date
      const diffMins = Math.floor(diffMs / 60000)
      const diffHours = Math.floor(diffMs / 3600000)
      const diffDays = Math.floor(diffMs / 86400000)

      if (diffMins < 1) return 'Just now'
      if (diffMins < 60) return `${diffMins}m ago`
      if (diffHours < 24) return `${diffHours}h ago`
      if (diffDays < 7) return `${diffDays}d ago`
      return date.toLocaleDateString()
    }

    const sortBy = (field) => {
      if (sortField.value === field) {
        sortDirection.value = sortDirection.value === 'asc' ? 'desc' : 'asc'
      } else {
        sortField.value = field
        sortDirection.value = 'asc'
      }
    }

    const loadDevices = async () => {
      try {
        appStore.setLoading(true, 'Loading devices...')
        const response = await deviceApi.getDevices()
        devices.value = response.data.devices || []
      } catch (error) {
        console.error('Error loading devices:', error)
        appStore.showNotification('error', 'Failed to load devices')
      } finally {
        appStore.setLoading(false)
      }
    }

    const refreshDevices = () => {
      loadDevices()
    }

    const probeDevice = async (ipAddress) => {
      try {
        await deviceApi.startWmiProbe(ipAddress)
        appStore.showNotification('success', `WMI probe started for ${ipAddress}`)
        setTimeout(loadDevices, 2000)
      } catch (error) {
        console.error('Error starting WMI probe:', error)
        appStore.showNotification('error', 'Failed to start WMI probe')
      }
    }

    const onScanStarted = (message) => {
      appStore.showNotification('success', message)
      setTimeout(loadDevices, 2000)
    }

    onMounted(() => {
      loadDevices()
    })

    return {
      devices,
      searchQuery,
      filterDeviceType,
      filterStatus,
      filterOS,
      currentPage,
      itemsPerPage,
      showScanModal,
      uniqueOS,
      filteredDevices,
      totalPages,
      paginatedDevices,
      formatDate,
      sortBy,
      refreshDevices,
      probeDevice,
      onScanStarted
    }
  }
}
</script>
