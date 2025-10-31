<script lang="ts" setup>
import { ref } from 'vue'
import Document from '@/views/documents/Document.vue'

interface Props {
  documents: any
  bank: number
  name: string
  pipeline?: string
}

interface FileData {
  file: File
  url: string
  name?: string
}

const props = defineProps<Props>()

const files = ref<FileData[]>([])

const documents = ref(props.documents)
const selectedBankId = toRef(() => props.bank)

const bankName = computed(() => props.name)

const isDialogVisible = ref(false)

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
const isSuccessful = ref(false)

const errors = ref<Record<string, number | undefined>>({
  message: undefined,
  statusCode: undefined,
})

const success = ref<Record<string, number | undefined>>({
  message: undefined,
  statusCode: undefined,
})

const router = useRouter()

const submit = async () => {
  const formData = new FormData()

  formData.append('pipeline_id', props.pipeline || '')
  formData.append('bank_id', selectedBankId.value.toString())
  files.value.forEach(fileData => {
    formData.append(`files[${fileData.name}]`, fileData.file)
  })

  isSubmitted.value = true
  try {
    const res = await $api('/lead/documents/upload', {
      method: 'POST',
      body: formData,
      onResponseError({ response }) {
        errors.value = response._data.errors
      },
    })

    const { message } = res

    isSuccessful.value = true
    success.value.message = message
  }
  catch (error) {
    console.error(error)
  }
  await nextTick(() => {
    router.push(`/pipeline/view/pipeline/${props.pipeline}/account`)
  })
}
</script>

<template>
  <VSnackbar
    v-model="isSuccessful"
    color="success"
    location="top end"
    variant="flat"
  >
    Link Successfully generated.
  </VSnackbar>
  <VDialog
    v-model="isDialogVisible"
    :width="$vuetify.display.mdAndDown ? 'auto' : 1500"
  >
    <VCard>
      <VCardTitle>Upload Documents for {{ bankName }}</VCardTitle>

      <VCardText>
        <div
          v-for="(document, key) in documents"
          :key="document.id"
        >
          <div v-if="key === ''">
            <span class="font-weight-bold text-h5">
              Documents for all products:
            </span>
            <VRow>
              <VCol
                v-for="document_details in document"
                :key="document_details.id"
                cols="12"
                md="4"
              >
                <Document
                  :document="document_details.name"
                  @change="handleFileRemove"
                  @update:file-data="handleFileDataUpdate"
                />
              </VCol>
            </VRow>
          </div>
          <div
            v-if="key === 'Vendor Financing'"
            class="mt-4"
          >
            <div
              v-for="(vfr_docs, vfr_key) in Object.groupBy(document, ({ product_code }) => product_code.name)"
              :key="vfr_docs.id"
              class=""
            >
              <span class="font-weight-bold text-h5">
                Documents for {{ vfr_key }}:
              </span>
              <VRow>
                <VCol
                  v-for="document_details in document"
                  :key="document_details.id"
                  cols="12"
                  md="4"
                >
                  <Document
                    :document="document_details.name"
                    @change="handleFileRemove"
                    @update:file-data="handleFileDataUpdate"
                  />
                </VCol>
              </VRow>
            </div>
          </div>
          <div
            v-if="key === 'Dealer Financing'"
            class="mt-4"
          >
            <span class="font-weight-bold text-h5">
              Documents for Dealer Financing:
            </span>
            <VRow>
              <VCol
                v-for="document_details in document"
                :key="document_details.id"
                cols="12"
                md="4"
              >
                <Document
                  :document="document_details.name"
                  @change="handleFileRemove"
                  @update:file-data="handleFileDataUpdate"
                />
              </VCol>
            </VRow>
          </div>
        </div>
        <div class="d-flex gap-4 align-items-end mt-4">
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
      </VCardText>
    </VCard>
  </VDialog>

  <VCard flat>
    <VCardTitle class="d-flex justify-space-between align-center">
      <span>
        Documents Required By {{ bankName }}
      </span>
      <VBtn
        v-if="documents"
        color="primary"
        @click="isDialogVisible = true"
      >
        Upload Documents
      </VBtn>
    </VCardTitle>

    <VCardText>
      <span
        v-for="(document, key) in documents"
        :key="document.id"
      >
        <template v-if="key === ''">
          <div class="d-flex gap-2">
            <span class="font-weight-bold">
              Documents for all products:
            </span>
            <div
              v-for="document_details in document"
              :key="document_details.id"
            >
              <span>
                {{ `${document_details.name}` }}
              </span>
              <span>,</span>
            </div>
          </div>
        </template>
        <template v-if="key === 'Vendor Financing'">
          <div
            v-for="(vfr_docs, vfr_key) in Object.groupBy(document, ({ product_code }) => product_code.name)"
            :key="vfr_docs.id"
            class="d-flex gap-2"
          >
            <span class="font-weight-bold">
              Documents for {{ vfr_key }}:
            </span>
            <div
              v-for="document_details in vfr_docs"
              :key="document_details.id"
            >
              <span>
                {{ `${document_details.name}` }}
              </span>
              <span>,</span>
            </div>
          </div>
        </template>
        <template v-if="key === 'Dealer Financing'">
          <div class="d-flex gap-2">
            <span class="font-weight-bold">
              Documents for Dealer Financing:
            </span>
            <div
              v-for="document_details in document"
              :key="document_details.id"
            >
              <span>
                {{ `${document_details.name}` }}
              </span>
              <span>,</span>
            </div>
          </div>
        </template>
      </span>
    </VCardText>
  </VCard>
</template>
