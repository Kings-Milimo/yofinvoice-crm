<script lang="ts" setup>
import type { User } from '@core/types'

definePage({
  meta: {
    navActiveLink: 'pipeline-leads-Leads',
    key: 'tab',
    action: 'manage',
    subject: 'View Lead',
  },
})

const props = defineProps<Props>()

const emit = defineEmits<{
  (e: 'changeLoading', isLoading: true): void
}>()

interface Props {
  pipeline: string
  bank: number
}

interface Url {
  url?: string
}

const urlLink = ref<Url>()
const isLinkGenerated = ref(true)

const errors = ref<Record<string, number | undefined>>({
  message: undefined,
  statusCode: undefined,
})

const userData = useCookie<User>('userData')
const userName = ref<string>(userData.value.name)
const router = useRouter()

const opportunityDetails = {
  stage: 'Opportunity',
  bank_name: 'bank_name',
  product: 'Vendor Financing',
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

const statusItems = [
  'Converted',
  'Moved to SCF',
  'Contact us in 2 -3 months',
  'Contact us Later',
  'Agreement Signing',
  'Assign Financier',
  'Document Collection',
  'Future Opportunities',
  'In discussion',
  'Lost',
  'Not Interested',
  'Bank',
]

const bankID = toRef(() => props.bank)
const pipelineID = computed(() => props.pipeline)
const associatedUser = computed(() => opportunityDetailsLocal.value.contact_id)

const generateLink = async () => {
  emit('changeLoading', true)
  try {
    const res = await $api('/generate/documents/link', {
      method: 'POST',
      body: {
        bank: bankID.value,
        pipeline: pipelineID.value,
        associated_user: associatedUser.value,
      },
      onResponseError({ response }) {
        errors.value = response._data.errors
      },
    })

    const { url } = res

    urlLink.value = url
    isLinkGenerated.value = false
  }
  catch (error) {
    console.error(error)
  }
}

const navigateToOpportunityTab = async (tabName: string) => {
  await nextTick()
  await router.push(`/pipeline/opportunity/${tabName}`)
}

const convertToOpportunity = async () => {
  try {
    opportunityDetailsLocal.value.bank = bankID.value;

    const res = await $api(`/store/UI/pipeline/opportunity/data/${props.pipeline}`, {
      method: 'POST',
      body: opportunityDetailsLocal.value,
      onResponseError({ response }) {
        errors.value = response._data.errors;
      },
    });

    console.log(res);

    const { message } = res;

    console.log(message);
    await navigateToOpportunityTab('Opportunity');
  } catch (error) {
    console.error(error);
  }
};

interface Member {
  avatar: string
  name: string
  email: string
}

interface Pipeline {
  product: string
  company: string
  point_of_contact: string
  priority: string
  source: string
  industry: string
  bank_name: string
  status: string

}

const { data: usersData, execute: fetchAssociation } = await useApi<any>(createUrl('/get/UI/associated/contacts', {
  query: {
    pipeline_id: pipelineID.value,
  },
}))

const membersList: Ref<Member[]> = computed(() => usersData.value)

const {
  data: dataPipeline,
  execute: fetchPipeline,
} = await useApi<any>(createUrl(`/get/specific/pipeline/${pipelineID.value}`))

const specificPipeline: Ref<Pipeline[]> = computed(() => dataPipeline.value)

fetchAssociation()
fetchPipeline()
</script>

<template>
  <div>
    <VForm @submit.prevent="() => {}">
      <VContainer>
        <VCard class="p-2 m-5">
          <VCol>
            <VCol
              class="d-flex gap-4 align-items-end"
              cols="12"
            >
              <VBtn
                type="submit"
                @click="convertToOpportunity"
              >
                Save Bank Changes
              </VBtn>
            </VCol>
          </VCol>
        </VCard>
      </VContainer>
    </VForm>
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
</template>

<style lang="scss" scoped>
.drop-zone {
  border: 2px dashed rgba(var(--v-theme-on-surface), 0.12);
  border-radius: 6px;
}
</style>

<style lang="scss">
.ProseMirror {
  p {
    margin-block-end: 0;
  }

  padding: 0.5rem;
  outline: none;
}
</style>
