<template>
  <div class="card hover:shadow-md transition-shadow duration-200 flex flex-col break-inside-avoid mb-6">
    <!-- Quote Header -->
    <div class="card-header">
      <div class="flex items-center justify-between">
        <div class="flex items-center space-x-3">
          <div 
            @click.stop="openUserProfile"
            class="w-10 h-10 bg-primary-100 dark:bg-primary-900/30 rounded-full flex items-center justify-center cursor-pointer transition-transform hover:scale-105"
          >
            <img
              v-if="quote.author?.avatar"
              :src="getImageUrl(quote.author.avatar)"
              :alt="quote.author?.username"
              class="w-10 h-10 rounded-full object-cover"
            />
            <User v-else class="w-5 h-5 text-primary-600 dark:text-primary-400" />
          </div>
          <div @click.stop="openUserProfile" class="cursor-pointer group">
            <h3 class="font-medium text-secondary-900 dark:text-white group-hover:text-primary-600 dark:group-hover:text-primary-400 transition-colors">
              {{ quote.author?.username || 'Anonymous' }}
            </h3>
            <p class="text-sm text-secondary-500 dark:text-secondary-400 flex items-center space-x-1 group-hover:text-primary-500/80 dark:group-hover:text-primary-400/80 transition-colors">
              <Calendar class="w-3 h-3" />
              <span>{{ formatDate(quote.createdAt) }}</span>
            </p>
          </div>
        </div>
        
        <div class="relative" ref="dropdownRef">
          <button 
            @click.stop="showDropdown = !showDropdown" 
            class="btn-ghost p-2 rounded-full hover:bg-secondary-100 dark:hover:bg-secondary-800"
            v-if="canManage"
          >
            <MoreHorizontal class="w-5 h-5" />
          </button>

          <div 
            v-if="showDropdown" 
            class="absolute right-0 mt-2 w-48 bg-white dark:bg-secondary-800 rounded-lg shadow-xl border border-secondary-100 dark:border-secondary-700 z-50 py-1"
          >
            <button 
              v-if="isOwnerOnly"
              @click="startEditing"
              class="w-full text-left px-4 py-2 text-sm text-secondary-700 dark:text-secondary-300 hover:bg-secondary-50 dark:hover:bg-secondary-700 flex items-center space-x-2"
            >
              <Edit3 class="w-4 h-4" />
              <span>Edit Quote</span>
            </button>
            <button 
              @click="handleDelete"
              class="w-full text-left px-4 py-2 text-sm text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20 flex items-center space-x-2"
            >
              <Trash2 class="w-4 h-4" />
              <span>Delete Quote</span>
            </button>
          </div>
        </div>
      </div>
    </div>

    <!-- Quote Content -->
    <div class="card-body">
      <div v-if="isEditing" class="space-y-4">
        <div>
          <textarea
            v-model="editForm.text"
            rows="3"
            class="input resize-none w-full bg-white dark:bg-secondary-800 text-secondary-900 dark:text-secondary-100"
            placeholder="Edit your quote..."
          ></textarea>
        </div>

        <!-- Edit Image -->
        <div class="relative">
          <div v-if="imagePreview" class="relative">
            <img
              :src="imagePreview"
              alt="Preview"
              class="w-full rounded-lg object-cover max-h-64"
            />
            <button
              @click="removeImage"
              class="absolute top-2 right-2 p-1 bg-red-500 text-white rounded-full hover:bg-red-600"
            >
              <X class="w-4 h-4" />
            </button>
          </div>
          <div v-else class="border-2 border-dashed border-secondary-300 dark:border-secondary-700 rounded-lg p-4 text-center">
            <label class="cursor-pointer flex flex-col items-center">
              <ImageIcon class="w-8 h-8 text-secondary-400 mb-2" />
              <span class="text-sm text-primary-600 dark:text-primary-400 font-medium">Change image</span>
              <input
                type="file"
                accept="image/*"
                @change="handleImageUpload"
                class="hidden"
              />
            </label>
          </div>
        </div>

        <!-- Edit Tags -->
        <div class="flex flex-wrap gap-1.5">
          <button
            v-for="tag in availableTags"
            :key="tag"
            type="button"
            @click="toggleTag(tag)"
            :disabled="!editForm.tags.includes(tag) && editForm.tags.length >= 5"
            :class="[
              'px-2 py-1 rounded-full text-[10px] font-medium transition-all border',
              editForm.tags.includes(tag)
                ? 'bg-primary-600 text-white border-primary-600'
                : 'bg-white dark:bg-secondary-800 text-secondary-600 dark:text-secondary-400 border-secondary-200 dark:border-secondary-700 hover:border-primary-400 disabled:opacity-40'
            ]"
          >
            #{{ tag }}
          </button>
        </div>

        <div class="flex justify-end space-x-2 pt-2 border-t border-secondary-100 dark:border-secondary-700">
          <button 
            @click="cancelEditing"
            class="px-3 py-1 text-sm text-secondary-600 dark:text-secondary-400 hover:text-secondary-800 dark:hover:text-white"
          >
            Cancel
          </button>
          <button 
            @click="handleUpdate"
            :disabled="updateMutation.isPending.value"
            class="btn btn-primary px-4 py-1 text-sm flex items-center space-x-1"
          >
            <Check v-if="!updateMutation.isPending.value" class="w-4 h-4" />
            <div v-else class="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
            <span>{{ updateMutation.isPending.value ? 'Saving...' : 'Save' }}</span>
          </button>
        </div>
      </div>

      <div v-else>
        <div class="relative">
          <blockquote class="text-lg text-secondary-800 dark:text-secondary-200 leading-relaxed mb-2">
            "{{ isExpanded || quote.text.length <= 150 ? quote.text : quote.text.substring(0, 150) + '...' }}"
          </blockquote>
          
          <button 
            v-if="quote.text.length > 150"
            @click="isExpanded = !isExpanded"
            class="text-xs font-bold text-primary-600 dark:text-primary-400 hover:text-primary-700 dark:hover:text-primary-300 transition-colors mb-4 block"
          >
            {{ isExpanded ? 'Show less' : 'Read more' }}
          </button>
        </div>
        
        <div v-if="quote.image" class="mb-4">
          <img
            :src="getImageUrl(quote.image)"
            alt="Quote image"
            class="w-full rounded-lg object-cover max-h-64"
          />
        </div>
        
        <div v-if="quote.tags && quote.tags.length > 0" class="flex flex-wrap gap-2 mb-4">
          <span
            v-for="(tag, index) in quote.tags"
            :key="index"
            class="px-2 py-1 bg-primary-100 dark:bg-primary-900/30 text-primary-700 dark:text-primary-300 text-xs rounded-full"
          >
            #{{ tag }}
          </span>
        </div>
      </div>
    </div>

    <!-- Quote Actions -->
    <div class="card-footer">
      <div class="flex items-center justify-between">
        <div class="flex items-center space-x-4">
          <button
            type="button"
            @click.stop.prevent="handleLike" 
            :disabled="likeMutation.isPending.value"
            :class="[
              'flex items-center space-x-1 px-3 py-1 rounded-full transition-colors',
              isLiked
                ? 'text-red-600 bg-red-50 dark:bg-red-900/20 hover:bg-red-100 dark:hover:bg-red-900/30'
                : 'text-secondary-600 dark:text-secondary-400 hover:bg-secondary-100 dark:hover:bg-secondary-700'
            ]"
          >
            <Heart :class="['w-4 h-4', { 'fill-current': isLiked }]" />
            <span class="text-sm font-medium">{{ likesCount }}</span>
          </button>

          <button
            type="button"
            @click.stop.prevent="toggleComment"
            class="flex items-center space-x-1 px-3 py-1 rounded-full text-secondary-600 dark:text-secondary-400 hover:bg-secondary-100 dark:hover:bg-secondary-700 transition-colors"
          >
            <MessageCircle class="w-4 h-4" />
            <span class="text-sm font-medium">{{ quote.commentsCount || 0 }}</span>
          </button>

          <button
            @click="handleBookmark"
            :disabled="bookmarkMutation.isPending.value"
            :class="[
              'flex items-center space-x-1 px-3 py-1 rounded-full transition-colors',
              isBookmarked
                ? 'text-primary-600 bg-primary-50 dark:bg-primary-900/20 hover:bg-primary-100 dark:hover:bg-primary-900/30'
                : 'text-secondary-600 dark:text-secondary-400 hover:bg-secondary-100 dark:hover:bg-secondary-700'
            ]"
          >
            <Bookmark :class="['w-4 h-4', { 'fill-current': isBookmarked }]" />
          </button>
        </div>

        <button
          @click="handleShare"
          class="flex items-center space-x-1 px-3 py-1 rounded-full text-secondary-600 dark:text-secondary-400 hover:bg-secondary-100 dark:hover:bg-secondary-700 transition-colors"
        >
          <Share2 class="w-4 h-4" />
        </button>
      </div>
    </div>

    <!-- Inline Comment Form & Comments List -->
    <div v-if="isCommenting" class="border-t border-secondary-100 dark:border-secondary-700 bg-secondary-50 dark:bg-secondary-900/50 flex flex-col max-h-[400px]">
      <!-- Comments List (Scrollable) -->
      <div class="flex-1 overflow-y-auto p-4 space-y-3 custom-scrollbar">
        <div v-if="commentsLoading" class="flex justify-center py-4">
          <div class="animate-spin rounded-full h-5 w-5 border-b-2 border-primary-600"></div>
        </div>
        
        <div v-else-if="commentsData?.comments?.length > 0" class="space-y-3">
          <div v-for="comment in commentsData.comments" :key="comment._id" class="flex space-x-2">
            <div class="w-8 h-8 bg-primary-100 dark:bg-primary-900/30 rounded-full flex items-center justify-center flex-shrink-0">
              <img
                v-if="comment.user?.avatar"
                :src="getImageUrl(comment.user.avatar)"
                :alt="comment.user?.username"
                class="w-8 h-8 rounded-full object-cover"
              />
              <User v-else class="w-4 h-4 text-primary-600 dark:text-primary-400" />
            </div>
            <div class="flex-1 min-w-0">
              <div class="bg-white dark:bg-secondary-800 rounded-lg p-2 shadow-sm">
                <div class="flex items-center justify-between mb-1">
                  <h4 class="text-xs font-bold text-secondary-900 dark:text-white truncate">
                    {{ comment.user?.username }}
                  </h4>
                  <div class="flex items-center space-x-2">
                    <span class="text-[10px] text-secondary-500 dark:text-secondary-400">
                      {{ formatDate(comment.createdAt) }}
                    </span>
                    <button
                      v-if="authStore.isAuthenticated && (comment.user?._id === authStore.user?.id || authStore.user?.role === 'admin')"
                      @click.stop="handleDeleteComment(comment._id)"
                      class="text-red-400 hover:text-red-600"
                    >
                      <Trash2 class="w-3 h-3" />
                    </button>
                  </div>
                </div>
                <p class="text-sm text-secondary-700 dark:text-secondary-300 break-words">{{ comment.text }}</p>
              </div>
            </div>
          </div>
        </div>
        
        <div v-else class="text-center py-4 text-secondary-500 dark:text-secondary-400 text-sm">
          No comments yet.
        </div>
      </div>

      <!-- Sticky Comment Input (Bottom) -->
      <div class="p-3 border-t border-secondary-100 dark:border-secondary-700 bg-white dark:bg-secondary-800 sticky bottom-0">
        <div class="flex space-x-2">
          <div class="w-8 h-8 bg-primary-100 dark:bg-primary-900/30 rounded-full flex items-center justify-center flex-shrink-0">
            <img
              v-if="authStore.user?.avatar"
              :src="getImageUrl(authStore.user.avatar)"
              :alt="authStore.user.username"
              class="w-8 h-8 rounded-full object-cover"
            />
            <User v-else class="w-4 h-4 text-primary-600 dark:text-primary-400" />
          </div>
          <div class="flex-1">
            <textarea
              v-model="commentText"
              rows="1"
              class="input text-sm resize-none py-1.5 px-3 min-h-[38px] max-h-[100px] bg-white dark:bg-secondary-800 text-secondary-900 dark:text-secondary-100"
              placeholder="Write a comment..."
              ref="commentInput"
              @click.stop
              @keydown.enter.exact.prevent="handleCommentSubmit"
            ></textarea>
            <div class="flex justify-end space-x-2 mt-2">
              <button
                @click.stop="isCommenting = false"
                class="text-xs text-secondary-500 dark:text-secondary-400 hover:text-secondary-700 dark:hover:text-white"
              >
                Cancel
              </button>
              <button
                @click.stop="handleCommentSubmit"
                :disabled="commentMutation.isPending.value || !commentText.trim()"
                class="btn btn-primary px-3 py-1 text-xs flex items-center space-x-1"
              >
                <Send class="w-3 h-3" />
                <span>Post</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Confirmation Modal -->
    <ConfirmModal
      :show="showDeleteConfirm"
      title="Delete Quote"
      message="Are you sure you want to delete this quote? This action cannot be undone."
      confirm-text="Delete"
      type="danger"
      icon-name="delete"
      @confirm="confirmDelete"
      @cancel="showDeleteConfirm = false"
    />

    <!-- User Profile Modal -->
    <UserProfileModal
      :show="showProfileModal"
      :user-profile="userProfile"
      @close="showProfileModal = false"
    />
  </div>
