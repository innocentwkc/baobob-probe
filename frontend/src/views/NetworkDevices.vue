<template>
  <div class="space-y-6">
    <!-- Page header -->
    <div class="flex items-center justify-between">
      <div>
        <h2 class="text-3xl font-bold text-gray-900">Network Equipment</h2>
        <p class="mt-2 text-gray-600">Manage routers, switches, and other network infrastructure</p>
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
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 12h14M5 12a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v4a2 2 0 01-2 2M5 12a2 2 0 00-2 2v4a2 2 0 002 2h14a2 2 0 002-2v-4a2 2 0 00-2-2m-2-4h.01M17 16h.01" />
          </svg>
          Scan Equipment
        </button>
      </div>
    </div>

    <!-- Filters -->
    <div class="card">
      <div class="card-body">
        <div class="grid grid-cols-1 gap-4 sm:grid-cols-4">
          <div>
            <label class="block text-sm font-medium text-gray-700 mb-1">Search</label>
            <input
              v-model="searchQuery"
              type="text"
              class="form-input"
              placeholder="Search equipment..."
            />
          </div>
          <div>
            <label class="block text-sm font-medium text-gray-700 mb-1">Vendor</label>
            <select v-model="filterVendor" class="form-select">
              <option value="">All Vendors</option>
              <option value="Cisco">Cisco</option>
              <option value="Juniper">Juniper</option>
              <option value="Arista">Arista</option>
              <option value="HP">HP</option>
              <option value="Fortinet">Fortinet</option>
            </select>
          </div>
          <div>
            <label class="block text-sm font-medium text-gray-700 mb-1">Device Type</label>
            <select v-model="filterDeviceType" class="form-select">
              <option value="">All Types</option>
              <option value="Router">Router</option>
              <option value="Switch">Switch</option>
              <option value="Firewall">Firewall</option>
              <option value="Access Point">Access Point</option>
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
        </div>
      </div>
    </div>

    <!-- Network Devices Table -->
    <div class="card">
      <div class="card-header">
        <h3 class="text-lg font-medium text-gray-900">
          Network Equipment ({{ filteredDevices.length }})
        </h3>
      </div>
      <div class="overflow-hidden">
        <div class="overflow-x-auto">
          <table class="table">
            <thead>
              <tr>
                <th>Hostname</th>
                <th>IP Address</th>
                <th>Vendor</th>
                <th>Model</th>
                <th>Software Version</th>
                <th>Uptime</th>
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
                      <div class="text-sm text-gray-500">{{ device.device_type }}</div>
                    </div>
                  </div>
                </td>
                <td>
                  <span class="text-sm font-mono text-gray-900">{{ device.ip_address }}</span>
                </td>
                <td>
                  <span class="badge" :class="{
                    'badge-primary': device.vendor === 'Cisco',
                    'badge-success': device.vendor === 'Juniper',
                    'badge-warning': device.vendor === 'Arista',
                    'badge-gray': !['Cisco', 'Juniper', 'Arista'].includes(device.vendor)
                  }">
                    {{ device.vendor || 'Unknown' }}
                  </span>
                </td>
                <td>
                  <span class="text-sm text-gray-900">{{ device.model || 'Unknown' }}</span>
                </td>
                <td>
                  <span class="text-sm font-mono text-gray-900">{{ device.ios_version || 'Unknown' }}</span>
                </td>
                <td>
                  <span class="text-sm text-gray-900">{{ device.uptime || 'Unknown' }}</span>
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
                    <button
                      @click="viewInterfaces(device)"
                      class="text-primary-600 hover:text-primary-900 text-sm"
                    >
                      Interfaces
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
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 12h14M5 12a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v4a2 2 0 01-2 2M5 12a2 2 0 00-2 2v4a2 2 0 002 2h14a2 2 0 002-2v-4a2 2 0 00-2-2m-2-4h.01M17 16h.01" />
          </svg>
          <h3 class="mt-2 text-sm font-medium text-gray-900">No network equipment found</h3>
          <p class="mt-1 text-sm text-gray-500">Start by scanning your network equipment with Netmiko.</p>
          <div class="mt-6">
            <button @click="showScanModal = true" class="btn-primary">
              <svg class="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 12h14M5 12a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v4a2 2 0 01-2 2M5 12a2 2 0 00-2 2v4a2 2 0 002 2h14a2 2 0 002-2v-4a2 2 0 00-2-2m-2-4h.01M17 16h.01" />
              </svg>
              Scan Network Equipment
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

    <!-- Netmiko Scan Modal -->
    <NetmikoScanModal
      v-model:show="showScanModal"
      @scan-started="onScanStarted"
    />

    <!-- Interface Modal -->
    <InterfaceModal
      v-model:show="showInterfaceModal"
      :device="selectedDevice"
    />
  </div>
</template>

<script>
import { ref, computed, onMounted } from 'vue'
import { networkDeviceApi } from '../services/api'
import { useAppStore } from '../stores/app'
import NetmikoScanModal from '../components/NetmikoScanModal.vue'
import InterfaceModal from '../components/InterfaceModal.vue'

export default {
  name: 'NetworkDevices',
  components: {
    NetmikoScanModal,
    InterfaceModal
  },
  setup() {
    const appStore = useAppStore()
    const devices = ref([])
    const searchQuery = ref('')
    const filterVendor = ref('')
    const filterDeviceType = ref('')
    const filterStatus = ref('')
    const currentPage = ref(1)
    const itemsPerPage = ref(20)
    const showScanModal = ref(false)
    const showInterfaceModal = ref(false)
    const selectedDevice = ref(null)

    const filteredDevices = computed(() => {
      let filtered = devices.value

      // Search filter
      if (searchQuery.value) {
        const query = searchQuery.value.toLowerCase()
        filtered = filtered.filter(device =>
          (device.hostname || '').toLowerCase().includes(query) ||
          device.ip_address.toLowerCase().includes(query) ||
          (device.vendor || '').toLowerCase().includes(query) ||
          (device.model || '').toLowerCase().includes(query)
        )
      }

      // Vendor filter
      if (filterVendor.value) {
        filtered = filtered.filter(device => device.vendor === filterVendor.value)
      }

      // Device type filter
      if (filterDeviceType.value) {
        filtered = filtered.filter(device => device.device_type === filterDeviceType.value)
      }

      // Status filter
      if (filterStatus.value) {
        filtered = filtered.filter(device => device.status === filterStatus.value)
      }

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

    const loadDevices = async () => {
      try {
        appStore.setLoading(true, 'Loading network equipment...')
        const response = await networkDeviceApi.getNetworkDevices()
        devices.value = response.data.devices || []
      } catch (error) {
        console.error('Error loading network devices:', error)
        appStore.showNotification('error', 'Failed to load network equipment')
      } finally {
        appStore.setLoading(false)
      }
    }

    const refreshDevices = () => {
      loadDevices()
    }

    const viewInterfaces = (device) => {
      selectedDevice.value = device
      showInterfaceModal.value = true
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
      filterVendor,
      filterDeviceType,
      filterStatus,
      currentPage,
      itemsPerPage,
      showScanModal,
      showInterfaceModal,
      selectedDevice,
      filteredDevices,
      totalPages,
      paginatedDevices,
      formatDate,
      refreshDevices,
      viewInterfaces,
      onScanStarted
    }
  }
}
</script>
