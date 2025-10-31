<script lang="ts" setup>
import { ref } from 'vue'

const prop = defineProps<Props>()
const emit = defineEmits(['update:fileData', 'change'])

interface FileData {
  file: File
  url: string
}

interface Props {
  document: string
}

const document = ref(prop.document)
const required = ref(prop.required ? prop.required : false)

const fileData = ref<FileData>()
const pdfSrc = ref<string | null>(null)
const isDialogVisible = ref(false)
const isEnabledButton = ref(true)

function previewPDF(event: Event) {
  const input = event.target as HTMLInputElement
  if (!input.files || input.files.length === 0) {
    // eslint-disable-next-line no-alert
    alert('No file selected!')
    input.value = ''
    clearFileData()

    return
  }
  const file = input.files[0]
  if (file.type !== 'application/pdf') {
    // eslint-disable-next-line no-alert
    alert('Please select a PDF file.')
    input.value = ''
    clearFileData()

    return
  }
  if (file.size > 2500000) {
    // eslint-disable-next-line no-alert
    alert('The PDF file is too large.')
    input.value = ''
    clearFileData()

    return
  }

  isEnabledButton.value = false

  const reader = new FileReader()

  reader.onload = e => {
    if (e.target?.result) {
      pdfSrc.value = e.target.result as string

      // Construct newFileData object with correct types
      const newFileData: FileData = { file, url: e.target.result as string }

      updateFileData(newFileData, document.value)
    }
  }
  reader.readAsDataURL(file)
}

function updateFileData(newFileData: FileData, documentName: string) {
  fileData.value = newFileData

  const data = {
    url: newFileData.url,
    file: newFileData.file,
    name: documentName,
  }

  emit('update:fileData', data)
}

function clearFileData() {
  emit('change', fileData.value)
}
</script>

<template>
  <VRow>
    <VCol
      cols="12"
      md="9"
    >
      <h6 class="text-h6 font-weight-medium">
        {{ document }}
      </h6>
      <VFileInput
        accept="application/pdf"
        clearable
        label="Select PDF"
        :required="required"
        @change="previewPDF"
        @click:clear="clearFileData"
      />
    </VCol>
    <VCol
      cols="12"
      md="3"
    >
      <VDialog
        v-model="isDialogVisible"
        class="v-dialog-sm demo-space-x"
      >
        <!-- Dialog Activator -->
        <template #activator="{ props }">
          <VBtn
            :disabled="isEnabledButton"
            color="success"
            v-bind="props"
            class="mt-5"
          >
            Preview
          </VBtn>
        </template>

        <!-- Dialog close btn -->
        <DialogCloseBtn @click="isDialogVisible = !isDialogVisible" />

        <!-- Dialog Content -->
        <VCard title="File Upload">
          <VCardText>
            <iframe
              v-if="pdfSrc"
              :src="pdfSrc"
              height="500"
              style="border: none;"
              width="100%"
            />
          </VCardText>
        </VCard>
      </VDialog>
    </VCol>
  </VRow>
</template>

<style scoped>
.v-dialog-sm .v-card {
  max-inline-size: 800px;
}
</style>