</template>

<style scoped>
.custom-scrollbar::-webkit-scrollbar {
  width: 4px;
}
.custom-scrollbar::-webkit-scrollbar-track {
  background: transparent;
}
.custom-scrollbar::-webkit-scrollbar-thumb {
  background: #e2e8f0;
  border-radius: 10px;
}
.custom-scrollbar::-webkit-scrollbar-thumb:hover {
  background: #cbd5e1;
}
</style>

<script setup>
import { ref, reactive, computed, watch, onMounted, onUnmounted } from 'vue'
import { useQuery, useMutation, useQueryClient } from '@tanstack/vue-query'
import { useAuthStore } from '../stores/auth.js'
import { useToast } from 'vue-toastification'
import api from '../services/api.js'
import ConfirmModal from './ConfirmModal.vue'
import UserProfileModal from './UserProfileModal.vue'
import { 
  Heart, 
  MessageCircle, 
  Bookmark, 
  Trash2,
  Share2, 
  MoreHorizontal,
  User,
  Calendar,
  Send,
  X,
  Edit3,
  Check,
  ImageIcon
} from 'lucide-vue-next'

const props = defineProps({
  quote: {
    type: Object,
    required: true
  }
})
const authStore = useAuthStore()
const queryClient = useQueryClient()
const toast = useToast()
const dropdownRef = ref(null);
const showDropdown = ref(false);
const isCommenting = ref(false)
const commentText = ref('')
const commentInput = ref(null)
const isLiked = ref(false)
const isBookmarked = ref(false)
const likesCount = ref(props.quote.likesCount || 0)

