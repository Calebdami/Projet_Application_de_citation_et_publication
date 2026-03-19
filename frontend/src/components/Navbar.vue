<template>
  <nav class="bg-white dark:bg-secondary-900 shadow-sm border-b border-secondary-200 dark:border-secondary-800 sticky top-0 z-50 transition-colors duration-300">
    <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      <div class="flex justify-between items-center h-16">
        <!-- Logo -->
        <RouterLink 
          to="/" 
          class="flex items-center space-x-2 text-primary-600 hover:text-primary-700 transition-colors"
        >
          <div class="w-8 h-8 bg-primary-600 rounded-lg flex items-center justify-center">
            <span class="text-white font-bold text-lg leading-none">Q</span>
          </div>
          <span class="font-bold text-xl tracking-tight dark:text-white">QuoteShare</span>
        </RouterLink>

        <!-- Desktop Navigation -->
        <div class="hidden md:flex items-center space-x-4 lg:space-x-8">
          <RouterLink
            to="/"
            :class="[
              'flex items-center space-x-1 px-3 py-2 rounded-md text-sm font-medium transition-colors',
              $route.path === '/' 
                ? 'text-primary-600 bg-primary-50 dark:bg-primary-900/30' 
                : 'text-secondary-600 dark:text-secondary-400 hover:text-secondary-900 dark:hover:text-white hover:bg-secondary-100 dark:hover:bg-secondary-800'
            ]"
          >
            <Home class="w-4 h-4" />
            <span>Home</span>
          </RouterLink>

          <RouterLink
            to="/explore"
            :class="[
              'flex items-center space-x-1 px-3 py-2 rounded-md text-sm font-medium transition-colors',
              $route.path === '/explore' 
                ? 'text-primary-600 bg-primary-50 dark:bg-primary-900/30' 
                : 'text-secondary-600 dark:text-secondary-400 hover:text-secondary-900 dark:hover:text-white hover:bg-secondary-100 dark:hover:bg-secondary-800'
            ]"
          >
            <Search class="w-4 h-4" />
            <span>Explore</span>
          </RouterLink>

          <template v-if="authStore.isAuthenticated">
            <RouterLink
              to="/create-quote"
              class="flex items-center space-x-1 px-3 py-2 rounded-md text-sm font-medium text-white bg-primary-600 hover:bg-primary-700 transition-colors shadow-sm"
            >
              <Plus class="w-4 h-4" />
              <span>Create</span>
            </RouterLink>

            <RouterLink
              to="/profile"
              :class="[
                'flex items-center space-x-1 px-3 py-2 rounded-md text-sm font-medium transition-colors',
                $route.path === '/profile' 
                  ? 'text-primary-600 bg-primary-50 dark:bg-primary-900/30' 
                  : 'text-secondary-600 dark:text-secondary-400 hover:text-secondary-900 dark:hover:text-white hover:bg-secondary-100 dark:hover:bg-secondary-800'
              ]"
            >
              <User class="w-4 h-4" />
              <span>Profile</span>
            </RouterLink>

            <button
              @click="handleLogout"
              class="flex items-center space-x-1 px-3 py-2 rounded-md text-sm font-medium text-secondary-600 dark:text-secondary-400 hover:text-secondary-900 dark:hover:text-white hover:bg-secondary-100 dark:hover:bg-secondary-800 transition-colors"
            >
              <LogOut class="w-4 h-4" />
              <span>Logout</span>
            </button>
          </template>

          <template v-else>
            <RouterLink
              to="/login"
              :class="[
                'flex items-center space-x-1 px-3 py-2 rounded-md text-sm font-medium transition-colors',
                $route.path === '/login' 
                  ? 'text-primary-600 bg-primary-50 dark:bg-primary-900/30' 
                  : 'text-secondary-600 dark:text-secondary-400 hover:text-secondary-900 dark:hover:text-white hover:bg-secondary-100 dark:hover:bg-secondary-800'
              ]"
            >
              <LogIn class="w-4 h-4" />
              <span>Login</span>
            </RouterLink>

            <RouterLink
              to="/register"
              class="flex items-center space-x-1 px-3 py-2 rounded-md text-sm font-medium text-white bg-primary-600 hover:bg-primary-700 transition-colors shadow-sm"
            >
              <UserPlus class="w-4 h-4" />
              <span>Register</span>
            </RouterLink>
          </template>

          <!-- Theme Toggle -->
          <button
            @click="toggleTheme"
            class="p-2 rounded-md text-secondary-600 dark:text-secondary-400 hover:text-secondary-900 dark:hover:text-white hover:bg-secondary-100 dark:hover:bg-secondary-800 transition-colors"
            title="Toggle theme"
          >
            <Sun v-if="isDark" class="w-5 h-5" />
            <Moon v-else class="w-5 h-5" />
          </button>
        </div>

        <!-- Mobile menu button -->
        <div class="md:hidden flex items-center space-x-1">
          <!-- Theme Toggle Mobile -->
          <button
            @click="toggleTheme"
            class="p-2 rounded-md text-secondary-600 dark:text-secondary-400 hover:text-secondary-900 dark:hover:text-white hover:bg-secondary-100 dark:hover:bg-secondary-800 transition-colors"
          >
            <Sun v-if="isDark" class="w-5 h-5" />
            <Moon v-else class="w-5 h-5" />
          </button>
          
          <button 
            @click="toggleMobileMenu"
            class="p-2 rounded-md text-secondary-600 dark:text-secondary-400 hover:text-secondary-900 dark:hover:text-white hover:bg-secondary-100 dark:hover:bg-secondary-800"
          >
            <X v-if="showMobileMenu" class="w-6 h-6" />
            <Menu v-else class="w-6 h-6" />
          </button>
        </div>
      </div>
    </div>

    <!-- Mobile menu -->
    <div v-show="showMobileMenu" class="md:hidden border-t border-secondary-200 dark:border-secondary-800 bg-white dark:bg-secondary-900 shadow-lg">
      <div class="px-4 pt-2 pb-6 space-y-2">
        <RouterLink
          to="/"
          class="flex items-center space-x-3 px-4 py-3 rounded-xl text-base font-medium text-secondary-600 dark:text-secondary-400 hover:text-primary-600 dark:hover:text-primary-400 hover:bg-primary-50 dark:hover:bg-primary-900/20 transition-all"
          @click="showMobileMenu = false"
        >
          <Home class="w-5 h-5" />
          <span>Home</span>
        </RouterLink>

        <RouterLink
          to="/explore"
          class="flex items-center space-x-3 px-4 py-3 rounded-xl text-base font-medium text-secondary-600 dark:text-secondary-400 hover:text-primary-600 dark:hover:text-primary-400 hover:bg-primary-50 dark:hover:bg-primary-900/20 transition-all"
          @click="showMobileMenu = false"
        >
          <Search class="w-5 h-5" />
          <span>Explore</span>
        </RouterLink>

        <template v-if="authStore.isAuthenticated">
          <RouterLink
            to="/create-quote"
            class="flex items-center space-x-3 px-4 py-3 rounded-xl text-base font-medium text-white bg-primary-600 hover:bg-primary-700 shadow-md shadow-primary-500/20 transition-all"
            @click="showMobileMenu = false"
          >
            <Plus class="w-5 h-5" />
            <span>Create Quote</span>
          </RouterLink>

          <RouterLink
            to="/profile"
            class="flex items-center space-x-3 px-4 py-3 rounded-xl text-base font-medium text-secondary-600 dark:text-secondary-400 hover:text-primary-600 dark:hover:text-primary-400 hover:bg-primary-50 dark:hover:bg-primary-900/20 transition-all"
            @click="showMobileMenu = false"
          >
            <User class="w-5 h-5" />
            <span>Profile</span>
          </RouterLink>

          <button
            @click="handleLogout"
            class="flex items-center space-x-3 w-full px-4 py-3 rounded-xl text-base font-medium text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20 transition-all text-left"
          >
            <LogOut class="w-5 h-5" />
            <span>Logout</span>
          </button>
        </template>

        <template v-else>
          <RouterLink
            to="/login"
            class="flex items-center space-x-3 px-4 py-3 rounded-xl text-base font-medium text-secondary-600 dark:text-secondary-400 hover:text-primary-600 dark:hover:text-primary-400 hover:bg-primary-50 dark:hover:bg-primary-900/20 transition-all"
            @click="showMobileMenu = false"
          >
            <LogIn class="w-5 h-5" />
            <span>Login</span>
          </RouterLink>

          <RouterLink
            to="/register"
            class="flex items-center space-x-3 px-4 py-3 rounded-xl text-base font-medium text-white bg-primary-600 hover:bg-primary-700 shadow-md shadow-primary-500/20 transition-all"
            @click="showMobileMenu = false"
          >
            <UserPlus class="w-5 h-5" />
            <span>Register</span>
          </RouterLink>
        </template>
      </div>
    </div>

    <!-- Confirmation Modal -->
    <ConfirmModal
      :show="showLogoutConfirm"
      title="Logout"
      message="Are you sure you want to log out? You will need to sign in again to create and interact with quotes."
      confirm-text="Logout"
      icon-name="logout"
      @confirm="confirmLogout"
      @cancel="showLogoutConfirm = false"
    />
  </nav>
