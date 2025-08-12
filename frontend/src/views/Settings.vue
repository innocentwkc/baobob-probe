<template>
  <div class="space-y-6">
    <!-- Page Header -->
    <div class="flex items-center justify-between">
      <div>
        <h2 class="text-3xl font-bold text-gray-900">Settings</h2>
        <p class="mt-2 text-gray-600">Configure system settings and manage application preferences</p>
      </div>
      <div class="btn-group">
        <button @click="saveAllSettings" class="btn btn-primary" :disabled="!hasUnsavedChanges">
          <svg fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8 7H5a2 2 0 00-2 2v9a2 2 0 002 2h14a2 2 0 002-2V9a2 2 0 00-2-2h-3m-1 4l-3-3m0 0l-3 3m3-3v12" />
          </svg>
          Save All Changes
        </button>
      </div>
    </div>

    <!-- Settings Tabs -->
    <div class="card">
      <div class="card-header border-b-0">
        <nav class="flex space-x-8">
          <button
            v-for="tab in tabs"
            :key="tab.id"
            @click="activeTab = tab.id"
            :class="[
              'py-2 px-1 border-b-2 font-medium text-sm transition-colors duration-200',
              activeTab === tab.id
                ? 'border-blue-500 text-blue-600'
                : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
            ]"
          >
            <div class="flex items-center space-x-2">
              <component :is="tab.icon" class="w-5 h-5" />
              <span>{{ tab.name }}</span>
            </div>
          </button>
        </nav>
      </div>

      <!-- Tab Content -->
      <div class="card-body">
        <!-- Users Management -->
        <div v-if="activeTab === 'users'" class="space-y-6">
          <div class="flex items-center justify-between">
            <h3 class="text-lg font-medium text-gray-900">User Management</h3>
            <button @click="showAddUserModal = true" class="btn btn-primary">
              <svg fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
              </svg>
              Add User
            </button>
          </div>

          <div class="overflow-x-auto">
            <table class="table">
              <thead>
                <tr>
                  <th>Username</th>
                  <th>Role</th>
                  <th>Email</th>
                  <th>Status</th>
                  <th>Last Login</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                <tr v-for="user in users" :key="user.id">
                  <td>
                    <div class="flex items-center">
                      <div class="w-8 h-8 bg-gray-100 rounded-full flex items-center justify-center">
                        <svg class="w-4 h-4 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                        </svg>
                      </div>
                      <div class="ml-3">
                        <div class="text-sm font-medium text-gray-900">{{ user.username }}</div>
                      </div>
                    </div>
                  </td>
                  <td>
                    <span :class="getRoleBadge(user.role)">
                      {{ user.role }}
                    </span>
                  </td>
                  <td class="text-sm text-gray-900">{{ user.email }}</td>
                  <td>
                    <span :class="getStatusBadge(user.status)">
                      {{ user.status }}
                    </span>
                  </td>
                  <td class="text-sm text-gray-500">{{ formatDate(user.last_login) }}</td>
                  <td>
                    <div class="btn-group">
                      <button @click="editUser(user)" class="btn btn-sm btn-secondary">Edit</button>
                      <button @click="deleteUser(user.id)" class="btn btn-sm btn-danger">Delete</button>
                    </div>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>

        <!-- SNMP Settings -->
        <div v-if="activeTab === 'snmp'" class="space-y-6">
          <h3 class="text-lg font-medium text-gray-900">SNMP Configuration</h3>
          
          <div class="grid grid-cols-1 gap-6 md:grid-cols-2">
            <div>
              <label class="block text-sm font-medium text-gray-700 mb-2">SNMP Version</label>
              <select v-model="snmpSettings.version" class="form-select">
                <option value="v1">SNMP v1</option>
                <option value="v2c">SNMP v2c</option>
                <option value="v3">SNMP v3</option>
              </select>
            </div>
            
            <div>
              <label class="block text-sm font-medium text-gray-700 mb-2">Community String</label>
              <input
                v-model="snmpSettings.community"
                type="text"
                class="form-input"
                placeholder="public"
              />
            </div>

            <div v-if="snmpSettings.version === 'v3'">
              <label class="block text-sm font-medium text-gray-700 mb-2">Username</label>
              <input
                v-model="snmpSettings.username"
                type="text"
                class="form-input"
              />
            </div>

            <div v-if="snmpSettings.version === 'v3'">
              <label class="block text-sm font-medium text-gray-700 mb-2">Authentication Protocol</label>
              <select v-model="snmpSettings.authProtocol" class="form-select">
                <option value="MD5">MD5</option>
                <option value="SHA">SHA</option>
              </select>
            </div>

            <div>
              <label class="block text-sm font-medium text-gray-700 mb-2">Timeout (seconds)</label>
              <input
                v-model.number="snmpSettings.timeout"
                type="number"
                class="form-input"
                min="1"
                max="60"
              />
            </div>

            <div>
              <label class="block text-sm font-medium text-gray-700 mb-2">Retries</label>
              <input
                v-model.number="snmpSettings.retries"
                type="number"
                class="form-input"
                min="0"
                max="10"
              />
            </div>
          </div>

          <div class="flex items-center">
            <input
              id="snmp-enabled"
              v-model="snmpSettings.enabled"
              type="checkbox"
              class="form-checkbox"
            />
            <label for="snmp-enabled" class="ml-2 text-sm text-gray-700">
              Enable SNMP discovery
            </label>
          </div>
        </div>

        <!-- SSH Credentials -->
        <div v-if="activeTab === 'ssh'" class="space-y-6">
          <div class="flex items-center justify-between">
            <h3 class="text-lg font-medium text-gray-900">SSH Credentials</h3>
            <button @click="showAddSSHModal = true" class="btn btn-primary">
              <svg fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
              </svg>
              Add Credential
            </button>
          </div>

          <div class="grid grid-cols-1 gap-6">
            <div v-for="cred in sshCredentials" :key="cred.id" class="card">
              <div class="card-body">
                <div class="flex items-center justify-between">
                  <div>
                    <h4 class="text-sm font-medium text-gray-900">{{ cred.name }}</h4>
                    <p class="text-sm text-gray-500">{{ cred.username }}@{{ cred.hostname || 'any' }}</p>
                  </div>
                  <div class="btn-group">
                    <button @click="testSSHConnection(cred)" class="btn btn-sm btn-secondary">Test</button>
                    <button @click="editSSHCredential(cred)" class="btn btn-sm btn-secondary">Edit</button>
                    <button @click="deleteSSHCredential(cred.id)" class="btn btn-sm btn-danger">Delete</button>
                  </div>
                </div>
                <div class="mt-3 grid grid-cols-2 gap-4 text-sm">
                  <div>
                    <span class="text-gray-500">Port:</span> {{ cred.port || 22 }}
                  </div>
                  <div>
                    <span class="text-gray-500">Auth:</span> {{ cred.auth_type }}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        <!-- WMI Credentials -->
        <div v-if="activeTab === 'wmi'" class="space-y-6">
          <div class="flex items-center justify-between">
            <h3 class="text-lg font-medium text-gray-900">WMI Credentials</h3>
            <button @click="showAddWMIModal = true" class="btn btn-primary">
              <svg fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
              </svg>
              Add Credential
            </button>
          </div>

          <div class="grid grid-cols-1 gap-6">
            <div v-for="cred in wmiCredentials" :key="cred.id" class="card">
              <div class="card-body">
                <div class="flex items-center justify-between">
                  <div>
                    <h4 class="text-sm font-medium text-gray-900">{{ cred.name }}</h4>
                    <p class="text-sm text-gray-500">{{ cred.domain }}\\{{ cred.username }}</p>
                  </div>
                  <div class="btn-group">
                    <button @click="testWMIConnection(cred)" class="btn btn-sm btn-secondary">Test</button>
                    <button @click="editWMICredential(cred)" class="btn btn-sm btn-secondary">Edit</button>
                    <button @click="deleteWMICredential(cred.id)" class="btn btn-sm btn-danger">Delete</button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        <!-- Subnets -->
        <div v-if="activeTab === 'subnets'" class="space-y-6">
          <div class="flex items-center justify-between">
            <h3 class="text-lg font-medium text-gray-900">Network Subnets</h3>
            <button @click="showAddSubnetModal = true" class="btn btn-primary">
              <svg fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
              </svg>
              Add Subnet
            </button>
          </div>

          <div class="grid grid-cols-1 gap-4">
            <div v-for="subnet in subnets" :key="subnet.id" class="card">
              <div class="card-body">
                <div class="flex items-center justify-between">
                  <div>
                    <h4 class="text-sm font-medium text-gray-900">{{ subnet.name }}</h4>
                    <p class="text-sm text-gray-500">{{ subnet.network }}</p>
                  </div>
                  <div class="flex items-center space-x-4">
                    <div class="text-sm text-gray-500">
                      <span :class="subnet.enabled ? 'text-green-600' : 'text-red-600'">
                        {{ subnet.enabled ? 'Enabled' : 'Disabled' }}
                      </span>
                    </div>
                    <div class="btn-group">
                      <button @click="editSubnet(subnet)" class="btn btn-sm btn-secondary">Edit</button>
                      <button @click="deleteSubnet(subnet.id)" class="btn btn-sm btn-danger">Delete</button>
                    </div>
                  </div>
                </div>
                <div class="mt-3 text-sm text-gray-600">
                  {{ subnet.description }}
                </div>
              </div>
            </div>
          </div>
        </div>

        <!-- Scan Schedules -->
        <div v-if="activeTab === 'schedules'" class="space-y-6">
          <div class="flex items-center justify-between">
            <h3 class="text-lg font-medium text-gray-900">Scan Schedules</h3>
            <button @click="showAddScheduleModal = true" class="btn btn-primary">
              <svg fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
              </svg>
              Add Schedule
            </button>
          </div>

          <div class="grid grid-cols-1 gap-4">
            <div v-for="schedule in schedules" :key="schedule.id" class="card">
              <div class="card-body">
                <div class="flex items-center justify-between">
                  <div>
                    <h4 class="text-sm font-medium text-gray-900">{{ schedule.name }}</h4>
                    <p class="text-sm text-gray-500">{{ schedule.scan_type }} - {{ schedule.cron_expression }}</p>
                  </div>
                  <div class="flex items-center space-x-4">
                    <div class="text-sm">
                      <span :class="schedule.enabled ? 'badge badge-success' : 'badge badge-gray'">
                        {{ schedule.enabled ? 'Active' : 'Inactive' }}
                      </span>
                    </div>
                    <div class="btn-group">
                      <button @click="toggleSchedule(schedule)" class="btn btn-sm btn-secondary">
                        {{ schedule.enabled ? 'Disable' : 'Enable' }}
                      </button>
                      <button @click="editSchedule(schedule)" class="btn btn-sm btn-secondary">Edit</button>
                      <button @click="deleteSchedule(schedule.id)" class="btn btn-sm btn-danger">Delete</button>
                    </div>
                  </div>
                </div>
                <div class="mt-3 text-sm text-gray-600">
                  Next run: {{ schedule.next_run ? formatDate(schedule.next_run) : 'Not scheduled' }}
                </div>
              </div>
            </div>
          </div>
        </div>

        <!-- Database Management -->
        <div v-if="activeTab === 'database'" class="space-y-6">
          <h3 class="text-lg font-medium text-gray-900">Database Management</h3>
          
          <div class="grid grid-cols-1 gap-6 lg:grid-cols-2">
            <!-- Database Info -->
            <div class="card">
              <div class="card-header">
                <h4 class="text-base font-medium text-gray-900">Database Information</h4>
              </div>
              <div class="card-body">
                <dl class="space-y-3">
                  <div>
                    <dt class="text-sm font-medium text-gray-500">Database Type</dt>
                    <dd class="text-sm text-gray-900">SQLite</dd>
                  </div>
                  <div>
                    <dt class="text-sm font-medium text-gray-500">Database Size</dt>
                    <dd class="text-sm text-gray-900">{{ dbInfo.size || 'Unknown' }}</dd>
                  </div>
                  <div>
                    <dt class="text-sm font-medium text-gray-500">Total Records</dt>
                    <dd class="text-sm text-gray-900">{{ dbInfo.totalRecords || 0 }}</dd>
                  </div>
                  <div>
                    <dt class="text-sm font-medium text-gray-500">Last Backup</dt>
                    <dd class="text-sm text-gray-900">{{ dbInfo.lastBackup || 'Never' }}</dd>
                  </div>
                </dl>
              </div>
            </div>

            <!-- Database Actions -->
            <div class="card">
              <div class="card-header">
                <h4 class="text-base font-medium text-gray-900">Database Actions</h4>
              </div>
              <div class="card-body space-y-4">
                <button @click="backupDatabase" class="btn btn-primary w-full">
                  <svg fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M9 19l3 3m0 0l3-3m-3 3V10" />
                  </svg>
                  Backup Database
                </button>
                
                <button @click="showRestoreModal = true" class="btn btn-secondary w-full">
                  <svg fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
                  </svg>
                  Restore Database
                </button>
                
                <button @click="optimizeDatabase" class="btn btn-secondary w-full">
                  <svg fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13 10V3L4 14h7v7l9-11h-7z" />
                  </svg>
                  Optimize Database
                </button>
                
                <button @click="showCleanupModal = true" class="btn btn-warning w-full">
                  <svg fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                  </svg>
                  Cleanup Old Data
                </button>
              </div>
            </div>
          </div>

          <!-- Table Statistics -->
          <div class="card">
            <div class="card-header">
              <h4 class="text-base font-medium text-gray-900">Table Statistics</h4>
            </div>
            <div class="card-body p-0">
              <div class="overflow-x-auto">
                <table class="table">
                  <thead>
                    <tr>
                      <th>Table Name</th>
                      <th>Record Count</th>
                      <th>Size</th>
                      <th>Last Modified</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr v-for="table in dbTables" :key="table.name">
                      <td class="font-mono text-sm">{{ table.name }}</td>
                      <td class="text-sm">{{ table.count || 0 }}</td>
                      <td class="text-sm">{{ table.size || 'Unknown' }}</td>
                      <td class="text-sm text-gray-500">{{ table.lastModified || 'Unknown' }}</td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Modals would go here - simplified for brevity -->
    <!-- Add User Modal, SSH Modal, WMI Modal, etc. -->
  </div>