// Confirmation Modal State
const showDeleteConfirm = ref(false)

// Expansion state
const isExpanded = ref(false)

// Editing state
const isEditing = ref(false)
const editForm = reactive({
  text: props.quote.text,
  tags: [...(props.quote.tags || [])],
  image: props.quote.image
})
const imagePreview = ref('')
const availableTags = [
  'Art', 'Faith', 'Friendship', 'Future', 'Happiness', 
  'Humor', 'Inspiration', 'Leadership', 'Life', 'Love', 
  'Motivation', 'Science', 'Success', 'Truth', 'Wisdom'
]

const getImageUrl = (imagePath) => {
  if (!imagePath) return ''
  if (imagePath.startsWith('data:')) return imagePath
  if (imagePath.startsWith('http')) return imagePath
  const rootURL = api.defaults.baseURL.replace(/\/api$/, '')
  return `${rootURL}${imagePath}`
}

const canManage = computed(() => {
  if (!authStore.isAuthenticated || !authStore.user) return false
  
  // Récupérer l'ID de l'auteur qu'il soit peuplé ou non
  const quoteAuthorId = props.quote.author?._id || props.quote.author;
  // Récupérer l'ID de l'utilisateur (vérifie si ton store utilise .id ou ._id)
  const currentUserId = authStore.user.id || authStore.user._id;

  const isOwner = String(quoteAuthorId) === String(currentUserId);
  const isAdmin = authStore.user.role === 'admin';

  return isOwner || isAdmin;
})

