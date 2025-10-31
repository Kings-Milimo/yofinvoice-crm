<script lang="ts" setup>
import type { BankDocument, Company, Document, RouteParams } from '../index'
import type { User } from '@/@core/types'
import ActivityTimeline from '@/views/vendors/opportunity/ActivityTimeline.vue'
import CompanyDetails from '@/views/vendors/opportunity/CompanyDetails.vue'
import Documents from '@/views/vendors/opportunity/Documents.vue'
import OtherDetails from '@/views/vendors/opportunity/OtherDetails.vue'
import Remarks from '@/views/vendors/opportunity/Remarks.vue'

definePage({
  meta: {
    navActiveLink: 'vendors-leads-Leads',
    key: 'tab',
    action: 'view',
    subject: 'dashboard',
  },
})

interface ApiResponse<T> {
  data: T
}

const documentChange = ref(0)

const isDialogVisible = ref(false)
const isLinkGenerated = ref(false)
const companyDetail = ref<Company>()
const route = useRoute()
const pipeline = ref<string | undefined>((route.params as RouteParams).id)
const { data: pipelineData, execute: fetchData } = await useApi<any>(createUrl(`/details/UI/bank/documents?pipeline_id=${pipeline.value}`))
const bankDocuments: Ref<BankDocument[]> = computed(() => pipelineData.value.data)

interface Mapped {
  name: string
  bank_id: number
}

const mappedDocuments = computed<Mapped[]>(() => {
  return pipelineData.value.data.map((doc: BankDocument) => ({
    name: doc.name,
    bank_id: doc.id,
  }))
})

const selectedOption = ref({
  name: mappedDocuments.value[0].name,
  bank_id: mappedDocuments.value[0].bank_id,
})

fetchData()
onBeforeMount(() => fetchData())

const { data, error } = await useApi<ApiResponse<Company>>(`/get/UI/pipeline/${pipeline.value}`)

watch(isDialogVisible, value => {
  if (!value)
    return

  setTimeout(() => {
    isDialogVisible.value = false
    isLinkGenerated.value = true
  }, 4000)
})

const pipelineBankDocuments = ref<Document[]>([])

const getSelectedBankRequiredDocuments = async (bankId: number, pipelineId: any) => {
  const { data: BankDocuments } = await useApi<ApiResponse<Document>>(`bank/documents/${bankId}/${pipelineId}`)

  pipelineBankDocuments.value = BankDocuments.value
  documentChange.value++
}

watch(selectedOption, async (value: any) => {
  // Get Bank Documents
  getSelectedBankRequiredDocuments(value.bank_id, pipeline.value)
})

getSelectedBankRequiredDocuments(mappedDocuments.value[0].bank_id, pipeline.value)

if (error.value)
  console.log(error.value)
else if (data.value)
  companyDetail.value = data.value.data

interface Url {
  url?: string
}

const urlLink = ref<Url>()

const errors = ref<Record<string, number | undefined>>({
  message: undefined,
  statusCode: undefined,
})

const userData = useCookie<User>('userData')
const userName = ref<string>(userData.value.name)

const opportunityDetails = {
  stage: 'Opportunity',
  bank_name: 'bank_name',
  product: '',
  industry: 'ICT',
  tatDays: 0,
  priority: 'High',
  status: 'Converted',
  source: 'Email',
  customerType: 'Vendor',
  branch: 'None',
  email: 'Email',
  owner: userName,
  associatedUsers: '',
  contact_id: 0,
}

const opportunityDetailsLocal = ref(structuredClone(opportunityDetails))

const bankID = toRef(() => selectedOption.value.bank_id)
const associatedUser = computed(() => opportunityDetailsLocal.value.contact_id)

const generateLink = async () => {
  isDialogVisible.value = true
  try {
    const res = await $api('/generate/documents/link', {
      method: 'POST',
      body: {
        bank: bankID.value,
        pipeline: route.params.id,
        associated_user: associatedUser.value,
      },
      onResponseError({ response }) {
        errors.value = response._data.errors
        isDialogVisible.value = false
      },
    })

    const { url } = res

    urlLink.value = url
    isLinkGenerated.value = true
  }
  catch (err) {
    console.error(err)
  }
}

