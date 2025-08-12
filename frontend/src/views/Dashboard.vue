<template>
  <div class="space-y-6">
    <!-- Page header -->
    <div>
      <h2 class="text-3xl font-bold text-gray-900">Dashboard</h2>
      <p class="mt-2 text-gray-600">Overview of your network infrastructure</p>
    </div>

    <!-- Stats cards -->
    <div class="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
      <div class="card">
        <div class="card-body">
          <div class="flex items-center">
            <div class="flex-shrink-0">
              <div class="w-8 h-8 bg-primary-500 rounded-md flex items-center justify-center">
                <svg class="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 3v2m6-2v2M9 19v2m6-2v2M5 9H3m2 6H3m18-6h-2m2 6h-2M7 19h10a2 2 0 002-2V7a2 2 0 00-2-2H7a2 2 0 00-2 2v10a2 2 0 002 2zM9 9h6v6H9V9z" />
                </svg>
              </div>
            </div>
            <div class="ml-5 w-0 flex-1">
              <dl>
                <dt class="text-sm font-medium text-gray-500 truncate">Total Devices</dt>
                <dd class="text-lg font-medium text-gray-900">{{ stats.totalDevices }}</dd>
              </dl>
            </div>
          </div>
        </div>
      </div>

      <div class="card">
        <div class="card-body">
          <div class="flex items-center">
            <div class="flex-shrink-0">
              <div class="w-8 h-8 bg-success-500 rounded-md flex items-center justify-center">
                <svg class="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7" />
                </svg>
              </div>
            </div>
            <div class="ml-5 w-0 flex-1">
              <dl>
                <dt class="text-sm font-medium text-gray-500 truncate">Online Devices</dt>
                <dd class="text-lg font-medium text-gray-900">{{ stats.onlineDevices }}</dd>
              </dl>
            </div>
          </div>
        </div>
      </div>

      <div class="card">
        <div class="card-body">
          <div class="flex items-center">
            <div class="flex-shrink-0">
              <div class="w-8 h-8 bg-warning-500 rounded-md flex items-center justify-center">
                <svg class="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L4.268 18.5c-.77.833.192 2.5 1.732 2.5z" />
                </svg>
              </div>
            </div>
            <div class="ml-5 w-0 flex-1">
              <dl>
                <dt class="text-sm font-medium text-gray-500 truncate">Network Equipment</dt>
                <dd class="text-lg font-medium text-gray-900">{{ stats.networkDevices }}</dd>
              </dl>
            </div>
          </div>
        </div>
      </div>

      <div class="card">
        <div class="card-body">
          <div class="flex items-center">
            <div class="flex-shrink-0">
              <div class="w-8 h-8 bg-purple-500 rounded-md flex items-center justify-center">
                <svg class="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
                </svg>
              </div>
            </div>
            <div class="ml-5 w-0 flex-1">
              <dl>
                <dt class="text-sm font-medium text-gray-500 truncate">Recent Scans</dt>
                <dd class="text-lg font-medium text-gray-900">{{ stats.recentScans }}</dd>
              </dl>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Quick Actions -->
    <div class="card">
      <div class="card-header">
        <h3 class="text-lg font-medium text-gray-900">Quick Actions</h3>
        <p class="mt-1 text-sm text-gray-500">Start network discovery and device scanning</p>
      </div>
      <div class="card-body">
        <div class="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <button
            @click="showNetworkScanModal = true"
            class="btn-primary flex flex-col items-center p-6 text-center"
          >
            <svg class="w-8 h-8 mb-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
            </svg>
            <span class="text-sm font-medium">Network Scan</span>
            <span class="text-xs opacity-75">Discover devices on network</span>
          </button>

          <button
            @click="showWmiProbeModal = true"
            class="btn-secondary flex flex-col items-center p-6 text-center"
          >
            <svg class="w-8 h-8 mb-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 3v2m6-2v2M9 19v2m6-2v2M5 9H3m2 6H3m18-6h-2m2 6h-2M7 19h10a2 2 0 002-2V7a2 2 0 00-2-2H7a2 2 0 00-2 2v10a2 2 0 002 2zM9 9h6v6H9V9z" />
            </svg>
            <span class="text-sm font-medium">WMI Probe</span>
            <span class="text-xs opacity-75">Detailed Windows info</span>
          </button>

          <button
            @click="showNetmikoScanModal = true"
            class="btn-warning flex flex-col items-center p-6 text-center"
          >
            <svg class="w-8 h-8 mb-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 12h14M5 12a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v4a2 2 0 01-2 2M5 12a2 2 0 00-2 2v4a2 2 0 002 2h14a2 2 0 002-2v-4a2 2 0 00-2-2m-2-4h.01M17 16h.01" />
            </svg>
            <span class="text-sm font-medium">Network Equipment</span>
            <span class="text-xs opacity-75">Scan routers & switches</span>
          </button>
        </div>
      </div>
    </div>

    <!-- Recent Activity -->
    <div class="grid grid-cols-1 gap-6 lg:grid-cols-2">
      <!-- Recent Devices -->
      <div class="card">
        <div class="card-header">
          <h3 class="text-lg font-medium text-gray-900">Recent Devices</h3>
        </div>
        <div class="card-body">
          <div class="space-y-3">
            <div
              v-for="device in recentDevices"
              :key="device.id"
              class="flex items-center justify-between p-3 bg-gray-50 rounded-lg"
            >
              <div class="flex items-center">
                <div class="flex-shrink-0">
                  <div class="w-2 h-2 bg-success-400 rounded-full"></div>
                </div>
                <div class="ml-3">
                  <p class="text-sm font-medium text-gray-900">{{ device.hostname || device.ip_address }}</p>
                  <p class="text-xs text-gray-500">{{ device.ip_address }} • {{ device.device_type }}</p>
                </div>
              </div>
              <div class="text-xs text-gray-400">
                {{ formatDate(device.last_seen) }}
              </div>
            </div>
          </div>
          <div class="mt-4">
            <router-link to="/devices" class="text-sm text-primary-600 hover:text-primary-500">
              View all devices →
            </router-link>
          </div>
        </div>
      </div>

      <!-- Recent Scans -->
      <div class="card">
        <div class="card-header">
          <h3 class="text-lg font-medium text-gray-900">Recent Scans</h3>
        </div>
        <div class="card-body">
          <div class="space-y-3">
            <div
              v-for="scan in recentScans"
              :key="scan.id"
              class="flex items-center justify-between p-3 bg-gray-50 rounded-lg"
            >
              <div class="flex items-center">
                <div class="flex-shrink-0">
                  <span
                    :class="[
                      'badge',
                      scan.status === 'completed' ? 'badge-success' :
                      scan.status === 'failed' ? 'badge-danger' :
                      'badge-warning'
                    ]"
                  >
                    {{ scan.status }}
                  </span>
                </div>
                <div class="ml-3">
                  <p class="text-sm font-medium text-gray-900">{{ scan.scan_type }} scan</p>
                  <p class="text-xs text-gray-500">{{ scan.target_range }} • {{ scan.devices_found }} devices</p>
                </div>
              </div>
              <div class="text-xs text-gray-400">
                {{ formatDate(scan.started_at) }}
              </div>
            </div>
          </div>
          <div class="mt-4">
            <router-link to="/scans" class="text-sm text-primary-600 hover:text-primary-500">
              View all scans →
            </router-link>
          </div>
        </div>
      </div>
    </div>

    <!-- Network Scan Modal -->
    <NetworkScanModal
      v-model:show="showNetworkScanModal"
      @scan-started="onScanStarted"
    />

    <!-- WMI Probe Modal -->
    <WmiProbeModal
      v-model:show="showWmiProbeModal"
      @probe-started="onProbeStarted"
    />

    <!-- Netmiko Scan Modal -->
    <NetmikoScanModal
      v-model:show="showNetmikoScanModal"
      @scan-started="onScanStarted"
    />
  </div>
