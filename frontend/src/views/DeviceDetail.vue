<template>
  <div v-if="device" class="space-y-6">
    <!-- Back navigation -->
    <div class="flex items-center">
      <router-link to="/devices" class="text-primary-600 hover:text-primary-500 flex items-center">
        <svg class="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 19l-7-7 7-7" />
        </svg>
        Back to Devices
      </router-link>
    </div>

    <!-- Device Header -->
    <div class="card">
      <div class="card-body">
        <div class="flex items-center justify-between">
          <div class="flex items-center">
            <div class="flex-shrink-0 w-4 h-4 rounded-full mr-4" :class="{
              'bg-success-400': device.status === 'active',
              'bg-gray-400': device.status !== 'active'
            }"></div>
            <div>
              <h1 class="text-2xl font-bold text-gray-900">
                {{ device.hostname || device.ip_address }}
              </h1>
              <p class="text-gray-500">{{ device.ip_address }} • {{ device.device_type }}</p>
            </div>
          </div>
          <div class="flex space-x-3">
            <button @click="refreshDevice" class="btn-secondary">
              <svg class="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
              </svg>
              Refresh
            </button>
            <button @click="probeDevice" class="btn-primary">
              <svg class="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 3v2m6-2v2M9 19v2m6-2v2M5 9H3m2 6H3m18-6h-2m2 6h-2M7 19h10a2 2 0 002-2V7a2 2 0 00-2-2H7a2 2 0 00-2 2v10a2 2 0 002 2zM9 9h6v6H9V9z" />
              </svg>
              WMI Probe
            </button>
          </div>
        </div>
      </div>
    </div>

    <!-- Device Information -->
    <div class="grid grid-cols-1 gap-6 lg:grid-cols-2">
      <!-- System Information -->
      <div class="card">
        <div class="card-header">
          <h3 class="text-lg font-medium text-gray-900">System Information</h3>
        </div>
        <div class="card-body">
          <dl class="space-y-4">
            <div>
              <dt class="text-sm font-medium text-gray-500">Hostname</dt>
              <dd class="text-sm text-gray-900">{{ device.hostname || 'Unknown' }}</dd>
            </div>
            <div>
              <dt class="text-sm font-medium text-gray-500">IP Address</dt>
              <dd class="text-sm font-mono text-gray-900">{{ device.ip_address }}</dd>
            </div>
            <div>
              <dt class="text-sm font-medium text-gray-500">MAC Address</dt>
              <dd class="text-sm font-mono text-gray-900">{{ device.mac_address || 'Unknown' }}</dd>
            </div>
            <div>
              <dt class="text-sm font-medium text-gray-500">Device Type</dt>
              <dd class="text-sm text-gray-900">
                <span class="badge badge-gray">{{ device.device_type || 'Unknown' }}</span>
              </dd>
            </div>
            <div>
              <dt class="text-sm font-medium text-gray-500">Status</dt>
              <dd class="text-sm text-gray-900">
                <span :class="{
                  'badge badge-success': device.status === 'active',
                  'badge badge-gray': device.status !== 'active'
                }">
                  {{ device.status || 'Unknown' }}
                </span>
              </dd>
            </div>
          </dl>
        </div>
      </div>

      <!-- Hardware Information -->
      <div class="card">
        <div class="card-header">
          <h3 class="text-lg font-medium text-gray-900">Hardware Information</h3>
        </div>
        <div class="card-body">
          <dl class="space-y-4">
            <div>
              <dt class="text-sm font-medium text-gray-500">Manufacturer</dt>
              <dd class="text-sm text-gray-900">{{ device.manufacturer || 'Unknown' }}</dd>
            </div>
            <div>
              <dt class="text-sm font-medium text-gray-500">Model</dt>
              <dd class="text-sm text-gray-900">{{ device.model || 'Unknown' }}</dd>
            </div>
            <div>
              <dt class="text-sm font-medium text-gray-500">Serial Number</dt>
              <dd class="text-sm font-mono text-gray-900">{{ device.serial_number || 'Unknown' }}</dd>
            </div>
            <div>
              <dt class="text-sm font-medium text-gray-500">Operating System</dt>
              <dd class="text-sm text-gray-900">
                <div>{{ device.os_name || 'Unknown' }}</div>
                <div class="text-xs text-gray-500 mt-1">{{ device.os_version }}</div>
              </dd>
            </div>
          </dl>
        </div>
      </div>
    </div>

    <!-- Activity Timeline -->
    <div class="card">
      <div class="card-header">
        <h3 class="text-lg font-medium text-gray-900">Activity Timeline</h3>
      </div>
      <div class="card-body">
        <dl class="space-y-4">
          <div>
            <dt class="text-sm font-medium text-gray-500">First Seen</dt>
            <dd class="text-sm text-gray-900">{{ formatDate(device.created_at) }}</dd>
          </div>
          <div>
            <dt class="text-sm font-medium text-gray-500">Last Seen</dt>
            <dd class="text-sm text-gray-900">{{ formatDate(device.last_seen) }}</dd>
          </div>
          <div>
            <dt class="text-sm font-medium text-gray-500">Last Updated</dt>
            <dd class="text-sm text-gray-900">{{ formatDate(device.updated_at) }}</dd>
          </div>
        </dl>
      </div>
    </div>

    <!-- Software Inventory -->
    <div class="card">
      <div class="card-header">
        <div class="flex items-center justify-between">
          <h3 class="text-lg font-medium text-gray-900">Software Inventory</h3>
          <button @click="refreshSoftware" class="btn-secondary text-sm">
            <svg class="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
            </svg>
            Refresh
          </button>
        </div>
      </div>
      <div class="card-body">
        <div v-if="software.length > 0" class="space-y-2">
          <div class="mb-4">
            <input
              v-model="softwareSearch"
              type="text"
              class="form-input"
              placeholder="Search software..."
            />
          </div>
          <div class="overflow-x-auto">
            <table class="table">
              <thead>
                <tr>
                  <th>Software Name</th>
                  <th>Version</th>
                  <th>Publisher</th>
                  <th>Install Date</th>
                </tr>
              </thead>
              <tbody>
                <tr v-for="app in filteredSoftware" :key="app.id">
                  <td class="text-sm font-medium text-gray-900">{{ app.software_name }}</td>
                  <td class="text-sm text-gray-900">{{ app.version || 'Unknown' }}</td>
                  <td class="text-sm text-gray-900">{{ app.publisher || 'Unknown' }}</td>
                  <td class="text-sm text-gray-500">{{ formatDate(app.install_date) }}</td>
                </tr>
              </tbody>
            </table>
          </div>
          <div class="text-sm text-gray-500 mt-4">
            Showing {{ filteredSoftware.length }} of {{ software.length }} installed applications
          </div>
        </div>
        <div v-else class="text-center py-8">
          <svg class="mx-auto h-12 w-12 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
          </svg>
          <h3 class="mt-2 text-sm font-medium text-gray-900">No software inventory</h3>
          <p class="mt-1 text-sm text-gray-500">Run a WMI probe to collect software information.</p>
          <div class="mt-6">
            <button @click="probeDevice" class="btn-primary">
              <svg class="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 3v2m6-2v2M9 19v2m6-2v2M5 9H3m2 6H3m18-6h-2m2 6h-2M7 19h10a2 2 0 002-2V7a2 2 0 00-2-2H7a2 2 0 00-2 2v10a2 2 0 002 2zM9 9h6v6H9V9z" />
              </svg>
              Start WMI Probe
            </button>
          </div>
        </div>
      </div>
    </div>
  </div>

  <!-- Loading state -->
  <div v-else class="flex items-center justify-center h-64">
    <div class="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-600"></div>
  </div>