const router = useRouter()

const navigateToOpportunityTab = async (tabName: string) => {
  await nextTick()
  await router.push(`/pipeline/opportunity/${tabName}`)
}

const convertToOpportunity = async () => {
  try {
    opportunityDetailsLocal.value.bank = selectedOption.value.bank_id

    const res = await $api(`/store/UI/pipeline/opportunity/data/${route.params.id}`, {
      method: 'POST',
      body: opportunityDetailsLocal.value,
      onResponseError({ response }) {
        errors.value = response._data.errors
      },
    })

    const { url } = res

    urlLink.value = url
    await navigateToOpportunityTab('Opportunity')
  }
  catch (err) {
    console.error(err)
  }
}
</script>

<template>
  <VSnackbar
    v-model="isLinkGenerated"
    color="success"
    location="top end"
    variant="flat"
  >
    Link Successfully generated.
  </VSnackbar>
  <VDialog
    v-model="isDialogVisible"
    width="300"
  >
    <VCard
      color="primary"
      width="300"
    >
      <VCardText class="pt-3">
        Generating link
        <VProgressLinear
          :height="8"
          class="mb-0 mt-4"
          color="white"
          indeterminate
        />
      </VCardText>
    </VCard>
  </VDialog>
  <div class="d-flex justify-space-between mb-4">
    <div
      class="d-flex gap-4 align-items-end"
      cols="12"
    >
      <VBtn
        color="primary"
        type="submit"
        variant="tonal"
        @click="generateLink"
      >
        Generate Link
      </VBtn>

      <VBtn
        type="submit"
        @click="convertToOpportunity"
      >
        Convert to Opportunity
      </VBtn>
    </div>
    <template v-if="urlLink">
      <div class="d-flex align-center gap-x-2">
        <div class="d-flex flex-column">
          <a
            :href="urlLink.toString()"
            rel="noopener noreferrer"
            target="_blank"
          >
            <span
              :style="{ color: `${$vuetify.theme.global.current.colors.primary}` }"
              class="text-body-1 font-weight-medium"
            >{{ urlLink }}</span>
          </a>
        </div>
      </div>
    </template>
  </div>
  <VRow class="d-flex match-height">
    <VCol
      v-if="companyDetail"
      cols="4"
      lg="4"
      md="5"
    >
      <CompanyDetails :company-detail="companyDetail" />
    </VCol>
    <VCol
      cols="12"
      lg="4"
      md="4"
      sm="12"
    >
      <VCard flat>
        <VCardText>
          <AppSelect
            v-model="selectedOption"
            :items="mappedDocuments"
            item-title="name"
            item-value="bank_id"
            label="Select Bank"
            placeholder="Select Bank"
            return-object
            single-line
            @change="fetchData"
          />
        </VCardText>
      </VCard>
    </VCol>
    <VCol
      cols="12"
      lg="8"
      md="8"
      sm="12"
    >
      <Documents
        :key="documentChange"
        :bank="selectedOption.bank_id"
        :documents="pipelineBankDocuments"
        :name="selectedOption.name"
        :pipeline="pipeline"
      />
    </VCol>
  </VRow>
  <VRow>
    <VCol>
      <VRow>
        <VCol
          cols="12"
          lg="12"
          md="12"
          sm="12"
        >
          <OtherDetails
            v-if="pipeline"
            :bank="selectedOption.bank_id"
            :pipeline="pipeline"
          />
        </VCol>
      </VRow>
      <VRow>
        <VCol>
          <!-- Activity Component -->
          <ActivityTimeline />
        </VCol>
        <VCol>
          <!-- Remarks Component -->
          <Remarks :pipeline="pipeline" />
        </VCol>
      </VRow>
    </VCol>
  </VRow>
</template>
