<template>
  <div class="max-w-4xl mx-auto space-y-6">
    <!-- Profile Header -->
    <div class="card p-4 md:p-6 mx-4 sm:mx-0">
      <div class="flex flex-col md:flex-row items-center md:items-start space-y-6 md:space-y-0 md:space-x-6">
        <!-- Avatar -->
        <div class="relative group">
          <div class="w-24 h-24 md:w-32 md:h-32 bg-primary-100 dark:bg-primary-900/30 rounded-full flex items-center justify-center overflow-hidden border-4 border-white dark:border-secondary-800 shadow-lg transition-transform hover:scale-105">
            <img
              v-if="authStore.user?.avatar"
              :src="getImageUrl(authStore.user.avatar)"
              :alt="authStore.user?.username"
              class="w-full h-full object-cover"
              @error="(e) => e.target.src = 'https://api.dicebear.com/7.x/initials/svg?seed=' + authStore.user?.username"
            />
            <User v-else class="w-12 h-12 md:w-16 md:h-16 text-primary-600" />
          </div>
          <label class="absolute bottom-0 right-0 p-2 bg-primary-600 text-white rounded-full hover:bg-primary-700 cursor-pointer shadow-md transition-all active:scale-95">
            <Camera class="w-4 h-4" />
            <input type="file" class="hidden" accept="image/*" @change="handleAvatarChange" />
          </label>
        </div>

        <!-- User Info -->
        <div class="flex-1 text-center md:text-left w-full">
          <div class="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
              <h1 class="text-2xl md:text-3xl font-bold text-secondary-900 dark:text-white">
                {{ authStore.user?.username }}
              </h1>
              <p class="text-secondary-600 dark:text-secondary-400">{{ authStore.user?.email }}</p>
              <p class="text-sm text-secondary-500 dark:text-secondary-500 flex items-center justify-center md:justify-start space-x-1 mt-1">
                <Calendar class="w-3 h-3" />
                <span>Joined {{ formatDate(authStore.user?.createdAt) }}</span>
              </p>
            </div>
            
            <div class="flex justify-center md:justify-end">
              <button
                @click="startEditing"
                class="btn btn-secondary flex items-center space-x-2 w-full md:w-auto justify-center"
              >
                <Edit3 class="w-4 h-4" />
                <span>Edit Profile</span>
              </button>
            </div>
          </div>

          <!-- Bio Display (Mobile/Desktop) -->
          <div class="mt-6">
            <form v-if="isEditingProfile" @submit.prevent="handleProfileUpdate" class="space-y-6 text-left">
              <!-- Predefined Avatars -->
              <div>
                <label class="block text-sm font-medium text-secondary-700 dark:text-secondary-300 mb-3">
                  Choose an Avatar
                </label>
                <div class="grid grid-cols-5 gap-2 p-3 md:p-4 bg-secondary-50 dark:bg-secondary-800/50 rounded-xl">
                  <button
                    v-for="avatar in predefinedAvatars"
                    :key="avatar"
                    type="button"
                    @click="selectPredefinedAvatar(avatar)"
                    :class="[
                      'relative rounded-full overflow-hidden border-2 transition-all hover:scale-110 aspect-square',
                      selectedAvatar === avatar ? 'border-primary-600 ring-2 ring-primary-600/20' : 'border-transparent'
                    ]"
                  >
                    <img :src="avatar" class="w-full h-full object-cover" />
                    <div v-if="selectedAvatar === avatar" class="absolute inset-0 bg-primary-600/20 flex items-center justify-center">
                      <Check class="w-5 h-5 md:w-6 md:h-6 text-primary-600" />
                    </div>
                  </button>
                </div>
              </div>

              <div>
                <label class="block text-sm font-medium text-secondary-700 dark:text-secondary-300 mb-1">
                  Username
                </label>
                <input
                  v-model="profileForm.username"
                  type="text"
                  class="input w-full"
                  :class="{ 'border-red-500': errors.username }"
                />
                <p v-if="errors.username" class="text-sm text-red-600 mt-1">{{ errors.username }}</p>
              </div>

              <div>
                <label class="block text-sm font-medium text-secondary-700 dark:text-secondary-300 mb-1">
                  Bio
                </label>
                <textarea
                  v-model="profileForm.bio"
                  rows="3"
                  class="input w-full resize-none"
                  placeholder="Tell us about yourself..."
                ></textarea>
              </div>

              <div class="flex flex-col sm:flex-row gap-3">
                <button
                  type="submit"
                  :disabled="updateProfileMutation.isPending.value"
                  class="btn btn-primary w-full sm:flex-1"
                >
                  {{ updateProfileMutation.isPending.value ? 'Saving...' : 'Save Changes' }}
                </button>
                <button
                  type="button"
                  @click="isEditingProfile = false"
                  class="btn btn-secondary w-full sm:flex-1"
                >
                  Cancel
                </button>
              </div>
            </form>
            
            <div v-else class="text-center md:text-left">
              <p v-if="authStore.user?.bio" class="text-secondary-700 dark:text-secondary-300">
                {{ authStore.user.bio }}
              </p>
              <p v-else class="text-secondary-500 italic">
                No bio yet. Click Edit Profile to add one!
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Stats -->
    <div class="grid grid-cols-1 sm:grid-cols-3 gap-4 mx-4 sm:mx-0">
      <div class="card text-center p-4">
        <div class="text-2xl font-bold text-primary-600">
          {{ myQuotesData?.pagination?.total ?? 0 }}
        </div>
        <div class="text-sm text-secondary-600">Quotes</div>
      </div>
      <div class="card text-center p-4">
        <div class="text-2xl font-bold text-primary-600">
          {{ bookmarksData?.pagination?.total ?? 0 }}
        </div>
        <div class="text-sm text-secondary-600">Bookmarks</div>
      </div>
      <div class="card text-center p-4">
        <div class="text-2xl font-bold text-primary-600">
          {{ myQuotesData?.totalLikes ?? 0 }}
        </div>
        <div class="text-sm text-secondary-600">Total Likes</div>
      </div>
    </div>

    <!-- Tabs -->
    <div class="border-b border-secondary-200 dark:border-secondary-800 mx-4 sm:mx-0">
      <nav class="flex space-x-4 sm:space-x-8 overflow-x-auto no-scrollbar">
        <button
          @click="activeTab = 'quotes'"
          :class="[
            'py-2 px-1 border-b-2 font-medium text-sm transition-colors whitespace-nowrap',
            activeTab === 'quotes'
              ? 'border-primary-500 text-primary-600'
              : 'border-transparent text-secondary-500 hover:text-secondary-700 hover:border-secondary-300'
          ]"
        >
          <div class="flex items-center space-x-2">
            <MessageCircle class="w-4 h-4" />
            <span>My Quotes</span>
          </div>
        </button>
        
        <button
          @click="activeTab = 'bookmarks'"
          :class="[
            'py-2 px-1 border-b-2 font-medium text-sm transition-colors whitespace-nowrap',
            activeTab === 'bookmarks'
              ? 'border-primary-500 text-primary-600'
              : 'border-transparent text-secondary-500 hover:text-secondary-700 hover:border-secondary-300'
          ]"
        >
          <div class="flex items-center space-x-2">
            <Bookmark class="w-4 h-4" />
            <span>Bookmarks</span>
          </div>
        </button>
      </nav>
    </div>

    <!-- Content -->
    <div class="px-4 sm:px-0">
      <div v-if="activeTab === 'quotes'" class="space-y-4">
        <div v-if="quotesLoading" class="flex justify-center py-12">
          <div class="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
        </div>
        
        <div v-else-if="myQuotesData?.quotes?.length > 0" class="columns-1 md:columns-2 gap-6 space-y-6">
          <QuoteCard 
            v-for="quote in myQuotesData.quotes" 
            :key="quote._id" 
            :quote="quote" 
          />
        </div>
        
        <div v-else class="text-center py-12">
          <MessageCircle class="w-16 h-16 text-secondary-300 mx-auto mb-4" />
          <h3 class="text-lg font-medium text-secondary-900 mb-2">
            No quotes yet
          </h3>
          <p class="text-secondary-600">
            Start sharing your thoughts with the community!
          </p>
        </div>
      </div>

      <div v-if="activeTab === 'bookmarks'" class="space-y-4">
        <div v-if="bookmarksLoading" class="flex justify-center py-12">
          <div class="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
        </div>
        
        <div v-else-if="bookmarksData?.quotes?.length > 0" class="columns-1 md:columns-2 gap-6 space-y-6">
          <QuoteCard 
            v-for="quote in bookmarksData.quotes" 
            :key="quote._id" 
            :quote="quote" 
          />
        </div>
        
        <div v-else class="text-center py-12">
          <Bookmark class="w-16 h-16 text-secondary-300 mx-auto mb-4" />
          <h3 class="text-lg font-medium text-secondary-900 mb-2">
            No bookmarks yet
          </h3>
          <p class="text-secondary-600">
            Save your favorite quotes to read them later!
          </p>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, reactive } from 'vue'
