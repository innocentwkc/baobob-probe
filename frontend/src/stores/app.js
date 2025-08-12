import { defineStore } from 'pinia'
import { ref } from 'vue'

export const useAppStore = defineStore('app', () => {
  const loading = ref(false)
  const loadingMessage = ref('')
  const notification = ref({
    show: false,
    type: 'info', // 'success', 'error', 'warning', 'info'
    message: ''
  })

  const setLoading = (isLoading, message = '') => {
    loading.value = isLoading
    loadingMessage.value = message
  }

  const showNotification = (type, message) => {
    notification.value = {
      show: true,
      type,
      message
    }
    
    // Auto-hide after 5 seconds
    setTimeout(() => {
      hideNotification()
    }, 5000)
  }

  const hideNotification = () => {
    notification.value.show = false
  }

  return {
    loading,
    loadingMessage,
    notification,
    setLoading,
    showNotification,
    hideNotification
  }
})
