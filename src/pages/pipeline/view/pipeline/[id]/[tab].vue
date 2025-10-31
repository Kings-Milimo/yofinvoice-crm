<script lang="ts" setup>
import ActivityTimeline from '@/views/pipeline/opportunity/ActivityTimeline.vue'
import AccountDetails from '@/views/pipeline/view/pipeline/AccountDetails.vue'
import FollowUps from '@/views/pipeline/view/pipeline/FollowUps.vue'
import PipelineDocuments from '@/views/pipeline/view/pipeline/PipelineDocuments.vue'
import PipelineInteraction from '@/views/pipeline/view/pipeline/PipelineInteraction.vue'

definePage({
  meta: {
    navActiveLink: 'pipeline-all-tab',
    action: 'manage',
    subject: 'View Follow Ups',
  },
})

const route = useRoute('pipeline-view-pipeline-id-tab')

const activeTab = computed({
  get: () => route.params.tab,
  set: () => route.params.tab,
})

const activeId = computed({
  get: () => route.params.id,
  set: () => route.params.id,
})

interface ApiResponse<T> {
  data: T
}

interface PipelineStage {
  id: number
  pipeline_name: string
  initial_stage: string
  new_stage: string
  period: number
  entered_at: string
  created_at: string
  updated_at: string
}

// Get Conversion Analysis
const converstionAnalysis = ref<PipelineStage[]>()

const canManageDocuments = ref(false)
const counter = ref(0)

const getConverstionAnalysis = async () => {
  const { data: PipelineStages } = await useApi<ApiResponse<PipelineStage[]>>(`/get/UI/pipeline/stages/${activeId.value}`)

  converstionAnalysis.value = PipelineStages?.value || []
}

getConverstionAnalysis()

// tabs
const tabs = [
  { title: 'Account Details', icon: 'tabler-users', tab: 'account', id: activeId.value },
  { title: 'Interactions ', icon: 'tabler-lock', tab: 'interactions', id: activeId.value },
  { title: 'Follow Ups', icon: 'tabler-bell', tab: 'followups', id: activeId.value },
  { title: 'Activity Timeline/Conversion Analysis', icon: 'tabler-clipboard', tab: 'activity', id: activeId.value },
]

const getCanManageDocuments = async () => {
  await $api(`/get/UI/pipeline/can-manage-documents/${activeId.value}`)
    .then(response => {
      canManageDocuments.value = response
    })
    .catch(() => {
      canManageDocuments.value = false
    })

  // Remove Documents tab if user cannot manage documents
  if (canManageDocuments.value) {
    const titleTab = { title: 'Documents Management', icon: 'tabler-file', tab: 'documents', id: activeId.value }

    tabs.push(titleTab)

    counter.value += 1
  }
}

getCanManageDocuments()
</script>

<template>
  <div>
    <VTabs
      :key="counter"
      v-model="activeTab"
      class="v-tabs-pill"
    >
      <VTab
        v-for="item in tabs"
        :key="item.icon"
        :to="{ name: `pipeline-view-pipeline-id-tab`, params: { tab: item.tab, id: item.id } }"
        :value="item.tab"
      >
        <VIcon
          :icon="item.icon"
          size="20"
          start
        />
        {{ item.title }}
      </VTab>
    </VTabs>

    <VWindow
      v-model="activeTab"
      :touch="false"
      class="mt-6 disable-tab-transition"
    >
      <!-- Account -->
      <VWindowItem value="account">
        <AccountDetails v-model:id="activeId" />
      </VWindowItem>

      <!-- Security -->
      <VWindowItem value="interactions">
        <PipelineInteraction />
      </VWindowItem>

      <!-- Notification -->
      <VWindowItem value="followups">
        <FollowUps />
      </VWindowItem>

      <!-- Activity Timeline -->
      <VWindowItem value="activity">
        <VRow>
          <VCol
            cols="12"
            sm="6"
          >
            <ActivityTimeline />
          </VCol>
          <VCol>
            <VCard title="Conversion Rate">
              <VCardText class="d-flex">
                <div
                  v-for="(stage, index) in converstionAnalysis"
                  :key="index"
                  class="d-flex me-2 w-100"
                >
                  <span class="text-lg">{{ stage.initial_stage }}</span>
                  <div class="d-flex flex-column mx-1">
                    <VIcon
                      icon="tabler-arrow-right"
                      class="mx-auto text-md"
                      color="primary"
                    />
                    <span class="text-primary">{{ formatTime(stage.period) }}</span>
                  </div>
                  <span class="text-lg">{{ stage.new_stage }}</span>
                </div>
              </VCardText>
            </VCard>
          </VCol>
        </VRow>
      </VWindowItem>

      <VWindowItem value="documents">
        <PipelineDocuments v-model:id="activeId" />
      </VWindowItem>
    </VWindow>
  </div>
</template>
