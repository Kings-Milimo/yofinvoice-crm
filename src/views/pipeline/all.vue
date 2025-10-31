<script lang="ts" setup>
import { ref } from 'vue'
import { VDataTableServer } from 'vuetify/labs/VDataTable'
import { AllHeaders } from './index'
import { paginationMeta } from '@api-utils/paginationMeta'
import type { InteractionType } from '@/views/pipeline/InteractionType'

definePage({
  meta: {
    navActiveLink: 'pipeline-leads-Leads',
    key: 'tab',
    action: 'manage',
    subject: 'View Leads',
    authenticatedOnly: true,
  },
})

const resolveStatus = (statusMsg: string) => {
  if (statusMsg === 'warm')
    return { text: 'Warm', color: 'warning' }

  if (statusMsg === 'hot')
    return { text: 'Hot', color: 'success' }

  return { text: 'cold', color: 'error' }
}

interface TableHeader {
  title: string
  key: string
  sortable?: boolean
}

const header = ref<TableHeader[]>(AllHeaders)
const InteractionPage = defineAsyncComponent(() => import('@/views/pipeline/InteractionType/InteractionPage.vue'))

const router = useRouter()

const marker = ref(true)
const iconIndex = ref(0)
const searchQuery = ref('')

// const selectedStatus = ref()
const isAdmin = ref(false)

// Data table options
const itemsPerPage = ref(50)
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

// Update data table options
const updateOptions = (options: any) => {
  page.value = options.page
  sortBy.value = options.sortBy[0]?.key
  orderBy.value = options.sortBy[0]?.order
}

const companyName = ref<string | undefined>()
const contactPerson = ref<string | undefined>()
const product = ref<string | undefined>()
const currentContact = ref<string | undefined>()
const filterDate = ref<string | undefined>('')

const queryParams = computed(() => ({
  companyName: companyName.value, // Filter value
  contactPerson: contactPerson.value, // Filter value
  product: product.value, // Filter value
  currentContact: currentContact.value,
  filterDate: filterDate.value,
  page: page.value,
  itemsPerPage: itemsPerPage.value,
  orderBy: orderBy.value,
}))

const { data: productsData, execute: fetchProducts } = await useApi<any>(
  createUrl('/get/UI/pipelines/all', { query: queryParams.value }),
)

interface Cookie {
  name: string
}

const cookies = ref(useCookie<Cookie>('userData'))

fetchProducts()