</template>

<script>
import { ref, computed, onMounted } from 'vue'
import { settingsApi } from '../services/api'

// Tab icons as simple SVG components
const UsersIcon = {
  template: `<svg fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197m13.5-9a4 4 0 11-8 0 4 4 0 018 0z" /></svg>`
}

const NetworkIcon = {
  template: `<svg fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 12h14M5 12a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v4a2 2 0 01-2 2M5 12a2 2 0 00-2 2v4a2 2 0 002 2h14a2 2 0 002-2v-4a2 2 0 00-2-2m-2-4h.01M17 16h.01" /></svg>`
}

const KeyIcon = {
  template: `<svg fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 7a2 2 0 012 2m4 0a6 6 0 01-7.743 5.743L11 17H9v2H7v2H4a1 1 0 01-1-1v-2.586a1 1 0 01.293-.707l5.964-5.964A6 6 0 1121 9z" /></svg>`
}

const ClockIcon = {
  template: `<svg fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>`
}

const DatabaseIcon = {
  template: `<svg fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 7v10c0 2.21 3.582 4 8 4s8-1.79 8-4V7M4 7c0 2.21 3.582 4 8 4s8-1.79 8-4M4 7c0-2.21 3.582-4 8-4s8 1.79 8 4m0 5c0 2.21-3.582 4-8 4s-8-1.79-8-4" /></svg>`
}

