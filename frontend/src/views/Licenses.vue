<template>
  <div class="space-y-6">
    <!-- Page Header -->
    <div class="flex items-center justify-between">
      <div>
        <h2 class="text-3xl font-bold text-gray-900">Software Licenses</h2>
        <p class="mt-2 text-gray-600">Manage software licenses and compliance tracking</p>
      </div>
      <div class="btn-group">
        <button @click="refreshLicenses" class="btn btn-secondary">
          <svg fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
          </svg>
          Refresh
        </button>
        <button @click="showAddLicenseModal = true" class="btn btn-primary">
          <svg fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
          </svg>
          Add License
        </button>
      </div>
    </div>

    <!-- License Statistics -->
    <div class="grid grid-cols-1 gap-6 sm:grid-cols-4">
      <div class="card">
        <div class="card-body">
          <div class="flex items-center">
            <div class="flex-shrink-0">
              <div class="w-8 h-8 bg-blue-100 rounded-lg flex items-center justify-center">
                <svg class="w-5 h-5 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12l2 2 4-4M7.835 4.697a3.42 3.42 0 001.946-.806 3.42 3.42 0 014.438 0 3.42 3.42 0 001.946.806 3.42 3.42 0 013.138 3.138 3.42 3.42 0 00.806 1.946 3.42 3.42 0 010 4.438 3.42 3.42 0 00-.806 1.946 3.42 3.42 0 01-3.138 3.138 3.42 3.42 0 00-1.946.806 3.42 3.42 0 01-4.438 0 3.42 3.42 0 00-1.946-.806 3.42 3.42 0 01-3.138-3.138 3.42 3.42 0 00-.806-1.946 3.42 3.42 0 010-4.438 3.42 3.42 0 00.806-1.946 3.42 3.42 0 013.138-3.138z" />
                </svg>
              </div>
            </div>
            <div class="ml-4">
              <p class="text-2xl font-bold text-gray-900">{{ licenseStats.total }}</p>
              <p class="text-sm text-gray-500">Total Licenses</p>
            </div>
          </div>
        </div>
      </div>

      <div class="card">
        <div class="card-body">
          <div class="flex items-center">
            <div class="flex-shrink-0">
              <div class="w-8 h-8 bg-green-100 rounded-lg flex items-center justify-center">
                <svg class="w-5 h-5 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12l2 2 4-4M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              </div>
            </div>
            <div class="ml-4">
              <p class="text-2xl font-bold text-gray-900">{{ licenseStats.compliant }}</p>
              <p class="text-sm text-gray-500">Compliant</p>
            </div>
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
            <div class="ml-4">
              <p class="text-2xl font-bold text-gray-900">{{ licenseStats.overused }}</p>
              <p class="text-sm text-gray-500">Over-used</p>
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
              <p class="text-2xl font-bold text-gray-900">{{ licenseStats.expiringSoon }}</p>
              <p class="text-sm text-gray-500">Expiring Soon</p>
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
              placeholder="Search licenses..."
            />
          </div>
          <div>
            <label class="block text-sm font-medium text-gray-700 mb-2">License Type</label>
            <select v-model="filterType" class="form-select">
              <option value="">All Types</option>
              <option value="volume">Volume</option>
              <option value="retail">Retail</option>
              <option value="oem">OEM</option>
              <option value="subscription">Subscription</option>
            </select>
          </div>
          <div>
            <label class="block text-sm font-medium text-gray-700 mb-2">Status</label>
            <select v-model="filterStatus" class="form-select">
              <option value="">All Status</option>
              <option value="compliant">Compliant</option>
              <option value="overused">Over-used</option>
              <option value="expiring">Expiring Soon</option>
            </select>
          </div>
          <div class="flex items-end">
            <button @click="clearFilters" class="btn btn-secondary w-full">Clear Filters</button>
          </div>
        </div>
      </div>
    </div>

    <!-- Licenses Table -->
    <div class="card">
      <div class="card-body p-0">
        <div v-if="filteredLicenses.length > 0" class="overflow-x-auto">
          <table class="table">
            <thead>
              <tr>
                <th>Software</th>
                <th>License Type</th>
                <th>Seats</th>
                <th>Usage</th>
                <th>Expiry Date</th>
                <th>Cost</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="license in paginatedLicenses" :key="license.id">
                <td>
                  <div>
                    <div class="font-medium text-gray-900">{{ license.software_name }}</div>
                    <div class="text-sm text-gray-500">{{ license.vendor }}</div>
                  </div>
                </td>
                <td>
                  <span class="badge badge-gray">{{ license.license_type }}</span>
                </td>
                <td class="font-mono">{{ license.seats_total || 'Unlimited' }}</td>
                <td>
                  <div class="flex items-center space-x-2">
                    <div class="flex-1 bg-gray-200 rounded-full h-2">
                      <div 
                        class="h-2 rounded-full"
                        :class="getUsageBarColor(license)"
                        :style="{ width: getUsagePercentage(license) + '%' }"
                      ></div>
                    </div>
                    <span class="text-sm font-mono">{{ license.seats_used }}/{{ license.seats_total || '∞' }}</span>
                  </div>
                </td>
                <td>
                  <span v-if="license.expiry_date" :class="getExpiryClass(license.expiry_date)">
                    {{ formatDate(license.expiry_date) }}
                  </span>
                  <span v-else class="text-gray-400">No expiry</span>
                </td>
                <td class="font-mono">${{ license.cost || '0.00' }}</td>
                <td>
                  <span :class="getStatusBadge(license)">
                    {{ getStatus(license) }}
                  </span>
                </td>
                <td>
                  <div class="btn-group">
                    <button @click="editLicense(license)" class="btn btn-sm btn-secondary">Edit</button>
                    <button @click="deleteLicense(license.id)" class="btn btn-sm btn-danger">Delete</button>
                  </div>
                </td>
              </tr>
            </tbody>
          </table>
        </div>

        <!-- Empty state -->
        <div v-else class="text-center py-12">
          <svg class="mx-auto h-12 w-12 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12l2 2 4-4M7.835 4.697a3.42 3.42 0 001.946-.806 3.42 3.42 0 014.438 0 3.42 3.42 0 001.946.806 3.42 3.42 0 013.138 3.138 3.42 3.42 0 00.806 1.946 3.42 3.42 0 010 4.438 3.42 3.42 0 00-.806 1.946 3.42 3.42 0 01-3.138 3.138 3.42 3.42 0 00-1.946.806 3.42 3.42 0 01-4.438 0 3.42 3.42 0 00-1.946-.806 3.42 3.42 0 01-3.138-3.138 3.42 3.42 0 00-.806-1.946 3.42 3.42 0 010-4.438 3.42 3.42 0 00.806-1.946 3.42 3.42 0 013.138-3.138z" />
          </svg>
          <h3 class="mt-2 text-sm font-medium text-gray-900">No licenses found</h3>
          <p class="mt-1 text-sm text-gray-500">Start by adding your first software license.</p>
          <div class="mt-6">
            <button @click="showAddLicenseModal = true" class="btn btn-primary">
              <svg fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
              </svg>
              Add First License
            </button>
          </div>
        </div>
      </div>
    </div>

    <!-- Pagination -->
    <div v-if="filteredLicenses.length > itemsPerPage" class="flex items-center justify-between">
      <div class="text-sm text-gray-700">
        Showing {{ (currentPage - 1) * itemsPerPage + 1 }} to {{ Math.min(currentPage * itemsPerPage, filteredLicenses.length) }} of {{ filteredLicenses.length }} results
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

    <!-- Add License Modal -->
    <div v-if="showAddLicenseModal" class="fixed inset-0 bg-gray-600 bg-opacity-50 flex items-center justify-center z-50">
      <div class="bg-white rounded-lg shadow-xl max-w-2xl w-full mx-4 max-h-screen overflow-y-auto">
        <div class="card">
          <div class="card-header">
            <div class="flex items-center justify-between">
              <h3 class="text-lg font-medium text-gray-900">
                {{ editingLicense ? 'Edit License' : 'Add New License' }}
              </h3>
              <button @click="closeModal" class="text-gray-400 hover:text-gray-600">
                <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>
          </div>
          <div class="card-body">
            <form @submit.prevent="saveLicense">
              <div class="grid grid-cols-1 gap-6 md:grid-cols-2">
                <div>
                  <label class="block text-sm font-medium text-gray-700 mb-2">Software Name</label>
                  <input
                    v-model="licenseForm.software_name"
                    type="text"
                    class="form-input"
                    required
                  />
                </div>
                <div>
                  <label class="block text-sm font-medium text-gray-700 mb-2">Vendor</label>
                  <input
                    v-model="licenseForm.vendor"
                    type="text"
                    class="form-input"
                  />
                </div>
                <div>
                  <label class="block text-sm font-medium text-gray-700 mb-2">License Key</label>
                  <input
                    v-model="licenseForm.license_key"
                    type="text"
                    class="form-input"
                  />
                </div>
                <div>
                  <label class="block text-sm font-medium text-gray-700 mb-2">License Type</label>
                  <select v-model="licenseForm.license_type" class="form-select">
                    <option value="volume">Volume</option>
                    <option value="retail">Retail</option>
                    <option value="oem">OEM</option>
                    <option value="subscription">Subscription</option>
                  </select>
                </div>
                <div>
                  <label class="block text-sm font-medium text-gray-700 mb-2">Total Seats</label>
                  <input
                    v-model.number="licenseForm.seats_total"
                    type="number"
                    class="form-input"
                    min="1"
                  />
                </div>
                <div>
                  <label class="block text-sm font-medium text-gray-700 mb-2">Cost</label>
                  <input
                    v-model.number="licenseForm.cost"
                    type="number"
                    step="0.01"
                    class="form-input"
                  />
                </div>
                <div>
                  <label class="block text-sm font-medium text-gray-700 mb-2">Purchase Date</label>
                  <input
                    v-model="licenseForm.purchase_date"
                    type="date"
                    class="form-input"
                  />
                </div>
                <div>
                  <label class="block text-sm font-medium text-gray-700 mb-2">Expiry Date</label>
                  <input
                    v-model="licenseForm.expiry_date"
                    type="date"
                    class="form-input"
                  />
                </div>
                <div class="md:col-span-2">
                  <label class="block text-sm font-medium text-gray-700 mb-2">Notes</label>
                  <textarea
                    v-model="licenseForm.notes"
                    class="form-input"
                    rows="3"
                  ></textarea>
                </div>
              </div>

              <div class="btn-toolbar justify-end mt-6">
                <button type="button" @click="closeModal" class="btn btn-secondary">
                  Cancel
                </button>
                <button type="submit" class="btn btn-primary">
                  {{ editingLicense ? 'Update License' : 'Add License' }}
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
import { licenseApi } from '../services/api'