const schedule = async (id: number) => {
  await router.push(`/calendar/schedules?id=${id}`)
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

// Watch for change in page
watch(page, async (newPage: number) => {
  page.value = newPage

  const { data: products, execute: refreshProductsData } = await useApi<any>(
    createUrl('/get/UI/pipelines/all', { query: queryParams.value }),
  )

  refreshProductsData()

  productsData.value = products.value
})

watch(itemsPerPage, async (newPage: number) => {
  itemsPerPage.value = newPage

  const { data: products, execute: refreshProductsData } = await useApi<any>(
    createUrl('/get/UI/pipelines/all', { query: queryParams.value }),
  )

  refreshProductsData()

  productsData.value = products.value
})

const filter = async () => {
  const { data: products, execute: refreshProductsData } = await useApi<any>(
    createUrl('/get/UI/pipelines/all', { query: queryParams.value }),
  )

  refreshProductsData()

  productsData.value = products.value
}

const clearFilters = () => {
  companyName.value = ''
  contactPerson.value = ''
  filterDate.value = ''

  filter()
}
</script>

<template>
  <div>
    <InteractionPage
      v-model:interaction-type="userData"
      v-model:isDialogVisible="isAddNewInteractionVisible"
      v-model:isSavedData="isSavedData"
    />
    <VSnackbar
      v-model="isSavedData"
      color="success"
      location="top end"
      variant="flat"
    >
      New Interaction Added Successfully
    </VSnackbar>
    <!-- 👉 products -->
    <VCard class="mb-6 pt-10">
      <div class="d-flex flex-wrap gap-4 mx-5">
        <div class="d-flex align-center">
          <!-- 👉 Search  -->
          <AppTextField
            v-model="companyName"
            :append-inner-icon="marker ? 'tabler-search' : 'tabler-map-pin-off'"
            class="me-3"
            clear-icon="tabler-circle-x"
            clearable
            color="primary"
            placeholder="Company Name"
            style="inline-size: 200px;"
            type="text"
            @click:append-inner="toggleMarker"
            @click:append="sendMessage"
          />
          <AppTextField
            v-model="contactPerson"
            :append-inner-icon="marker ? 'tabler-search' : 'tabler-map-pin-off'"
            class="me-3"
            clear-icon="tabler-circle-x"
            clearable
            color="primary"
            placeholder="Contact Person"
            style="inline-size: 200px;"
            type="text"
            @click:append-inner="toggleMarker"
            @click:append="sendMessage"
          />
          <AppTextField
            v-model="filterDate"
            :append-inner-icon="marker ? 'tabler-calendar' : 'tabler-map-pin-off'"
            class="me-3"
            clear-icon="tabler-circle-x"
            clearable
            color="primary"
            placeholder="Date"
            style="inline-size: 200px;"
            type="date"
            @click:append-inner="toggleMarker"
            @click:append="sendMessage"
          />

          <VBtn
            class="ml-3"
            color="primary"
            style="text-size-adjust: auto; text-transform: none;"
            @click="filter"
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
            :items="[10, 20, 25, 50, 100]"
          />
          <DownloadExcel
            :data="productsData.data"
            name="leads.xls"
            worksheet="My Worksheet"
          >
            <VBtn
              color="primary"
              style=" text-size-adjust: auto;text-transform: none;"
            >
              <VIcon icon="tabler-download text-lg" />
            </VBtn>
          </DownloadExcel>

          <VBtn
            v-if="$can('manage', 'Add Lead') || $can('manage', 'Add Contact')"
            color="primary"
            prepend-icon="tabler-plus"
            @click="$router.push('/pipeline/new')"
          >
            New
          </VBtn>
        </div>
      </div>

      <VDivider class="mt-4" />

      <!-- 👉 Datatable  -->
      <VDataTableServer
        v-model:items-per-page="itemsPerPage"
        v-model:page="page"
        :headers="header"
        :items="productsData.data"
        :items-length="productsData.total"
        class="text-no-wrap"
        show-select
        @update:options="updateOptions"
      >
        <template
          v-if="isAdmin"
          #item.sales
        >
          <div class="d-flex align-center gap-x-2">
            <div class="d-flex flex-column">
              <span>{{ cookies.name }}</span>
            </div>
          </div>
        </template>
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
            <VIcon icon="tabler-dots-vertical" />
            <VMenu activator="parent">
              <VList>
                <VListItem
                  v-if="item.can_edit"
                  prepend-icon="tabler-arrow-autofit-width"
                  value="download"
                  @click="addNewInteraction(item)"
                >
                  Add New Interaction
                </VListItem>
                <VListItem
                  v-if="item.can_edit"
                  prepend-icon="tabler-calendar"
                  value="schedule"
                  @click="schedule(item.id)"
                >
                  Schedule Event
                </VListItem>
                <VListItem
                  prepend-icon="tabler-eye"
                  value="duplicate"
                  @click="$router.push(`/pipeline/view/pipeline/${item.id}/account`)"
                >
                  View
                </VListItem>
              </VList>
            </VMenu>
          </IconBtn>
        </template>

        <template #bottom>
          <VDivider />

          <div class="d-flex align-center justify-space-between flex-wrap gap-3 pa-5 pt-3">
            <p class="text-sm text-medium-emphasis mb-0">
              {{ paginationMeta({ page, itemsPerPage }, productsData.total) }}
            </p>

            <VPagination
              v-model="page"
              :length="Math.min(Math.ceil(productsData.total / itemsPerPage), 5)"
              :total-visible="$vuetify.display.xs ? 1 : Math.min(Math.ceil(productsData.total / itemsPerPage), 5)"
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
