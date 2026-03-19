<template>
  <div class="min-h-screen flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8">
    <div class="max-w-md w-full space-y-8">
      <div>
        <div class="mx-auto h-12 w-12 flex items-center justify-center rounded-full bg-primary-100">
          <LogIn class="h-6 w-6 text-primary-600" />
        </div>
        <h2 class="mt-6 text-center text-3xl font-extrabold text-secondary-900">
          Sign in to your account
        </h2>
        <p class="mt-2 text-center text-sm text-secondary-600">
          Or
          <RouterLink
            to="/register"
            class="font-medium text-primary-600 hover:text-primary-500"
          >
            create a new account
          </RouterLink>
        </p>
      </div>
      
      <form @submit.prevent="handleSubmit" class="mt-8 space-y-6">
        <div class="space-y-4">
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
                placeholder="Enter your password"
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
        </div>

        <div class="flex items-center justify-between">
          <div class="flex items-center">
            <input
              id="remember-me"
              name="remember-me"
              type="checkbox"
              class="h-4 w-4 text-primary-600 focus:ring-primary-500 border-secondary-300 rounded"
            />
            <label for="remember-me" class="ml-2 block text-sm text-secondary-900">
              Remember me
            </label>
          </div>

          <div class="text-sm">
            <a href="#" class="font-medium text-primary-600 hover:text-primary-500">
              Forgot your password?
            </a>
          </div>
        </div>

        <div>
          <button
            type="submit"
            :disabled="authStore.loading"
            class="group relative w-full flex justify-center py-2 px-4 border border-transparent text-sm font-medium rounded-md text-white bg-primary-600 hover:bg-primary-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <div v-if="authStore.loading" class="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></div>
            <span v-else>Sign in</span>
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
import { LogIn, Eye, EyeOff } from 'lucide-vue-next'

const router = useRouter()
const authStore = useAuthStore()
const toast = useToast()

const showPassword = ref(false)
const errors = reactive({})

const form = reactive({
  email: '',
  password: ''
})

const validateForm = () => {
  const newErrors = {}
  
  if (!form.email) {
    newErrors.email = 'Email is required'
  } else if (!/^\S+@\S+$/i.test(form.email)) {
    newErrors.email = 'Invalid email address'
  }
  
  if (!form.password) {
    newErrors.password = 'Password is required'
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

  const result = await authStore.login(form)
  
  if (result.success) {
    toast.success('Welcome back!')
    router.push('/')
  } else {
    toast.error(result.error)
  }
}

// Redirect if already authenticated
if (authStore.isAuthenticated) {
  router.push('/')
}
</script>
