<template>
  <div
    v-if="show"
    class="fixed inset-0 z-50 overflow-y-auto"
    @click="$emit('update:show', false)"
  >
    <div class="flex items-center justify-center min-h-screen px-4 pt-4 pb-20 text-center sm:block sm:p-0">
      <div class="fixed inset-0 transition-opacity bg-gray-500 bg-opacity-75"></div>
      
      <div
        class="inline-block w-full max-w-2xl p-6 my-8 overflow-hidden text-left align-middle transition-all transform bg-white shadow-xl rounded-lg"
        @click.stop
      >
        <div class="mb-4">
          <h3 class="text-lg font-medium text-gray-900">Scan Network Equipment</h3>
          <p class="mt-1 text-sm text-gray-500">
            Connect to network devices using SSH/Telnet to gather detailed information
          </p>
        </div>

        <form @submit.prevent="startScan">
          <!-- Device List -->
          <div class="mb-6">
            <div class="flex items-center justify-between mb-3">
              <label class="block text-sm font-medium text-gray-700">
                Network Devices
              </label>
              <button
                type="button"
                @click="addDevice"
                class="text-sm text-primary-600 hover:text-primary-500"
              >
                + Add Device
              </button>
            </div>

            <div class="space-y-4">
              <div
                v-for="(device, index) in devices"
                :key="index"
                class="p-4 border border-gray-200 rounded-lg"
              >
                <div class="flex items-center justify-between mb-3">
                  <span class="text-sm font-medium text-gray-900">Device {{ index + 1 }}</span>
                  <button
                    v-if="devices.length > 1"
                    type="button"
                    @click="removeDevice(index)"
                    class="text-sm text-red-600 hover:text-red-500"
                  >
                    Remove
                  </button>
                </div>

                <div class="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label class="block text-xs font-medium text-gray-700 mb-1">
                      IP Address *
                    </label>
                    <input
                      v-model="device.ip"
                      type="text"
                      class="form-input text-sm"
                      placeholder="192.168.1.1"
                      required
                    />
                  </div>

                  <div>
                    <label class="block text-xs font-medium text-gray-700 mb-1">
                      Device Type *
                    </label>
                    <select v-model="device.device_type" class="form-select text-sm" required>
                      <option value="">Select type...</option>
                      <option value="cisco_ios">Cisco IOS</option>
                      <option value="cisco_xe">Cisco IOS XE</option>
                      <option value="cisco_xr">Cisco IOS XR</option>
                      <option value="cisco_asa">Cisco ASA</option>
                      <option value="juniper">Juniper JunOS</option>
                      <option value="arista_eos">Arista EOS</option>
                      <option value="hp_comware">HP Comware</option>
                      <option value="hp_procurve">HP ProCurve</option>
                      <option value="fortinet">Fortinet</option>
                      <option value="paloalto_panos">Palo Alto PAN-OS</option>
                    </select>
                  </div>

                  <div>
                    <label class="block text-xs font-medium text-gray-700 mb-1">
                      Username *
                    </label>
                    <input
                      v-model="device.username"
                      type="text"
                      class="form-input text-sm"
                      placeholder="admin"
                      required
                    />
                  </div>

                  <div>
                    <label class="block text-xs font-medium text-gray-700 mb-1">
                      Password *
                    </label>
                    <input
                      v-model="device.password"
                      type="password"
                      class="form-input text-sm"
                      placeholder="••••••••"
                      required
                    />
                  </div>

                  <div>
                    <label class="block text-xs font-medium text-gray-700 mb-1">
                      Port
                    </label>
                    <input
                      v-model="device.port"
                      type="number"
                      class="form-input text-sm"
                      placeholder="22"
                      min="1"
                      max="65535"
                    />
                  </div>

                  <div>
                    <label class="block text-xs font-medium text-gray-700 mb-1">
                      Enable Secret
                    </label>
                    <input
                      v-model="device.secret"
                      type="password"
                      class="form-input text-sm"
                      placeholder="Optional enable secret"
                    />
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div class="bg-blue-50 border border-blue-200 rounded-md p-3 mb-4">
            <div class="flex">
              <svg class="w-5 h-5 text-blue-400" fill="currentColor" viewBox="0 0 20 20">
                <path fill-rule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z" clip-rule="evenodd" />
              </svg>
              <div class="ml-3">
                <p class="text-sm text-blue-800">
                  Credentials will be used to establish SSH/Telnet connections to network devices.
                  Ensure the devices are reachable and credentials are correct.
                </p>
              </div>
            </div>
          </div>

          <div class="flex justify-end space-x-3">
            <button
              type="button"
              @click="$emit('update:show', false)"
              class="btn-secondary"
            >
              Cancel
            </button>
            <button
              type="submit"
              :disabled="loading || !isFormValid"
              class="btn-primary"
            >
              <svg
                v-if="loading"
                class="w-4 h-4 mr-2 animate-spin"
                fill="none"
                viewBox="0 0 24 24"
              >
                <circle
                  class="opacity-25"
                  cx="12"
                  cy="12"
                  r="10"
                  stroke="currentColor"
                  stroke-width="4"
                />
                <path
                  class="opacity-75"
                  fill="currentColor"
                  d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                />
              </svg>
              {{ loading ? 'Scanning...' : 'Start Scan' }}
            </button>
          </div>
        </form>
      </div>
    </div>
  </div>
</template>

<script>
import { ref, computed } from 'vue'
import { networkDeviceApi } from '../services/api'

export default {
  name: 'NetmikoScanModal',
  props: {
    show: {
      type: Boolean,
      default: false
    }
  },
  emits: ['update:show', 'scan-started'],
  setup(props, { emit }) {
    const devices = ref([
      {
        ip: '',
        device_type: '',
        username: '',
        password: '',
        port: 22,
        secret: ''
      }
    ])
    const loading = ref(false)

    const isFormValid = computed(() => {
      return devices.value.every(device => 
        device.ip && device.device_type && device.username && device.password
      )
    })

    const addDevice = () => {
      devices.value.push({
        ip: '',
        device_type: '',
        username: '',
        password: '',
        port: 22,
        secret: ''
      })
    }

    const removeDevice = (index) => {
      devices.value.splice(index, 1)
    }

    const startScan = async () => {
      if (!isFormValid.value) return

      try {
        loading.value = true
        const deviceConfigs = devices.value.map(device => ({
          ...device,
          port: device.port || 22
        }))
        
        await networkDeviceApi.startNetmikoScan(deviceConfigs)
        
        emit('scan-started', `Network equipment scan started for ${deviceConfigs.length} device(s)`)
        emit('update:show', false)
        
        // Reset form
        devices.value = [{
          ip: '',
          device_type: '',
          username: '',
          password: '',
          port: 22,
          secret: ''
        }]
      } catch (error) {
        console.error('Error starting netmiko scan:', error)
        emit('scan-started', 'Failed to start network equipment scan')
      } finally {
        loading.value = false
      }
    }

    return {
      devices,
      loading,
      isFormValid,
      addDevice,
      removeDevice,
      startScan
    }
  }
}
</script>
