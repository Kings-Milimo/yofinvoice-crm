<script lang="ts" setup>
import { computed, defineEmits, defineProps, onMounted, ref } from 'vue'
import { useRouter } from 'vue-router' // Import useRouter for navigation

const props = defineProps<Props>()
const emit = defineEmits<Emit>()
const router = useRouter() // Initialize router for navigation

const contactID = ref<number>()
const isSending = ref<boolean>(false)
const generatedUrl = ref<string>('') // Store the generated URL here

interface Props {
  isDialogVisible: boolean
  pipeline: number
}

const errors = ref<Record<string, number | undefined>>({
  message: undefined,
  statusCode: undefined,
})

interface Emit {
  (e: 'update:isDialogVisible', val: boolean): void
  (e: 'update:isSend', val: boolean): void
}

const dialogVisibleUpdate = (val: boolean) => {
  emit('update:isDialogVisible', val)
}

const {
  data: fetchedData,
  execute: fetchProducts,
} = await useApi<any>(createUrl(`/get/UI/pipeline/${props.pipeline}`))

const pipelineData = computed(() => fetchedData.value)
const bankId = computed(() => Number(pipelineData.value.bank_id))

const {
  data: fetchedDocument,
  execute: fetchDocuments,
} = await useApi<any>(createUrl(`/UI/get/bank/documents/${bankId.value}/${pipelineData.value.id}`))

const documents = computed(() => fetchedDocument.value)

const generateLink = async () => {
  try {
    const res = await $api('/generate/documents/link', {
      method: 'POST',
      body: {
        bank: pipelineData.value.bank_id,
        pipeline: props.pipeline,
        associated_user: contactID.value ?? props.pipeline,
      },
      onResponseError({ response }) {
        errors.value = response._data.errors
      },
    })

    const { url } = res

    generatedUrl.value = url // Store the generated URL in the ref

    console.log(url)
  }
  catch (error) {
    console.error(error)
  }
  emit('update:isDialogVisible', false)
}

const submit = () => {
  isSending.value = true
  generateLink()
  setTimeout(() => {
    emit('update:isDialogVisible', false)
    emit('update:isSend', true)
  }, 3000)
}

const { data: usersData, execute: fetchAssociation } = await useApi<any>(createUrl('/get/UI/associated/contacts', {
  query: {
    pipeline_id: props.pipeline,
  },
}))

const membersList = computed(() => usersData.value)

const userEmail = computed(() => {
  const member = membersList.value.find((item: any) => item.id === contactID.value)

  return member ? member.email : ''
})

onMounted(() => {
  fetchProducts()
  fetchDocuments()
  fetchAssociation()
})
</script>

<template>
  <VDialog
    :model-value="props.isDialogVisible"
    max-width="900"
    @update:model-value="dialogVisibleUpdate"
  >
    <!-- 👉 dialog close btn -->
    <DialogCloseBtn @click="emit('update:isDialogVisible', false)" />

    <VCard>
      <VCardText class="pa-5 pa-sm-16">
        <h3 class="text-h3 text-center mb-2">
          Documents to Share
        </h3>
        <p class="text-sm-body-1 text-center text-disabled">
          All Documents required by {{ documents[0].bank }} Bank
        </p>
        <p
          v-if="userEmail"
          class="text-sm-body-1 text-center"
        >
          A link will be shared to {{ userEmail }}
        </p>
        <AppSelect
          v-model="contactID"
          :items="membersList"
          :rules="[requiredValidator]"
          item-title="name"
          item-value="id"
          label="Select Contact Person"
        />

        <div class="d-flex gap-4 mt-4">
          <div
            v-for="document in documents"
            :key="document.id"
          >
            <div class="d-flex gap-2">
              <VAvatar
                class="me-3"
                color="success"
                height="30"
                variant="tonal"
                width="50"
              >
                <VIcon
                  :size="26"
                  icon="tabler-clipboard-text"
                />
              </VAvatar>
              <div class="my-auto">
                {{ document.name }}
              </div>
            </div>
          </div>
        </div>
        <div
          v-if="isSending"
          class="mt-4"
        >
          <VProgressCircular
            color="success"
            indeterminate
          />
        </div>
        <div v-else>
          <VBtn
            type="submit"
            class="mt-4"
            @click="submit"
          >
            Share documents
          </VBtn>

          <!-- Display the generated URL here -->
          <div v-if="generatedUrl">
            <p>Click the link to access the documents: </p>
            <a
              :href="generatedUrl"
              target="_blank"
            >{{ generatedUrl }}</a>
          </div>
        </div>
      </VCardText>
    </VCard>
  </VDialog>
</template>

<style lang="scss">
.refer-link-input {
  .v-field--appended {
    padding-inline-end: 0;
  }

  .v-field__append-inner {
    padding-block-start: 0.125rem;
  }
}
</style>
