<script setup lang="ts">
import { useToast } from '../composables/useToast';

const { toasts, remove } = useToast();

const typeClasses = {
  success: 'bg-emerald-600 text-white',
  error: 'bg-red-600 text-white',
  info: 'bg-slate-800 text-white',
};
</script>

<template>
  <div class="fixed bottom-4 right-4 z-[100] flex flex-col gap-2 w-80 max-w-[calc(100vw-2rem)]">
    <div
      v-for="toast in toasts"
      :key="toast.id"
      :class="[
        'flex items-center justify-between gap-3 px-4 py-3 rounded-lg shadow-lg text-sm font-medium transition-all',
        typeClasses[toast.type],
      ]"
    >
      <span>{{ toast.message }}</span>
      <button
        @click="remove(toast.id)"
        class="text-white/80 hover:text-white cursor-pointer shrink-0"
      >
        ✕
      </button>
    </div>
  </div>
</template>