export default {
  name: 'Licenses',
  setup() {
    const licenses = ref([])
    const loading = ref(false)
    const showAddLicenseModal = ref(false)
    const editingLicense = ref(null)
    
    // Filters
    const searchTerm = ref('')
    const filterType = ref('')
    const filterStatus = ref('')
    
    // Pagination
    const currentPage = ref(1)
    const itemsPerPage = 20
    
    // Form
    const licenseForm = ref({
      software_name: '',
      vendor: '',
      license_key: '',
      license_type: 'volume',
      seats_total: null,
      cost: null,
      purchase_date: '',
      expiry_date: '',
      notes: ''
    })

    // Computed properties
    const filteredLicenses = computed(() => {
      return licenses.value.filter(license => {
        const matchesSearch = !searchTerm.value || 
          license.software_name.toLowerCase().includes(searchTerm.value.toLowerCase()) ||
          license.vendor?.toLowerCase().includes(searchTerm.value.toLowerCase())
        
        const matchesType = !filterType.value || license.license_type === filterType.value
        const matchesStatus = !filterStatus.value || getStatus(license) === filterStatus.value
        
        return matchesSearch && matchesType && matchesStatus
      })
    })

    const paginatedLicenses = computed(() => {
      const start = (currentPage.value - 1) * itemsPerPage
      return filteredLicenses.value.slice(start, start + itemsPerPage)
    })

    const totalPages = computed(() => {
      return Math.ceil(filteredLicenses.value.length / itemsPerPage)
    })

    const licenseStats = computed(() => {
      const total = licenses.value.length
      const compliant = licenses.value.filter(l => getStatus(l) === 'compliant').length
      const overused = licenses.value.filter(l => getStatus(l) === 'overused').length
      const expiringSoon = licenses.value.filter(l => getStatus(l) === 'expiring').length
      
      return { total, compliant, overused, expiringSoon }
    })

    // Methods
    const refreshLicenses = async () => {
      loading.value = true
      try {
        const response = await licenseApi.getAll()
        licenses.value = response.data.licenses || []
      } catch (error) {
        console.error('Error fetching licenses:', error)
      } finally {
        loading.value = false
      }
    }

    const saveLicense = async () => {
      try {
        if (editingLicense.value) {
          await licenseApi.update(editingLicense.value.id, licenseForm.value)
        } else {
          await licenseApi.create(licenseForm.value)
        }
        closeModal()
        refreshLicenses()
      } catch (error) {
        console.error('Error saving license:', error)
      }
    }

    const editLicense = (license) => {
      editingLicense.value = license
      licenseForm.value = { ...license }
      showAddLicenseModal.value = true
    }

    const deleteLicense = async (id) => {
      if (confirm('Are you sure you want to delete this license?')) {
        try {
          await licenseApi.delete(id)
          refreshLicenses()
        } catch (error) {
          console.error('Error deleting license:', error)
        }
      }
    }

    const closeModal = () => {
      showAddLicenseModal.value = false
      editingLicense.value = null
      licenseForm.value = {
        software_name: '',
        vendor: '',
        license_key: '',
        license_type: 'volume',
        seats_total: null,
        cost: null,
        purchase_date: '',
        expiry_date: '',
        notes: ''
      }
    }

    const clearFilters = () => {
      searchTerm.value = ''
      filterType.value = ''
      filterStatus.value = ''
      currentPage.value = 1
    }

    const getStatus = (license) => {
      if (license.seats_total && license.seats_used > license.seats_total) {
        return 'overused'
      }
      if (license.expiry_date) {
        const expiry = new Date(license.expiry_date)
        const now = new Date()
        const daysUntilExpiry = (expiry - now) / (1000 * 60 * 60 * 24)
        if (daysUntilExpiry < 30 && daysUntilExpiry > 0) {
          return 'expiring'
        }
        if (daysUntilExpiry <= 0) {
          return 'expired'
        }
      }
      return 'compliant'
    }

    const getStatusBadge = (license) => {
      const status = getStatus(license)
      switch (status) {
        case 'compliant': return 'badge badge-success'
        case 'overused': return 'badge badge-danger'
        case 'expiring': return 'badge badge-warning'
        case 'expired': return 'badge badge-danger'
        default: return 'badge badge-gray'
      }
    }

    const getUsagePercentage = (license) => {
      if (!license.seats_total) return 0
      return Math.min((license.seats_used / license.seats_total) * 100, 100)
    }

    const getUsageBarColor = (license) => {
      const percentage = getUsagePercentage(license)
      if (percentage > 100) return 'bg-red-500'
      if (percentage > 80) return 'bg-yellow-500'
      return 'bg-green-500'
    }

    const getExpiryClass = (expiryDate) => {
      const expiry = new Date(expiryDate)
      const now = new Date()
      const daysUntilExpiry = (expiry - now) / (1000 * 60 * 60 * 24)
      
      if (daysUntilExpiry <= 0) return 'text-red-600 font-medium'
      if (daysUntilExpiry < 30) return 'text-yellow-600 font-medium'
      return 'text-gray-900'
    }

    const formatDate = (dateString) => {
      return new Date(dateString).toLocaleDateString()
    }

    onMounted(() => {
      refreshLicenses()
    })

    return {
      licenses,
      loading,
      showAddLicenseModal,
      editingLicense,
      searchTerm,
      filterType,
      filterStatus,
      currentPage,
      itemsPerPage,
      licenseForm,
      filteredLicenses,
      paginatedLicenses,
      totalPages,
      licenseStats,
      refreshLicenses,
      saveLicense,
      editLicense,
      deleteLicense,
      closeModal,
      clearFilters,
      getStatus,
      getStatusBadge,
      getUsagePercentage,
      getUsageBarColor,
      getExpiryClass,
      formatDate
    }
  }
}
</script>
