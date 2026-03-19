<template>
  <div class="p-10">
    <pre v-if="isLoading">Chargement en cours...</pre>
    <pre v-if="error">Erreur : {{ error.message }}</pre>
    <pre v-if="quote">{{ quote.text }}</pre>
    <div v-if="!isLoading && quote" class="max-w-4xl mx-auto space-y-6">
      <!-- Quote Card -->
      <div class="card">
        <div class="p-6">
          <!-- Quote Header -->
          <div class="flex items-center justify-between mb-6">
            <div class="flex items-center space-x-3">
              <div class="w-12 h-12 bg-primary-100 rounded-full flex items-center justify-center">
                <img
                  v-if="quote?.author?.avatar"
                  :src="getImageUrl(quote.author.avatar)"
                  :alt="quote.author?.username"
                  class="w-12 h-12 rounded-full object-cover"
                />
                <User v-else class="w-6 h-6 text-primary-600" />
              </div>
              <div>
                <h3 class="font-medium text-secondary-900">
                  {{ quote?.author?.username }}
                </h3>
                <p class="text-sm text-secondary-500 flex items-center space-x-1">
                  <Calendar class="w-3 h-3" />
                  <span>{{ formatDate(quote?.createdAt) }}</span>
                </p>
              </div>
            </div>
            
            <button class="btn-ghost p-2 rounded-full hover:bg-secondary-100">
              <MoreHorizontal class="w-5 h-5" />
            </button>
          </div>

          <!-- Quote Content -->
          <blockquote class="text-2xl text-secondary-800 leading-relaxed mb-6">
            "{{ quote?.text }}"
          </blockquote>
          
          <div v-if="quote?.image" class="mb-6">
            <img
              :src="getImageUrl(quote.image)"
              alt="Quote image"
              class="w-full rounded-lg object-cover max-h-96"
            />
          </div>
          
          <div v-if="quote?.tags && quote.tags.length > 0" class="flex flex-wrap gap-2 mb-6">
            <span
              v-for="(tag, index) in quote.tags"
              :key="index"
              class="px-3 py-1 bg-primary-100 text-primary-700 text-sm rounded-full"
            >
              #{{ tag }}
            </span>
          </div>

          <!-- Quote Actions -->
          <div class="flex items-center justify-between pt-4 border-t border-secondary-200">
            <div class="flex items-center space-x-4">
              <button
                @click.stop.prevent="handleLike"
                :disabled="likeMutation.isPending"
                :class="[
                  'flex items-center space-x-2 px-4 py-2 rounded-full transition-colors',
                  isLiked
                    ? 'text-red-600 bg-red-50 hover:bg-red-100'
                    : 'text-secondary-600 hover:bg-secondary-100'
                ]"
              >
                <Heart :class="['w-5 h-5', { 'fill-current': isLiked }]" />
                <span class="font-medium">{{ likesCount }}</span>
              </button>

              <div class="flex items-center space-x-2 px-4 py-2 rounded-full text-secondary-600">
                <MessageCircle class="w-5 h-5" />
                <span class="font-medium">{{ quote?.commentsCount }}</span>
              </div>

              <button
                @click="handleBookmark"
                :disabled="bookmarkMutation.isPending"
                :class="[
                  'flex items-center space-x-2 px-4 py-2 rounded-full transition-colors',
                  isBookmarked
                    ? 'text-primary-600 bg-primary-50 hover:bg-primary-100'
                    : 'text-secondary-600 hover:bg-secondary-100'
                ]"
              >
                <Bookmark :class="['w-5 h-5', { 'fill-current': isBookmarked }]" />
              </button>
            </div>

            <button
              @click="handleShare"
              class="flex items-center space-x-2 px-4 py-2 rounded-full text-secondary-600 hover:bg-secondary-100 transition-colors"
            >
              <Share2 class="w-5 h-5" />
            </button>
          </div>
        </div>
      </div>

      <!-- Comments Section -->
      <div class="card">
        <div class="p-6">
          <h2 class="text-xl font-semibold text-secondary-900 mb-6">
            Comments ({{ quote?.commentsCount }})
          </h2>

          <!-- Add Comment Form -->
          <form v-if="authStore.isAuthenticated" @submit.prevent="handleCommentSubmit" class="mb-6">
            <div class="flex space-x-3">
              <div class="w-10 h-10 bg-primary-100 rounded-full flex items-center justify-center flex-shrink-0">
                <img
                  v-if="authStore.user?.avatar"
                  :src="getImageUrl(authStore.user.avatar)"
                  :alt="authStore.user.username"
                  class="w-10 h-10 rounded-full object-cover"
                />
                <User v-else class="w-5 h-5 text-primary-600" />
              </div>
              <div class="flex-1">
                <textarea
                  v-model="commentForm.text"
                  rows="3"
                  :class="['input resize-none bg-white text-secondary-900', { 'border-red-500': commentErrors.text }]"
                  placeholder="Share your thoughts..."
                ></textarea>
                <p v-if="commentErrors.text" class="text-sm text-red-600 mt-1">{{ commentErrors.text }}</p>
                <div class="mt-2 flex justify-end">
                  <button
                    type="submit"
                    :disabled="commentMutation.isPending"
                    class="btn btn-primary flex items-center space-x-2"
                  >
                    <Send class="w-4 h-4" />
                    <span>{{ commentMutation.isPending ? 'Posting...' : 'Post' }}</span>
                  </button>
                </div>
              </div>
            </div>
          </form>

          <!-- Comments List -->
          <div class="space-y-4">
            <div v-if="commentsLoading" class="flex justify-center py-8">
              <div class="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-600"></div>
            </div>
            
            <div v-else-if="commentsData?.comments?.length > 0">
              <div v-for="comment in commentsData.comments" :key="comment._id" class="flex space-x-3">
                <div class="w-10 h-10 bg-primary-100 rounded-full flex items-center justify-center flex-shrink-0">
                  <img
                    v-if="comment.user.avatar"
                    :src="getImageUrl(comment.user.avatar)"
                    :alt="comment.user.username"
                    class="w-10 h-10 rounded-full object-cover"
                  />
                  <User v-else class="w-5 h-5 text-primary-600" />
                </div>
                <div class="flex-1">
                  <div class="bg-secondary-50 rounded-lg p-4">
                    <div class="flex items-center justify-between mb-2">
                      <h4 class="font-medium text-secondary-900">
                        {{ comment.user.username }}
                      </h4>
                      <div class="flex items-center space-x-2">
                        <span class="text-sm text-secondary-500">
                          {{ formatDate(comment.createdAt) }}
                        </span>
                        <button
                          v-if="authStore.isAuthenticated && (comment.user._id === authStore.user._id || authStore.user.role === 'admin')"
                          @click="handleDeleteComment(comment._id)"
                          :disabled="deleteCommentMutation.isPending"
                          class="text-red-500 hover:text-red-700"
                        >
                          <Trash2 class="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                    <p class="text-secondary-700">{{ comment.text }}</p>
                  </div>
                </div>
              </div>
            </div>
            
            <div v-else class="text-center py-8">
              <MessageCircle class="w-12 h-12 text-secondary-300 mx-auto mb-3" />
              <p class="text-secondary-600">
                No comments yet. Be the first to share your thoughts!
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted, watch } from 'vue'
import { useRoute } from 'vue-router'
import { useQuery, useMutation, useQueryClient } from '@tanstack/vue-query'
import { useAuthStore } from '../stores/auth.js'
import { useToast } from 'vue-toastification'
import api from '../services/api.js'
import { 
  Heart, 
  MessageCircle, 
  Bookmark, 
  Share2, 
  Send,
  User,
  Calendar,
  MoreHorizontal,
  Trash2
} from 'lucide-vue-next'

