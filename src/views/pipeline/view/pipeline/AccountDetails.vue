<script lang="ts" setup>
import { computed } from 'vue'
import Documents from '../Documents.vue'

const props = defineProps<Props>()

const isDocumentsDialogVisble = ref(false)

definePage({
  meta: {
    navActiveLink: 'pipeline-leads-Leads',
    key: 'tab',
    action: 'manage',
    subject: 'View Lead',
  },
})

const products = ref([])
const isLoadingProducts = ref(false)

const loadProducts = async () => {
  isLoadingProducts.value = true
  try {
    const response = await $api('/products', {
      method: 'GET',
    })

    products.value = response.map((product: any) => product.name)
  }
  catch (error) {
    console.error('Failed to load products:', error)
  }
  finally {
    isLoadingProducts.value = false
  }
}

loadProducts()

interface Props {
  id: string
}

interface Pipeline {
  id: string
  stage: 'Contact' | 'Lead' | 'Opportunity' | 'Cold' | 'Reject' | 'Closed'
  name: string
  company: string
  tatDays: number
  department?: string // nullable
  lead_type: 'individual' | 'corporate'
  product: ''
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

const pipelineData = ref<Pipeline>()

const pipelineId = computed(() => props.id)

const formFields = ref([
  // Example fields based on the Pipeline interface
  {
    key: 'stage',
    type: 'select',
    model: 'stage',
    label: 'Stage',
    placeholder: 'Select Stage',
    options: ['Contact', 'Lead', 'Opportunity', 'Cold', 'Reject', 'Closed'],
  },
  { key: 'name', type: 'text', model: 'name', label: 'Name', placeholder: 'Enter Name' },
  { key: 'company', type: 'text', model: 'company', label: 'Company', placeholder: 'Enter Company Name' },
  { key: 'department', type: 'text', model: 'department', label: 'Department', placeholder: 'Enter Department' },
  {
    key: 'lead_type',
    type: 'select',
    model: 'lead_type',
    label: 'Lead Type',
    placeholder: 'Select Lead Type',
    options: ['individual', 'corporate'],
  },
  {
    key: 'product',
    type: 'select',
    model: 'product',
    label: 'Product',
    placeholder: 'Select Product',
    options: products.value,
  },
  { key: 'email', type: 'email', model: 'email', label: 'Email', placeholder: 'Enter Email' },
  { key: 'phone_number', type: 'tel', model: 'phone_number', label: 'Phone Number', placeholder: 'Enter Phone Number' },
  {
    key: 'point_of_contact',
    type: 'text',
    model: 'point_of_contact',
    label: 'Point of Contact',
    placeholder: 'Enter Point of Contact',
  },
  {
    key: 'contact_role',
    type: 'text',
    model: 'contact_role',
    label: 'Contact Role',
    placeholder: 'Enter Contact Role',
  },
  {
    key: 'whatsapp_number',
    type: 'tel',
    model: 'whatsapp_number',
    label: 'WhatsApp Number',
    placeholder: 'Enter WhatsApp Number',
  },
  { key: 'region', type: 'text', model: 'region', label: 'Region', placeholder: 'Enter Region' },
  { key: 'country', type: 'text', model: 'country', label: 'Country', placeholder: 'Enter Country' },
  { key: 'industry', type: 'text', model: 'industry', label: 'Industry', placeholder: 'Enter Industry' },
  { key: 'location', type: 'text', model: 'location', label: 'Location', placeholder: 'Enter Location' },
  { key: 'campaign', type: 'text', model: 'campaign', label: 'Campaign', placeholder: 'Enter Campaign' },

  {
    key: 'gender',
    type: 'select',
    model: 'gender',
    label: 'Gender',
    placeholder: 'Select Gender',
    options: ['male', 'female', 'other'],
  },
  {
    key: 'status',
    type: 'select',
    model: 'status',
    label: 'Status',
    placeholder: 'Select Status',
    options: ['hot', 'warm', 'cold'],
  },
  {
    key: 'priority',
    type: 'select',
    model: 'priority',
    label: 'Priority',
    placeholder: 'Select Priority',
    options: ['high', 'medium', 'low'],
  },
  {
    key: 'source',
    type: 'select',
    model: 'source',
    label: 'Source',
    placeholder: 'Select Source',
    options: ['Email', 'Marketing', 'Outdoor', 'LinkedIn', 'Messages', 'Google', 'Adverts'],
  },
  { key: 'owner', type: 'text', model: 'owner', label: 'Owner', placeholder: 'Enter Owner' },
  { key: 'branch', type: 'text', model: 'branch', label: 'Branch', placeholder: 'Enter Branch' },
  {
    key: 'associated_user',
    type: 'text',
    model: 'associated_user',
    label: 'Associated User',
    placeholder: 'Enter Associated User',
  },
  {
    key: 'interaction_type',
    type: 'select',
    model: 'interaction_type',
    label: 'Interaction Type',
    placeholder: 'Select Interaction Type',
    options: ['phone', 'email', 'sms', 'physical'],
  },
  {
    key: 'very_next_step',
    type: 'text',
    model: 'very_next_step',
    label: 'Very Next Step',
    placeholder: 'Enter Very Next Step',
  },
  { key: 'note', type: 'textarea', model: 'note', label: 'Note', placeholder: 'Enter Note' },
  {
    key: 'document_link',
    type: 'text',
    model: 'document_link',
    label: 'Auto Generated Document Link',
    placeholder: 'Enter Document URL',
  },
])

onMounted(async () => {
  pipelineData.value = await $api(`/get/UI/specific/pipeline/${Number(pipelineId.value)}`).catch(err => console.log(err))
})
</script>

<template>
  <VCard>
    <VCardTitle class="headline">
      Pipeline Details
    </VCardTitle>
    <VCardText>
      <VForm @submit.prevent="() => {}">
        <VRow v-if="pipelineData">
          <template
            v-for="field in formFields"
            :key="field.key"
          >
            <VCol
              cols="12"
              md="6"
            >
              <AppTextField
                v-model="pipelineData[field.model]"
                :label="field.label"
                :placeholder="field.placeholder"
                readonly
              />
            </VCol>
          </template>

          <!-- Display document link if it exists -->
          <VCol
            v-if="pipelineData?.document_link && pipelineData?.uploaded_documents_count > 0"
            cols="12"
            md="6"
          >
            <VBtn
              color="primary"
              @click="isDocumentsDialogVisble = !isDocumentsDialogVisble"
            >
              View Uploaded Documents
            </VBtn>
            <VDialog
              max-width="787"
              :model-value="isDocumentsDialogVisble"
            >
              <Documents :id="pipelineData?.id" />
            </VDialog>
          </VCol>
        </VRow>
      </VForm>
    </VCardText>
  </VCard>
</template>
