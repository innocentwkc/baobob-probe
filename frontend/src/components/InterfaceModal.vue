<template>
  <div
    v-if="show"
    class="fixed inset-0 z-50 overflow-y-auto"
    @click="$emit('update:show', false)"
  >
    <div class="flex items-center justify-center min-h-screen px-4 pt-4 pb-20 text-center sm:block sm:p-0">
      <div class="fixed inset-0 transition-opacity bg-gray-500 bg-opacity-75"></div>
      
      <div
        class="inline-block w-full max-w-4xl p-6 my-8 overflow-hidden text-left align-middle transition-all transform bg-white shadow-xl rounded-lg"
        @click.stop
      >
        <div class="mb-6">
          <div class="flex items-center justify-between">
            <div>
              <h3 class="text-lg font-medium text-gray-900">
                Network Interfaces - {{ device?.hostname || device?.ip_address }}
              </h3>
              <p class="mt-1 text-sm text-gray-500">
                {{ device?.vendor }} {{ device?.model }} • {{ device?.ip_address }}
              </p>
            </div>
            <button
              @click="$emit('update:show', false)"
              class="text-gray-400 hover:text-gray-600"
            >
              <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>
        </div>

        <div v-if="interfaces && interfaces.length > 0">
          <div class="overflow-x-auto">
            <table class="table">
              <thead>
                <tr>
                  <th>Interface</th>
                  <th>IP Address</th>
                  <th>Admin Status</th>
                  <th>Operational Status</th>
                  <th>Description</th>
                </tr>
              </thead>
              <tbody>
                <tr v-for="(interface_, index) in interfaces" :key="index">
                  <td>
                    <span class="text-sm font-medium text-gray-900">
                      {{ interface_.name }}
                    </span>
                  </td>
                  <td>
                    <span class="text-sm font-mono text-gray-900">
                      {{ interface_.ip || interface_.address || 'N/A' }}
                    </span>
                  </td>
                  <td>
                    <span :class="{
                      'badge badge-success': interface_.admin_status === 'up' || interface_.status === 'up',
                      'badge badge-danger': interface_.admin_status === 'down' || interface_.status === 'down',
                      'badge badge-gray': !interface_.admin_status && !interface_.status
                    }">
                      {{ interface_.admin_status || interface_.status || 'Unknown' }}
                    </span>
                  </td>
                  <td>
                    <span :class="{
                      'badge badge-success': interface_.link_status === 'up' || interface_.protocol === 'up',
                      'badge badge-danger': interface_.link_status === 'down' || interface_.protocol === 'down',
                      'badge badge-gray': !interface_.link_status && !interface_.protocol
                    }">
                      {{ interface_.link_status || interface_.protocol || 'Unknown' }}
                    </span>
                  </td>
                  <td>
                    <span class="text-sm text-gray-900">
                      {{ interface_.description || 'No description' }}
                    </span>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
        
        <div v-else class="text-center py-8">
          <svg class="mx-auto h-12 w-12 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 12h14M5 12a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v4a2 2 0 01-2 2M5 12a2 2 0 00-2 2v4a2 2 0 002 2h14a2 2 0 002-2v-4a2 2 0 00-2-2m-2-4h.01M17 16h.01" />
          </svg>
          <h3 class="mt-2 text-sm font-medium text-gray-900">No interface information</h3>
          <p class="mt-1 text-sm text-gray-500">Interface data is not available for this device.</p>
        </div>

        <div class="mt-6 flex justify-end">
          <button
            @click="$emit('update:show', false)"
            class="btn btn-secondary"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import { computed } from 'vue'

export default {
  name: 'InterfaceModal',
  props: {
    show: {
      type: Boolean,
      default: false
    },
    device: {
      type: Object,
      default: null
    }
  },
  emits: ['update:show'],
  setup(props) {
    const interfaces = computed(() => {
      if (!props.device || !props.device.interfaces) return []
      
      try {
        // If interfaces is a string, parse it as JSON
        if (typeof props.device.interfaces === 'string') {
          return JSON.parse(props.device.interfaces)
        }
        return props.device.interfaces
      } catch (error) {
        console.error('Error parsing interfaces:', error)
        return []
      }
    })

    return {
      interfaces
    }
  }
}
</script>
