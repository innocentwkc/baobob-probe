<template>
  <div class="space-y-6">
    <!-- Page header -->
    <div class="flex items-center justify-between">
      <div>
        <h2 class="text-3xl font-bold text-gray-900">Scan History</h2>
        <p class="mt-2 text-gray-600">View and manage your network scanning history</p>
      </div>
      <div class="flex space-x-3">
        <button @click="refreshScans" class="btn-secondary">
          <svg class="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
          </svg>
          Refresh
        </button>
        <button @click="showNetworkScanModal = true" class="btn-primary">
          <svg class="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
          </svg>
          New Scan
        </button>
      </div>
    </div>

    <!-- Quick Stats -->
    <div class="grid grid-cols-1 gap-6 sm:grid-cols-4">
      <div class="card">
        <div class="card-body">
          <div class="flex items-center">
            <div class="flex-shrink-0">
              <div class="w-8 h-8 bg-primary-500 rounded-md flex items-center justify-center">
                <svg class="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
                </svg>
              </div>
            </div>
            <div class="ml-5 w-0 flex-1">
              <dl>
                <dt class="text-sm font-medium text-gray-500 truncate">Total Scans</dt>
                <dd class="text-lg font-medium text-gray-900">{{ scans.length }}</dd>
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
                <dt class="text-sm font-medium text-gray-500 truncate">Completed</dt>
                <dd class="text-lg font-medium text-gray-900">{{ completedScans }}</dd>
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
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              </div>
            </div>
            <div class="ml-5 w-0 flex-1">
              <dl>
                <dt class="text-sm font-medium text-gray-500 truncate">Running</dt>
                <dd class="text-lg font-medium text-gray-900">{{ runningScans }}</dd>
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
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 3v2m6-2v2M9 19v2m6-2v2M5 9H3m2 6H3m18-6h-2m2 6h-2M7 19h10a2 2 0 002-2V7a2 2 0 00-2-2H7a2 2 0 00-2 2v10a2 2 0 002 2zM9 9h6v6H9V9z" />
                </svg>
              </div>
            </div>
            <div class="ml-5 w-0 flex-1">
              <dl>
                <dt class="text-sm font-medium text-gray-500 truncate">Devices Found</dt>
                <dd class="text-lg font-medium text-gray-900">{{ totalDevicesFound }}</dd>
              </dl>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Filters -->
    <div class="card">
      <div class="card-body">
        <div class="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div>
            <label class="block text-sm font-medium text-gray-700 mb-1">Scan Type</label>
            <select v-model="filterScanType" class="form-select">
              <option value="">All Types</option>
              <option value="network">Network Scan</option>
              <option value="wmi">WMI Probe</option>
              <option value="netmiko">Network Equipment</option>
            </select>
          </div>
          <div>
            <label class="block text-sm font-medium text-gray-700 mb-1">Status</label>
            <select v-model="filterStatus" class="form-select">
              <option value="">All Status</option>
              <option value="running">Running</option>
              <option value="completed">Completed</option>
              <option value="failed">Failed</option>
            </select>
          </div>
          <div>
            <label class="block text-sm font-medium text-gray-700 mb-1">Date Range</label>
            <select v-model="filterDateRange" class="form-select">
              <option value="">All Time</option>
              <option value="today">Today</option>
              <option value="week">This Week</option>
              <option value="month">This Month</option>
            </select>
          </div>
        </div>
      </div>
    </div>

    <!-- Scans Table -->
    <div class="card">
      <div class="card-header">
        <h3 class="text-lg font-medium text-gray-900">
          Scan History ({{ filteredScans.length }})
        </h3>
      </div>
      <div class="overflow-hidden">
        <div class="overflow-x-auto">
          <table class="table">
            <thead>
              <tr>
                <th>Type</th>
                <th>Target</th>
                <th>Status</th>
                <th>Devices Found</th>
                <th>Duration</th>
                <th>Started</th>
                <th>Completed</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="scan in paginatedScans" :key="scan.id">
                <td>
                  <span class="badge" :class="{
                    'badge-primary': scan.scan_type === 'network',
                    'badge-success': scan.scan_type === 'wmi',
                    'badge-warning': scan.scan_type === 'netmiko'
                  }">
                    {{ getScanTypeLabel(scan.scan_type) }}
                  </span>
                </td>
                <td>
                  <span class="text-sm text-gray-900">{{ scan.target_range || 'N/A' }}</span>
                </td>
                <td>
                  <span :class="{
                    'badge badge-success': scan.status === 'completed',
                    'badge badge-danger': scan.status === 'failed',
                    'badge badge-warning': scan.status === 'running'
                  }">
                    {{ scan.status }}
                  </span>
                </td>
                <td>
                  <span class="text-sm font-medium text-gray-900">
                    {{ scan.devices_found || 0 }}
                  </span>
                </td>
                <td>
                  <span class="text-sm text-gray-900">
                    {{ formatDuration(scan.scan_duration) }}
                  </span>
                </td>
                <td>
                  <span class="text-sm text-gray-500">
                    {{ formatDate(scan.started_at) }}
                  </span>
                </td>
                <td>
                  <span class="text-sm text-gray-500">
                    {{ scan.completed_at ? formatDate(scan.completed_at) : '-' }}
                  </span>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
        
        <!-- Empty state -->
        <div v-if="filteredScans.length === 0" class="text-center py-12">
          <svg class="mx-auto h-12 w-12 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
          </svg>
          <h3 class="mt-2 text-sm font-medium text-gray-900">No scans found</h3>
          <p class="mt-1 text-sm text-gray-500">Start by running your first network scan.</p>
          <div class="mt-6">
            <button @click="showNetworkScanModal = true" class="btn-primary">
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
    <div v-if="filteredScans.length > itemsPerPage" class="flex items-center justify-between">
      <div class="text-sm text-gray-700">
        Showing {{ (currentPage - 1) * itemsPerPage + 1 }} to {{ Math.min(currentPage * itemsPerPage, filteredScans.length) }} of {{ filteredScans.length }} results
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
      v-model:show="showNetworkScanModal"
      @scan-started="onScanStarted"
    />
  </div>
