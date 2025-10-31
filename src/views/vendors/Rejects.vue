<script lang="ts" setup>
import { ref } from 'vue'
import { VDataTableServer } from 'vuetify/labs/VDataTable'
import { RejectHeaders } from './index'
import { paginationMeta } from '@api-utils/paginationMeta'
import type { InteractionType } from '@/views/pipeline/InteractionType'

definePage({
  meta: {
    navActiveLink: 'lead-pipeline-opportunity-tab',
    key: 'tab',
  },
})

const router = useRouter()

const InteractionPage = defineAsyncComponent(() => import('@/views/pipeline/InteractionType/InteractionPage.vue'))
const KYCDocuments = defineAsyncComponent(() => import('@/views/pipeline/opportunity/KYCDocuments.vue'))
const EditPipeline = defineAsyncComponent(() => import('@/views/pipeline/opportunity/EditPipeline.vue'))

const marker = ref(true)
const iconIndex = ref(0)
const searchQuery = ref('')
const selectedStatus = ref()
const isAssociatedContact = ref(false)
const isSent = ref<boolean>(false)
const isEditPipeline = ref(false)
const associationPipeline = ref<number>(0)

// Data table options
const itemsPerPage = ref(10)
const page = ref(1)
const sortBy = ref()
const orderBy = ref()

const toggleMarker = () => {
  marker.value = !marker.value
}

const clearMessage = () => {
  searchQuery.value = ''
}

const resetIcon = () => {
  iconIndex.value = 0
}

const sendMessage = () => {
  resetIcon()
  clearMessage()
}

// Update data table options
const updateOptions = (options: any) => {
  page.value = options.page
  sortBy.value = options.sortBy[0]?.key
  orderBy.value = options.sortBy[0]?.order
}

const resolveStatus = (statusMsg: string) => {
  if (statusMsg === 'warm')
    return { text: 'Warm', color: 'warning' }

  if (statusMsg === 'hot')
    return { text: 'Hot', color: 'success' }

  return { text: 'cold', color: 'error' }
}

const product = ref<string | undefined>()
const filterCompany = ref<string | undefined>('')

const queryParams = computed(() => ({
  product: product.value, // Filter value
  status: selectedStatus.value,
  page: page.value,
  itemsPerPage: itemsPerPage.value,
  orderBy: orderBy.value,
}))

const { data: productsData, execute: fetchProducts } = await useApi<any>(
  createUrl('/get/UI/pipelines/rejects', { query: queryParams.value }),
)

const products = computed(() => productsData.value.data)
const totalProduct = computed(() => productsData.value.total)

const submitFilters = async () => {
  // Update the product value with the selected company name
  product.value = filterCompany.value

  // Fetch products with the updated filters
  await fetchProducts()
}

watch(
  () => productsData.value.data, // Watching the 'data' field of productsData
  (newData: any) => {
    // Check if product value exists and filter based on it
    if (product.value) {
      const filteredProducts = newData.filter(
        (item: any) => item.company === product.value,
      ) || []

      // Update the reactive productsData value with the filtered results
      productsData.value.data = filteredProducts
    }
  },
  { immediate: true }, // Trigger the watcher immediately for the initial state
)

const clearFilters = () => {
  filterCompany.value = ''
  page.value = 1
  submitFilters()
}

fetchProducts()

const associateUser = (id: number) => {
  associationPipeline.value = id // Update the pipeline ID first.
  isAssociatedContact.value = true// Then, make the KYCDocuments visible.
}

const editOpportunity = (id: number) => {
  associationPipeline.value = id
  isEditPipeline.value = !isEditPipeline.value
}

const userData = ref<InteractionType>({
  id: 0,
  stage: 'Contact',
  name: '',
  touchPoint: 'Physical Meeting',
  remarks: '',
  veryNextStep: '',
})

const isAddNewInteractionVisible = ref<boolean>(false)
const isSavedData = ref<boolean>(false)

const schedule = async (id: number) => {
  await router.push(`/calendar/schedules?id=${id}`)
}
</script>