const route = useRoute()
const authStore = useAuthStore()
const toast = useToast()
const queryClient = useQueryClient()

const getImageUrl = (imagePath) => {
  if (!imagePath) return ''
  if (imagePath.startsWith('data:')) return imagePath
  if (imagePath.startsWith('http')) return imagePath
  const rootURL = api.defaults.baseURL.replace(/\/api$/, '')
  return `${rootURL}${imagePath}`
}

const isLiked = ref(false)
const isBookmarked = ref(false)
const likesCount = ref(0)

// Fetch status function
const fetchStatus = async () => {
  if (authStore.isAuthenticated && route.params.id) {
    try {
      const [likeRes, bookmarkRes] = await Promise.all([
        api.get(`/likes/quote/${route.params.id}/status`),
        api.get(`/bookmarks/quote/${route.params.id}/status`)
      ])
      isLiked.value = likeRes.data.isLiked
      isBookmarked.value = bookmarkRes.data.isBookmarked
    } catch (err) {
      console.error('Error fetching status:', err)
    }
  }
}

// Fetch initial status and watch for changes
onMounted(fetchStatus)
watch(() => route.params.id, fetchStatus)
watch(() => authStore.isAuthenticated, (val) => {
  if (val) fetchStatus()
})
const commentForm = reactive({
  text: ''
})

const commentErrors = reactive({})

// Get quote details
const { data: quote, isLoading, error } = useQuery({
  queryKey: ['quote', route.params.id],
  queryFn: async () => {
    const response = await api.get(`/quotes/${route.params.id}`)
    likesCount.value = response.data.quote.likesCount
    return response.data.quote
  }
})

watch(() => quote.value?.likesCount, (newCount) => {
  if (newCount !== undefined) likesCount.value = newCount
})

// Get comments
const { data: commentsData, isLoading: commentsLoading } = useQuery({
  queryKey: ['comments', route.params.id],
  queryFn: async () => {
    const response = await api.get(`/comments/quote/${route.params.id}`)
    return response.data
  }
})

