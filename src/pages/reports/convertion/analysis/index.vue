<script lang="ts" setup>
import Timeout from '@/pages/Timeout.vue'

const Welcome = defineAsyncComponent(() => import('@/views/reports/ConvertionWelcome.vue'))
const ConvertionAnalysisReport = defineAsyncComponent(() => import('@/views/reports/ConvertionAnalysisReport.vue'))

definePage({
  meta: {
    action: 'manage',
    subject: 'View Conversion Analysis Report',
    authenticatedOnly: true,
  },
})
</script>

<template>
  <Timeout />
  <div>
    <Welcome />
    <VRow class="match-height">
      <Suspense>
        <template #default />
        <template #fallback>
          <div class="loading">
            <div class="effect-1 effects" />
            <div class="effect-2 effects" />
            <div class="effect-3 effects" />
          </div>
        </template>
      </Suspense>

      <VCol>
        <ConvertionAnalysisReport />
      </VCol>
    </VRow>
  </div>
</template>

<style lang="scss">
@use "@core/scss/template/libs/apex-chart.scss";
</style>

<style scoped>
.loading {
  position: relative;
  box-sizing: border-box;
  border: 3px solid transparent;
  border-radius: 50%;
  block-size: 55px;
  inline-size: 55px;
}

.loading .effect-1,
.loading .effect-2,
.loading .effect-3 {
  position: absolute;
  box-sizing: border-box;
  border: 3px solid transparent;
  border-radius: 50%;
  block-size: 100%;
  border-inline-start: 3px solid var(--initial-loader-color, #eee);
  inline-size: 100%;
}

.loading .effect-1 {
  animation: rotate 1s ease infinite;
}

.loading .effect-2 {
  animation: rotate-opacity 1s ease infinite 0.1s;
}

.loading .effect-3 {
  animation: rotate-opacity 1s ease infinite 0.2s;
}

.loading .effects {
  transition: all 0.3s ease;
}

@keyframes rotate {
  0% {
    transform: rotate(0deg);
  }

  100% {
    transform: rotate(1turn);
  }
}

@keyframes rotate-opacity {
  0% {
    opacity: 0.1;
    transform: rotate(0deg);
  }

  100% {
    opacity: 1;
    transform: rotate(1turn);
  }
}
</style>
