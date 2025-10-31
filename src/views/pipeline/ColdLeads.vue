<script lang="ts" setup>
import { ref } from 'vue'
import { VDataTableServer } from 'vuetify/labs/VDataTable'
import { ColdLeadsHeaders } from './index'
import { paginationMeta } from '@api-utils/paginationMeta'
import type { InteractionType } from '@/views/pipeline/InteractionType'

const selectedDate = ref('')

definePage({
  meta: {
    navActiveLink: 'lead-pipeline-leads-tab',
    key: 'tab',
  },
})

interface TableHeader {
  title: string
  key: string
  sortable?: boolean
}

const header = ref<TableHeader[]>(ColdLeadsHeaders)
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

const resolveStatus = (statusMsg: string) => {
  if (statusMsg === 'warm')
    return { text: 'Warm', color: 'warning' }

  if (statusMsg === 'hot')
    return { text: 'Hot', color: 'success' }

  return { text: 'cold', color: 'error' }
}

// // Computed Query Params for API
// const queryParams = computed(() => ({
//   bank: bank.value,
//   status: selectedStatus.value,
//   page: page.value,
//   itemsPerPage: itemsPerPage.value,
//   orderBy: orderBy.value,
// }));

// const { data: banksData, execute: fetchList } = await useApi<any>(createUrl('/bank/masterlist', {
//   query: queryParams,
// }
// ))
const product = ref<string | undefined>()
const contactPerson = ref<string | undefined>()
const currentdate = ref<string | undefined>()

const filterCompany = ref<string | undefined>('')
const filterContact = ref<string | undefined>('')

const queryParams = computed(() => ({
  product: product.value, // Filter value
  status: selectedStatus.value,
  contactPerson: contactPerson.value, // Filter value
  page: page.value,
  itemsPerPage: itemsPerPage.value,
  orderBy: orderBy.value,
  currentdate: selectedDate,
}))

const { data: productsData, execute: fetchProducts } = await useApi<any>(createUrl('/get/UI/pipelines/cold-leads',
  {
    query: queryParams,
  },
))

// Update data table options
const updateOptions = (options: any) => {
  page.value = options.page
  sortBy.value = options.sortBy[0]?.key
  orderBy.value = options.sortBy[0]?.order
}

// const { data: productsData, execute: fetchProducts } = await useApi<any>(createUrl('/get/UI/pipelines/cold-leads',
//   {
// query: {
//   q: searchQuery,
//   status: selectedStatus,
//   page,
//   itemsPerPage,
//   sortBy,
//   orderBy,
//   date: selectedDate,
//     },
//   },
// ))

const products = computed(() => productsData.value.data)
const totalProduct = computed(() => productsData.value.total)

// console.log('data is ',productsData);

const submitFilters = async () => {
  // console.log('Filtered company:', filterCompany.value);
  product.value = filterCompany.value
  contactPerson.value = filterContact.value

  // Format the selected date to 'YYYY-MM-DD'
  // const formattedDate = selectedDate.value && !isNaN(new Date(selectedDate.value))
  //   ? new Date(selectedDate.value).toISOString().split('T')[0]
  //   : null;

  // Assign formatted date to currentdate
  currentdate.value = selectedDate.value

  await fetchProducts()
}

watch(
  () => productsData.value.data, // Watching the 'data' field of productsData
  (newData, oldData) => {
    // Apply filters for company name and status
    const filteredProducts = newData.filter(item => {
      const itemDate = new Date(item.created_at)

      const formattedItemDate = itemDate.toLocaleDateString('en-CA') // 'en-CA' gives the 'YYYY-MM-DD' format

      const matchesCompany = product.value ? item.company === product.value : true // Check company if set
      const matchesContact = contactPerson.value ? item.name === contactPerson.value : true

      // const matchesdate = currentdate.value
      //   ? new Date(item.created_at).toISOString().split('T')[0] === new Date(currentdate.value).toISOString().split('T')[0]
      //   : true;

      const matchesDate = currentdate.value
        ? formattedItemDate === currentdate.value
        : true

      return matchesCompany && matchesContact && matchesDate
    })

    // Update the reactive productsData value with the filtered results
    productsData.value.data = filteredProducts
  },
  { immediate: true }, // Trigger the watcher immediately for the initial state
)

const clearFilters = () => {
  filterCompany.value = ''
  filterContact.value = ''
  selectedDate.value = ''
  page.value = 1
  submitFilters()
}

fetchProducts()

const userData = ref<Inteoolean>(false)
const isSavedData = ref<boolean>(false)

const addNewInteraction = (item: InteractionType) => {
  console.log('type', item)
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
            v-model="filterCompany"
            :append-inner-icon="marker ? 'tabler-search' : 'tabler-map-pin-off'"
            class="me-3"
            clear-icon="tabler-circle-x"
            clearable
            color="primary"
            placeholder="Company Namer"
            style="inline-size: 200px;"
            type="text"
            @click:append-inner="toggleMarker"
            @click:append="sendMessage"
          />
          <AppTextField
            v-model="filterContact"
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
            v-model="selectedDate"
            :append-inner-icon="marker ? 'tabler-calendar' : 'tabler-map-pin-off'"
            class="me-3"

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
            :items="[5, 10, 20, 25, 50]"
          />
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
          <IconBtn>
            <VIcon
              icon="tabler-eye"
              @click="$router.push(`/pipeline/view/${item.id}`)"
            />
          </IconBtn>
          <IconBtn>
            <VIcon
              icon="tabler-calendar"
              title="Schedule Event"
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