const isOwnerOnly = computed(() => {
  if (!authStore.isAuthenticated || !authStore.user) return false
  const quoteAuthorId = props.quote.author?._id || props.quote.author;
  const currentUserId = authStore.user.id || authStore.user._id;
  
  return String(quoteAuthorId) === String(currentUserId);
})

const startEditing = () => {
  isEditing.value = true
  showDropdown.value = false
  editForm.text = props.quote.text
  editForm.tags = [...(props.quote.tags || [])]
  editForm.image = props.quote.image
  imagePreview.value = getImageUrl(props.quote.image)
}

const cancelEditing = () => {
  isEditing.value = false
  imagePreview.value = ''
}

const toggleTag = (tag) => {
  const index = editForm.tags.indexOf(tag)
  if (index > -1) {
    editForm.tags.splice(index, 1)
  } else if (editForm.tags.length < 5) {
    editForm.tags.push(tag)
  }
}

const handleImageUpload = (event) => {
  const file = event.target.files[0]
  if (file) {
    const reader = new FileReader()
    reader.onloadend = () => {
      imagePreview.value = reader.result
      editForm.image = reader.result
    }
    reader.readAsDataURL(file)
  }
}

const removeImage = () => {
  imagePreview.value = ''
  editForm.image = ''
}

// Update quote mutation
const updateMutation = useMutation({
  mutationFn: async (payload) => {
    const response = await api.put(`/quotes/${props.quote._id}`, payload)
    return response.data
  },
  onSuccess: () => {
    isEditing.value = false
    toast.success('Quote updated successfully!')
    queryClient.invalidateQueries({ queryKey: ['quotes'] })
    queryClient.invalidateQueries({ queryKey: ['myQuotes'] })
  },
  onError: (error) => {
    const message = error.response?.data?.message || 'Failed to update quote'
    toast.error(message)
  }
})

