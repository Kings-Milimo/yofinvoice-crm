<script lang="ts" setup>
import { computed } from 'vue'
import Document from '@/views/documents/Document.vue'

const props = defineProps<Props>()

definePage({
  meta: {
    navActiveLink: 'pipeline-leads-Leads',
    key: 'tab',
    action: 'view',
    subject: 'dashboard',
  },
})

interface Props {
  id: string
}

const pipelineId = computed(() => props.id)

interface Pipeline {
  id: string
  stage: 'Contact' | 'Lead' | 'Opportunity' | 'Cold' | 'Reject' | 'Closed'
  name: string
  company: string
  tatDays: number
  department?: string // nullable
  lead_type: 'individual' | 'corporate'
  product: 'vendor financing' | 'dealer financing'
  email: string
  phone_number: string
  point_of_contact?: string // nullable
  contact_role?: string // nullable
  whatsapp_number?: string // nullable
  bank_id: string
  region?: string // nullable
  country?: string // nullable
  industry?: string // nullable
  location?: string // nullable
  campaign?: string // nullable
  pipeline_id?: string // nullable
  contact_send_email_id?: string // nullable
  gender: 'male' | 'female' | 'other'
  status: 'hot' | 'warm' | 'cold'
  priority: 'high' | 'medium' | 'low'
  source: 'Email' | 'Marketing' | 'Outdoor' | 'LinkedIn' | 'Messages' | 'Google' | 'Adverts'
  owner: string
  branch: string
  associated_user: string
  bank_name: string
  interaction_type: 'phone' | 'email' | 'sms' | 'physical'
  very_next_step: string
  note?: string // nullable
  document_link?: string
  required_documents_count?: number
  uploaded_documents_count?: number
}

interface DocumentFile {
  id: number
  type: string
  status: string
  rejected_reason: string
  createdAt: Date
  path: string
  originalName: string
  documentName: string
  crmApprovalStatus: string
}

const documents = ref<DocumentFile[]>([])
const pipelineData = ref<Pipeline>()
const requiredDocuments = ref([])
const isNotificationVisible = ref(false)
const responseMessage = ref('')
const responseStatus = ref(200)

const fetchAboutData = async () => {
  const res = await $api<DocumentFile[]>(`/compliance/uuid/documents/${pipelineId.value}`).catch(err => console.log(err))

  documents.value = res.data
  requiredDocuments.value = res.required_documents || []
}

const resolveStatus = (statusMsg: string) => {
  if (statusMsg === 'pending')
    return { text: 'Pending Bank Approval', color: 'warning' }

  if (statusMsg === 'rejected')
    return { text: 'Rejected', color: 'error' }

  if (statusMsg === 'approved')
    return { text: 'Approved', color: 'success' }

  return { text: 'No Documents Uploaded', color: 'error' }
}

onMounted(async () => {
  fetchAboutData()
  pipelineData.value = await $api(`/get/UI/specific/pipeline/${Number(pipelineId.value)}`).catch(err => console.log(err))
})

const bankID = computed(() => pipelineData.value?.bank?.id || '')
const pipelineID = props.id
const associatedUser = computed(() => pipelineData.value?.associated_user || '')
const generatingLink = ref(false)

const generateLink = async () => {
  generatingLink.value = true
  try {
    await $api('/generate/documents/link', {
      method: 'POST',
      body: {
        bank: bankID.value,
        pipeline: pipelineID,
        associated_user: associatedUser.value,
      },
    })
      .then(async (res: any) => {
        fetchAboutData()
        pipelineData.value = await $api(`/get/UI/specific/pipeline/${Number(pipelineId.value)}`)
        responseMessage.value = 'Document link generated successfully.'
        responseStatus.value = res.status || 200
        isNotificationVisible.value = true
      })
      .catch(error => {
        console.error('Error generating document link:', error)
        responseMessage.value = 'Failed to generate document link.'
        responseStatus.value = error.status || 500
        isNotificationVisible.value = true
      })
      .finally(() => {
        generatingLink.value = false
      })
  }
  catch (error) {
    console.error(error)
  }
}

