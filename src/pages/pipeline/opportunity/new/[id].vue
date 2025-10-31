<script lang="ts" setup>
import type { Company, RouteParams } from '../index'
import type { User } from '@/@core/types'
import ActivityTimeline from '@/views/pipeline/opportunity/ActivityTimeline.vue'
import CompanyDetails from '@/views/pipeline/opportunity/CompanyDetails.vue'
import OtherDetails from '@/views/pipeline/opportunity/OtherDetails.vue'
import Remarks from '@/views/pipeline/opportunity/Remarks.vue'

definePage({
  meta: {
    navActiveLink: 'pipeline-leads-Leads',
    key: 'tab',
    action: 'view',
    subject: 'dashboard',
  },
})

const addedDocumentsCount = ref(0)
const addedDocuments = ref([])

interface ApiResponse<T> {
  data: T
}

const isDialogVisible = ref(false)
const isLinkGenerated = ref(false)
const companyDetail = ref<Company>()
const route = useRoute()
const pipeline = ref<string | undefined>((route.params as RouteParams).id)

const { data, error } = await useApi<ApiResponse<Company>>(`/get/UI/pipeline/${pipeline.value}`)

watch(isDialogVisible, value => {
  if (!value)
    return

  setTimeout(() => {
    isDialogVisible.value = false
    isLinkGenerated.value = true
  }, 4000)
})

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

const associatedUser = computed(() => opportunityDetailsLocal.value.contact_id)

const generateLink = async () => {
  isDialogVisible.value = true
  try {
    const res = await $api('/generate/documents/link', {
      method: 'POST',
      body: {
        pipeline: route.params.id,
        associated_user: associatedUser.value,
        documents: JSON.stringify(addedDocuments.value),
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

const closeLead = async () => {
  try {
    const res = await $api(`/pipeline/${route.params.id}/stage/close`, {
      method: 'GET',
    })

    const { url } = res

    urlLink.value = url
    await navigateToOpportunityTab('Closed')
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
        v-if="addedDocumentsCount > 0"
        color="primary"
        type="submit"
        variant="tonal"
        @click="generateLink"
      >
        Generate Link
      </VBtn>

      <VBtn
        v-if="addedDocumentsCount > 0"
        type="submit"
        @click="convertToOpportunity"
      >
        Convert to Opportunity
      </VBtn>
      <VBtn
        v-else
        type="submit"
        @click="closeLead"
      >
        Close Lead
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
      lg="12"
      md="12"
      sm="12"
    >
      <VCard>
        <VCardText>
          <VBtn
            color="primary"
            @click="addedDocumentsCount++"
          >
            Add Docment
          </VBtn>
          <VRow class="my-auto">
            <VCol
              v-for="count in addedDocumentsCount"
              :key="count"
              cols="12"
              md="4"
            >
              <AppTextField
                v-model="addedDocuments[count]"
                label="Document Name"
              />
            </VCol>
          </VRow>
        </VCardText>
      </VCard>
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