const handleUpdate = () => {
  if (!editForm.text.trim()) {
    toast.error('Quote text is required')
    return
  }
  
  updateMutation.mutate({
    text: editForm.text,
    tags: editForm.tags,
    image: editForm.image
  })
}

const handleDelete = () => {
  showDeleteConfirm.value = true
  showDropdown.value = false
}

const confirmDelete = async () => {
  try {
    await api.delete(`/quotes/${props.quote._id}`,{
      headers: {
        Authorization: `Bearer ${authStore.token}`
      }
    });
    toast.success('Quote deleted')
    queryClient.invalidateQueries(['quotes'])
  } catch (err) {
    toast.error('Failed to delete quote')
  } finally {
    showDeleteConfirm.value = false
  }
}

const toggleComment = () => {
  if (!authStore.isAuthenticated) {
    toast.error('Please login to comment')
    return
  }
  isCommenting.value = !isCommenting.value
  if (isCommenting.value) {
    setTimeout(() => commentInput.value?.focus(), 100)
  }
}
// Get comments for this quote
const { data: commentsData, isLoading: commentsLoading } = useQuery({
  queryKey: ['comments', props.quote._id],
  queryFn: async () => {
    const response = await api.get(`/comments/quote/${props.quote._id}`)
    return response.data
  },
  enabled: computed(() => isCommenting.value)
})

const commentMutation = useMutation({
  mutationFn: async (text) => {
    const response = await api.post(`/comments/quote/${props.quote._id}`, { text })
    return response.data
  },
  onSuccess: () => {
    commentText.value = ''
    toast.success('Comment added!')
    queryClient.invalidateQueries({ queryKey: ['comments', props.quote._id] })
    queryClient.invalidateQueries({ queryKey: ['quotes'] })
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
    queryClient.invalidateQueries({ queryKey: ['comments', props.quote._id] })
    queryClient.invalidateQueries({ queryKey: ['quotes'] })
  },
  onError: () => {
    toast.error('Failed to delete comment')
  },
})

const handleCommentSubmit = () => {
  if (!commentText.value.trim()) return
  commentMutation.mutate(commentText.value)
}

const handleDeleteComment = (commentId) => {
  if (window.confirm('Are you sure you want to delete this comment?')) {
    deleteCommentMutation.mutate(commentId)
  }
}

