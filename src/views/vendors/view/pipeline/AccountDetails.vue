<script lang="ts" setup>
import { computed } from 'vue'
import Documents from '../Documents.vue'

const props = defineProps<Props>()

const isDocumentsDialogVisble = ref(false)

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

interface Pipeline {
  id: string
  stage: ''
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
    options: ['Purchase', 'Procurement', 'Legal', 'Finance', 'Directors', 'Closed'],
  },
  { key: 'name', type: 'text', model: 'name', label: 'Name', placeholder: 'Enter Name' },
  { key: 'company', type: 'text', model: 'company', label: 'Company', placeholder: 'Enter Company Name' },
  {
    key: 'bank_name',
    type: 'text',
    model: 'bank_name',
    label: 'Associated Bank',
  },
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
    options: ['Vendor Financing Receivable', 'Dealer Financing', 'Factoring With Recourse', 'Factoring Without Recourse'],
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

const pipelineSelectedProducts = ref<Array<any>>([])

onMounted(async () => {
  pipelineData.value = await $api(`/get/UI/specific/pipeline/${Number(pipelineId.value)}`).catch(err => console.log(err))

  pipelineData.value.selected_products.forEach((selectedProduct: any) => {
    if (selectedProduct.product_type && selectedProduct.product_type.name && selectedProduct.product_type.name !== 'Vendor Financing')
      pipelineSelectedProducts.value.push(selectedProduct.product_type.name)

    if (selectedProduct.product_code && selectedProduct.product_code.name)
      pipelineSelectedProducts.value.push(selectedProduct.product_code.name)
  })

  pipelineSelectedProducts.value = pipelineSelectedProducts.value.filter((value, index, array) => array.indexOf(value) === index)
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
              v-if="field.model !== 'product'"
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
            <VCol
              v-if="field.model === 'product' && pipelineSelectedProducts.length > 0"
              cols="12"
              md="12"
            >
              <AppTextField
                v-model="pipelineSelectedProducts"
                :items="['Vendor Financing Receivable', 'Dealer Financing', 'Factoring With Recourse', 'Factoring Without Recourse']"
                label="Product(s)"
                multiple
                chips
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
