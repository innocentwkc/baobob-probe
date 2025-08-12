<template>
  <div class="space-y-6">
    <!-- Page Header -->
    <div class="flex items-center justify-between">
      <div>
        <h2 class="text-3xl font-bold text-gray-900">Reports</h2>
        <p class="mt-2 text-gray-600">Generate and manage comprehensive system reports</p>
      </div>
      <div class="btn-group">
        <button @click="refreshReports" class="btn btn-secondary">
          <svg fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
          </svg>
          Refresh
        </button>
        <button @click="showGenerateModal = true" class="btn btn-primary">
          <svg fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 17v-2m3 2v-4m3 4v-6m2 10H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
          </svg>
          Generate Report
        </button>
      </div>
    </div>

    <!-- Quick Report Templates -->
    <div class="grid grid-cols-1 gap-6 lg:grid-cols-3">
      <div class="card">
        <div class="card-body">
          <div class="flex items-center">
            <div class="flex-shrink-0">
              <div class="w-8 h-8 bg-blue-100 rounded-lg flex items-center justify-center">
                <svg class="w-5 h-5 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 3v2m6-2v2M9 19v2m6-2v2M5 9H3m2 6H3m18-6h-2m2 6h-2M7 19h10a2 2 0 002-2V7a2 2 0 00-2-2H7a2 2 0 00-2 2v10a2 2 0 002 2zM9 9h6v6H9V9z" />
                </svg>
              </div>
            </div>
            <div class="ml-4 flex-1">
              <h3 class="text-lg font-medium text-gray-900">Hardware Inventory</h3>
              <p class="text-sm text-gray-500">Complete hardware asset report</p>
            </div>
          </div>
          <div class="mt-4">
            <button @click="generateQuickReport('hardware')" class="btn btn-sm btn-primary w-full">
              Generate Now
            </button>
          </div>
        </div>
      </div>

      <div class="card">
        <div class="card-body">
          <div class="flex items-center">
            <div class="flex-shrink-0">
              <div class="w-8 h-8 bg-green-100 rounded-lg flex items-center justify-center">
                <svg class="w-5 h-5 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12l2 2 4-4M7.835 4.697a3.42 3.42 0 001.946-.806 3.42 3.42 0 014.438 0 3.42 3.42 0 001.946.806 3.42 3.42 0 013.138 3.138 3.42 3.42 0 00.806 1.946 3.42 3.42 0 010 4.438 3.42 3.42 0 00-.806 1.946 3.42 3.42 0 01-3.138 3.138 3.42 3.42 0 00-1.946.806 3.42 3.42 0 01-4.438 0 3.42 3.42 0 00-1.946-.806 3.42 3.42 0 01-3.138-3.138 3.42 3.42 0 00-.806-1.946 3.42 3.42 0 010-4.438 3.42 3.42 0 00.806-1.946 3.42 3.42 0 013.138-3.138z" />
                </svg>
              </div>
            </div>
            <div class="ml-4 flex-1">
              <h3 class="text-lg font-medium text-gray-900">Software Licenses</h3>
              <p class="text-sm text-gray-500">License compliance and usage</p>
            </div>
          </div>
          <div class="mt-4">
            <button @click="generateQuickReport('licenses')" class="btn btn-sm btn-primary w-full">
              Generate Now
            </button>
          </div>
        </div>
      </div>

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
            <div class="ml-4 flex-1">
              <h3 class="text-lg font-medium text-gray-900">Security Report</h3>
              <p class="text-sm text-gray-500">Vulnerabilities and alerts</p>
            </div>
          </div>
          <div class="mt-4">
            <button @click="generateQuickReport('security')" class="btn btn-sm btn-primary w-full">
              Generate Now
            </button>
          </div>
        </div>
      </div>
    </div>

    <!-- Reports History -->
    <div class="card">
      <div class="card-header">
        <div class="flex items-center justify-between">
          <h3 class="text-lg font-medium text-gray-900">Generated Reports</h3>
          <div class="flex items-center space-x-2">
            <select v-model="filterType" class="form-select">
              <option value="">All Types</option>
              <option value="hardware">Hardware</option>
              <option value="software">Software</option>
              <option value="licenses">Licenses</option>
              <option value="security">Security</option>
            </select>
          </div>
        </div>
      </div>
      <div class="card-body p-0">
        <div v-if="filteredReports.length > 0" class="overflow-x-auto">
          <table class="table">
            <thead>
              <tr>
                <th>Report Name</th>
                <th>Type</th>
                <th>Generated By</th>
                <th>Created</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="report in paginatedReports" :key="report.id">
                <td>
                  <div class="flex items-center">
                    <div class="flex-shrink-0">
                      <svg class="w-5 h-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 17v-2m3 2v-4m3 4v-6m2 10H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                      </svg>
                    </div>
                    <div class="ml-3">
                      <div class="text-sm font-medium text-gray-900">{{ report.report_name }}</div>
                    </div>
                  </div>
                </td>
                <td>
                  <span :class="getTypeBadge(report.report_type)">
                    {{ report.report_type.charAt(0).toUpperCase() + report.report_type.slice(1) }}
                  </span>
                </td>
                <td class="text-sm text-gray-900">{{ report.generated_by || 'System' }}</td>
                <td class="text-sm text-gray-500">{{ formatDate(report.created_at) }}</td>
                <td>
                  <span class="badge badge-success">Ready</span>
                </td>
                <td>
                  <div class="btn-group">
                    <button @click="downloadReport(report)" class="btn btn-sm btn-primary">
                      <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                      </svg>
                      Download
                    </button>
                    <button @click="deleteReport(report.id)" class="btn btn-sm btn-danger">
                      <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                      </svg>
                      Delete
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
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 17v-2m3 2v-4m3 4v-6m2 10H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
          </svg>
          <h3 class="mt-2 text-sm font-medium text-gray-900">No reports found</h3>
          <p class="mt-1 text-sm text-gray-500">Generate your first report using the templates above.</p>
        </div>
      </div>
    </div>

    <!-- Pagination -->
    <div v-if="filteredReports.length > itemsPerPage" class="flex items-center justify-between">
      <div class="text-sm text-gray-700">
        Showing {{ (currentPage - 1) * itemsPerPage + 1 }} to {{ Math.min(currentPage * itemsPerPage, filteredReports.length) }} of {{ filteredReports.length }} results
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

    <!-- Generate Report Modal -->
    <div v-if="showGenerateModal" class="fixed inset-0 bg-gray-600 bg-opacity-50 flex items-center justify-center z-50">
      <div class="bg-white rounded-lg shadow-xl max-w-2xl w-full mx-4">
        <div class="card">
          <div class="card-header">
            <div class="flex items-center justify-between">
              <h3 class="text-lg font-medium text-gray-900">Generate Custom Report</h3>
              <button @click="closeGenerateModal" class="text-gray-400 hover:text-gray-600">
                <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>
          </div>
          <div class="card-body">
            <form @submit.prevent="generateCustomReport">
              <div class="space-y-6">
                <div>
                  <label class="block text-sm font-medium text-gray-700 mb-2">Report Name</label>
                  <input
                    v-model="reportForm.report_name"
                    type="text"
                    class="form-input"
                    placeholder="Enter report name"
                    required
                  />
                </div>

                <div>
                  <label class="block text-sm font-medium text-gray-700 mb-2">Report Type</label>
                  <select v-model="reportForm.report_type" class="form-select" required>
                    <option value="">Select report type</option>
                    <option value="hardware">Hardware Inventory</option>
                    <option value="software">Software Inventory</option>
                    <option value="licenses">License Compliance</option>
                    <option value="security">Security Report</option>
                    <option value="network">Network Devices</option>
                    <option value="custom">Custom Report</option>
                  </select>
                </div>

                <div>
                  <label class="block text-sm font-medium text-gray-700 mb-2">Include Sections</label>
                  <div class="space-y-2">
                    <label class="flex items-center">
                      <input type="checkbox" v-model="reportForm.parameters.includeDevices" class="form-checkbox">
                      <span class="ml-2">Device Information</span>
                    </label>
                    <label class="flex items-center">
                      <input type="checkbox" v-model="reportForm.parameters.includeSoftware" class="form-checkbox">
                      <span class="ml-2">Software Inventory</span>
                    </label>
                    <label class="flex items-center">
                      <input type="checkbox" v-model="reportForm.parameters.includeHardware" class="form-checkbox">
                      <span class="ml-2">Hardware Specifications</span>
                    </label>
                    <label class="flex items-center">
                      <input type="checkbox" v-model="reportForm.parameters.includeNetworkDevices" class="form-checkbox">
                      <span class="ml-2">Network Equipment</span>
                    </label>
                    <label class="flex items-center">
                      <input type="checkbox" v-model="reportForm.parameters.includeAlerts" class="form-checkbox">
                      <span class="ml-2">Security Alerts</span>
                    </label>
                  </div>
                </div>

                <div>
                  <label class="block text-sm font-medium text-gray-700 mb-2">Output Format</label>
                  <select v-model="reportForm.parameters.format" class="form-select">
                    <option value="pdf">PDF</option>
                    <option value="excel">Excel</option>
                    <option value="csv">CSV</option>
                  </select>
                </div>
              </div>

              <div class="btn-toolbar justify-end mt-6">
                <button type="button" @click="closeGenerateModal" class="btn btn-secondary">
                  Cancel
                </button>
                <button type="submit" class="btn btn-primary">
                  Generate Report
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import { ref, computed, onMounted } from 'vue'
import { reportApi } from '../services/api'