import { useQuery, useMutation } from '@tanstack/vue-query'
import { useAuthStore } from '../stores/auth.js'
import { useToast } from 'vue-toastification'
import api from '../services/api.js'
import QuoteCard from '../components/QuoteCard.vue'
import { 
  User, 
  Edit3, 
  Camera,
  Bookmark,
  MessageCircle,
  Calendar,
  Check
} from 'lucide-vue-next'

const authStore = useAuthStore()
const toast = useToast()

const predefinedAvatars = [
  // Men
  'https://api.dicebear.com/7.x/avataaars/svg?seed=George',
  'https://api.dicebear.com/7.x/avataaars/svg?seed=Oliver',
  'https://api.dicebear.com/7.x/avataaars/svg?seed=August',
  'https://api.dicebear.com/7.x/avataaars/svg?seed=Aditya',
  'https://api.dicebear.com/7.x/avataaars/svg?seed=Jude',
  
  // Women
  'https://api.dicebear.com/7.x/avataaars/svg?seed=Maya',
  'https://api.dicebear.com/7.x/avataaars/svg?seed=Luna',
  'https://api.dicebear.com/7.x/avataaars/svg?seed=Avery',
  'https://api.dicebear.com/7.x/avataaars/svg?seed=Zoe',
  'https://api.dicebear.com/7.x/avataaars/svg?seed=Bella'
]

