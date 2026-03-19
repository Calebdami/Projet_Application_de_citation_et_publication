<template>
  <div class="space-y-6">
    <!-- Header -->
    <div class="text-center px-4">
      <h1 class="text-3xl md:text-4xl lg:text-5xl font-bold text-secondary-900 dark:text-white mb-4">
        Explorer les Citations
      </h1>
      <p class="text-base md:text-lg text-secondary-600 dark:text-secondary-400 max-w-2xl mx-auto">
        Découvrez les pensées les plus inspirantes de la communauté
      </p>
    </div>

    <!-- Search and Filters -->
    <div class="card p-4 md:p-6 mx-4 sm:mx-0">
      <div class="flex flex-col md:flex-row gap-3 md:gap-4">
        <div class="flex-1 relative">
          <Search class="absolute left-3 top-1/2 transform -translate-y-1/2 text-secondary-400 w-5 h-5" />
          <input
            v-model="searchTerm"
            type="text"
            placeholder="Rechercher une citation, un tag ou un auteur..."
            class="input pl-10 w-full"
          />
        </div>
        
        <div class="grid grid-cols-2 md:flex gap-2">
          <select v-model="sortBy" class="input w-full md:w-32">
            <option value="createdAt">Récents</option>
            <option value="likesCount">Populaires</option>
          </select>
          
          <select v-model="filter" class="input w-full md:w-40">
            <option value="">Tous les Tags</option>
            <option v-for="tag in availableTags" :key="tag" :value="tag">
              #{{ tag }}
            </option>
          </select>
        </div>
      </div>
    </div>

    <!-- Quotes Grid -->
    <div class="px-4 sm:px-0">
      <div v-if="isLoading" class="flex justify-center py-12">
        <div class="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
      </div>
      
      <div v-else-if="quotesData?.quotes?.length > 0" class="columns-1 sm:columns-2 lg:columns-3 gap-6 space-y-6">
        <QuoteCard 
          v-for="quote in quotesData.quotes" 
          :key="quote._id" 
          :quote="quote" 
        />
      </div>
      
      <div v-else-if="!isLoading" class="text-center py-12">
        <div class="text-secondary-400 mb-4">
          <Search class="w-16 h-16 mx-auto" />
        </div>
        <h3 class="text-lg font-medium text-secondary-900 mb-2">
          Aucune citation trouvée
        </h3>
        <p class="text-secondary-600">
          Essayez d'ajuster votre recherche ou vos filtres.
        </p>
      </div>
    </div>

    <!-- Pagination -->
    <div v-if="quotesData?.pagination && quotesData.pagination.pages > 1" class="flex justify-center space-x-2">
      <button 
        @click="changePage(quotesData.pagination.page - 1)"
        :disabled="quotesData.pagination.page <= 1"
        class="btn btn-secondary"
      >
        Précédent
      </button>
      <span class="px-4 py-2 text-secondary-600">
        Page {{ quotesData.pagination.page }} sur {{ quotesData.pagination.pages }}
      </span>
      <button 
        @click="changePage(quotesData.pagination.page + 1)"
        :disabled="quotesData.pagination.page >= quotesData.pagination.pages"
        class="btn btn-secondary"
      >
        Suivant
      </button>
    </div>
  </div>
</template>

<script setup>
import { ref, watch, computed } from 'vue'
import { useQuery, keepPreviousData } from '@tanstack/vue-query'
import api from '../services/api.js'
import QuoteCard from '../components/QuoteCard.vue'
import { Search } from 'lucide-vue-next'

const searchTerm = ref('')
const sortBy = ref('createdAt')
const filter = ref('')
const currentPage = ref(1)

const availableTags = [
  'Art', 'Faith', 'Friendship', 'Future', 'Happiness', 
  'Humor', 'Inspiration', 'Leadership', 'Life', 'Love', 
  'Motivation', 'Science', 'Success', 'Truth', 'Wisdom'
]

// Reactive query key for cache and re-fetching
const queryKey = computed(() => [
  'quotes', 
  'explore',
  searchTerm.value, 
  sortBy.value, 
  filter.value, 
  currentPage.value
])

// Use Vue Query for the API
const { data: quotesData, isLoading, isError } = useQuery({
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
  // We don't use debounce here because we want instant reaction for select filters,
  // but for search input we can add a watcher or handle it via a form submit if needed.
})

// Watch search term to reset page
watch(searchTerm, () => {
  currentPage.value = 1
})

// Watch for changes in sortBy or filter to reset page
watch([sortBy, filter], () => {
  currentPage.value = 1
})

const changePage = (page) => {
  if (page >= 1 && quotesData.value?.pagination && page <= quotesData.value.pagination.pages) {
    currentPage.value = page
  }
}
</script>

<style scoped>
/* Styles inherited from global index.css via tailwind classes */
</style>