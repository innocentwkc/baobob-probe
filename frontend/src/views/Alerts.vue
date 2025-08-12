<template>
  <div class="space-y-6">
    <!-- Page Header -->
    <div class="flex items-center justify-between">
      <div>
        <h2 class="text-3xl font-bold text-gray-900">System Alerts</h2>
        <p class="mt-2 text-gray-600">Monitor and manage system alerts and notifications</p>
      </div>
      <div class="btn-group">
        <button @click="refreshAlerts" class="btn btn-secondary">
          <svg fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
          </svg>
          Refresh
        </button>
        <button @click="acknowledgeAll" class="btn btn-warning" :disabled="!hasUnacknowledgedAlerts">
          <svg fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12l2 2 4-4m6-2a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
          Acknowledge All
        </button>
      </div>
    </div>

    <!-- Alert Statistics -->
    <div class="grid grid-cols-1 gap-6 sm:grid-cols-4">
      <div class="card">
        <div class="card-body">
          <div class="flex items-center">
            <div class="flex-shrink-0">
              <div class="w-8 h-8 bg-red-100 rounded-lg flex items-center justify-center">
                <svg class="w-5 h-5 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L3.732 16.5c-.77.833.192 2.5 1.732 2.5z" />
                </svg>
              </div>
            </div>
            <div class="ml-4">
              <p class="text-2xl font-bold text-gray-900">{{ alertStats.critical }}</p>
              <p class="text-sm text-gray-500">Critical</p>
            </div>
          </div>
        </div>
      </div>

      <div class="card">
        <div class="card-body">
          <div class="flex items-center">
            <div class="flex-shrink-0">
              <div class="w-8 h-8 bg-orange-100 rounded-lg flex items-center justify-center">
                <svg class="w-5 h-5 text-orange-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              </div>
            </div>
            <div class="ml-4">
              <p class="text-2xl font-bold text-gray-900">{{ alertStats.high }}</p>
              <p class="text-sm text-gray-500">High</p>
            </div>
          </div>
        </div>
      </div>

      <div class="card">
        <div class="card-body">
          <div class="flex items-center">
            <div class="flex-shrink-0">
              <div class="w-8 h-8 bg-yellow-100 rounded-lg flex items-center justify-center">
                <svg class="w-5 h-5 text-yellow-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              </div>
            </div>
            <div class="ml-4">
              <p class="text-2xl font-bold text-gray-900">{{ alertStats.medium }}</p>
              <p class="text-sm text-gray-500">Medium</p>
            </div>
          </div>
        </div>
      </div>

      <div class="card">
        <div class="card-body">
          <div class="flex items-center">
            <div class="flex-shrink-0">
              <div class="w-8 h-8 bg-blue-100 rounded-lg flex items-center justify-center">
                <svg class="w-5 h-5 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              </div>
            </div>
            <div class="ml-4">
              <p class="text-2xl font-bold text-gray-900">{{ alertStats.low }}</p>
              <p class="text-sm text-gray-500">Low</p>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Filters -->
    <div class="card">
      <div class="card-body">
        <div class="grid grid-cols-1 gap-4 md:grid-cols-4">
          <div>
            <label class="block text-sm font-medium text-gray-700 mb-2">Search</label>
            <input
              v-model="searchTerm"
              type="text"
              class="form-input"
              placeholder="Search alerts..."
            />
          </div>
          <div>
            <label class="block text-sm font-medium text-gray-700 mb-2">Severity</label>
            <select v-model="filterSeverity" class="form-select">
              <option value="">All Severities</option>
              <option value="critical">Critical</option>
              <option value="high">High</option>
              <option value="medium">Medium</option>
              <option value="low">Low</option>
            </select>
          </div>
          <div>
            <label class="block text-sm font-medium text-gray-700 mb-2">Status</label>
            <select v-model="filterStatus" class="form-select">
              <option value="">All Status</option>
              <option value="unacknowledged">Unacknowledged</option>
              <option value="acknowledged">Acknowledged</option>
            </select>
          </div>
          <div class="flex items-end">
            <button @click="clearFilters" class="btn btn-secondary w-full">Clear Filters</button>
          </div>
        </div>
      </div>
    </div>

    <!-- Alerts List -->
    <div class="space-y-4">
      <div v-for="alert in paginatedAlerts" :key="alert.id" class="card">
        <div class="card-body">
          <div class="flex items-start justify-between">
            <div class="flex items-start space-x-4">
              <div class="flex-shrink-0">
                <div :class="getSeverityIconClass(alert.severity)">
                  <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path v-if="alert.severity === 'critical'" stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L3.732 16.5c-.77.833.192 2.5 1.732 2.5z" />
                    <path v-else-if="alert.severity === 'high'" stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                    <path v-else stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                </div>
              </div>
              <div class="flex-1">
                <div class="flex items-center space-x-3">
                  <h3 class="text-lg font-medium text-gray-900">{{ alert.title }}</h3>
                  <span :class="getSeverityBadge(alert.severity)">
                    {{ alert.severity.toUpperCase() }}
                  </span>
                  <span v-if="alert.is_acknowledged" class="badge badge-success">
                    Acknowledged
                  </span>
                </div>
                <p class="mt-1 text-gray-600">{{ alert.message }}</p>
                <div class="mt-2 flex items-center space-x-4 text-sm text-gray-500">
                  <span v-if="alert.hostname">
                    <svg class="inline w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 3v2m6-2v2M9 19v2m6-2v2M5 9H3m2 6H3m18-6h-2m2 6h-2M7 19h10a2 2 0 002-2V7a2 2 0 00-2-2H7a2 2 0 00-2 2v10a2 2 0 002 2zM9 9h6v6H9V9z" />
                    </svg>
                    {{ alert.hostname }} ({{ alert.ip_address }})
                  </span>
                  <span>
                    <svg class="inline w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                    {{ formatDate(alert.created_at) }}
                  </span>
                  <span v-if="alert.acknowledged_by">
                    Acknowledged by {{ alert.acknowledged_by }} at {{ formatDate(alert.acknowledged_at) }}
                  </span>
                </div>
              </div>
            </div>
            <div v-if="!alert.is_acknowledged" class="flex-shrink-0">
              <button 
                @click="acknowledgeAlert(alert.id)" 
                class="btn btn-sm btn-secondary"
              >
                <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12l2 2 4-4m6-2a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
                Acknowledge
              </button>
            </div>
          </div>
        </div>
      </div>

      <!-- Empty state -->
      <div v-if="filteredAlerts.length === 0" class="card">
        <div class="card-body text-center py-12">
          <svg class="mx-auto h-12 w-12 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12l2 2 4-4m6-2a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
          <h3 class="mt-2 text-sm font-medium text-gray-900">No alerts found</h3>
          <p class="mt-1 text-sm text-gray-500">
            {{ searchTerm || filterSeverity || filterStatus ? 'No alerts match your current filters.' : 'All systems are running normally.' }}
          </p>
        </div>
      </div>
    </div>

    <!-- Pagination -->
    <div v-if="filteredAlerts.length > itemsPerPage" class="flex items-center justify-between">
      <div class="text-sm text-gray-700">
        Showing {{ (currentPage - 1) * itemsPerPage + 1 }} to {{ Math.min(currentPage * itemsPerPage, filteredAlerts.length) }} of {{ filteredAlerts.length }} results
      </div>
      <div class="btn-group">
        <button
          @click="currentPage--"
          :disabled="currentPage === 1"
          class="btn btn-secondary"
          :class="{ 'opacity-50 cursor-not-allowed': currentPage === 1 }"
        >
          Previous
        </button>
        <button
          @click="currentPage++"
          :disabled="currentPage === totalPages"
          class="btn btn-secondary"
          :class="{ 'opacity-50 cursor-not-allowed': currentPage === totalPages }"
        >
          Next
        </button>
      </div>
    </div>
  </div>