interface FileData {
  file: File
  url: string
  name?: string
}

const files = ref<FileData[]>([])

// const uploadDocuments = ref<string[] | null>(null)

const handleFileDataUpdate = (newFileData: FileData) => {
  files.value.push(newFileData)
}

const handleFileRemove = (fileToRemove: FileData) => {
  files.value = files.value.filter(
    file => file.file.name !== fileToRemove.file.name
      || file.file.lastModified !== fileToRemove.file.lastModified,
  )
}

const isSubmitted = ref(false)
const counter = ref(0)

const submit = async () => {
  const formData = new FormData()

  formData.append('pipeline_id', pipelineId.value)

  files.value.forEach(fileData => {
    formData.append(`files[${fileData.name}]`, fileData.file)
  })

  isSubmitted.value = true
  try {
    await $api('/post/crm/documents/upload', {
      method: 'POST',
      body: formData,
    })
      .then(async (res: any) => {
        responseMessage.value = res.message
        responseStatus.value = res.status || 200
        isNotificationVisible.value = true
        fetchAboutData()
        pipelineData.value = await $api(`/get/UI/specific/pipeline/${Number(pipelineId.value)}`)
        counter.value += 1
        files.value = [] // Clear the files after successful upload
      })
      .catch((error: any) => {
        console.error('Error uploading documents:', error)
        responseMessage.value = 'Failed to upload documents.'
        responseStatus.value = error.status || 500
        isNotificationVisible.value = true
      })
      .finally(() => {
        isSubmitted.value = false
      })
  }
  catch (error) {
    console.error(error)
  }
}

const rejectionReason = ref('')
const isUpdatingDocument = ref(false)
const showRejectDialog = ref(false)

const updateDocumentStatus = async (id: number, status: string) => {
  isUpdatingDocument.value = true
  await $api(`/pipeline/document/${id}/status/update`, {
    method: 'POST',
    body: {
      status,
      rejected_reason: rejectionReason.value,
    },
  })
    .then(async (res: any) => {
      responseMessage.value = 'Document updated successfully'
      responseStatus.value = res.status || 200
      isNotificationVisible.value = true
      fetchAboutData()
      pipelineData.value = await $api(`/get/UI/specific/pipeline/${Number(pipelineId.value)}`)
      counter.value += 1
      showRejectDialog.value = false
      rejectionReason.value = ''
    })
    .catch((err: any) => {
      responseMessage.value = 'Failed to update document status.'
      responseStatus.value = err.status || 500
      isNotificationVisible.value = true
    })
    .finally(() => {
      isUpdatingDocument.value = false
    })
}

const sendingToBank = ref(false)

const sendToBank = async (id: string) => {
  sendingToBank.value = false
  await $api(`/pipeline/${id}/send-to-bank`, {
    method: 'GET',
  })
    .then(async (res: any) => {
      responseMessage.value = 'Pipeline Details shared with bank successfully'
      responseStatus.value = res.status || 200
      isNotificationVisible.value = true
      fetchAboutData()
      pipelineData.value = await $api(`/get/UI/specific/pipeline/${Number(pipelineId.value)}`)
      counter.value += 1
      showRejectDialog.value = false
      rejectionReason.value = ''
    })
    .catch((err: any) => {
      responseMessage.value = 'Failed to share documents'
      responseStatus.value = err.status || 500
      isNotificationVisible.value = true
    })
    .finally(() => {
      sendingToBank.value = false
    })
}
</script>

