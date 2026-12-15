<script setup>
import { CheckCircle2, AlertCircle } from 'lucide-vue-next'
import { toasts } from '../composables/useToast'
</script>

<template>
  <div
    class="pointer-events-none fixed bottom-6 left-1/2 flex -translate-x-1/2 flex-col gap-2"
    style="z-index: 100001; width: min(92vw, 28rem)"
  >
    <TransitionGroup name="toast">
      <div
        v-for="toast in toasts"
        :key="toast.id"
        class="pointer-events-auto flex items-center gap-3 rounded-2xl border px-4 py-3 text-sm font-medium shadow-2xl backdrop-blur-xl"
        :class="
          toast.type === 'error'
            ? 'border-red-200 bg-red-50 text-red-700'
            : 'border-emerald-200 bg-white text-zinc-800'
        "
      >
        <AlertCircle v-if="toast.type === 'error'" class="h-5 w-5 shrink-0 text-red-500" />
        <CheckCircle2 v-else class="h-5 w-5 shrink-0 text-emerald-500" />
        <span>{{ toast.message }}</span>
      </div>
    </TransitionGroup>
  </div>
</template>
