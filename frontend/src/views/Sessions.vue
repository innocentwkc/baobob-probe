<template>
  <div class="space-y-6">
    <!-- Page Header -->
    <div class="flex items-center justify-between">
      <div>
        <h2 class="text-3xl font-bold text-gray-900">User Sessions</h2>
        <p class="mt-2 text-gray-600">Monitor user login activity and session tracking</p>
      </div>
      <div class="btn-group">
        <button @click="refreshSessions" class="btn btn-secondary">
          <svg fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
          </svg>
          Refresh
        </button>
        <button @click="exportSessions" class="btn btn-primary">
          <svg fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
          </svg>
          Export
        </button>
      </div>
    </div>

    <!-- Session Statistics -->
    <div class="grid grid-cols-1 gap-6 sm:grid-cols-4">
      <div class="card">
        <div class="card-body">
          <div class="flex items-center">
            <div class="flex-shrink-0">
              <div class="w-8 h-8 bg-green-100 rounded-lg flex items-center justify-center">
                <svg class="w-5 h-5 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12l2 2 4-4m6-2a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              </div>
            </div>
            <div class="ml-4">
              <p class="text-2xl font-bold text-gray-900">{{ sessionStats.active }}</p>
              <p class="text-sm text-gray-500">Active Sessions</p>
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
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                </svg>
              </div>
            </div>
            <div class="ml-4">
              <p class="text-2xl font-bold text-gray-900">{{ sessionStats.uniqueUsers }}</p>
              <p class="text-sm text-gray-500">Unique Users</p>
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
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              </div>
            </div>
            <div class="ml-4">
              <p class="text-2xl font-bold text-gray-900">{{ sessionStats.avgDuration }}</p>
              <p class="text-sm text-gray-500">Avg Duration (hrs)</p>
            </div>
          </div>
        </div>
      </div>

      <div class="card">
        <div class="card-body">
          <div class="flex items-center">
            <div class="flex-shrink-0">
              <div class="w-8 h-8 bg-purple-100 rounded-lg flex items-center justify-center">
                <svg class="w-5 h-5 text-purple-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
                </svg>
              </div>
            </div>
            <div class="ml-4">
              <p class="text-2xl font-bold text-gray-900">{{ sessionStats.total }}</p>
              <p class="text-sm text-gray-500">Total Sessions</p>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Filters -->
    <div class="card">
      <div class="card-body">
        <div class="grid grid-cols-1 gap-4 md:grid-cols-5">
          <div>
            <label class="block text-sm font-medium text-gray-700 mb-2">Search</label>
            <input
              v-model="searchTerm"
              type="text"
              class="form-input"
              placeholder="Search users or devices..."
            />
          </div>
          <div>
            <label class="block text-sm font-medium text-gray-700 mb-2">Domain</label>
            <select v-model="filterDomain" class="form-select">
              <option value="">All Domains</option>
              <option v-for="domain in uniqueDomains" :key="domain" :value="domain">
                {{ domain }}
              </option>
            </select>
          </div>
          <div>
            <label class="block text-sm font-medium text-gray-700 mb-2">Status</label>
            <select v-model="filterStatus" class="form-select">
              <option value="">All Status</option>
              <option value="active">Active</option>
              <option value="inactive">Inactive</option>
            </select>
          </div>
          <div>
            <label class="block text-sm font-medium text-gray-700 mb-2">Date Range</label>
            <select v-model="filterDateRange" class="form-select">
              <option value="">All Time</option>
              <option value="today">Today</option>
              <option value="week">This Week</option>
              <option value="month">This Month</option>
            </select>
          </div>
          <div class="flex items-end">
            <button @click="clearFilters" class="btn btn-secondary w-full">Clear Filters</button>
          </div>
        </div>
      </div>
    </div>

    <!-- Sessions Table -->
    <div class="card">
      <div class="card-body p-0">
        <div v-if="filteredSessions.length > 0" class="overflow-x-auto">
          <table class="table">
            <thead>
              <tr>
                <th>User</th>
                <th>Device</th>
                <th>Domain</th>
                <th>Login Time</th>
                <th>Duration</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="session in paginatedSessions" :key="session.id">
                <td>
                  <div class="flex items-center">
                    <div class="flex-shrink-0">
                      <div class="w-8 h-8 bg-gray-100 rounded-full flex items-center justify-center">
                        <svg class="w-4 h-4 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                        </svg>
                      </div>
                    </div>
                    <div class="ml-3">
                      <div class="text-sm font-medium text-gray-900">{{ session.username }}</div>
                    </div>
                  </div>
                </td>
                <td>
                  <div>
                    <div class="text-sm font-medium text-gray-900">{{ session.hostname || 'Unknown' }}</div>
                    <div class="text-sm text-gray-500">{{ session.ip_address }}</div>
                  </div>
                </td>
                <td>
                  <span class="badge badge-gray">{{ session.domain || 'WORKGROUP' }}</span>
                </td>
                <td>
                  <div>
                    <div class="text-sm text-gray-900">{{ formatDate(session.login_time) }}</div>
                    <div class="text-sm text-gray-500">{{ formatTime(session.login_time) }}</div>
                  </div>
                </td>
                <td>
                  <span class="text-sm font-mono">{{ formatDuration(session) }}</span>
                </td>
                <td>
                  <span :class="getStatusBadge(session)">
                    {{ session.is_active ? 'Active' : 'Inactive' }}
                  </span>
                </td>
                <td>
                  <div class="btn-group">
                    <button 
                      v-if="session.is_active"
                      @click="terminateSession(session.id)" 
                      class="btn btn-sm btn-warning"
                    >
                      Terminate
                    </button>
                    <button @click="viewSessionDetails(session)" class="btn btn-sm btn-secondary">
                      Details
                    </button>
                  </div>
                </td>
              </tr>
            </tbody>
          </table>
        </div>

        <!-- Empty state -->
        <div v-else class="text-center py-12">
          <svg class="mx-auto h-12 w-12 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
          </svg>
          <h3 class="mt-2 text-sm font-medium text-gray-900">No sessions found</h3>
          <p class="mt-1 text-sm text-gray-500">
            {{ searchTerm || filterDomain || filterStatus || filterDateRange ? 'No sessions match your current filters.' : 'No user sessions have been recorded yet.' }}
          </p>
        </div>
      </div>
    </div>

    <!-- Pagination -->
    <div v-if="filteredSessions.length > itemsPerPage" class="flex items-center justify-between">
      <div class="text-sm text-gray-700">
        Showing {{ (currentPage - 1) * itemsPerPage + 1 }} to {{ Math.min(currentPage * itemsPerPage, filteredSessions.length) }} of {{ filteredSessions.length }} results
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

    <!-- Session Details Modal -->
    <div v-if="showDetailsModal" class="fixed inset-0 bg-gray-600 bg-opacity-50 flex items-center justify-center z-50">
      <div class="bg-white rounded-lg shadow-xl max-w-2xl w-full mx-4">
        <div class="card">
          <div class="card-header">
            <div class="flex items-center justify-between">
              <h3 class="text-lg font-medium text-gray-900">Session Details</h3>
              <button @click="closeDetailsModal" class="text-gray-400 hover:text-gray-600">
                <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>
          </div>
          <div class="card-body" v-if="selectedSession">
            <div class="space-y-4">
              <div class="grid grid-cols-2 gap-4">
                <div>
                  <label class="block text-sm font-medium text-gray-500">Username</label>
                  <p class="text-sm text-gray-900">{{ selectedSession.username }}</p>
                </div>
                <div>
                  <label class="block text-sm font-medium text-gray-500">Domain</label>
                  <p class="text-sm text-gray-900">{{ selectedSession.domain || 'WORKGROUP' }}</p>
                </div>
                <div>
                  <label class="block text-sm font-medium text-gray-500">Device</label>
                  <p class="text-sm text-gray-900">{{ selectedSession.hostname || 'Unknown' }}</p>
                </div>
                <div>
                  <label class="block text-sm font-medium text-gray-500">IP Address</label>
                  <p class="text-sm font-mono text-gray-900">{{ selectedSession.ip_address }}</p>
                </div>
                <div>
                  <label class="block text-sm font-medium text-gray-500">Login Time</label>
                  <p class="text-sm text-gray-900">{{ formatDateTime(selectedSession.login_time) }}</p>
                </div>
                <div>
                  <label class="block text-sm font-medium text-gray-500">Logout Time</label>
                  <p class="text-sm text-gray-900">
                    {{ selectedSession.logout_time ? formatDateTime(selectedSession.logout_time) : 'Still Active' }}
                  </p>
                </div>
                <div>
                  <label class="block text-sm font-medium text-gray-500">Session Duration</label>
                  <p class="text-sm text-gray-900">{{ formatDuration(selectedSession) }}</p>
                </div>
                <div>
                  <label class="block text-sm font-medium text-gray-500">Status</label>
                  <span :class="getStatusBadge(selectedSession)">
                    {{ selectedSession.is_active ? 'Active' : 'Inactive' }}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import { ref, computed, onMounted } from 'vue'