<template>
  <VSnackbar
    v-model="isNotificationVisible"
    :color="responseStatus === 200 ? 'success' : 'error'"
    location="top end"
    variant="flat"
  >
    {{ responseMessage }}
  </VSnackbar>
  <VCard>
    <div class="d-flex justify-space-between">
      <VCardTitle class="headline">
        Pipeline Document Details
      </VCardTitle>
      <div>
        <VBtn
          v-if="!pipelineData?.document_link"
          class="mx-2 my-2"
          color="primary"
          :disabled="generatingLink"
          @click="generateLink"
        >
          <span v-if="!generatingLink">Generate and Share Document Link</span>
          <span v-else>Generating...</span>
        </VBtn>
        <VBtn
          v-if="pipelineData?.uploaded_documents?.length > 0 && !pipelineData?.uploaded_documents[0].sent_to_bank"
          class="mx-2 my-2"
          color="primary"
          :disabled="sendingToBank"
          @click="sendToBank(pipelineData?.id)"
        >
          <span v-if="!sendingToBank">Send To Bank</span>
          <span v-else>Generating...</span>
        </VBtn>
      </div>
    </div>
    <VCardText>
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
            <div
              v-if="item.crmApprovalStatus === 'approved'"
              class="d-flex align-center mt-3"
            >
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
              v-if="item.crmApprovalStatus === 'pending'"
              class="d-flex gap-2"
            >
              <VBtn @click="updateDocumentStatus(item.id, 'approved')">
                Approve
              </VBtn>
              <VBtn
                color="warning"
                @click="showRejectDialog = true"
              >
                Reject
              </VBtn>
              <VDialog
                v-model="showRejectDialog"
                max-width="500"
              >
                <VCard>
                  <VCardTitle>
                    Enter Rejection Reason for {{ item.originalName }}
                    <br>
                    <span v-if="item.documentName">{{ item.documentName }}</span>
                  </VCardTitle>
                  <VCardText>
                    <VForm @submit.prevent="updateDocumentStatus(item.id, 'rejected')">
                      <VTextarea
                        v-model="rejectionReason"
                        label="Rejection Reason"
                        placeholder="Enter the reason for rejection"
                        rows="3"
                        outlined
                      />
                      <div class="d-flex justify-end mt-4">
                        <VBtn
                          text
                          color="secondary"
                          class="mx-1"
                          @click="showRejectDialog = false"
                        >
                          Cancel
                        </VBtn>
                        <VBtn
                          color="primary"
                          type="submit"
                        >
                          Submit
                        </VBtn>
                      </div>
                    </VForm>
                  </VCardText>
                </VCard>
              </VDialog>
              <!--
                <VBtn
                color="warning"
                @click="showRejectDialog = true"
                >
                Reject
                </VBtn>
              -->
              <!--
                <VDialog
                max-width="787"
                :model-value="showRejectDialog"
                >
                <VCard class="pa-sm-8 pa-5">
                <VCardText>
                <VForm
                class="mt-6"
                @submit.prevent="updateDocumentStatus(item.id, 'rejected')"
                >
                <VRow>
                <VCol
                cols="12"
                md="12"
                >
                <AppTextarea
                v-model="rejectionReason"
                counter
                label="Rejection Reason"
                placeholder="Enter Rejection Reason"
                />
                </VCol>
                <VCol
                class="d-flex flex-wrap justify-center gap-4"
                cols="12"
                >
                <VBtn type="submit">
                Submit
                </VBtn>
                </VCol>
                </VRow>
                </VForm>
                </VCardText>
                </VCard>
                </VDialog>
              -->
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
      <div
        v-if="pipelineData?.document_link && requiredDocuments.length > 0"
        :key="counter"
      >
        <VCardText>
          <template
            v-for="(item, key) in requiredDocuments"
            :key="key"
          >
            <Document
              :document="item"
              @change="handleFileRemove"
              @update:file-data="handleFileDataUpdate"
            />
          </template>
          <VRow>
            <VCol>
              <div class="d-flex gap-4 align-items-end">
                <div v-if="isSubmitted">
                  <VProgressCircular
                    color="primary"
                    indeterminate
                  />
                </div>
                <div v-else>
                  <VBtn
                    type="submit"
                    @click="submit"
                  >
                    Submit
                  </VBtn>
                </div>
              </div>
            </VCol>
          </VRow>
        </VCardText>
      </div>
    </VCardText>
  </VCard>
</template>
