<script lang="ts" setup>
import { VDataTableServer } from 'vuetify/labs/VDataTable'
import { OpportunitiesHeaders } from './index'
import { paginationMeta } from '@api-utils/paginationMeta'

definePage({
  meta: {
    action: 'manage',
    subject: 'View Closed',
    authenticatedOnly: true,
  },
})

const router = useRouter()

const marker = ref(true)
const iconIndex = ref(0)
const searchQuery = ref('')
const selectedStatus = ref()
const companyType = ref('')

const programRoleTypes = ref([
  { title: 'Select Company Type', value: '' },
  { title: 'Anchor', value: 'anchor' },
  { title: 'Vendor', value: 'vendor' },
  { title: 'Dealer', value: 'dealer' },
  { title: 'Buyer', value: 'buyer' },
  { title: 'Unassigned', value: 'unassigned' },
])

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
const roleType = ref('')

const queryParams = computed(() => ({
  product: product.value, // Filter value
  status: selectedStatus.value,
  page: page.value,
  itemsPerPage: itemsPerPage.value,
  orderBy: orderBy.value,
  programRoleType: roleType.value,
}))

const { data: productsData, execute: fetchProducts } = await useApi<any>(
  createUrl('/get/UI/pipelines/closed', { query: queryParams.value }),
)

const products = computed(() => productsData.value.data)
const totalProduct = computed(() => productsData.value.total)

const submitFilters = async () => {
  // Update the product value with the selected company name
  product.value = filterCompany.value
  roleType.value = companyType.value

  // Fetch products with the updated filters
  await fetchProducts()
}

watch(
  () => productsData.value.data, // Watching the 'data' field of productsData
  (newData, oldData) => {
    // Check if product value exists and filter based on it
    if (product.value) {
      const filteredProducts = newData.filter(
        item => item.company === product.value,
      ) || []

      // Update the reactive productsData value with the filtered results
      productsData.value.data = filteredProducts
    }
  },
  { immediate: true }, // Trigger the watcher immediately for the initial state
)

const clearFilters = () => {
  filterCompany.value = ''
  companyType.value = []
  page.value = 1
  submitFilters()
}

fetchProducts()

watch(page, async (newPage: number) => {
  page.value = newPage

  const { data: results, execute: refreshProductsData } = await useApi<any>(
    createUrl('/get/UI/pipelines/closed', { query: queryParams.value }),
  )

  refreshProductsData()

  productsData.value = results.value
})

watch(itemsPerPage, async (newPage: number) => {
  itemsPerPage.value = newPage

  const { data: results, execute: refreshProductsData } = await useApi<any>(
    createUrl('/get/UI/pipelines/closed', { query: queryParams.value }),
  )

  refreshProductsData()

  productsData.value = results.value
})

const filter = async () => {
  roleType.value = companyType.value

  const { data: results, execute: refreshProductsData } = await useApi<any>(
    createUrl('/get/UI/pipelines/closed', { query: queryParams.value }),
  )

  refreshProductsData()

  productsData.value = results.value
}

const schedule = async (id: number) => {
  await router.push(`/calendar/schedules?id=${id}`)
}

const exportToExcel = async () => {
  try {
    const response = await $api('/vendors/export/Closed', {
      query: queryParams.value,
      method: 'GET',
      responseType: 'arrayBuffer',
    })

    const blob = new Blob([response], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' })
    const fileURL = window.URL.createObjectURL(blob)
    const fileLink = document.createElement('a')

    fileLink.href = fileURL
    fileLink.setAttribute('download', 'Vendors Master List.csv')
    document.body.appendChild(fileLink)

    fileLink.click()
    document.body.removeChild(fileLink)
  }
  catch (error) {
    console.error('Error exporting data:', error)
  }
}
</script>

<template>
  <div>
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
            placeholder="Company Name"
            style="inline-size: 200px;"
            type="text"
            @click:append-inner="toggleMarker"
            @click:append="sendMessage"
          />
          <AppTextField
            v-model="searchQuery"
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
            v-model="searchQuery"
            :append-inner-icon="marker ? 'tabler-calendar' : 'tabler-map-pin-off'"
            class="me-3"
            clear-icon="tabler-circle-x"
            clearable
            color="primary"
            placeholder="Date"
            style="inline-size: 200px;"
            type="text"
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
          </vbtn>
        </div>

        <VSpacer />
        <div class="d-flex gap-4 flex-wrap align-center">
          <AppSelect
            v-model="itemsPerPage"
            :items="[5, 10, 20, 25, 50]"
          />
          <VBtn
            color="primary"
            prepend-icon="tabler-download"
            style="text-size-adjust: auto; text-transform: none;"
            @click="exportToExcel"
          >
            Excel
          </VBtn>
        </div>
      </div>

      <VDivider class="mt-4" />

      <!-- 👉 Datatable  -->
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
        <!-- product  -->
        <template #item.company="{ item }">
          <div class="d-flex align-center gap-x-2">
            <div class="d-flex flex-column">
              <RouterLink
                :to="`/vendors/view/${item.id}`"
                style="text-decoration: underline;"
              >
                <span
                  :style="{ color: `${$vuetify.theme.global.current.colors.primary}` }"
                  class="text-body-1 font-weight-medium"
                >{{ item.company }}</span>
              </RouterLink>
            </div>
          </div>
        </template>

        <template #item.company_type="{ item }">
          <div v-if="item.mapped_company && item.mapped_company.roles.length > 0">
            <div
              v-for="role in item.mapped_company.roles"
              :key="role.id"
            >
              <VChip
                color="primary"
                class="me-1 m_title mx-1"
              >
                {{ role.name }}
              </VChip>
            </div>
          </div>
        </template>

        <!-- category -->
        <template #item.contact_name="{ item }">
          <span class="text-body-1 font-weight-medium">{{ item.contact_name }}</span>
        </template>

        <!-- stock -->
        <template #item.converted_on="{ item }">
          <span class="text-body-1 font-weight-medium">{{ item.converted_on }}</span>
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
              @click="$router.push(`/vendors/view/${item.id}`)"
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

.m_title::first-letter {
  text-transform: uppercase;
}

.select-search {
  overflow: hidden;
  white-space: nowrap;
}
</style>
