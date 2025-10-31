import { computed, ref } from 'vue'

// A composable function to capitalize the first letter of a string
export function useCapitalized(initialValue: string) {
  const text = ref(initialValue)

  // Computed property that capitalizes the first letter of `text`
  const capitalizedText = computed(() => {
    if (!text.value.length)
      return ''

    return text.value.charAt(0).toUpperCase() + text.value.slice(1)
  })

  return { text, capitalizedText }
}