// Like mutation
const likeMutation = useMutation({
  mutationFn: async (shouldLike) => {
    if (shouldLike) {
      const response = await api.post(`/likes/quote/${route.params.id}`)
      return response.data
    } else {
      const response = await api.delete(`/likes/quote/${route.params.id}`)
      return response.data
    }
  },
  onSuccess: (data) => {
    isLiked.value = data.isLiked
    likesCount.value = data.likesCount
  },
  onError: (error) => {
    console.error('Like error:', error)
    toast.error('Failed to update like')
  },
})

// Bookmark mutation
const bookmarkMutation = useMutation({
  mutationFn: async () => {
    if (isBookmarked.value) {
      await api.delete(`/bookmarks/quote/${route.params.id}`)
      return false
    } else {
      await api.post(`/bookmarks/quote/${route.params.id}`)
      return true
    }
  },
  onSuccess: (newBookmarkedState) => {
    isBookmarked.value = newBookmarkedState
  },
  onError: () => {
    toast.error('Failed to update bookmark')
  },
})

// Add comment mutation
const commentMutation = useMutation({
  mutationFn: async (data) => {
    const response = await api.post(`/comments/quote/${route.params.id}`, data)
    return response.data
  },
  onSuccess: () => {
    commentForm.text = ''
    toast.success('Comment added!')
    queryClient.invalidateQueries({ queryKey: ['comments', route.params.id] })
    queryClient.invalidateQueries({ queryKey: ['quote', route.params.id] })
  },
  onError: () => {
    toast.error('Failed to add comment')
  },
})

// Delete comment mutation
const deleteCommentMutation = useMutation({
  mutationFn: async (commentId) => {
    await api.delete(`/comments/${commentId}`)
  },
  onSuccess: () => {
    toast.success('Comment deleted!')
    queryClient.invalidateQueries({ queryKey: ['comments', route.params.id] })
    queryClient.invalidateQueries({ queryKey: ['quote', route.params.id] })
  },
  onError: () => {
    toast.error('Failed to delete comment')
  },
})

const handleLike = () => {
  if (!authStore.isAuthenticated) {
    toast.error('Please login to like quotes')
    return
  }
  
  // 1. Capture current state for rollback
  const previousIsLiked = isLiked.value
  const previousLikesCount = likesCount.value
  
  // 2. Calculate desired state
  const shouldLike = !previousIsLiked
  
  // 3. Optimistic update
  isLiked.value = shouldLike
  likesCount.value = shouldLike ? previousLikesCount + 1 : previousLikesCount - 1
  
  // 4. Trigger mutation with intent
  likeMutation.mutate(shouldLike, {
    onError: () => {
      // Rollback on error
      isLiked.value = previousIsLiked
      likesCount.value = previousLikesCount
    }
  })
}

const handleBookmark = () => {
  if (!authStore.isAuthenticated) {
    toast.error('Please login to bookmark quotes')
    return
  }
  bookmarkMutation.mutate()
}

const handleShare = () => {
  if (navigator.share) {
    navigator.share({
      title: 'Check out this quote',
      text: quote.value?.text,
      url: window.location.href,
    })
  } else {
    navigator.clipboard.writeText(window.location.href)
    toast.success('Link copied to clipboard!')
  }
}

const handleCommentSubmit = () => {
  // Clear previous errors
  Object.keys(commentErrors).forEach(key => delete commentErrors[key])
  
  if (!commentForm.text.trim()) {
    commentErrors.text = 'Comment text is required'
    return
  }
  
  commentMutation.mutate(commentForm)
}

const handleDeleteComment = (commentId) => {
  if (window.confirm('Are you sure you want to delete this comment?')) {
    deleteCommentMutation.mutate(commentId)
  }
}

const formatDate = (dateString) => {
  if (!dateString) return 'Just now';
  const date = new Date(dateString);
  const now = new Date();
  const diffInSeconds = Math.floor((now - date) / 1000);

  if (diffInSeconds < 60) {
    return 'Just now';
  }

  const diffInMinutes = Math.floor(diffInSeconds / 60);
  if (diffInMinutes < 60) {
    return `${diffInMinutes}m ago`;
  }

  const diffInHours = Math.floor(diffInMinutes / 60);
  if (diffInHours < 24) {
    return `${diffInHours}h ago`;
  }

  const diffInDays = Math.floor(diffInHours / 24);
  if (diffInDays < 7) {
    return `${diffInDays}d ago`;
  }

  if (diffInDays < 30) {
    const weeks = Math.floor(diffInDays / 7);
    return `${weeks}w ago`;
  }

  if (diffInDays < 365) {
    const months = Math.floor(diffInDays / 30);
    return `${months}mo ago`;
  }

  const years = Math.floor(diffInDays / 365);
  return `${years}y ago`;
}
</script>
