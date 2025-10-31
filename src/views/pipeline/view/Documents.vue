<script lang="ts" setup>
interface Props {
  id: string
}

interface Document {
  id: number
  type: string
  status: string
  rejected_reason: string
  createdAt: Date
  path: string
  originalName: string
  documentName: string
}

const props = defineProps<Props>()
const documents = ref<Document[]>([])

const fetchAboutData = async () => {
  const res = await $api<Document[]>(`/compliance/uuid/documents/${props.id}`).catch(err => console.log(err))

  documents.value = res.data
}

const resolveStatus = (statusMsg: string) => {
  if (statusMsg === 'pending')
    return { text: 'Pending Approval', color: 'warning' }

  if (statusMsg === 'rejected')
    return { text: 'Rejected', color: 'error' }

  if (statusMsg === 'approved')
    return { text: 'Approved', color: 'success' }

  return { text: 'No Documents Uploaded', color: 'error' }
}

onMounted(() => {
  fetchAboutData()
})
</script>

<template>
  <VCard>
    <VCardItem>
      <VCardTitle>Uploaded Documents</VCardTitle>
    </VCardItem>

    <div v-if="documents.length > 0">
      <VCardText>
        <div
          v-for="item in documents"
          :key="item.id"
          class="mb-2"
        >
          <div class="d-flex justify-space-between align-center flex-wrap">
            <div class="d-flex">
              <VIcon
                class="me-2"
                color="warning"
                icon="tabler-file-text"
                size="20"
              />
              <h6 class="font-weight-medium me-3 my-auto">
                <strong>{{ item.originalName }} <span v-if="item.documentName">- {{ item.documentName }}</span></strong>
              </h6>
            </div>
            <span class="app-timeline-meta">Uploaded on {{ item.createdAt }}</span>
          </div>
          <h6 class="font-weight-medium my-auto">
            <a
              :href="item.path"
              rel="noopener noreferrer"
              target="_blank"
            >
              View Document
            </a>
          </h6>
          <div class="d-flex align-center mt-3">
            <p class="app-timeline-text mb-0">
              <span>Status:</span>
              <VChip
                density="default"
                label
                v-bind="resolveStatus(item.status)"
              />
            </p>
          </div>
          <div
            v-if="item.rejected_reason"
            class="d-flex my-1"
          >
            <strong class="mr-1">Rejection Reason:</strong>
            <span>
              {{ item.rejected_reason }}
            </span>
          </div>
          <hr class="mt-1">
        </div>
      </VCardText>
    </div>
    <div v-else>
      <VCardText>
        <VTimeline
          align="start"
          class="v-timeline-density-compact"
          density="compact"
          truncate-line="both"
        >
          <VTimelineItem
            dot-color="info"
            size="x-small"
          >
            <div class="d-flex justify-space-between align-center flex-wrap">
              <span class="app-timeline-title">
                No Documents Uploaded
              </span>
              <span class="app-timeline-meta">{{ new Date().toLocaleDateString() }}</span>
            </div>
            <p class="app-timeline-text mb-0">
              <strong>Status:</strong>
              <VChip
                density="default"
                label
                v-bind="resolveStatus('error')"
              />
            </p>
            <div class="d-flex align-center mt-3">
              <VIcon
                class="me-2"
                color="warning"
                icon="tabler-file-text"
                size="20"
              />
              <h6 class="font-weight-medium text-xs me-3">
                No Documents Uploaded
              </h6>

              <VIcon
                class="me-2"
                color="success"
                icon="tabler-table"
                size="20"
              />
              <h6 class="font-weight-medium text-xs">
                No File
              </h6>
            </div>
          </VTimelineItem>
        </VTimeline>
      </VCardText>
    </div>
  </VCard>
</template>
