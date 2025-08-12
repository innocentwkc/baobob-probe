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
          <h3 class="text-lg font-medium text-gray-900">Start Network Scan</h3>
          <p class="mt-1 text-sm text-gray-500">
            Discover devices on your network by scanning an IP range
          </p>
        </div>

        <form @submit.prevent="startScan">
          <div class="mb-4">
            <label for="network-range" class="block text-sm font-medium text-gray-700 mb-2">
              Network Range
            </label>
            <input
              id="network-range"
              v-model="networkRange"
              type="text"
              class="form-input"
              placeholder="192.168.1.0/24"
              required
            />
            <p class="mt-1 text-xs text-gray-500">
              Examples: 192.168.1.0/24, 10.0.0.0/16, 172.16.1.1-172.16.1.100
            </p>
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
              :disabled="loading || !networkRange"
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
                  d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                />
              </svg>
              {{ loading ? 'Starting...' : 'Start Scan' }}
            </button>
          </div>
        </form>
      </div>
    </div>
  </div>
</template>

<script>
import { ref } from 'vue'
import { scanApi } from '../services/api'

export default {
  name: 'NetworkScanModal',
  props: {
    show: {
      type: Boolean,
      default: false
    }
  },
  emits: ['update:show', 'scan-started'],
  setup(props, { emit }) {
    const networkRange = ref('192.168.1.0/24')
    const loading = ref(false)

    const startScan = async () => {
      if (!networkRange.value) return

      try {
        loading.value = true
        await scanApi.startNetworkScan(networkRange.value)
        
        emit('scan-started', `Network scan started for ${networkRange.value}`)
        emit('update:show', false)
        networkRange.value = '192.168.1.0/24' // Reset form
      } catch (error) {
        console.error('Error starting network scan:', error)
        emit('scan-started', 'Failed to start network scan')
      } finally {
        loading.value = false
      }
    }

    return {
      networkRange,
      loading,
      startScan
    }
  }
}
</script>