const selectedAvatar = ref(authStore.user?.avatar || '')

const getImageUrl = (imagePath) => {
  if (!imagePath) return ''
  if (imagePath.startsWith('data:')) return imagePath
  if (imagePath.startsWith('http')) return imagePath
  const rootURL = api.defaults.baseURL.replace(/\/api$/, '')
  return `${rootURL}${imagePath}`
}

const activeTab = ref('quotes')
const isEditingProfile = ref(false)
const errors = reactive({})

const profileForm = reactive({
  username: '',
  bio: ''
})

const startEditing = () => {
  profileForm.username = authStore.user?.username || ''
  profileForm.bio = authStore.user?.bio || ''
  selectedAvatar.value = authStore.user?.avatar || ''
  isEditingProfile.value = true
}

const selectPredefinedAvatar = (url) => {
  selectedAvatar.value = url
}

// Get user's quotes
const { data: myQuotesData, isLoading: quotesLoading, isError: quotesError } = useQuery({
  queryKey: ['myQuotes'],
  queryFn: async () => {
    const response = await api.get('/quotes/my')
    return response.data
  },
  retry:1,
})

// Get user's bookmarks
const { data: bookmarksData, isLoading: bookmarksLoading } = useQuery({
  queryKey: ['myBookmarks'],
  queryFn: async () => {
    const response = await api.get('/bookmarks/my/quotes')
    return response.data
  },
  retry:1,
})

// Update profile mutation
const updateProfileMutation = useMutation({
  mutationFn: async (data) => {
    return await authStore.updateProfile(data)
  },
  onSuccess: (result) => {
    if (result.success) {
      isEditingProfile.value = false
      toast.success('Profile updated successfully!')
    } else {
      toast.error(result.error || 'Failed to update profile')
    }
  },
  onError: (error) => {
    toast.error(error.message || 'Failed to update profile')
  },
})

const handleProfileUpdate = () => {
  // Clear previous errors
  Object.keys(errors).forEach(key => delete errors[key])
  
  // Validate form
  if (!profileForm.username) {
    errors.username = 'Username is required'
    return
  }
  
  if (profileForm.username.length < 3) {
    errors.username = 'Username must be at least 3 characters'
    return
  }

  // Create final payload
  const payload = {
    ...profileForm,
    avatar: selectedAvatar.value
  }
  
  updateProfileMutation.mutate(payload)
}

const handleAvatarChange = (event) => {
  const file = event.target.files[0]
  if (!file) return
  
  const formData = new FormData()
  formData.append('avatar', file)
  formData.append('username', authStore.user.username)
  formData.append('bio', authStore.user.bio || '')
  
  updateProfileMutation.mutate(formData, {
    onSuccess: (result) => {
      if (result.success) {
        selectedAvatar.value = authStore.user?.avatar || ''
      }
    }
  })
}

const formatDate = (dateString) => {
  if (!dateString) return ''
  return new Date(dateString).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric'
  })
}
</script>
