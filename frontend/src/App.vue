<template>
  <div id="app" class="min-h-screen bg-gray-50">
    <!-- Navigation -->
    <nav class="bg-white shadow-sm border-b border-gray-200">
      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div class="flex justify-between h-16">
          <div class="flex items-center">
            <div class="flex-shrink-0">
              <h1 class="text-2xl font-bold text-primary-600">Baobob Probe</h1>
            </div>
            <div class="hidden sm:ml-6 sm:flex sm:space-x-8">
              <router-link
                to="/"
                class="border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300 whitespace-nowrap py-2 px-1 border-b-2 font-medium text-sm transition-colors duration-200"
                active-class="border-primary-500 text-primary-600"
              >
                Dashboard
              </router-link>
              <router-link
                to="/devices"
                class="border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300 whitespace-nowrap py-2 px-1 border-b-2 font-medium text-sm transition-colors duration-200"
                active-class="border-primary-500 text-primary-600"
              >
                Devices
              </router-link>
              <router-link
                to="/network-devices"
                class="border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300 whitespace-nowrap py-2 px-1 border-b-2 font-medium text-sm transition-colors duration-200"
                active-class="border-primary-500 text-primary-600"
              >
                Network Equipment
              </router-link>
              <router-link
                to="/scans"
                class="border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300 whitespace-nowrap py-2 px-1 border-b-2 font-medium text-sm transition-colors duration-200"
                active-class="border-primary-500 text-primary-600"
              >
                Scans
              </router-link>
            </div>
          </div>
          
          <!-- Status indicator -->
          <div class="flex items-center">
            <div class="flex items-center space-x-2">
              <div class="flex items-center">
                <div
                  :class="[
                    'w-2 h-2 rounded-full',
                    connectionStatus === 'connected' ? 'bg-success-500' : 'bg-danger-500'
                  ]"
                ></div>
                <span class="ml-2 text-sm text-gray-600">
                  {{ connectionStatus === 'connected' ? 'Connected' : 'Disconnected' }}
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </nav>

    <!-- Main content -->
    <main class="max-w-7xl mx-auto py-6 px-4 sm:px-6 lg:px-8">
      <router-view />
    </main>

    <!-- Loading overlay -->
    <div
      v-if="loading"
      class="fixed inset-0 bg-gray-600 bg-opacity-50 flex items-center justify-center z-50"
    >
      <div class="bg-white rounded-lg p-6 shadow-lg">
        <div class="flex items-center">
          <div class="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-600"></div>
          <span class="ml-3 text-gray-700">{{ loadingMessage }}</span>
        </div>
      </div>
    </div>

    <!-- Notification -->
    <div
      v-if="notification.show"
      class="fixed top-4 right-4 z-50 max-w-sm w-full"
    >
      <div
        :class="[
          'rounded-lg p-4 shadow-lg',
          notification.type === 'success' ? 'bg-success-50 border border-success-200' :
          notification.type === 'error' ? 'bg-danger-50 border border-danger-200' :
          notification.type === 'warning' ? 'bg-warning-50 border border-warning-200' :
          'bg-primary-50 border border-primary-200'
        ]"
      >
        <div class="flex">
          <div class="flex-shrink-0">
            <!-- Success icon -->
            <svg
              v-if="notification.type === 'success'"
              class="h-5 w-5 text-success-400"
              fill="currentColor"
              viewBox="0 0 20 20"
            >
              <path
                fill-rule="evenodd"
                d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z"
                clip-rule="evenodd"
              />
            </svg>
            <!-- Error icon -->
            <svg
              v-else-if="notification.type === 'error'"
              class="h-5 w-5 text-danger-400"
              fill="currentColor"
              viewBox="0 0 20 20"
            >
              <path
                fill-rule="evenodd"
                d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z"
                clip-rule="evenodd"
              />
            </svg>
          </div>
          <div class="ml-3">
            <p
              :class="[
                'text-sm font-medium',
                notification.type === 'success' ? 'text-success-800' :
                notification.type === 'error' ? 'text-danger-800' :
                notification.type === 'warning' ? 'text-warning-800' :
                'text-primary-800'
              ]"
            >
              {{ notification.message }}
            </p>
          </div>
          <div class="ml-auto pl-3">
            <button
              @click="hideNotification"
              class="inline-flex text-gray-400 hover:text-gray-600"
            >
              <span class="sr-only">Close</span>
              <svg class="h-5 w-5" fill="currentColor" viewBox="0 0 20 20">
                <path
                  fill-rule="evenodd"
                  d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z"
                  clip-rule="evenodd"
                />
              </svg>
            </button>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import { ref, onMounted } from 'vue'
import { useAppStore } from './stores/app'

export default {
  name: 'App',
  setup() {
    const appStore = useAppStore()
    const connectionStatus = ref('disconnected')

    const checkConnection = async () => {
      try {
        const response = await fetch('/api/devices')
        connectionStatus.value = response.ok ? 'connected' : 'disconnected'
      } catch (error) {
        connectionStatus.value = 'disconnected'
      }
    }

    onMounted(() => {
      checkConnection()
      // Check connection every 30 seconds
      setInterval(checkConnection, 30000)
    })

    return {
      connectionStatus,
      loading: appStore.loading,
      loadingMessage: appStore.loadingMessage,
      notification: appStore.notification,
      hideNotification: appStore.hideNotification
    }
  }
}
</script>
