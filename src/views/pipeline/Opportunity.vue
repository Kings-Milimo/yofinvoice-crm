<script lang="ts" setup>
import { computed, ref, watch } from 'vue'
import { VDataTableServer } from 'vuetify/labs/VDataTable'
import { OpportunitiesHeaders } from './index'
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
const selectedStatus = ref<string | null>(null)
const selectedSortBy = ref<string>('name') // Default sorting column
const selectedSortOrder = ref<string>('desc') // Default sorting order (ascending)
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

const status = ref([
  { title: 'Hot', value: 'hot' },
  { title: 'Warm', value: 'warm' },
  { title: 'Cold', value: 'cold' },
])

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

  return { text: 'Cold', color: 'error' }
}

const product = ref<string | undefined>()
const currentstatus = ref<string | undefined>()
const currentBank = ref<string | undefined>()
const currentOrder = ref<string | undefined>()
const currentPage = ref<string | undefined>()
const currentDate = ref<string | undefined>()

const filterCompany = ref<string | undefined>('')
const filteredstatus = ref<string | undefined>('')
const filteredBank = ref<string | undefined>('')
const filteredOrder = ref<string | undefined>('')
const filteredDate = ref<string | undefined>('')

const queryParams = computed(() => ({
  product: product.value, // Filter value
  currentstatus: currentstatus.value,
  currentbank: currentBank.value,
  currentOrder: currentOrder.value,
  currentPage: currentPage.value,
  filterCompany: filterCompany.value,
  currentDate: currentDate.value,
  filteredstatus: filteredstatus.value,
  page: page.value,
  itemsPerPage: itemsPerPage.value,
  orderBy: selectedSortOrder,
}))

const { data: productsData, execute: fetchProducts } = await useApi<any>(
  createUrl('/get/UI/pipelines/opportunity', { query: queryParams }),
)

watch([selectedSortBy, selectedSortOrder], () => {
  fetchProducts()
})

const submitFilters = async () => {
  product.value = filterCompany.value
  currentstatus.value = filteredstatus.value
  currentBank.value = filteredBank.value
  currentOrder.value = filteredOrder.value
  orderBy.value = selectedSortOrder.value
  currentPage.value = '1'

  const formattedDate = filteredDate.value && !isNaN(new Date(filteredDate.value))
    ? new Date(filteredDate.value).toISOString().split('T')[0]
    : null

  // Assign formatted date to currentdate
  currentDate.value = formattedDate

  await fetchProducts()
}

const clearFilters = () => {
  filterCompany.value = ''
  filteredstatus.value = ''
  filteredBank.value = ''
  filteredOrder.value = ''
  selectedSortBy.value = 'name' // Reset to default
  selectedSortOrder.value = 'asc' // Reset to default
  page.value = 1
  submitFilters()
}

watch([searchQuery, selectedStatus, selectedSortBy, selectedSortOrder], () => {
  fetchProducts() // Trigger a refetch whenever any of these values change
})

const products = computed(() => productsData.value.data)
const totalProduct = computed(() => productsData.value.total)

fetchProducts()

const associateUser = (id: number) => {
  associationPipeline.value = id
  isAssociatedContact.value = true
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

const addNewInteraction = (item: InteractionType) => {
  userData.value.id = item.id
  userData.value.name = item.name
  userData.value.stage = item.stage
  isAddNewInteractionVisible.value = !isAddNewInteractionVisible.value
}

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

    <VCard class="mb-6 pt-10">
      <div class="d-flex flex-wrap justify-space-between gap-1 mx-4">
        <div class="d-flex align-center gap-1">
          <!-- Search -->
          <AppTextField
            v-model="filterCompany"
            :append-inner-icon="marker ? 'tabler-search' : 'tabler-map-pin-off'"
            clear-icon="tabler-circle-x"
            clearable
            color="primary"
            placeholder="Search Company"
            style="inline-size: 200px;"
            type="text"
            @click:append-inner="toggleMarker"
            @click:append="sendMessage"
          />
          <AppSelect
            v-model="filteredstatus"
            :items="status"
            clear-icon="tabler-circle-x"
            clearable
            placeholder="Status"
            style="inline-size: 200px;"
          />
          <!-- Sorting Options -->
          <AppSelect
            v-model="selectedSortOrder"
            :items="[
              { title: 'ASC', value: 'asc' },
              { title: 'DESC', value: 'desc' },
              { title: 'Created', value: 'created_at' },
            ]"
            placeholder="Sort Order"
            style="inline-size: 200px;"
          />

          <VBtn
            color="primary"
            style="text-size-adjust: auto; text-transform: none;"
            @click="submitFilters"
          >
            <VIcon icon="tabler-search text-lg" />
          </VBtn>

          <VBtn
            color="primary "
            style="text-size-adjust: auto; text-transform: none;"
            @click="clearFilters"
          >
            <VIcon icon="tabler-refresh text-lg" />
          </VBtn>
        </div>

        <div class="d-flex gap-1 flex-wrap align-center">
          <!-- <AppSelect v-model="itemsPerPage" :items="[5, 10, 20, 25, 50]" /> -->
          <AppSelect
            v-model="itemsPerPage"
            :items="[10, 20, 25, 50, 100]"
            style="flex: 1 1 auto;"
          />

          <VBtn
            color="primary"
            prepend-icon="tabler-plus"
            @click="$router.push('/pipeline/opportunity/add')"
          >
            New Opportunity
          </VBtn>
        </div>
      </div>

      <VDivider class="mt-4" />

      <VDataTableServer
        v-model:items-per-page="itemsPerPage"
        v-model:page="page"
        :headers="OpportunitiesHeaders"
        :items="products"
        :items-length="totalProduct"
        class="text-no-wrap"
        show-select
        @update:options="updateOptions"
      >
        <template #item.status="{ item }">
          <VChip
            density="default"
            label
            v-bind="resolveStatus(item.status)"
          />
        </template>

        <template #item.actions="{ item }">
          <IconBtn>
            <VIcon icon="tabler-dots-vertical" />
            <VMenu activator="parent">
              <VList>
                <VListItem
                  prepend-icon="tabler-eye"
                  value="download"
                  @click="$router.push(`/pipeline/view/pipeline/${item.id}/account`)"
                >
                  View
                </VListItem>
                <VListItem
                  v-if="item.can_edit"
                  prepend-icon="tabler-edit"
                  @click="$router.push(`/pipeline/opportunity/edit/${item.id}`)"
                >
                  Edit
                </VListItem>
                <VListItem
                  v-if="item.can_edit"
                  prepend-icon="tabler-arrow-autofit-width"
                  value="download"
                  @click="addNewInteraction(item)"
                >
                  Add New Interaction
                </VListItem>
                <VListItem
                  prepend-icon="tabler-calendar"
                  value="schedule"
                  @click="schedule(item.id)"
                >
                  Schedule Event
                </VListItem>
                <VListItem
                  v-if="item.can_edit"
                  prepend-icon="tabler-arrow-bear-right-2"
                  value="duplicate"
                  @click="associateUser(item.id)"
                >
                  Share KYC
                </VListItem>
              </VList>
            </VMenu>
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
              :length="Math.ceil(totalProduct / itemsPerPage)"
              :total-visible="$vuetify.display.xs ? 1 : Math.min(Math.ceil(totalProduct / itemsPerPage), 5)"
              active-color="primary"
              next-icon="tabler-caret-right"
              prev-icon="tabler-caret-left"
            />
          </div>
        </template>
      </VDataTableServer>
    </VCard>
  </div>
</template>
