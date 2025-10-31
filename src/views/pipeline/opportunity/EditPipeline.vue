<script lang="ts" setup>
import { ref, computed, onMounted } from 'vue'

interface Props {
  pipeline: number
  isDialogVisible: boolean
}

const props = defineProps<Props>()
const emit = defineEmits<Emit>()

const counties = [
  'Baringo',
  'Bomet',
  'Bungoma',
  'Busia',
  'Elgeyo Marakwet',
  'Embu',
  'Garissa',
  'Homa Bay',
  'Isiolo',
  'Kajiado',
  'Kakamega',
  'Kericho',
  'Kiambu',
  'Kilifi',
  'Kirinyaga',
  'Kisii',
  'Kisumu',
  'Kitui',
  'Kwale',
  'Laikipia',
  'Lamu',
  'Machakos',
  'Makueni',
  'Mandera',
  'Marsabit',
  'Meru',
  'Migori',
  'Mombasa',
  'Murang\'a',
  'Nairobi',
  'Nakuru',
  'Nandi',
  'Narok',
  'Nyamira',
  'Nyandarua',
  'Nyeri',
  'Samburu',
  'Siaya',
  'Taita Taveta',
  'Tana River',
  'Tharaka-Nithi',
  'Trans Nzoia',
  'Turkana',
  'Uasin Gishu',
  'Vihiga',
  'Wajir',
  'West Pokot',
]

interface Lead {
  stage: 'Contact' | 'Lead' | 'Opportunity' | 'Cold' | 'Reject' | 'Closed'
  name: string
  company: string
  department: string
  lead_type: 'individual' | 'corporate'
  product: 'vendor financing' | 'dealer financing'
  email: string
  phone_number: string
  point_of_contact: string
  whatsapp_number: string
  bank_id: string
  region: string
  industry?: string
  location?: string
  campaign?: string
  pipeline_id?: string
  contact_send_email_id?: string
  gender: 'male' | 'female' | 'other'
  status: 'hot' | 'warm' | 'cold'
  priority: 'high' | 'medium' | 'low'
  source: 'Email' | 'Marketing' | 'Outdoor' | 'LinkedIn' | 'Messages' | 'Google' | 'Adverts'
  owner: string
  branch: string
  associated_user: string
  interaction_type: 'phone' | 'email' | 'sms' | 'physical'
  very_next_step: string
  note?: string
}

interface Member {
  avatar: string
  name: string
  email: string
}

const response = await $api(`/get/UI/specific/pipeline/${props.pipeline}`, {
  method: 'GET',
})

const pipelineView = ref<Lead>(response)

console.log('Pipeline Data', pipelineView.value.gender)

interface Emit {
  (e: 'update:isDialogVisible', val: boolean): void
}

const dialogModelValueUpdate = (val: boolean) => {
  emit('update:isDialogVisible', val)
}

const { data: usersData, execute: fetchAssociation } = await useApi<any>(createUrl('/get/UI/associated/contacts', {
  query: {
    pipeline_id: props.pipeline,
  },
}))

const membersList: Ref<Member[]> = computed(() => usersData.value)

const detailsFields = ref([
  {
    key: 'leadType',
    label: 'Lead Type',
    value: computed(() => pipelineView.value.lead_type),
  },
  {
    key: 'name',
    label: computed(() => pipelineView.value.lead_type === 'corporate' ? 'Corporate Name' : 'Individual First Name'),
    value: computed(() => pipelineView.value.name),
  },
  {
    key: 'firstName',
    label: computed(() => pipelineView.value.lead_type === 'corporate' ? 'Contact First Name' : 'Individual Last Name'),
    value: computed(() => pipelineView.value.firstName),
  },
  {
    key: 'lastName',
    label: computed(() => pipelineView.value.lead_type === 'corporate' ? 'Contact Last Name' : 'Individual Last Name'),
    value: computed(() => pipelineView.value.lastName),
  },
  {
    key: 'contact',
    label: 'Contact Person',
    value: computed(() => membersList.value.find(member => member.id === pipelineView.value.contact_send_email_id)?.name),
  },
  {
    key: 'websiteUrl',
    label: 'Website URL',
    value: computed(() => pipelineView.value.websiteUrl),
  },
  {
    key: 'phoneNumber',
    label: 'Phone Number',
    value: computed(() => pipelineView.value.phone_number),
  },
  {
    key: 'whatsappNumber',
    label: 'WhatsApp Number',
    value: computed(() => pipelineView.value.whatsapp_number),
  },
  {
    key: 'gender',
    label: 'Gender',
    value: computed(() => pipelineView.value.gender),
  },
  {
    key: 'status',
    label: 'Status',
    value: computed(() => pipelineView.value.status),
  },
  {
    key: 'priority',
    label: 'Priority',
    value: computed(() => pipelineView.value.priority),
  },
  {
    key: 'product',
    label: 'Product Type',
    value: computed(() => pipelineView.value.product),
  },
  {
    key: 'source',
    label: 'Source',
    value: computed(() => pipelineView.value.source),
  },
  {
    key: 'region',
    label: 'Region',
    value: computed(() => pipelineView.value.region),
  },
])

onMounted(async () => {
  await fetchAssociation()
})
</script>

<template>
  <VDialog
    :model-value="props.isDialogVisible"
    :width="$vuetify.display.smAndDown ? 'auto' : 677"
    @update:model-value="dialogModelValueUpdate"
  >
    <!-- Dialog close btn -->
    <DialogCloseBtn @click="dialogModelValueUpdate(false)" />

    <VCard class="pa-sm-8 pa-5">
      <VCardItem class="text-center">
        <VCardTitle class="text-h3 mb-3">
          Opportunity Information
        </VCardTitle>
        <p class="mb-0">
          Opportunity Details.
        </p>
      </VCardItem>

      <VCardText>
        <VRow>
          <VCol cols="12">
            <h6 class="text-h6 font-weight-medium">
              Account Details
            </h6>
            <p class="mb-0">
              Enter your Account Details
            </p>
          </VCol>
          <template
            v-for="field in detailsFields"
            :key="field.key"
          >
            <VCol cols="12" md="6">
              <div>
                <strong>{{ field.label }}:</strong> {{ field.value }}
              </div>
            </VCol>
          </template>
        </VRow>
      </VCardText>
    </VCard>
  </VDialog>
</template>