export default {
  name: 'Reports',
  setup() {
    const reports = ref([])
    const loading = ref(false)
    const showGenerateModal = ref(false)
    
    // Filters
    const filterType = ref('')
    
    // Pagination
    const currentPage = ref(1)
    const itemsPerPage = 10
    
    // Form
    const reportForm = ref({
      report_name: '',
      report_type: '',
      generated_by: 'System Admin',
      parameters: {
        includeDevices: true,
        includeSoftware: false,
        includeHardware: false,
        includeNetworkDevices: false,
        includeAlerts: false,
        format: 'pdf'
      }
    })

    // Computed properties
    const filteredReports = computed(() => {
      return reports.value.filter(report => {
        const matchesType = !filterType.value || report.report_type === filterType.value
        return matchesType
      })
    })

    const paginatedReports = computed(() => {
      const start = (currentPage.value - 1) * itemsPerPage
      return filteredReports.value.slice(start, start + itemsPerPage)
    })

    const totalPages = computed(() => {
      return Math.ceil(filteredReports.value.length / itemsPerPage)
    })

    // Methods
    const refreshReports = async () => {
      loading.value = true
      try {
        const response = await reportApi.getAll()
        reports.value = response.data.reports || []
      } catch (error) {
        console.error('Error fetching reports:', error)
      } finally {
        loading.value = false
      }
    }

    const generateQuickReport = async (type) => {
      try {
        const reportData = {
          report_name: `${type.charAt(0).toUpperCase() + type.slice(1)} Report - ${new Date().toLocaleDateString()}`,
          report_type: type,
          generated_by: 'System Admin',
          parameters: getDefaultParameters(type)
        }
        
        await reportApi.generate(reportData)
        refreshReports()
        alert(`${type} report generation started. It will appear in the list when ready.`)
      } catch (error) {
        console.error('Error generating report:', error)
        alert('Error generating report. Please try again.')
      }
    }

    const generateCustomReport = async () => {
      try {
        await reportApi.generate(reportForm.value)
        closeGenerateModal()
        refreshReports()
        alert('Custom report generation started. It will appear in the list when ready.')
      } catch (error) {
        console.error('Error generating custom report:', error)
        alert('Error generating custom report. Please try again.')
      }
    }

    const downloadReport = (report) => {
      // In a real implementation, this would download the actual file
      alert(`Downloading ${report.report_name}... (Feature not implemented in demo)`)
    }

    const deleteReport = async (id) => {
      if (confirm('Are you sure you want to delete this report?')) {
        try {
          // In a real implementation, you'd have a delete endpoint
          reports.value = reports.value.filter(r => r.id !== id)
          alert('Report deleted successfully.')
        } catch (error) {
          console.error('Error deleting report:', error)
          alert('Error deleting report. Please try again.')
        }
      }
    }

    const closeGenerateModal = () => {
      showGenerateModal.value = false
      reportForm.value = {
        report_name: '',
        report_type: '',
        generated_by: 'System Admin',
        parameters: {
          includeDevices: true,
          includeSoftware: false,
          includeHardware: false,
          includeNetworkDevices: false,
          includeAlerts: false,
          format: 'pdf'
        }
      }
    }

    const getDefaultParameters = (type) => {
      switch (type) {
        case 'hardware':
          return { includeDevices: true, includeHardware: true, format: 'pdf' }
        case 'software':
          return { includeDevices: true, includeSoftware: true, format: 'excel' }
        case 'licenses':
          return { includeSoftware: true, format: 'excel' }
        case 'security':
          return { includeDevices: true, includeAlerts: true, format: 'pdf' }
        default:
          return { includeDevices: true, format: 'pdf' }
      }
    }

    const getTypeBadge = (type) => {
      switch (type) {
        case 'hardware': return 'badge badge-primary'
        case 'software': return 'badge badge-success'
        case 'licenses': return 'badge badge-warning'
        case 'security': return 'badge badge-danger'
        case 'network': return 'badge badge-info'
        default: return 'badge badge-gray'
      }
    }

    const formatDate = (dateString) => {
      return new Date(dateString).toLocaleString()
    }

    onMounted(() => {
      refreshReports()
    })

    return {
      reports,
      loading,
      showGenerateModal,
      filterType,
      currentPage,
      itemsPerPage,
      reportForm,
      filteredReports,
      paginatedReports,
      totalPages,
      refreshReports,
      generateQuickReport,
      generateCustomReport,
      downloadReport,
      deleteReport,
      closeGenerateModal,
      getTypeBadge,
      formatDate
    }
  }
}
</script>