<template>
  <div>
    <VSnackbar
      v-model="isSavedData"
      color="success"
      location="top end"
      variant="flat"
    >
      New Interaction Added Successfully
    </VSnackbar>
    <InteractionPage
      v-model:interaction-type="userData"
      v-model:isDialogVisible="isAddNewInteractionVisible"
      v-model:isSavedData="isSavedData"
    />
    <VSnackbar
      v-model="isSent"
      color="success"
      location="top start"
    >
      Documents Successfully Shared
    </VSnackbar>
    <VCard class="text-high-emphasis text-center">
      <KYCDocuments
        v-if="isAssociatedContact && associationPipeline > 0"
        v-model:isDialogVisible="isAssociatedContact"
        v-model:isSent="isSent"
        v-model:pipeline="associationPipeline"
      />
    </VCard>
    <VCard class="text-high-emphasis text-center">
      <EditPipeline
        v-if="isEditPipeline && associationPipeline > 0"
        v-model:isDialogVisible="isEditPipeline"
        v-model:pipeline="associationPipeline"
      />
    </VCard>
    <!-- 👉 products -->
    <VCard class="mb-6 pt-10">
      <div class="d-flex flex-wrap gap-4 mx-5">
        <div class="d-flex align-center">
          <!-- 👉 Search  -->
          <AppTextField
            v-model="filterCompany"
            :append-inner-icon="marker ? 'tabler-search' : 'tabler-map-pin-off'"
            class="me-3"
            clear-icon="tabler-circle-x"
            clearable
            color="primary"
            placeholder="Search"
            style="inline-size: 200px;"
            type="text"
            @click:append-inner="toggleMarker"
            @click:append="sendMessage"
          />
          <VBtn
            class="ml-3"
            color="primary"
            style="text-size-adjust: auto; text-transform: none;"
            @click="submitFilters"
          >
            <VIcon icon="tabler-search text-lg" />
          </VBtn>

          <VBtn
            color="primary ml-3"
            style="text-size-adjust: auto; text-transform: none;"
            @click="clearFilters"
          >
            <VIcon icon="tabler-refresh text-lg" />
          </VBtn>
        </div>

        <VSpacer />
        <div class="d-flex gap-4 flex-wrap align-center">
          <AppSelect
            v-model="itemsPerPage"
            :items="[10, 20, 25, 50]"
          />
          <!-- 👉 Export button -->
          <DownloadExcel
            :data="products"
            name="rejects.xls"
            worksheet="My Worksheet"
          >
            <VBtn
              color="primary"
              style=" text-size-adjust: auto;text-transform: none;"
            >
              <VIcon icon="tabler-download text-lg" />
            </VBtn>
          </DownloadExcel>
        </div>
      </div>

      <VDivider class="mt-4" />

      <!-- 👉 Datatable  -->
      <VDataTableServer
        v-model:items-per-page="itemsPerPage"
        v-model:page="page"
        :headers="RejectHeaders"
        :items="products"
        :items-length="totalProduct"
        class="text-no-wrap"
        show-select
        @update:options="updateOptions"
      >
        <!-- status -->
        <template #item.status="{ item }">
          <VChip
            density="default"
            label
            v-bind="resolveStatus(item.status)"
          />
        </template>

        <!-- Actions -->
        <template #item.actions="{ item }">
          <IconBtn>
            <VIcon
              icon="tabler-eye"
              @click="$router.push(`/pipeline/view/${item.id}`)"
            />
          </IconBtn>
          <IconBtn>
            <VIcon
              icon="tabler-calendar"
              @click="schedule(item.id)"
            />
          </IconBtn>
        </template>

        <template #bottom>
          <VDivider />

          <div class="d-flex align-center justify-space-between flex-wrap gap-3 pa-5 pt-3">
            <p class="text-sm text-medium-emphasis mb-0">
              {{ paginationMeta({ page, itemsPerPage }, totalProduct) }}
            </p>

            <VPagination
              v-model="page"
              :length="Math.min(Math.ceil(totalProduct / itemsPerPage), 5)"
              :total-visible="$vuetify.display.xs ? 1 : Math.min(Math.ceil(totalProduct / itemsPerPage), 5)"
            />
          </div>
        </template>
      </VDataTableServer>
    </VCard>
  </div>
</template>

<style lang="scss" scoped>
.product-widget {
  border-block-end: 1px solid rgba(var(--v-theme-on-surface), var(--v-border-opacity));
  padding-block-end: 1rem;
}
</style>
