<script setup lang="ts">
import { ref } from 'vue'

const logisticData = ref<any[]>([])

const { data: activityData, execute: fetchActivities } = useApi<any[]>('/get/dashboard/schedule/count')

onMounted(async () => {
  await fetchActivities()
})

watch(activityData, newValue => {
  if (newValue) {
    logisticData.value = newValue.map(item => ({
      icon: item.icon,
      color: item.color,
      title: item.title,
      value: item.value,
      change: item.change,
      isHover: false,
      link: item.link,
    }))
  }
})
</script>

<template>
  <VRow v-if="logisticData.length > 0">
    <VCol
      v-for="(data, index) in logisticData"
      :key="index"
      cols="12"
      md="3"
      sm="6"
    >
      <div>
        <VCard
          class="logistics-card-statistics cursor-pointer"
          :style="data.isHover ? { 'border-block-end': `2px solid rgba(var(--v-theme-${data.color}))` } : { 'border-block-end': `2px solid rgba(var(--v-theme-${data.color}), var(--v-disabled-opacity))` }"
          @mouseenter="data.isHover = true"
          @mouseleave="data.isHover = false"
        >
          <VCardText>
            <div class="d-flex align-center gap-x-4 mb-2">
              <VAvatar
                variant="tonal"
                :color="data.color"
                rounded
              >
                <VIcon
                  :icon="data.icon"
                  size="28"
                />
              </VAvatar>
              <h5 class="text-h5 font-weight-medium">
                {{ data.value }}
              </h5>
            </div>
            <RouterLink
              :to="data.link"
              class="text-body-1"
            >
              {{ data.title }}
            </RouterLink>
          </VCardText>
        </VCard>
      </div>
    </VCol>
  </VRow>
</template>