import { sessionApi } from '../services/api'

export default {
  name: 'Sessions',
  setup() {
    const sessions = ref([])
    const loading = ref(false)
    const showDetailsModal = ref(false)
    const selectedSession = ref(null)
    
    // Filters
    const searchTerm = ref('')
    const filterDomain = ref('')
    const filterStatus = ref('')
    const filterDateRange = ref('')
    
    // Pagination
    const currentPage = ref(1)
    const itemsPerPage = 20

    // Computed properties
    const filteredSessions = computed(() => {
      return sessions.value.filter(session => {
        const matchesSearch = !searchTerm.value || 
          session.username.toLowerCase().includes(searchTerm.value.toLowerCase()) ||
          session.hostname?.toLowerCase().includes(searchTerm.value.toLowerCase()) ||
          session.ip_address.includes(searchTerm.value)
        
        const matchesDomain = !filterDomain.value || session.domain === filterDomain.value
        
        const matchesStatus = !filterStatus.value || 
          (filterStatus.value === 'active' && session.is_active) ||
          (filterStatus.value === 'inactive' && !session.is_active)
        
        const matchesDateRange = !filterDateRange.value || matchesDate(session.login_time, filterDateRange.value)
        
        return matchesSearch && matchesDomain && matchesStatus && matchesDateRange
      })
    })

    const paginatedSessions = computed(() => {
      const start = (currentPage.value - 1) * itemsPerPage
      return filteredSessions.value.slice(start, start + itemsPerPage)
    })

    const totalPages = computed(() => {
      return Math.ceil(filteredSessions.value.length / itemsPerPage)
    })

    const uniqueDomains = computed(() => {
      const domains = [...new Set(sessions.value.map(s => s.domain).filter(Boolean))]
      return domains.sort()
    })

    const sessionStats = computed(() => {
      const active = sessions.value.filter(s => s.is_active).length
      const uniqueUsers = new Set(sessions.value.map(s => s.username)).size
      const total = sessions.value.length
      
      const avgDuration = sessions.value.reduce((sum, session) => {
        const duration = session.session_duration || 0
        return sum + duration
      }, 0) / (total || 1)
      
      return {
        active,
        uniqueUsers,
        total,
        avgDuration: Math.round(avgDuration / 60 * 100) / 100 // Convert to hours
      }
    })

    // Methods
    const refreshSessions = async () => {
      loading.value = true
      try {
        const response = await sessionApi.getAll()
        sessions.value = response.data.sessions || []
      } catch (error) {
        console.error('Error fetching sessions:', error)
      } finally {
        loading.value = false
      }
    }

    const terminateSession = async (sessionId) => {
      if (confirm('Are you sure you want to terminate this session?')) {
        try {
          // In a real implementation, you'd have an endpoint to terminate sessions
          const session = sessions.value.find(s => s.id === sessionId)
          if (session) {
            session.is_active = false
            session.logout_time = new Date().toISOString()
          }
          alert('Session terminated successfully.')
        } catch (error) {
          console.error('Error terminating session:', error)
          alert('Error terminating session. Please try again.')
        }
      }
    }

    const exportSessions = () => {
      // In a real implementation, this would export to CSV/Excel
      alert('Export functionality not implemented in demo.')
    }

    const viewSessionDetails = (session) => {
      selectedSession.value = session
      showDetailsModal.value = true
    }

    const closeDetailsModal = () => {
      showDetailsModal.value = false
      selectedSession.value = null
    }

    const clearFilters = () => {
      searchTerm.value = ''
      filterDomain.value = ''
      filterStatus.value = ''
      filterDateRange.value = ''
      currentPage.value = 1
    }

    const matchesDate = (dateString, range) => {
      const date = new Date(dateString)
      const now = new Date()
      
      switch (range) {
        case 'today':
          return date.toDateString() === now.toDateString()
        case 'week':
          const weekAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000)
          return date >= weekAgo
        case 'month':
          const monthAgo = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000)
          return date >= monthAgo
        default:
          return true
      }
    }

    const getStatusBadge = (session) => {
      return session.is_active ? 'badge badge-success' : 'badge badge-gray'
    }

    const formatDate = (dateString) => {
      return new Date(dateString).toLocaleDateString()
    }

    const formatTime = (dateString) => {
      return new Date(dateString).toLocaleTimeString()
    }

    const formatDateTime = (dateString) => {
      return new Date(dateString).toLocaleString()
    }

    const formatDuration = (session) => {
      if (session.session_duration) {
        const hours = Math.floor(session.session_duration / 60)
        const minutes = session.session_duration % 60
        return `${hours}h ${minutes}m`
      }
      
      if (session.is_active && session.login_time) {
        const loginTime = new Date(session.login_time)
        const now = new Date()
        const diffMs = now - loginTime
        const hours = Math.floor(diffMs / (1000 * 60 * 60))
        const minutes = Math.floor((diffMs % (1000 * 60 * 60)) / (1000 * 60))
        return `${hours}h ${minutes}m`
      }
      
      return 'Unknown'
    }

    onMounted(() => {
      refreshSessions()
      // Set up auto-refresh every 60 seconds
      const interval = setInterval(refreshSessions, 60000)
      
      // Cleanup interval on unmount
      return () => clearInterval(interval)
    })

    return {
      sessions,
      loading,
      showDetailsModal,
      selectedSession,
      searchTerm,
      filterDomain,
      filterStatus,
      filterDateRange,
      currentPage,
      itemsPerPage,
      filteredSessions,
      paginatedSessions,
      totalPages,
      uniqueDomains,
      sessionStats,
      refreshSessions,
      terminateSession,
      exportSessions,
      viewSessionDetails,
      closeDetailsModal,
      clearFilters,
      getStatusBadge,
      formatDate,
      formatTime,
      formatDateTime,
      formatDuration
    }
  }
}
</script>