</template>

<script>
import { ref, computed, onMounted } from 'vue'
import { useRoute } from 'vue-router'
import { deviceApi } from '../services/api'
import { useAppStore } from '../stores/app'

export default {
  name: 'DeviceDetail',
  setup() {
    const route = useRoute()
    const appStore = useAppStore()
    const device = ref(null)
    const software = ref([])
    const softwareSearch = ref('')

    const filteredSoftware = computed(() => {
      if (!softwareSearch.value) return software.value
      
      const query = softwareSearch.value.toLowerCase()
      return software.value.filter(app =>
        app.software_name.toLowerCase().includes(query) ||
        (app.publisher || '').toLowerCase().includes(query)
      )
    })

    const formatDate = (dateString) => {
      if (!dateString) return 'Unknown'
      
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

    const loadDevice = async () => {
      try {
        appStore.setLoading(true, 'Loading device information...')
        const response = await deviceApi.getDevice(route.params.id)
        device.value = response.data.device
      } catch (error) {
        console.error('Error loading device:', error)
        appStore.showNotification('error', 'Failed to load device information')
      } finally {
        appStore.setLoading(false)
      }
    }

    const loadSoftware = async () => {
      try {
        const response = await deviceApi.getDeviceSoftware(route.params.id)
        software.value = response.data.software || []
      } catch (error) {
        console.error('Error loading software inventory:', error)
        // Don't show error for software - it might not exist
      }
    }

    const refreshDevice = () => {
      loadDevice()
      loadSoftware()
    }

    const refreshSoftware = () => {
      loadSoftware()
    }

    const probeDevice = async () => {
      if (!device.value) return
      
      try {
        await deviceApi.startWmiProbe(device.value.ip_address)
        appStore.showNotification('success', `WMI probe started for ${device.value.ip_address}`)
        
        // Refresh data after a short delay
        setTimeout(() => {
          loadDevice()
          loadSoftware()
        }, 5000)
      } catch (error) {
        console.error('Error starting WMI probe:', error)
        appStore.showNotification('error', 'Failed to start WMI probe')
      }
    }

    onMounted(() => {
      loadDevice()
      loadSoftware()
    })

    return {
      device,
      software,
      softwareSearch,
      filteredSoftware,
      formatDate,
      refreshDevice,
      refreshSoftware,
      probeDevice
    }
  }
}
</script>
