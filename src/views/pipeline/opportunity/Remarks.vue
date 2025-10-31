<script lang="ts" setup>
import { onMounted, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'

const props = defineProps<{ pipeline: string }>()

interface Timeline {
  id: number
  remarks: string
  veryNextStep: string
  created_at: string
}

const formData = ref<Timeline[]>([])
const pipelineId = ref<number | null>(null)

const errors = ref<Record<string, number | undefined>>({
  message: undefined,
  statusCode: undefined,
})

const route = useRoute()
const router = useRouter()

const fetchData = async (id: number) => {
  try {
    const { data } = await $api(`/interactions/recents/${id}`)

    formData.value = data
    pipelineId.value = id
  }
  catch (err) {
    console.error(err)
    errors.value = err.response._data.errors
  }
}

onMounted(() => {
  const itemId = Number(route.params.id)

  fetchData(itemId)
})

const formatProperties = (properties: { action: string; subject: string }[]) => {
  return properties.map(prop => `${prop.action} ${prop.subject}`).join(', ')
}

const getDotColor = (index: number): string => {
  const colors = ['info', 'info', 'info']

  return colors[index % colors.length]
}
</script>

<template>
  <VCard title="Remarks">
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
            <span class="app-timeline-title">{{ activity.remarks }}</span>
            <span class="app-timeline-meta">{{ new Date(activity.created_at).toLocaleString() }}</span>
          </div>

          <!-- 👉 Content -->
          <p class="app-timeline-text mb-2">
            {{ activity.veryNextStep }}
          </p>
        </VTimelineItem>
      </VTimeline>
      <div v-else>
        No Remarks Available
      </div>
    </VCardText>
  </VCard>
</template>