</template>

<script setup>
import { ref } from 'vue'
import { watch } from 'vue'
import { useRouter } from 'vue-router'
import { useAuthStore } from '../stores/auth.js'
import { useDark, useToggle } from '@vueuse/core'
import ConfirmModal from './ConfirmModal.vue'
import { 
  Home, 
  Search, 
  User, 
  LogOut, 
  LogIn, 
  UserPlus,
  Plus,
  Sun,
  Moon,
  Menu,
  X
} from 'lucide-vue-next'

const router = useRouter()
const authStore = useAuthStore()
const showMobileMenu = ref(false)
const showLogoutConfirm = ref(false)

const isDark = useDark({
  selector: 'html',
  attribute: 'class',
  valueDark: 'dark',
  valueLight: '',
})

// Synchronisation manuelle forcée pour pallier tout délai ou conflit
watch(isDark, (val) => {
  if (val) {
    document.documentElement.classList.add('dark')
    document.body.classList.add('dark')
  } else {
    document.documentElement.classList.remove('dark')
    document.body.classList.remove('dark')
  }
}, { immediate: true })

const toggleTheme = () => {
  isDark.value = !isDark.value
}

const toggleMobileMenu = () => {
  showMobileMenu.value = !showMobileMenu.value
}

const handleLogout = () => {
  showLogoutConfirm.value = true
  showMobileMenu.value = false
}

const confirmLogout = () => {
  authStore.logout()
  showLogoutConfirm.value = false
  router.push('/')
}
</script>
