<script lang="ts" setup>
import LogisticsCardStatistics from '@/views/home/HomeCardStatistics.vue'
import CrmEarningReportsYearlyOverview from '@/views/home/HomeEarningReportsYearlyOverview.vue'
import HomeExpense from '@/views/home/HomeExpense.vue'
import CrmProductReport from '@/views/home/HomeProductReport.vue'
import HomeStatistics from '@/views/home/HomeStatistics.vue'
import HomeToalLeads from '@/views/home/HomeToalLeads.vue'

// import { ref } from 'vue'
// import { useRouter } from 'vue-router'

definePage({
  meta: {
    action: 'manage',
    subject: 'View Dashboard',
    authenticatedOnly: true,
  },
})

// const router = useRouter()
// const showTimeoutDialog = ref(false)
// const countdown = ref(30)

// const ability = useAbility()
// const timeoutHandle = ref<NodeJS.Timeout | null>(null)

// const resetSession = () => {
//   useCookie('userAbilityRules').value = null
//   localStorage.removeItem('userAbilityRules')
//   useCookie('userData').value = null
//   useCookie('accessToken').value = null
//   ability.update([])
// }

// const startCountdown = () => {
//   countdown.value = 30

//   const interval = setInterval(() => {
//     countdown.value--
//     if (countdown.value <= 0) {
//       clearInterval(interval)
//       resetSession()
//       router.replace('/login')
//     }
//   }, 1000)
// }

// const startInactivityTimer = () => {
//   if (timeoutHandle.value)
//     clearTimeout(timeoutHandle.value)

//   timeoutHandle.value = setTimeout(() => {
//     showTimeoutDialog.value = true
//     startCountdown()
//   }, 5 * 60 * 1000)
// }

// const resetInactivityTimer = () => {
//   if (showTimeoutDialog.value)
//     return

//   startInactivityTimer()
// }

// const stayLoggedIn = () => {
//   showTimeoutDialog.value = false
//   startInactivityTimer()
//   toast.success('Session extended successfully!')
// }

// const logout = () => {
//   resetSession()
//   router.replace('/login')
// }

// document.addEventListener('mousemove', resetInactivityTimer)
// document.addEventListener('keydown', resetInactivityTimer)

// onMounted(() => {
//   startInactivityTimer()
// })
</script>

<template>
  <VRow class="match-height">
    <VCol cols="12">
      <LogisticsCardStatistics />
    </VCol>
  </VRow>

  <VRow class="match-height">
    <VCol
      cols="12"
      md="5"
      lg="4"
      class="d-none"
    >
      <HomeToalLeads />
    </VCol>

    <VCol
      cols="12"
      md="12"
      lg="12"
    >
      <HomeStatistics class="h-100" />
    </VCol>
  </VRow>

  <VRow class="match-height">
    <VCol
      cols="12"
      md="4"
    >
      <CrmProductReport />
    </VCol>
    <VCol
      cols="12"
      md="8"
    >
      <CrmEarningReportsYearlyOverview />
    </VCol>
    <VCol
      v-if="$can('manage', 'Add Expenses') || $can('manage', 'View Expenses')"
      cols="12"
      md="12"
    >
      <HomeExpense />
    </VCol>
  </VRow>

  <!--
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
    >
    mdi-timer
    </VIcon>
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
  -->
</template>