</template>

<script>
import { ref, computed, onMounted } from 'vue'
import { scanApi } from '../services/api'
import { useAppStore } from '../stores/app'
import NetworkScanModal from '../components/NetworkScanModal.vue'

export default {
  name: 'Scans',
  components: {
    NetworkScanModal
  },
  setup() {
    const appStore = useAppStore()
    const scans = ref([])
    const filterScanType = ref('')
    const filterStatus = ref('')
    const filterDateRange = ref('')
    const currentPage = ref(1)
    const itemsPerPage = ref(20)
    const showNetworkScanModal = ref(false)

    const completedScans = computed(() => 
      scans.value.filter(scan => scan.status === 'completed').length
    )

    const runningScans = computed(() => 
      scans.value.filter(scan => scan.status === 'running').length
    )

    const totalDevicesFound = computed(() => 
      scans.value.reduce((total, scan) => total + (scan.devices_found || 0), 0)
    )

    const filteredScans = computed(() => {
      let filtered = scans.value

      // Scan type filter
      if (filterScanType.value) {
        filtered = filtered.filter(scan => scan.scan_type === filterScanType.value)
      }

      // Status filter
      if (filterStatus.value) {
        filtered = filtered.filter(scan => scan.status === filterStatus.value)
      }

      // Date range filter
      if (filterDateRange.value) {
        const now = new Date()
        let cutoffDate

        switch (filterDateRange.value) {
          case 'today':
            cutoffDate = new Date(now.getFullYear(), now.getMonth(), now.getDate())
            break
          case 'week':
            cutoffDate = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000)
            break
          case 'month':
            cutoffDate = new Date(now.getFullYear(), now.getMonth(), 1)
            break
          default:
            cutoffDate = null
        }

        if (cutoffDate) {
          filtered = filtered.filter(scan => new Date(scan.started_at) >= cutoffDate)
        }
      }

      // Sort by started_at descending
      filtered.sort((a, b) => new Date(b.started_at) - new Date(a.started_at))

      return filtered
    })

    const totalPages = computed(() => Math.ceil(filteredScans.value.length / itemsPerPage.value))

    const paginatedScans = computed(() => {
      const start = (currentPage.value - 1) * itemsPerPage.value
      const end = start + itemsPerPage.value
      return filteredScans.value.slice(start, end)
    })

    const getScanTypeLabel = (scanType) => {
      const labels = {
        'network': 'Network Scan',
        'wmi': 'WMI Probe',
        'netmiko': 'Network Equipment'
      }
      return labels[scanType] || scanType
    }

    const formatDate = (dateString) => {
      if (!dateString) return 'N/A'
      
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
      return date.toLocaleDateString() + ' ' + date.toLocaleTimeString()
    }

    const formatDuration = (seconds) => {
      if (!seconds) return 'N/A'
      
      if (seconds < 60) return `${seconds}s`
      if (seconds < 3600) return `${Math.floor(seconds / 60)}m ${seconds % 60}s`
      return `${Math.floor(seconds / 3600)}h ${Math.floor((seconds % 3600) / 60)}m`
    }

    const loadScans = async () => {
      try {
        appStore.setLoading(true, 'Loading scan history...')
        const response = await scanApi.getScans()
        scans.value = response.data.scans || []
      } catch (error) {
        console.error('Error loading scans:', error)
        appStore.showNotification('error', 'Failed to load scan history')
      } finally {
        appStore.setLoading(false)
      }
    }

    const refreshScans = () => {
      loadScans()
    }

    const onScanStarted = (message) => {
      appStore.showNotification('success', message)
      setTimeout(loadScans, 2000)
    }

    onMounted(() => {
      loadScans()
      // Auto-refresh every 30 seconds to catch running scans
      setInterval(loadScans, 30000)
    })

    return {
      scans,
      filterScanType,
      filterStatus,
      filterDateRange,
      currentPage,
      itemsPerPage,
      showNetworkScanModal,
      completedScans,
      runningScans,
      totalDevicesFound,
      filteredScans,
      totalPages,
      paginatedScans,
      getScanTypeLabel,
      formatDate,
      formatDuration,
      refreshScans,
      onScanStarted
    }
  }
}
</script>
