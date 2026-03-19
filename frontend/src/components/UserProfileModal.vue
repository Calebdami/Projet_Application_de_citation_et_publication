<template>
  <div v-if="show" class="fixed inset-0 z-[60] flex items-center justify-center p-4">
    <!-- Backdrop -->
    <div 
      class="absolute inset-0 bg-secondary-900/60 backdrop-blur-sm transition-opacity"
      @click="close"
    ></div>

    <!-- Modal Content -->
    <div class="relative w-full max-w-lg bg-white dark:bg-secondary-900 rounded-2xl shadow-2xl overflow-hidden transform transition-all border border-secondary-100 dark:border-secondary-800">
      <!-- Header with Cover/Background -->
      <div class="h-32 bg-gradient-to-r from-primary-500 to-primary-700 relative">
        <button 
          @click="close"
          class="absolute top-4 right-4 p-2 bg-black/20 hover:bg-black/40 text-white rounded-full transition-colors z-10"
        >
          <X class="w-5 h-5" />
        </button>
      </div>

      <!-- Profile Info -->
      <div class="px-6 pb-6 relative">
        <!-- Avatar -->
        <div class="absolute -top-12 left-6">
          <div class="w-24 h-24 rounded-full border-4 border-white dark:border-secondary-900 bg-secondary-100 dark:bg-secondary-800 overflow-hidden shadow-lg">
            <img 
              v-if="userProfile?.user?.avatar"
              :src="getImageUrl(userProfile.user.avatar)"
              :alt="userProfile.user.username"
              class="w-full h-full object-cover"
            />
            <div v-else class="w-full h-full flex items-center justify-center">
              <User class="w-12 h-12 text-secondary-400" />
            </div>
          </div>
        </div>

        <div class="pt-14">
          <div class="flex items-center justify-between mb-4">
            <div>
              <h2 class="text-2xl font-bold text-secondary-900 dark:text-white">
                {{ userProfile?.user?.username }}
              </h2>
              <p class="text-sm text-secondary-500 dark:text-secondary-400 flex items-center mt-1">
                <Calendar class="w-4 h-4 mr-1" />
                Joined {{ formatDate(userProfile?.user?.createdAt) }}
              </p>
            </div>
          </div>

          <!-- Stats -->
          <div class="grid grid-cols-2 gap-4 mb-6">
            <div class="bg-secondary-50 dark:bg-secondary-800/50 p-3 rounded-xl text-center">
              <div class="text-xl font-bold text-primary-600 dark:text-primary-400">
                {{ userProfile?.stats?.totalQuotes || 0 }}
              </div>
              <div class="text-xs text-secondary-500 uppercase tracking-wider font-semibold">Quotes</div>
            </div>
            <div class="bg-secondary-50 dark:bg-secondary-800/50 p-3 rounded-xl text-center">
              <div class="text-xl font-bold text-primary-600 dark:text-primary-400">
                {{ userProfile?.stats?.totalLikes || 0 }}
              </div>
              <div class="text-xs text-secondary-500 uppercase tracking-wider font-semibold">Total Likes</div>
            </div>
          </div>

          <!-- Bio -->
          <div class="mb-6">
            <h3 class="text-sm font-bold text-secondary-900 dark:text-white uppercase tracking-wider mb-2">Bio</h3>
            <p class="text-secondary-700 dark:text-secondary-300 text-sm leading-relaxed">
              {{ userProfile?.user?.bio || 'No bio provided.' }}
            </p>
          </div>

          <!-- Latest Quotes -->
          <div v-if="userProfile?.latestQuotes?.length > 0">
            <h3 class="text-sm font-bold text-secondary-900 dark:text-white uppercase tracking-wider mb-3">Latest Quotes</h3>
            <div class="space-y-3">
              <div 
                v-for="quote in userProfile.latestQuotes" 
                :key="quote._id"
                class="p-3 border border-secondary-100 dark:border-secondary-800 rounded-xl bg-secondary-50/30 dark:bg-secondary-800/20 italic text-sm text-secondary-700 dark:text-secondary-300"
              >
                "{{ truncateText(quote.text, 100) }}"
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- Footer -->
      <div class="px-6 py-4 bg-secondary-50 dark:bg-secondary-800/50 border-t border-secondary-100 dark:border-secondary-800 flex justify-end">
        <button 
          @click="close"
          class="btn btn-secondary px-6 py-2"
        >
          Close
        </button>
      </div>
    </div>
  </div>
</template>

<script setup>
import { X, User, Calendar } from 'lucide-vue-next'
import api from '../services/api.js'

const props = defineProps({
  show: Boolean,
  userProfile: Object
})

const emit = defineEmits(['close'])

const close = () => {
  emit('close')
}

const getImageUrl = (imagePath) => {
  if (!imagePath) return ''
  if (imagePath.startsWith('data:')) return imagePath
  if (imagePath.startsWith('http')) return imagePath
  const rootURL = api.defaults.baseURL.replace(/\/api$/, '')
  return `${rootURL}${imagePath}`
}

const formatDate = (dateString) => {
  if (!dateString) return ''
  return new Date(dateString).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric'
  })
}

const truncateText = (text, limit) => {
  if (text.length <= limit) return text
  return text.substring(0, limit) + '...'
}
</script>