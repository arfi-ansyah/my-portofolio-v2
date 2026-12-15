import { reactive } from 'vue'

let seed = 0
export const toasts = reactive([])

export function showToast(message, type = 'success') {
  const id = ++seed
  toasts.push({ id, message, type })
  window.setTimeout(() => {
    const index = toasts.findIndex((t) => t.id === id)
    if (index >= 0) toasts.splice(index, 1)
  }, 3800)
}