</template>

<script>
import { ref, onMounted, computed } from 'vue'
import { deviceApi, networkDeviceApi, scanApi } from '../services/api'
import { useAppStore } from '../stores/app'
import NetworkScanModal from '../components/NetworkScanModal.vue'
import WmiProbeModal from '../components/WmiProbeModal.vue'
import NetmikoScanModal from '../components/NetmikoScanModal.vue'

export default {
  name: 'Dashboard',
  components: {
    NetworkScanModal,
    WmiProbeModal,
    NetmikoScanModal
  },
  setup() {
    const appStore = useAppStore()
    const devices = ref([])
    const networkDevices = ref([])
    const scans = ref([])
    const showNetworkScanModal = ref(false)
    const showWmiProbeModal = ref(false)
    const showNetmikoScanModal = ref(false)

    const stats = computed(() => ({
      totalDevices: devices.value.length,
      onlineDevices: devices.value.filter(d => d.status === 'active').length,
      networkDevices: networkDevices.value.length,
      recentScans: scans.value.filter(s => {
        const scanDate = new Date(s.started_at)
        const dayAgo = new Date(Date.now() - 24 * 60 * 60 * 1000)
        return scanDate > dayAgo
      }).length
    }))

    const recentDevices = computed(() => 
      devices.value
        .sort((a, b) => new Date(b.last_seen) - new Date(a.last_seen))
        .slice(0, 5)
    )

    const recentScans = computed(() =>
      scans.value
        .sort((a, b) => new Date(b.started_at) - new Date(a.started_at))
        .slice(0, 5)
    )

    const formatDate = (dateString) => {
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

    const loadData = async () => {
      try {
        appStore.setLoading(true, 'Loading dashboard data...')
        
        const [devicesResponse, networkDevicesResponse, scansResponse] = await Promise.all([
          deviceApi.getDevices(),
          networkDeviceApi.getNetworkDevices(),
          scanApi.getScans()
        ])

        devices.value = devicesResponse.data.devices || []
        networkDevices.value = networkDevicesResponse.data.devices || []
        scans.value = scansResponse.data.scans || []
      } catch (error) {
        console.error('Error loading dashboard data:', error)
        appStore.showNotification('error', 'Failed to load dashboard data')
      } finally {
        appStore.setLoading(false)
      }
    }

    const onScanStarted = (message) => {
      appStore.showNotification('success', message)
      // Refresh data after a short delay
      setTimeout(loadData, 2000)
    }

    const onProbeStarted = (message) => {
      appStore.showNotification('success', message)
      setTimeout(loadData, 2000)
    }

    onMounted(() => {
      loadData()
      // Auto-refresh every 30 seconds
      setInterval(loadData, 30000)
    })

    return {
      stats,
      recentDevices,
      recentScans,
      showNetworkScanModal,
      showWmiProbeModal,
      showNetmikoScanModal,
      formatDate,
      onScanStarted,
      onProbeStarted
    }
  }
}
</script>
