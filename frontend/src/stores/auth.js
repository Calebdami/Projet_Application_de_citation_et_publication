import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import api from '../services/api.js'

export const useAuthStore = defineStore('auth', () => {
  const user = ref(null)
  const token = ref(localStorage.getItem('token'))
  const loading = ref(false)
  const error = ref(null)

  const isAuthenticated = computed(() => !!token.value && !!user.value)

  const initializeAuth = async () => {
    if (token.value) {
      try {
        api.defaults.headers.common['Authorization'] = `Bearer ${token.value}`
        const response = await api.get('/auth/me')
        user.value = response.data.user
      } catch (err) {
        localStorage.removeItem('token')
        token.value = null
        user.value = null
        delete api.defaults.headers.common['Authorization']
      }
    }
    loading.value = false
  }

  const login = async (credentials) => {
    loading.value = true
    error.value = null
    
    try {
      const response = await api.post('/auth/login', credentials)
      const { user: userData, token: userToken } = response.data
      
      token.value = userToken
      user.value = userData
      localStorage.setItem('token', userToken)
      api.defaults.headers.common['Authorization'] = `Bearer ${userToken}`
      
      return { success: true }
    } catch (err) {
      const message = err.response?.data?.message || 'Login failed'
      error.value = message
      return { success: false, error: message }
    } finally {
      loading.value = false
    }
  }

  const register = async (userData) => {
    loading.value = true
    error.value = null
    
    try {
      const response = await api.post('/auth/register', userData)
      // We don't log in automatically after registration anymore
      return { success: true, message: response.data.message }
    } catch (err) {
      const message = err.response?.data?.message || 'Registration failed'
      error.value = message
      return { success: false, error: message }
    } finally {
      loading.value = false
    }
  }

  const logout = () => {
    localStorage.removeItem('token')
    token.value = null
    user.value = null
    error.value = null
    delete api.defaults.headers.common['Authorization']
  }

  const updateProfile = async (profileData) => {
    loading.value = true
    error.value = null
    
    try {
      // Use FormData if there is a file (avatar)
      let data = profileData;
      const config = {};
      
      if (profileData instanceof FormData) {
        data = profileData;
        // Axios handles content-type for FormData automatically
      }

      const response = await api.put('/auth/profile', data, config)
      user.value = { ...user.value, ...response.data.user }
      return { success: true }
    } catch (err) {
      const message = err.response?.data?.message || 'Profile update failed'
      error.value = message
      return { success: false, error: message }
    } finally {
      loading.value = false
    }
  }

  // Initialize auth on store creation
  initializeAuth()

  return {
    user,
    token,
    loading,
    error,
    isAuthenticated,
    login,
    register,
    logout,
    updateProfile,
    initializeAuth
  }
})
