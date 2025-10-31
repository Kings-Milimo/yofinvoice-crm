<script lang="ts" setup>
import { onMounted, ref } from 'vue'
import { useRoute } from 'vue-router'

interface Timeline {
  id: number
  description: string
  section: string
  properties: { action: string; subject: string }[]
  created_at: string
}

const formData = ref<Timeline[]>([])
const pipelineId = ref<number | null>(null)

const errors = ref<Record<string, number | undefined>>({
  message: undefined,
  statusCode: undefined,
})

const route = useRoute()

const fetchData = async (id: number) => {
  try {
    const { data } = await $api(`/pipeline/activities/${id}`)

    formData.value = data
    pipelineId.value = id
  }
  catch (err: any) {
    console.error(err)
    errors.value = err.response._data.errors
  }
}

onMounted(() => {
  const itemId = Number(route.params.id)

  fetchData(itemId)
})

// const formatProperties = (properties: { action: string; subject: string }[]) => {
//   return properties.map(prop => `${prop.action} ${prop.subject}`).join(', ')
// }

const getDotColor = (index: number): string => {
  const colors = ['primary', 'success', 'warning']

  return colors[index % colors.length]
}
</script>

<template>
  <VCard title="Activity Timeline">
    <template #append>
      <div
        class="me-n2"
        style="text-decoration: underline"
      />
    </template>

    <VCardText>
      <VTimeline
        v-if="formData.length"
        side="end"
        align="start"
        truncate-line="both"
        density="compact"
        class="v-timeline-density-compact"
      >
        <VTimelineItem
          v-for="(activity, index) in formData"
          :key="activity.id"
          :dot-color="getDotColor(index)"
          size="x-small"
        >
          <!-- 👉 Header -->
          <div class="d-flex justify-space-between align-center flex-wrap mb-1">
            <span class="app-timeline-title">{{ activity.description }}</span>
            <span class="app-timeline-meta">{{ new Date(activity.created_at).toLocaleString() }}</span>
          </div>

          <!-- 👉 Content -->
          <p class="app-timeline-text mb-2">
            {{ activity.section }}
          </p>
        </VTimelineItem>
      </VTimeline>
      <div v-else>
        No activity available
      </div>
    </VCardText>
  </VCard>
</template>
