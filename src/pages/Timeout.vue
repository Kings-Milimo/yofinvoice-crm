<script setup lang="ts">
import { toast } from 'vue3-toastify'

const ability = useAbility()
const router = useRouter()
const showTimeoutDialog = ref(false)
const countdown = ref(30)
const timeoutHandle = ref<NodeJS.Timeout | null>(null)

const resetSession = () => {
  useCookie('userAbilityRules').value = null
  localStorage.removeItem('userAbilityRules')
  useCookie('userData').value = null
  useCookie('accessToken').value = null
  ability.update([])
}

const startCountdown = () => {
  countdown.value = 30

  const interval = setInterval(() => {
    countdown.value--
    if (countdown.value <= 0) {
      clearInterval(interval)
      resetSession()
      router.replace('/login')
    }
  }, 1000)
}

const startInactivityTimer = () => {
  if (timeoutHandle.value)
    clearTimeout(timeoutHandle.value)

  timeoutHandle.value = setTimeout(() => {
    showTimeoutDialog.value = true
    startCountdown()
  }, 4 * 60 * 1000)
}

const resetInactivityTimer = () => {
  if (showTimeoutDialog.value)
    return

  startInactivityTimer()
}

const stayLoggedIn = () => {
  showTimeoutDialog.value = false
  startInactivityTimer()
  toast.success('Session extended successfully!')
}

const logout = () => {
  resetSession()
  router.replace('/login')
}

document.addEventListener('mousemove', resetInactivityTimer)
document.addEventListener('keydown', resetInactivityTimer)

onMounted(() => {
  startInactivityTimer()
})

onBeforeUnmount(() => {
  document.removeEventListener('mousemove', resetInactivityTimer)
  document.removeEventListener('keydown', resetInactivityTimer)
  if (timeoutHandle.value)
    clearTimeout(timeoutHandle.value)
})
</script>

<template>
  <VDialog
    v-model="showTimeoutDialog"
    max-width="500px"
    persistent
  >
    <VCard>
      <VCardTitle class="text-center">
        <div>
          <VIcon
            large
            color="warning"
            class="mb-2"
            icon="tabler-watch"
          />
          <span>Session Timeout Warning</span>
        </div>
      </VCardTitle>
      <VCardText>
        <p class="text-subtitle-1 text-center mb-4">
          Your session is about to expire due to inactivity. You will be logged out in
          <strong>{{ countdown }}</strong> seconds unless you choose to stay logged in.
        </p>
        <p class="text-center">
          Click "Stay Logged In" to continue your session, or allow the timer to run out to log out automatically.
        </p>
      </VCardText>
      <VCardActions class="justify-center">
        <VBtn
          color="primary"
          variant="outlined"
          @click="stayLoggedIn"
        >
          Stay Logged In
        </VBtn>
        <VBtn
          color="error"
          variant="text"
          @click="logout"
        >
          Log Out Now
        </VBtn>
      </VCardActions>
    </VCard>
  </VDialog>
</template>
