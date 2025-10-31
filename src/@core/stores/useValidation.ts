// useValidation.ts
import type { Ref } from 'vue'
import { ref } from 'vue'

interface ValidationResult {
  valid: boolean
  message?: string
}

export function useValidation() {
  const isFormValid: Ref<boolean> = ref(true)

  function validateForm(validationResults: ValidationResult[]): boolean {
    const isValid = validationResults.every(result => result.valid)

    isFormValid.value = isValid

    return isValid
  }

  return { isFormValid, validateForm }
}
