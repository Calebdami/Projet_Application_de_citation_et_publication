<template>
  <Transition name="fade">
    <div v-if="show" class="fixed inset-0 z-[100] overflow-y-auto">
      <!-- Backdrop -->
      <div class="fixed inset-0 bg-black bg-opacity-50 transition-opacity" @click="$emit('cancel')"></div>

      <!-- Modal -->
      <div class="flex min-h-full items-center justify-center p-4 text-center sm:p-0">
        <Transition name="scale">
          <div v-if="show" class="relative transform overflow-hidden rounded-xl bg-white text-left shadow-2xl transition-all sm:my-8 sm:w-full sm:max-w-lg card">
            <div class="bg-white px-4 pb-4 pt-5 sm:p-6 sm:pb-4 card-body">
              <div class="sm:flex sm:items-start">
                <div :class="[
                  'mx-auto flex h-12 w-12 flex-shrink-0 items-center justify-center rounded-full sm:mx-0 sm:h-10 sm:w-10',
                  type === 'danger' ? 'bg-red-100' : 'bg-amber-100'
                ]">
                  <component :is="icon" :class="[
                    'h-6 w-6',
                    type === 'danger' ? 'text-red-600' : 'text-amber-600'
                  ]" />
                </div>
                <div class="mt-3 text-center sm:ml-4 sm:mt-0 sm:text-left">
                  <h3 class="text-lg font-semibold leading-6 text-secondary-900">
                    {{ title }}
                  </h3>
                  <div class="mt-2">
                    <p class="text-sm text-secondary-500">
                      {{ message }}
                    </p>
                  </div>
                </div>
              </div>
            </div>
            <div class="bg-secondary-50 px-4 py-3 sm:flex sm:flex-row-reverse sm:px-6 card-footer">
              <button
                type="button"
                :class="[
                  'inline-flex w-full justify-center rounded-lg px-4 py-2 text-sm font-semibold text-white shadow-sm sm:ml-3 sm:w-auto transition-all',
                  type === 'danger' ? 'bg-red-600 hover:bg-red-500' : 'bg-primary-600 hover:bg-primary-500'
                ]"
                @click="$emit('confirm')"
              >
                {{ confirmText }}
              </button>
              <button
                type="button"
                class="mt-3 inline-flex w-full justify-center rounded-lg bg-white px-4 py-2 text-sm font-semibold text-secondary-900 shadow-sm ring-1 ring-inset ring-secondary-300 hover:bg-secondary-50 sm:mt-0 sm:w-auto transition-all"
                @click="$emit('cancel')"
              >
                {{ cancelText }}
              </button>
            </div>
          </div>
        </Transition>
      </div>
    </div>
  </Transition>
</template>

<script setup>
import { 
  AlertTriangle, 
  Trash2, 
  LogOut, 
  Info 
} from 'lucide-vue-next'
import { computed } from 'vue'

const props = defineProps({
  show: Boolean,
  title: String,
  message: String,
  confirmText: {
    type: String,
    default: 'Confirm'
  },
  cancelText: {
    type: String,
    default: 'Cancel'
  },
  type: {
    type: String,
    default: 'warning' // 'danger' | 'warning'
  },
  iconName: {
    type: String,
    default: 'warning'
  }
})

defineEmits(['confirm', 'cancel'])

const icon = computed(() => {
  switch (props.iconName) {
    case 'delete': return Trash2
    case 'logout': return LogOut
    case 'danger': return AlertTriangle
    default: return Info
  }
})
</script>

<style scoped>
.fade-enter-active,
.fade-leave-active {
  transition: opacity 0.3s ease;
}

.fade-enter-from,
.fade-leave-to {
  opacity: 0;
}

.scale-enter-active,
.scale-leave-active {
  transition: transform 0.3s ease, opacity 0.3s ease;
}

.scale-enter-from,
.scale-leave-to {
  transform: scale(0.95);
  opacity: 0;
}
</style>
