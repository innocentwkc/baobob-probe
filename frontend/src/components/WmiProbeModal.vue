<template>
  <div
    v-if="show"
    class="fixed inset-0 z-50 overflow-y-auto"
    @click="$emit('update:show', false)"
  >
    <div class="flex items-center justify-center min-h-screen px-4 pt-4 pb-20 text-center sm:block sm:p-0">
      <div class="fixed inset-0 transition-opacity bg-gray-500 bg-opacity-75"></div>
      
      <div
        class="inline-block w-full max-w-md p-6 my-8 overflow-hidden text-left align-middle transition-all transform bg-white shadow-xl rounded-lg"
        @click.stop
      >
        <div class="mb-4">
          <h3 class="text-lg font-medium text-gray-900">Start WMI Probe</h3>
          <p class="mt-1 text-sm text-gray-500">
            Gather detailed Windows system information using WMI
          </p>
        </div>

        <form @submit.prevent="startProbe">
          <div class="mb-4">
            <label for="ip-address" class="block text-sm font-medium text-gray-700 mb-2">
              IP Address
            </label>
            <input
              id="ip-address"
              v-model="ipAddress"
              type="text"
              class="form-input"
              placeholder="192.168.1.100"
              required
            />
            <p class="mt-1 text-xs text-gray-500">
              Enter the IP address of the Windows machine to probe
            </p>
          </div>

          <div class="bg-yellow-50 border border-yellow-200 rounded-md p-3 mb-4">
            <div class="flex">
              <svg class="w-5 h-5 text-yellow-400" fill="currentColor" viewBox="0 0 20 20">
                <path fill-rule="evenodd" d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z" clip-rule="evenodd" />
              </svg>
              <div class="ml-3">
                <p class="text-sm text-yellow-800">
                  WMI probing requires appropriate credentials and network access to the target machine.
                </p>
              </div>
            </div>
          </div>

          <div class="btn-toolbar justify-end">
            <button
              type="button"
              @click="$emit('update:show', false)"
              class="btn btn-secondary"
            >
              Cancel
            </button>
            <button
              type="submit"
              :disabled="loading || !ipAddress"
              class="btn btn-primary"
              :class="{ loading: loading }"
            >
              <svg
                v-if="loading"
                class="animate-spin"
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
                  d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 714 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                />
              </svg>
              {{ loading ? 'Probing...' : 'Start Probe' }}
            </button>
          </div>
        </form>
      </div>
    </div>
  </div>
</template>

<script>
import { ref } from 'vue'
import { deviceApi } from '../services/api'

export default {
  name: 'WmiProbeModal',
  props: {
    show: {
      type: Boolean,
      default: false
    }
  },
  emits: ['update:show', 'probe-started'],
  setup(props, { emit }) {
    const ipAddress = ref('')
    const loading = ref(false)

    const startProbe = async () => {
      if (!ipAddress.value) return

      try {
        loading.value = true
        await deviceApi.startWmiProbe(ipAddress.value)
        
        emit('probe-started', `WMI probe started for ${ipAddress.value}`)
        emit('update:show', false)
        ipAddress.value = '' // Reset form
      } catch (error) {
        console.error('Error starting WMI probe:', error)
        emit('probe-started', 'Failed to start WMI probe')
      } finally {
        loading.value = false
      }
    }

    return {
      ipAddress,
      loading,
      startProbe
    }
  }
}
</script>
