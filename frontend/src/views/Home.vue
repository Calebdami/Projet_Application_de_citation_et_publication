<template>
  <div class="space-y-6">
    <!-- Header -->
    <div class="text-center px-4">
      <h1 class="text-3xl md:text-4xl lg:text-5xl font-bold text-secondary-900 dark:text-white mb-4">
        Discover Inspiring Quotes
      </h1>
      <p class="text-base md:text-lg text-secondary-600 dark:text-secondary-400 max-w-2xl mx-auto">
        Share your thoughts, get inspired, and connect with a community of quote lovers
      </p>
    </div>

    <!-- Search and Filters -->
    <div class="card p-4 md:p-6 mx-4 sm:mx-0">
      <form @submit.prevent="handleSearch" class="space-y-4">
        <div class="flex flex-col md:flex-row gap-3 md:gap-4">
          <div class="flex-1 relative">
            <Search class="absolute left-3 top-1/2 transform -translate-y-1/2 text-secondary-400 w-5 h-5" />
            <input
              v-model="searchTerm"
              type="text"
              placeholder="Search quotes, tags, or authors..."
              class="input pl-10 w-full"
            />
          </div>
          
          <div class="grid grid-cols-2 md:flex gap-2">
            <select v-model="sortBy" class="input w-full md:w-32">
              <option value="createdAt">Recent</option>
              <option value="likesCount">Popular</option>
            </select>
            
            <select v-model="filter" class="input w-full md:w-40">
              <option value="">All Tags</option>
              <option v-for="tag in availableTags" :key="tag" :value="tag">
                #{{ tag }}
              </option>
            </select>
          </div>
        </div>
      </form>
    </div>

    <!-- Quotes Grid -->
    <div class="px-4 sm:px-0">
      <div v-if="isLoading" class="flex justify-center py-12">
        <div class="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
      </div>
      
      <div v-else-if="quotes?.length > 0" class="columns-1 sm:columns-2 lg:columns-3 gap-6 space-y-6">
        <QuoteCard 
          v-for="quote in quotes" 
          :key="quote._id" 
          :quote="quote" 
        />
      </div>
      
      <div v-else class="text-center py-12">
        <div class="text-secondary-400 mb-4">
          <Search class="w-16 h-16 mx-auto" />
        </div>
        <h3 class="text-lg font-medium text-secondary-900 mb-2">
          No quotes found
        </h3>
        <p class="text-secondary-600">
          Try adjusting your search or filters to find what you're looking for.
        </p>
      </div>
    </div>

    <!-- Pagination -->
    <div v-if="pagination && pagination.pages > 1" class="flex justify-center space-x-2">
      <button 
        @click="changePage(pagination.page - 1)"
        :disabled="pagination.page <= 1"
        class="btn btn-secondary"
      >
        Previous
      </button>
      <span class="px-4 py-2 text-secondary-600">
        Page {{ pagination.page }} of {{ pagination.pages }}
      </span>
      <button 
        @click="changePage(pagination.page + 1)"
        :disabled="pagination.page >= pagination.pages"
        class="btn btn-secondary"
      >
        Next
      </button>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, watch } from 'vue'
import { useQuery, keepPreviousData } from '@tanstack/vue-query'
import { useToast } from 'vue-toastification'
import api from '../services/api.js'
import QuoteCard from '../components/QuoteCard.vue'
import { Search } from 'lucide-vue-next'

const toast = useToast()

const searchTerm = ref('')
const sortBy = ref('createdAt')
const filter = ref('')
const currentPage = ref(1)

const availableTags = [
  'Art', 'Faith', 'Friendship', 'Future', 'Happiness', 
  'Humor', 'Inspiration', 'Leadership', 'Life', 'Love', 
  'Motivation', 'Science', 'Success', 'Truth', 'Wisdom'
]

// Reactive query key
const queryKey = computed(() => [
  'quotes', 
  searchTerm.value, 
  sortBy.value, 
  filter.value, 
  currentPage.value
])

// Watch for changes in sortBy or filter to reset page and trigger re-fetch
watch([sortBy, filter], () => {
  currentPage.value = 1
})

// Fetch quotes
const { data: quotesData, isLoading, error } = useQuery({
  queryKey: queryKey,
  queryFn: async () => {
    const params = {
      page: currentPage.value,
      sortBy: sortBy.value
    }
    
    if (searchTerm.value) params.search = searchTerm.value
    if (filter.value) params.tags = filter.value
    
    const response = await api.get('/quotes', { params })
    return response.data
  },
  placeholderData: keepPreviousData,
})

const quotes = computed(() => quotesData.value?.quotes || [])
const pagination = computed(() => quotesData.value?.pagination)

// Watch for errors
watch(error, (newError) => {
  if (newError) {
    toast.error('Failed to load quotes')
  }
})

const handleSearch = () => {
  currentPage.value = 1
}

// Optional: Debounce search to improve performance
watch(searchTerm, () => {
  currentPage.value = 1
})

const changePage = (page) => {
  if (page >= 1 && pagination.value && page <= pagination.value.pages) {
    currentPage.value = page
  }
}
</script>