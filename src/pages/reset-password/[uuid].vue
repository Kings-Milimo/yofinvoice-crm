<script setup lang="ts">
import { useGenerateImageVariant } from '@core/composable/useGenerateImageVariant'
import { VNodeRenderer } from '@layouts/components/VNodeRenderer'
import { themeConfig } from '@themeConfig'
import { useRouter, useRoute } from 'vue-router'
import { ref, onMounted } from 'vue'
import { toast } from 'vue3-toastify'

import authV2ResetPasswordIllustrationDark from '@images/pages/auth-v2-reset-password-illustration-dark.png'
import authV2ResetPasswordIllustrationLight from '@images/pages/auth-v2-reset-password-illustration-light.png'
import authV2MaskDark from '@images/pages/misc-mask-dark.png'
import authV2MaskLight from '@images/pages/misc-mask-light.png'
import 'vue3-toastify/dist/index.css'

definePage({
  meta: {
    layout: 'blank',
    unauthenticatedOnly: true,
  },
})

const errors = ref<Record<string, string | undefined>>({
  token: '',
  newPassword: '',
  confirmPassword: '',
  serverError: '',
})

const form = ref({
  token: '', // Add token to the form data
  newPassword: '',
  confirmPassword: '',
})

const authThemeImg = useGenerateImageVariant(authV2ResetPasswordIllustrationLight, authV2ResetPasswordIllustrationDark)
const authThemeMask = useGenerateImageVariant(authV2MaskLight, authV2MaskDark)

const isPasswordVisible = ref(false)
const isConfirmPasswordVisible = ref(false)
const isLoggingIn = ref(false)

const router = useRouter()
const route = useRoute()
const refVForm = ref(null)

// Extract token from URL and set it in the form
onMounted(() => {
  const token = route.path.split('/').pop();
  form.value.token = token || '';
})

// Password strength validation
const isValidPassword = (password: string): boolean => {
  const regex = /^(?=.*[A-Z])(?=.*\d)(?=.*[\W_])[A-Za-z\d\W_]{8,}$/;
  return regex.test(password);
}

// Reset the password
const reset = async () => {
  isLoggingIn.value = true
  try {
    const res = await $api('/reset/password', {
      method: 'POST',
      body: JSON.stringify({
        token: form.value.token,
        password: form.value.newPassword,
      }),
      headers: {
        'Content-Type': 'application/json'
      }
    })

    if (res.message === 'Password reset successfully') {
      toast.success('Password reset successfully!')
      router.push({ name: 'login' })
    } else {
      errors.value.serverError = res.message || "Password reset failed. Please try again."
      toast.error(errors.value.serverError)
    }
  } catch (err) {
    console.error(err)
    errors.value.serverError = "An error occurred while resetting the password."
    toast.error(errors.value.serverError)
  } finally {
    isLoggingIn.value = false
  }
}

// Form validation
const validateForm = () => {
  errors.value.newPassword = ''
  errors.value.confirmPassword = ''
  errors.value.serverError = ''

  if (!form.value.newPassword) {
    errors.value.newPassword = 'New password is required'
  } else if (form.value.newPassword.length < 8) {
    errors.value.newPassword = 'Password must be at least 8 characters'
  } else if (!isValidPassword(form.value.newPassword)) {
    errors.value.newPassword = 'Password must include at least one uppercase letter, one number, and one special character.'
  }

  if (form.value.newPassword !== form.value.confirmPassword) {
    errors.value.confirmPassword = 'Passwords do not match'
  }

  return !errors.value.newPassword && !errors.value.confirmPassword
}

// Handle form submit
const onSubmit = () => {
  refVForm.value?.validate().then(({ valid: isValid }) => {
    if (isValid && validateForm()) {
      reset()
    } else {
      toast.error('Please fix the errors before submitting the form.')
    }
  })
}
</script>

<template>
  <VRow no-gutters class="auth-wrapper bg-surface">
    <VCol md="8" class="d-none d-md-flex">
      <div class="position-relative bg-background rounded-lg w-100 ma-8 me-0">
        <div class="d-flex align-center justify-center w-100 h-100">
          <VImg
            max-width="400"
            :src="authThemeImg"
            class="auth-illustration mt-16 mb-2"
          />
        </div>
        <VImg class="auth-footer-mask" :src="authThemeMask" />
      </div>
    </VCol>

    <VCol cols="12" md="4" class="auth-card-v2 d-flex align-center justify-center">
      <VCard flat :max-width="500" class="mt-12 mt-sm-0 pa-4">
        <VCardText>
          <VNodeRenderer :nodes="themeConfig.app.logo" class="mb-6" />
          <h4 class="text-h4 mb-1">
            Reset Password 🔒
          </h4>
        </VCardText>

        <!-- Server Error -->
        <VCol cols="12" v-if="errors.serverError">
          <VAlert type="error">
            {{ errors.serverError }}
          </VAlert>
        </VCol>

        <VCardText>
          <VForm ref="refVForm" @submit.prevent="onSubmit">
            <VRow>
              <!-- Password -->
              <VCol cols="12">
                <AppTextField
                  v-model="form.newPassword"
                  autofocus
                  label="New Password"
                  placeholder="············"
                  :type="isPasswordVisible ? 'text' : 'password'"
                  :append-inner-icon="isPasswordVisible ? 'tabler-eye-off' : 'tabler-eye'"
                  @click:append-inner="isPasswordVisible = !isPasswordVisible"
                  :error="errors.newPassword"
                  :error-messages="errors.newPassword ? [errors.newPassword] : []"
                />
              </VCol>

              <!-- Confirm Password -->
              <VCol cols="12">
                <AppTextField
                  v-model="form.confirmPassword"
                  label="Confirm Password"
                  placeholder="············"
                  :type="isConfirmPasswordVisible ? 'text' : 'password'"
                  :append-inner-icon="isConfirmPasswordVisible ? 'tabler-eye-off' : 'tabler-eye'"
                  @click:append-inner="isConfirmPasswordVisible = !isConfirmPasswordVisible"
                  :error="errors.confirmPassword"
                  :error-messages="errors.confirmPassword ? [errors.confirmPassword] : []"
                />
              </VCol>

              <!-- Set Password -->
              <VCol cols="12">
                <VBtn block type="submit" :loading="isLoggingIn">
                  Set New Password
                </VBtn>
              </VCol>

              <!-- Back to Login -->
              <VCol cols="12">
                <RouterLink class="d-flex align-center justify-center" :to="{ name: 'login' }">
                  <VIcon icon="tabler-chevron-left" class="flip-in-rtl" />
                  <span>Back to login</span>
                </RouterLink>
              </VCol>
            </VRow>
          </VForm>
        </VCardText>
      </VCard>
    </VCol>
  </VRow>
</template>

<style lang="scss">
@use "@core/scss/template/pages/page-auth.scss";
</style>