const closeOnOutsideClick = (e) => {
  // On ne ferme que si le menu est ouvert ET que le clic est en dehors du bouton/menu
  if (showDropdown.value && dropdownRef.value && !dropdownRef.value.contains(e.target)) {
    showDropdown.value = false
  }
}

// Fetch status function
const fetchStatus = async () => {
  if (authStore.isAuthenticated && props.quote?._id) {
    try {
      const [likeRes, bookmarkRes] = await Promise.all([
        api.get(`/likes/quote/${props.quote._id}/status`),
        api.get(`/bookmarks/quote/${props.quote._id}/status`)
      ])
      isLiked.value = likeRes.data.isLiked
      isBookmarked.value = bookmarkRes.data.isBookmarked
      likesCount.value = props.quote.likesCount || 0
    } catch (err) {
      console.error('Error fetching status:', err)
    }
  }
}

// Fetch initial status and watch for changes
onMounted(fetchStatus)
watch(() => props.quote._id, fetchStatus)
watch(() => authStore.isAuthenticated, (val) => {
  if (val) fetchStatus()
})
watch(() => props.quote.likesCount, (newCount) => {
  likesCount.value = newCount || 0
})

// Like mutation
const likeMutation = useMutation({
  mutationFn: async (shouldLike) => {
    if (shouldLike) {
      const response = await api.post(`/likes/quote/${props.quote._id}`)
      return response.data
    } else {
      const response = await api.delete(`/likes/quote/${props.quote._id}`)
      return response.data
    }
  },
  onSuccess: (data) => {
    isLiked.value = data.isLiked
    likesCount.value = data.likesCount
    queryClient.invalidateQueries({ queryKey: ['quotes'] })
  },
  onError: (error) => {
    console.error('Like error:', error)
    toast.error('Failed to update like')
  },
})

// Bookmark mutation
const bookmarkMutation = useMutation({
  mutationFn: async (shouldBookmark) => {
    if (shouldBookmark) {
      await api.post(`/bookmarks/quote/${props.quote._id}`)
      return true
    } else {
      await api.delete(`/bookmarks/quote/${props.quote._id}`)
      return false
    }
  },
  onSuccess: (newStatus) => {
    isBookmarked.value = newStatus
    // Invalide les requêtes pour mettre à jour l'UI partout
    queryClient.invalidateQueries({ queryKey: ['quotes'] })
    queryClient.invalidateQueries({ queryKey: ['myBookmarks'] })
    toast.success(newStatus ? 'Added to bookmarks' : 'Removed from bookmarks')
  },
  onError: (error) => {
    console.error('Bookmark error:', error)
    toast.error('Failed to update bookmark')
  },
})

const handleLike = () => {
  if (!authStore.isAuthenticated) {
    toast.error('Please login to like quotes')
    return
  }
  
  const previousIsLiked = isLiked.value
  const previousLikesCount = likesCount.value
  const shouldLike = !previousIsLiked
  
  isLiked.value = shouldLike
  likesCount.value = shouldLike ? previousLikesCount + 1 : previousLikesCount - 1
  
  likeMutation.mutate(shouldLike, {
    onError: () => {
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
  
  const previousIsBookmarked = isBookmarked.value
  const shouldBookmark = !previousIsBookmarked
  
  isBookmarked.value = shouldBookmark
  
  bookmarkMutation.mutate(shouldBookmark, {
    onError: () => {
      isBookmarked.value = previousIsBookmarked
    }
  })
}

const handleShare = () => {
  if (navigator.share) {
    navigator.share({
      title: 'Check out this quote',
      text: props.quote.text,
      url: window.location.origin + `/quote/${props.quote._id}`,
    })
  } else {
    navigator.clipboard.writeText(window.location.origin + `/quote/${props.quote._id}`)
    toast.success('Link copied to clipboard!')
  }
}

const showProfileModal = ref(false)
const userProfile = ref(null)

const openUserProfile = async () => {
  const authorId = props.quote.author?._id || props.quote.author
  if (!authorId) return

  try {
    const response = await api.get(`/auth/user/${authorId}`)
    userProfile.value = response.data
    showProfileModal.value = true
  } catch (error) {
    console.error('Error fetching user profile:', error)
    toast.error('Failed to load user profile')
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