export default {
  name: 'Settings',
  components: {
    UsersIcon,
    NetworkIcon,
    KeyIcon,
    ClockIcon,
    DatabaseIcon
  },
  setup() {
    const activeTab = ref('users')
    const hasUnsavedChanges = ref(false)
    
    // Modal states
    const showAddUserModal = ref(false)
    const showAddSSHModal = ref(false)
    const showAddWMIModal = ref(false)
    const showAddSubnetModal = ref(false)
    const showAddScheduleModal = ref(false)
    const showRestoreModal = ref(false)
    const showCleanupModal = ref(false)

    // Data
    const users = ref([
      {
        id: 1,
        username: 'admin',
        role: 'Administrator',
        email: 'admin@company.com',
        status: 'Active',
        last_login: new Date().toISOString()
      }
    ])

    const snmpSettings = ref({
      enabled: true,
      version: 'v2c',
      community: 'public',
      username: '',
      authProtocol: 'MD5',
      timeout: 5,
      retries: 3
    })

    const sshCredentials = ref([
      {
        id: 1,
        name: 'Default SSH',
        username: 'root',
        hostname: '',
        port: 22,
        auth_type: 'Password'
      }
    ])

    const wmiCredentials = ref([
      {
        id: 1,
        name: 'Domain Admin',
        username: 'administrator',
        domain: 'COMPANY',
        password: '***'
      }
    ])

    const subnets = ref([
      {
        id: 1,
        name: 'Main Office',
        network: '192.168.1.0/24',
        description: 'Main office network',
        enabled: true
      }
    ])

    const schedules = ref([
      {
        id: 1,
        name: 'Daily Network Scan',
        scan_type: 'Network Discovery',
        cron_expression: '0 2 * * *',
        enabled: true,
        next_run: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString()
      }
    ])

    const dbInfo = ref({
      size: '2.4 MB',
      totalRecords: 1247,
      lastBackup: '2024-12-18 15:30:00'
    })

    const dbTables = ref([
      { name: 'devices', count: 42, size: '1.2 MB', lastModified: '2024-12-19' },
      { name: 'software_inventory', count: 385, size: '0.8 MB', lastModified: '2024-12-19' },
      { name: 'network_devices', count: 15, size: '0.2 MB', lastModified: '2024-12-18' },
      { name: 'scan_history', count: 28, size: '0.1 MB', lastModified: '2024-12-19' },
      { name: 'user_sessions', count: 156, size: '0.1 MB', lastModified: '2024-12-19' }
    ])

    const tabs = computed(() => [
      { id: 'users', name: 'Users', icon: 'UsersIcon' },
      { id: 'snmp', name: 'SNMP', icon: 'NetworkIcon' },
      { id: 'ssh', name: 'SSH', icon: 'KeyIcon' },
      { id: 'wmi', name: 'WMI', icon: 'KeyIcon' },
      { id: 'subnets', name: 'Subnets', icon: 'NetworkIcon' },
      { id: 'schedules', name: 'Schedules', icon: 'ClockIcon' },
      { id: 'database', name: 'Database', icon: 'DatabaseIcon' }
    ])

    // Methods
    const saveAllSettings = async () => {
      try {
        await settingsApi.saveAll({
          snmp: snmpSettings.value,
          ssh: sshCredentials.value,
          wmi: wmiCredentials.value,
          subnets: subnets.value,
          schedules: schedules.value
        })
        hasUnsavedChanges.value = false
        alert('Settings saved successfully!')
      } catch (error) {
        console.error('Error saving settings:', error)
        alert('Error saving settings. Please try again.')
      }
    }

    const getRoleBadge = (role) => {
      switch (role.toLowerCase()) {
        case 'administrator': return 'badge badge-danger'
        case 'operator': return 'badge badge-warning'
        case 'viewer': return 'badge badge-primary'
        default: return 'badge badge-gray'
      }
    }

    const getStatusBadge = (status) => {
      return status === 'Active' ? 'badge badge-success' : 'badge badge-gray'
    }

    const formatDate = (dateString) => {
      return new Date(dateString).toLocaleString()
    }

    // Placeholder methods for CRUD operations
    const editUser = (user) => {
      console.log('Edit user:', user)
    }

    const deleteUser = (id) => {
      if (confirm('Are you sure you want to delete this user?')) {
        users.value = users.value.filter(u => u.id !== id)
      }
    }

    const testSSHConnection = async (cred) => {
      alert(`Testing SSH connection for ${cred.name}...`)
    }

    const editSSHCredential = (cred) => {
      console.log('Edit SSH credential:', cred)
    }

    const deleteSSHCredential = (id) => {
      if (confirm('Are you sure you want to delete this SSH credential?')) {
        sshCredentials.value = sshCredentials.value.filter(c => c.id !== id)
      }
    }

    const testWMIConnection = async (cred) => {
      alert(`Testing WMI connection for ${cred.name}...`)
    }

    const editWMICredential = (cred) => {
      console.log('Edit WMI credential:', cred)
    }

    const deleteWMICredential = (id) => {
      if (confirm('Are you sure you want to delete this WMI credential?')) {
        wmiCredentials.value = wmiCredentials.value.filter(c => c.id !== id)
      }
    }

    const editSubnet = (subnet) => {
      console.log('Edit subnet:', subnet)
    }

    const deleteSubnet = (id) => {
      if (confirm('Are you sure you want to delete this subnet?')) {
        subnets.value = subnets.value.filter(s => s.id !== id)
      }
    }

    const toggleSchedule = (schedule) => {
      schedule.enabled = !schedule.enabled
      hasUnsavedChanges.value = true
    }

    const editSchedule = (schedule) => {
      console.log('Edit schedule:', schedule)
    }

    const deleteSchedule = (id) => {
      if (confirm('Are you sure you want to delete this schedule?')) {
        schedules.value = schedules.value.filter(s => s.id !== id)
      }
    }

    const backupDatabase = async () => {
      try {
        await settingsApi.backupDatabase()
        alert('Database backup completed successfully!')
      } catch (error) {
        console.error('Error backing up database:', error)
        alert('Error backing up database. Please try again.')
      }
    }

    const optimizeDatabase = async () => {
      try {
        await settingsApi.optimizeDatabase()
        alert('Database optimization completed successfully!')
      } catch (error) {
        console.error('Error optimizing database:', error)
        alert('Error optimizing database. Please try again.')
      }
    }

    onMounted(() => {
      // Load settings from API
    })

    return {
      activeTab,
      hasUnsavedChanges,
      tabs,
      users,
      snmpSettings,
      sshCredentials,
      wmiCredentials,
      subnets,
      schedules,
      dbInfo,
      dbTables,
      showAddUserModal,
      showAddSSHModal,
      showAddWMIModal,
      showAddSubnetModal,
      showAddScheduleModal,
      showRestoreModal,
      showCleanupModal,
      saveAllSettings,
      getRoleBadge,
      getStatusBadge,
      formatDate,
      editUser,
      deleteUser,
      testSSHConnection,
      editSSHCredential,
      deleteSSHCredential,
      testWMIConnection,
      editWMICredential,
      deleteWMICredential,
      editSubnet,
      deleteSubnet,
      toggleSchedule,
      editSchedule,
      deleteSchedule,
      backupDatabase,
      optimizeDatabase
    }
  }
}
</script>
