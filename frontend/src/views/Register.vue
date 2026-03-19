<template>
  <div class="min-h-screen flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8">
    <div class="max-w-md w-full space-y-8">
      <div>
        <div class="mx-auto h-12 w-12 flex items-center justify-center rounded-full bg-primary-100">
          <UserPlus class="h-6 w-6 text-primary-600" />
        </div>
        <h2 class="mt-6 text-center text-3xl font-extrabold text-secondary-900">
          Create your account
        </h2>
        <p class="mt-2 text-center text-sm text-secondary-600">
          Or
          <RouterLink
            to="/login"
            class="font-medium text-primary-600 hover:text-primary-500"
          >
            sign in to your existing account
          </RouterLink>
        </p>
      </div>
      
      <form @submit.prevent="handleSubmit" class="mt-8 space-y-6">
        <div class="space-y-4">
          <div>
            <label for="username" class="block text-sm font-medium text-secondary-700">
              Username
            </label>
            <input
              id="username"
              v-model="form.username"
              type="text"
              :class="['input mt-1', { 'border-red-500': errors.username }]"
              placeholder="Choose a username"
              required
            />
            <p v-if="errors.username" class="mt-1 text-sm text-red-600">{{ errors.username }}</p>
          </div>

          <div>
            <label for="email" class="block text-sm font-medium text-secondary-700">
              Email address
            </label>
            <input
              id="email"
              v-model="form.email"
              type="email"
              :class="['input mt-1', { 'border-red-500': errors.email }]"
              placeholder="Enter your email"
              required
            />
            <p v-if="errors.email" class="mt-1 text-sm text-red-600">{{ errors.email }}</p>
          </div>

          <div>
            <label for="password" class="block text-sm font-medium text-secondary-700">
              Password
            </label>
            <div class="relative mt-1">
              <input
                id="password"
                v-model="form.password"
                :type="showPassword ? 'text' : 'password'"
                :class="['input pr-10', { 'border-red-500': errors.password }]"
                placeholder="Create a password"
                required
              />
              <button
                type="button"
                @click="showPassword = !showPassword"
                class="absolute inset-y-0 right-0 pr-3 flex items-center"
              >
                <EyeOff v-if="showPassword" class="h-4 w-4 text-secondary-400" />
                <Eye v-else class="h-4 w-4 text-secondary-400" />
              </button>
            </div>
            <p v-if="errors.password" class="mt-1 text-sm text-red-600">{{ errors.password }}</p>
          </div>

          <div>
            <label for="confirmPassword" class="block text-sm font-medium text-secondary-700">
              Confirm Password
            </label>
            <input
              id="confirmPassword"
              v-model="form.confirmPassword"
              type="password"
              :class="['input mt-1', { 'border-red-500': errors.confirmPassword }]"
              placeholder="Confirm your password"
              required
            />
            <p v-if="errors.confirmPassword" class="mt-1 text-sm text-red-600">{{ errors.confirmPassword }}</p>
          </div>
        </div>

        <div>
          <button
            type="submit"
            :disabled="authStore.loading"
            class="group relative w-full flex justify-center py-2 px-4 border border-transparent text-sm font-medium rounded-md text-white bg-primary-600 hover:bg-primary-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <div v-if="authStore.loading" class="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></div>
            <span v-else>Create account</span>
          </button>
        </div>
      </form>
    </div>
  </div>
</template>

<script setup>
  import { ref, reactive } from 'vue'
  import { useRouter } from 'vue-router'
  import { useAuthStore } from '../stores/auth.js'
  import { useToast } from 'vue-toastification'
  import { UserPlus, Eye, EyeOff } from 'lucide-vue-next'

  const router = useRouter()
  const authStore = useAuthStore()
  const toast = useToast()

  const showPassword = ref(false)
  const errors = reactive({})

  const form = reactive({
    username: '',
    email: '',
    password: '',
    confirmPassword: ''
  })

  const validateForm = () => {
    const newErrors = {}
    if (!form.username) {
      newErrors.username = 'Username is required'
    } else if (form.username.length < 3) {
      newErrors.username = 'Username must be at least 3 characters'
    } else if (form.username.length > 30) {
      newErrors.username = 'Username cannot exceed 30 characters'
    } else if (!/^[a-zA-Z0-9_]+$/.test(form.username)) {
      newErrors.username = 'Username can only contain letters, numbers, and underscores'
    }
    
    if (!form.email) {
      newErrors.email = 'Email is required'
    } else if (!/^\S+@\S+$/i.test(form.email)) {
      newErrors.email = 'Invalid email address'
    }
    
    if (!form.password) {
      newErrors.password = 'Password is required'
    } else if (form.password.length < 6) {
      newErrors.password = 'Password must be at least 6 characters'
    }
    
    if (!form.confirmPassword) {
      newErrors.confirmPassword = 'Please confirm your password'
    } else if (form.password !== form.confirmPassword) {
      newErrors.confirmPassword = 'Passwords do not match'
    }
    
    Object.assign(errors, newErrors)
    return Object.keys(newErrors).length === 0
  }

  const handleSubmit = async () => {
    // Clear previous errors
    Object.keys(errors).forEach(key => delete errors[key])
    
    if (!validateForm()) {
      return
    }

    const { confirmPassword, ...userData } = form
    const result = await authStore.register(userData)
    
    if (result.success) {
      toast.success('Account created successfully!')
      router.push('/login')
    } else {
      toast.error(result.error)
    }
  }

  // Redirect if already authenticated
  if (authStore.isAuthenticated) {
    router.push('/login')
  }
</script>
