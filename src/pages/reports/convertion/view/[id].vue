<script lang="ts" setup>
import { computed, onMounted, ref } from 'vue'
import { useRoute } from 'vue-router'

definePage({
  meta: {
    action: 'view',
    subject: 'dashboard',
    authenticatedOnly: true,
  },
})

const route = useRoute()
const pipelineId = route.params.id

const headers = ref([
  { text: 'Pipeline Name', value: 'pipeline_name' },
  { text: 'Initial Stage', value: 'initial_stage' },
  { text: 'New Stage', value: 'new_stage' },
  { text: 'Period', value: 'period' },
  { text: 'Entered At', value: 'entered_at' },
])

const stages = ref([])
const totalStages = ref(0)
const itemsPerPage = ref(10)
const page = ref(1)
const sortBy = ref()
const orderBy = ref()

const { data: pipelineStages, execute: fetchPipelineStages } = useApi<any>(createUrl(`/get/UI/pipeline/stages/${pipelineId}`, {
  query: {
    page,
    itemsPerPage,
    sortBy,
    orderBy,
  },
}))

const updateOptions = (options: any) => {
  page.value = options.page
  sortBy.value = options.sortBy[0]?.key
  orderBy.value = options.sortBy[0]?.order
  fetchPipelineStages()
}

onMounted(() => {
  fetchPipelineStages()
})

watchEffect(() => {
  if (pipelineStages.value) {
    stages.value = pipelineStages.value.data
    totalStages.value = pipelineStages.value.total
  }
})
</script>

<template>
  <div>
    <!-- 👉 Pipeline Stages -->
    <VCard
      class="mb-6 pt-10"
      title="Pipeline Stages"
    >
      <VDataTableServer
        :headers="headers"
        :items="stages"
        :items-length="totalStages"
        class="text-no-wrap"
        show-select
        @update:options="updateOptions"
      >
        <template #item.pipeline_name="{ item }">
          <span>{{ item.pipeline_name }}</span>
        </template>

        <template #item.initial_stage="{ item }">
          <span>{{ item.initial_stage }}</span>
        </template>

        <template #item.new_stage="{ item }">
          <span>{{ item.new_stage }}</span>
        </template>

        <template #item.period="{ item }">
          <span>{{ item.period }}</span>
        </template>

        <template #item.entered_at="{ item }">
          <span>{{ item.entered_at }}</span>
        </template>
      </VDataTableServer>
    </VCard>
  </div>
</template>
