<template>
  <div class="max-w-2xl mx-auto">
    <div class="mb-8">
      <h1 class="text-3xl font-bold text-secondary-900 dark:text-white mb-2">
        Create a New Quote
      </h1>
      <p class="text-secondary-600 dark:text-secondary-400">
        Share your thoughts and inspire others
      </p>
    </div>

    <div class="card">
      <form @submit.prevent="handleSubmit" class="p-6 space-y-6">
        <!-- Quote Text -->
        <div>
          <label for="text" class="block text-sm font-medium text-secondary-700 dark:text-secondary-300 mb-2">
            Quote Text *
          </label>
          <textarea
            id="text"
            v-model="form.text"
            rows="4"
            :class="['input resize-none bg-white dark:bg-secondary-800 text-secondary-900 dark:text-secondary-100', { 'border-red-500': errors.text }]"
            placeholder="Write your inspiring quote here..."
          ></textarea>
          <div class="flex justify-between mt-1">
            <p v-if="errors.text" class="text-sm text-red-600">{{ errors.text }}</p>
            <span class="text-sm text-secondary-500 dark:text-secondary-500">
              {{ form.text.length }}/1000
            </span>
          </div>
        </div>

        <!-- Image Upload -->
        <div>
          <label class="block text-sm font-medium text-secondary-700 dark:text-secondary-300 mb-2">
            Add Image (Optional)
          </label>
          <div v-if="imagePreview" class="relative">
            <img
              :src="imagePreview"
              alt="Quote preview"
              class="w-full h-48 object-cover rounded-lg"
            />
            <button
              type="button"
              @click="removeImage"
              class="absolute top-2 right-2 p-1 bg-red-500 text-white rounded-full hover:bg-red-600"
            >
              <X class="w-4 h-4" />
            </button>
          </div>
          <div v-else class="border-2 border-dashed border-secondary-300 dark:border-secondary-700 rounded-lg p-6 text-center transition-colors duration-200">
            <ImageIcon class="w-12 h-12 text-secondary-400 dark:text-secondary-600 mx-auto mb-2" />
            <label for="image" class="cursor-pointer">
              <span class="text-primary-600 dark:text-primary-400 hover:text-primary-500 font-medium">
                Upload an image
              </span>
              <input
                id="image"
                type="file"
                accept="image/*"
                @change="handleImageUpload"
                class="hidden"
              />
              <p class="text-sm text-secondary-500 dark:text-secondary-500 mt-1">
                PNG, JPG, GIF up to 10MB
              </p>
            </label>
          </div>
        </div>

        <!-- Tags -->
        <div>
          <label class="block text-sm font-medium text-secondary-700 dark:text-secondary-300 mb-2">
            Select Tags (Max 5)
          </label>
          <div class="flex flex-wrap gap-2 mb-3">
            <button
              v-for="tag in availableTags"
              :key="tag"
              type="button"
              @click="toggleTag(tag)"
              :disabled="!tags.includes(tag) && tags.length >= 5"
              :class="[
                'px-3 py-1.5 rounded-full text-xs font-medium transition-all border',
                tags.includes(tag)
                  ? 'bg-primary-600 text-white border-primary-600 shadow-sm'
                  : 'bg-white dark:bg-secondary-800 text-secondary-600 dark:text-secondary-400 border-secondary-200 dark:border-secondary-700 hover:border-primary-400 hover:text-primary-600 disabled:opacity-40 disabled:cursor-not-allowed'
              ]"
            >
              #{{ tag }}
            </button>
          </div>
          <div class="flex justify-between items-center">
            <p :class="['text-xs', tags.length >= 5 ? 'text-amber-600 font-medium' : 'text-secondary-500 dark:text-secondary-500']">
              {{ tags.length }}/5 tags selected
            </p>
            <button 
              v-if="tags.length > 0"
              type="button" 
              @click="tags = []" 
              class="text-[10px] text-secondary-400 dark:text-secondary-500 hover:text-red-500 transition-colors uppercase tracking-wider font-bold"
            >
              Clear all
            </button>
          </div>
        </div>

        <!-- Submit Button -->
        <div class="flex justify-end space-x-3 pt-4 border-t border-secondary-100 dark:border-secondary-700">
          <button
            type="button"
            @click="$router.push('/')"
            class="btn btn-secondary"
          >
            Cancel
          </button>
          <button
            type="submit"
            :disabled="createMutation.isPending.value"
            class="btn btn-primary flex items-center space-x-2"
          >
            <div v-if="createMutation.isPending.value" class="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
            <Plus v-else class="w-4 h-4" />
            <span>{{ createMutation.isPending.value ? 'Creating...' : 'Create Quote' }}</span>
          </button>
        </div>
      </form>
    </div>
  </div>
</template>

<script setup>
import { ref, reactive } from 'vue'
import { useRouter } from 'vue-router'
import { useMutation } from '@tanstack/vue-query'
import { useToast } from 'vue-toastification'
import api from '../services/api.js'
import { Plus, X, ImageIcon } from 'lucide-vue-next'

const router = useRouter()
const toast = useToast()

const form = reactive({
  text: ''
})

const availableTags = [
  'Life', 'Motivation', 'Success', 'Love', 'Wisdom', 
  'Inspiration', 'Happiness', 'Truth', 'Friendship', 
  'Humor', 'Faith', 'Leadership', 'Science', 'Art', 'Future'
]

const tags = ref([])
const imagePreview = ref('')
const errors = reactive({})

// Create quote mutation
const createMutation = useMutation({
  mutationFn: async (formData) => {
    // Construction propre de l'objet à envoyer
    const payload = {
      text: formData.text.trim(),
      tags: tags.value, // On envoie le tableau tel quel
      image: imagePreview.value || ''
    }

    // DEBUG: Vérifie ce qui part réellement
    return await api.post('/quotes', payload)
  },
  onSuccess: () => {
    toast.success('Quote created successfully!')
    router.push('/')
  },
  onError: (error) => {
    console.error('Mutation Error:', error)
    // On vérifie si c'est une erreur de réponse ou de connexion
    const message = error.response?.data?.message || error.message || 'Failed to connect to server'
    toast.error(message)
  }
})

const toggleTag = (tag) => {
  const index = tags.value.indexOf(tag)
  if (index > -1) {
    tags.value.splice(index, 1)
  } else if (tags.value.length < 5) {
    tags.value.push(tag)
  }
}

const handleImageUpload = (event) => {
  const file = event.target.files[0]
  if (file) {
    const reader = new FileReader()
    reader.onloadend = () => {
      imagePreview.value = reader.result
    }
    reader.readAsDataURL(file)
  }
}

const removeImage = () => {
  imagePreview.value = ''
}

const validateForm = () => {
  const newErrors = {}
  
  if (!form.text.trim()) {
    newErrors.text = 'Quote text is required'
  } else if (form.text.length > 1000) {
    newErrors.text = 'Quote text cannot exceed 1000 characters'
  }
  
  Object.assign(errors, newErrors)
  return Object.keys(newErrors).length === 0
}

const handleSubmit = () => {
  // Clear previous errors
  Object.keys(errors).forEach(key => delete errors[key])
  
  if (!validateForm()) {
    return
  }

  createMutation.mutate(form)
}
</script>
