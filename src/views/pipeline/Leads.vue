<script lang="ts" setup>
import { ref } from 'vue'
import { VDataTableServer } from 'vuetify/labs/VDataTable'
import { LeadsHeaders } from './index'
import { paginationMeta } from '@api-utils/paginationMeta'
import type { InteractionType } from '@/views/pipeline/InteractionType'

definePage({
  meta: {
    navActiveLink: 'pipeline-leads-Leads',
    key: 'tab',
    action: 'manage',
    subject: 'View Lead',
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

const header = ref<TableHeader[]>(LeadsHeaders)
const InteractionPage = defineAsyncComponent(() => import('@/views/pipeline/InteractionType/InteractionPage.vue'))

const router = useRouter()

const marker = ref(true)
const iconIndex = ref(0)
const searchQuery = ref('')
const selectedStatus = ref()
const isAdmin = ref(false)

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

const product = ref<string | undefined>()
const currentDate = ref<string | undefined>()
const currentContact = ref<string | undefined>()
const currentStatus = ref<string | undefined>()

const filterCompany = ref<string | undefined>('')
const filterDate = ref<string | undefined>('')
const filterContact = ref<string | undefined>()

const queryParams = computed(() => ({
  product: product.value, // Filter value
  status: selectedStatus.value,
  currentDate: currentDate.value,
  currentContact: currentContact.value,
  currentStatus: currentStatus.value,
  page: page.value,
  itemsPerPage: itemsPerPage.value,
  orderBy: orderBy.value,
}))

const { data: productsData, execute: fetchProducts } = await useApi<any>(
  createUrl('/get/UI/pipelines/leads', { query: queryParams.value }),
)

// Update data table options
const updateOptions = (options: any) => {
  page.value = options.page
  sortBy.value = options.sortBy[0]?.key
  orderBy.value = options.sortBy[0]?.order
}

interface Cookie {
  name: string
}

const products = computed(() => productsData.value.data)
const totalProduct = computed(() => productsData.value.total)
const cookies = ref(useCookie<Cookie>('userData'))

const submitFilters = async () => {
  // Update the product value with the selected company name
  product.value = filterCompany.value

  currentDate.value = filterDate.value
  currentContact.value = filterContact.value
  currentStatus.value = selectedStatus.value

  // Fetch products with the updated filters
  await fetchProducts()
}

watch(
  () => productsData.value.data, // Watching the 'data' field of productsData
  (newData: any) => {
    // Apply filters for company name and status
    const filteredProducts = newData.filter((item: any) => {
      const itemDate = new Date(item.created_at)

      const formattedItemDate = itemDate.toLocaleDateString('en-CA') // 'en-CA' gives the 'YYYY-MM-DD' format

      const matchesProduct = product.value ? item.company === product.value : true

      // const matchesCompany = product.value ? item.company === product.value : true; // Check company if set
      const matchesContact = currentContact.value ? item.name === currentContact.value : true
      const matchesStatus = currentStatus.value ? item.status === currentStatus.value : true

      const matchesDate = currentDate.value
        ? formattedItemDate === currentDate.value
        : true

      // Return true only if all conditions match
      return matchesProduct && matchesContact && matchesStatus && matchesDate
    })

    // Update the reactive productsData value with the filtered results
    productsData.value.data = filteredProducts
  },
  { immediate: true }, // Trigger the watcher immediately for the initial state
)

const clearFilters = () => {
  filterCompany.value = ''
  filterDate.value = ''
  filterContact.value = ''
  page.value = 1
  submitFilters()
}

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
      <div class="d-flex flex-wrap gap-1 mx-5">
        <div class="d-flex align-center gap-1">
          <!-- 👉 Search  -->
          <AppTextField
            v-model="filterCompany"
            :append-inner-icon="marker ? 'tabler-search' : 'tabler-map-pin-off'"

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
            v-model="filterContact"
            :append-inner-icon="marker ? 'tabler-search' : 'tabler-map-pin-off'"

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

            clear-icon="tabler-circle-x"
            clearable
            color="primary"
            placeholder="Date"
            style="inline-size: 200px;"
            type="date"
            @click:append-inner="toggleMarker"
            @click:append="sendMessage"
          />

          <AppSelect
            v-model="selectedStatus"
            :items="status"
            clear-icon="tabler-x"
            clearable
            placeholder="Status"
            style="inline-size: 200px;"
          />
        </div>

        <VBtn
          color="primary"
          style="text-size-adjust: auto; text-transform: none;"
          @click="submitFilters"
        >
          <VIcon icon="tabler-search text-lg" />
        </VBtn>

        <VBtn
          color="primary"
          style="text-size-adjust: auto; text-transform: none;"
          @click="clearFilters"
        >
          <VIcon icon="tabler-refresh text-lg" />
        </VBtn>

        <VSpacer />
        <div class="d-flex gap-1 flex-wrap align-center">
          <AppSelect
            v-model="itemsPerPage"
            :items="[10, 20, 25, 50]"
          />
          <!--
            <DownloadExcel
            :data="products"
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
          -->

          <VBtn
            v-if="$can('manage', 'Add Lead')"
            color="primary"
            prepend-icon="tabler-plus"
            @click="$router.push('/pipeline/leads/add')"
          >
            New Lead
          </VBtn>
        </div>
      </div>

      <VDivider class="mt-4" />

      <!-- 👉 Datatable  -->
      <VDataTableServer
        v-model:items-per-page="itemsPerPage"
        v-model:page="page"
        :headers="header"
        :items="products"
        :items-length="totalProduct"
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
          <IconBtn v-if="item.can_edit">
            <VIcon
              icon="tabler-eye"
              @click="$router.push(`/pipeline/view/pipeline/${item.id}/account`)"
            />
          </IconBtn>
          <IconBtn>
            <VIcon icon="tabler-dots-vertical" />
            <VMenu activator="parent">
              <VList>
                <VListItem
                  prepend-icon="tabler-eye"
                  @click="$router.push(`/pipeline/edit/${item.id}`)"
                >
                  Edit
                </VListItem>
                <VListItem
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
                  prepend-icon="tabler-status-change"
                  value="opportunity"
                  @click="$router.push(`/pipeline/opportunity/new/${item.id}`)"
                >
                  Convert to Opportunity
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