</template>

<script>
import { ref, computed, onMounted } from 'vue'
import { alertApi } from '../services/api'

export default {
  name: 'Alerts',
  setup() {
    const alerts = ref([])
    const loading = ref(false)
    
    // Filters
    const searchTerm = ref('')
    const filterSeverity = ref('')
    const filterStatus = ref('')
    
    // Pagination
    const currentPage = ref(1)
    const itemsPerPage = 10

    // Computed properties
    const filteredAlerts = computed(() => {
      return alerts.value.filter(alert => {
        const matchesSearch = !searchTerm.value || 
          alert.title.toLowerCase().includes(searchTerm.value.toLowerCase()) ||
          alert.message.toLowerCase().includes(searchTerm.value.toLowerCase()) ||
          alert.hostname?.toLowerCase().includes(searchTerm.value.toLowerCase())
        
        const matchesSeverity = !filterSeverity.value || alert.severity === filterSeverity.value
        
        const matchesStatus = !filterStatus.value || 
          (filterStatus.value === 'acknowledged' && alert.is_acknowledged) ||
          (filterStatus.value === 'unacknowledged' && !alert.is_acknowledged)
        
        return matchesSearch && matchesSeverity && matchesStatus
      })
    })

    const paginatedAlerts = computed(() => {
      const start = (currentPage.value - 1) * itemsPerPage
      return filteredAlerts.value.slice(start, start + itemsPerPage)
    })

    const totalPages = computed(() => {
      return Math.ceil(filteredAlerts.value.length / itemsPerPage)
    })

    const alertStats = computed(() => {
      const critical = alerts.value.filter(a => a.severity === 'critical' && !a.is_acknowledged).length
      const high = alerts.value.filter(a => a.severity === 'high' && !a.is_acknowledged).length
      const medium = alerts.value.filter(a => a.severity === 'medium' && !a.is_acknowledged).length
      const low = alerts.value.filter(a => a.severity === 'low' && !a.is_acknowledged).length
      
      return { critical, high, medium, low }
    })

    const hasUnacknowledgedAlerts = computed(() => {
      return alerts.value.some(alert => !alert.is_acknowledged)
    })

    // Methods
    const refreshAlerts = async () => {
      loading.value = true
      try {
        const response = await alertApi.getAll()
        alerts.value = response.data.alerts || []
      } catch (error) {
        console.error('Error fetching alerts:', error)
      } finally {
        loading.value = false
      }
    }

    const acknowledgeAlert = async (alertId) => {
      try {
        await alertApi.acknowledge(alertId, { acknowledged_by: 'System Admin' })
        refreshAlerts()
      } catch (error) {
        console.error('Error acknowledging alert:', error)
      }
    }

    const acknowledgeAll = async () => {
      if (confirm('Are you sure you want to acknowledge all unacknowledged alerts?')) {
        try {
          const unacknowledged = alerts.value.filter(alert => !alert.is_acknowledged)
          await Promise.all(
            unacknowledged.map(alert => 
              alertApi.acknowledge(alert.id, { acknowledged_by: 'System Admin' })
            )
          )
          refreshAlerts()
        } catch (error) {
          console.error('Error acknowledging all alerts:', error)
        }
      }
    }

    const clearFilters = () => {
      searchTerm.value = ''
      filterSeverity.value = ''
      filterStatus.value = ''
      currentPage.value = 1
    }

    const getSeverityIconClass = (severity) => {
      const baseClass = 'w-8 h-8 rounded-lg flex items-center justify-center'
      switch (severity) {
        case 'critical': return `${baseClass} bg-red-100 text-red-600`
        case 'high': return `${baseClass} bg-orange-100 text-orange-600`
        case 'medium': return `${baseClass} bg-yellow-100 text-yellow-600`
        case 'low': return `${baseClass} bg-blue-100 text-blue-600`
        default: return `${baseClass} bg-gray-100 text-gray-600`
      }
    }

    const getSeverityBadge = (severity) => {
      switch (severity) {
        case 'critical': return 'badge badge-danger'
        case 'high': return 'badge badge-warning'
        case 'medium': return 'badge badge-warning'
        case 'low': return 'badge badge-primary'
        default: return 'badge badge-gray'
      }
    }

    const formatDate = (dateString) => {
      return new Date(dateString).toLocaleString()
    }

    onMounted(() => {
      refreshAlerts()
      // Set up auto-refresh every 30 seconds
      const interval = setInterval(refreshAlerts, 30000)
      
      // Cleanup interval on unmount
      return () => clearInterval(interval)
    })

    return {
      alerts,
      loading,
      searchTerm,
      filterSeverity,
      filterStatus,
      currentPage,
      itemsPerPage,
      filteredAlerts,
      paginatedAlerts,
      totalPages,
      alertStats,
      hasUnacknowledgedAlerts,
      refreshAlerts,
      acknowledgeAlert,
      acknowledgeAll,
      clearFilters,
      getSeverityIconClass,
      getSeverityBadge,
      formatDate
    }
  }
}
</script>
