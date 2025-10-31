<script lang="ts" setup>
import type { User } from '@core/types'

const props = defineProps<Props>()

const emit = defineEmits<{
  (e: 'changeLoading', isLoading: true): void
}>()

definePage({
  meta: {
    navActiveLink: 'pipeline-leads-Leads',
    key: 'tab',
    action: 'manage',
    subject: 'View Lead',
  },
})

interface Props {
  pipeline: string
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

const pipelineID = computed(() => props.pipeline)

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

// const membersList: Ref<Member[]> = computed(() => usersData.value)

const {
  data: dataPipeline,
  execute: fetchPipeline,
} = await useApi<any>(createUrl(`/get/specific/pipeline/${pipelineID.value}`))

const specificPipeline: Ref<Pipeline[]> = computed(() => dataPipeline.value)

const pipelineSelectedProducts = ref<Array<any>>([])

dataPipeline.value[0].selected_products.forEach((selectedProduct: any) => {
  if (selectedProduct.product_type && selectedProduct.product_type.name && selectedProduct.product_type.name !== 'Vendor Financing')
    pipelineSelectedProducts.value.push(selectedProduct.product_type.name)

  if (selectedProduct.product_code && selectedProduct.product_code.name)
    pipelineSelectedProducts.value.push(selectedProduct.product_code.name)

  // pipelineSelectedProducts.value.push(selectedProduct.product_type.name)
})

pipelineSelectedProducts.value = pipelineSelectedProducts.value.filter((value, index, array) => array.indexOf(value) === index)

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
fetchAssociation()
fetchPipeline()
</script>

<template>
  <VCard class="p-2 m-5">
    <VCardText>
      <VRow>
        <VCol
          cols="12"
          md="4"
        >
          <AppTextField
            v-model="specificPipeline[0].company"
            :items="['company']"
            label="Company"
            readonly
          />
        </VCol>
        <VCol
          cols="12"
          md="4"
        >
          <AppTextField
            v-model="specificPipeline[0].point_of_contact"
            :items="['point_of_contact']"
            label="Contact Person"
            readonly
          />
        </VCol>
        <!-- 👉 Email -->
        <VCol
          cols="12"
          md="4"
        >
          <AppTextField
            v-model="specificPipeline[0].priority"
            label="Priority"
            placeholder="Select Item"
            readonly
          />
        </VCol>
        <!-- 👉 City -->
        <VCol
          cols="12"
          md="4"
        >
          <AppTextField
            v-model="specificPipeline[0].status"
            :items="statusItems"
            label="Status"
            readonly
          />
        </VCol>
        <VCol
          cols="12"
          md="4"
        >
          <AppTextField
            v-model="specificPipeline[0].source"
            label="Source"
            placeholder="Select Item"
            readonly
          />
        </VCol>
        <VCol
          cols="12"
          md="4"
        >
          <AppTextField
            v-model="specificPipeline[0].industry"
            label="Industry"
            placeholder="Select Item"
            readonly
          />
        </VCol>
        <VCol
          cols="12"
          md="12"
        >
          <AppTextField
            v-model="pipelineSelectedProducts"
            :items="products"
            :placeholder="specificPipeline[0].product"
            label="Product"
            readonly
          />
        </VCol>
      </VRow>
    </VCardText>
  </VCard>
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
