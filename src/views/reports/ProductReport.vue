<script lang="ts" setup>
import { VDataTableServer } from 'vuetify/labs/VDataTable'
import { VIcon } from 'vuetify/lib/components/index.mjs'
import { ContactsHeaders } from './index'
import { paginationMeta } from '@api-utils/paginationMeta'

// Reactive states
const marker = ref(true)
const iconIndex = ref(0)
const searchQuery = ref('')
const selectedStatus = ref()
const filterselectedStatus = ref<string | undefined>(null)
const filterselectedProduct = ref<string | undefined>(null)
const filtersearchQuery = ref<string | undefined>('')

// Data table options
const itemsPerPage = ref(10)
const page = ref(1)
const sortBy = ref()
const orderBy = ref()

// Toggle marker
const toggleMarker = () => {
  marker.value = !marker.value
}

// Clear search input
const clearMessage = () => {
  searchQuery.value = ''
}

// Reset icon index
const resetIcon = () => {
  iconIndex.value = 0
}

// Send message (example logic)
const sendMessage = () => {
  resetIcon()
  clearMessage()
}

// Status options
const status = ref([
  { title: 'Purchase', value: 'Purchase' },
  { title: 'Procurement', value: 'Procurement' },
  { title: 'Legal', value: 'Legal' },
  { title: 'Finance', value: 'Finance' },
  { title: 'Directors', value: 'Directors' },
])

// Update table options
const updateOptions = (options: any) => {
  page.value = options.page
  sortBy.value = options.sortBy[0]?.key
  orderBy.value = options.sortBy[0]?.order
}

// Utility to limit string length
const limitString = (str: string, maxLength: number) => {
  return str.length > maxLength ? `${str.substring(0, maxLength)}...` : str
}

// Query parameters for API call
const queryParams = computed(() => ({
  q: searchQuery.value,
  status: selectedStatus.value,
  product: filterselectedProduct.value,
  page: page.value,
  itemsPerPage: itemsPerPage.value,
  orderBy: orderBy.value,
}))

// Fetch products
const { data: productsData, execute: fetchProducts } = await useApi<any>(
  createUrl('/get/UI/products/reports', { query: queryParams }),
)

const products = computed(() => productsData.value.data)
const totalProduct = computed(() => productsData.value.total)

// Submit filters
const submitFilters = async () => {
  searchQuery.value = filtersearchQuery.value
  selectedStatus.value = filterselectedStatus.value
  filterselectedProduct.value = filterselectedProduct.value
  await fetchProducts()
}

// Clear filters
const clearFilters = () => {
  filtersearchQuery.value = ''
  filterselectedStatus.value = ''
  filterselectedProduct.value = ''
  page.value = 1
  submitFilters()
}

// Initial fetch
fetchProducts()
</script>

<template>
  <div>
    <!-- Products -->
    <VCard title="Pipeline By Stage Reports">
      <div class="d-flex flex-wrap gap-4 mx-3">
        <div class="d-flex flex-wrap align-items-center">
          <!-- Search -->
          <AppTextField
            v-model="filtersearchQuery"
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
          <AppSelect
            v-model="filterselectedStatus"
            :items="status"
            clear-icon="tabler-circle-x"
            clearable
            placeholder="Status"
            style="inline-size: 200px;"
          />
          <VBtn
            color="primary mx-1"
            style="text-size-adjust: auto; text-transform: none;"
            @click="submitFilters"
          >
            <VIcon
              icon="tabler-search"
              class="text-lg"
            />
          </VBtn>
          <VBtn
            color="primary"
            style="text-size-adjust: auto; text-transform: none;"
            @click="clearFilters"
          >
            <VIcon
              icon="tabler-refresh"
              class="text-lg"
            />
          </VBtn>
        </div>

        <VSpacer />

        <div class="d-flex gap-4 flex-wrap align-center">
          <AppSelect
            v-model="itemsPerPage"
            :items="[10, 20, 25, 50]"
          />
          <DownloadExcel
            :data="products"
            name="contacts.xls"
            worksheet="My Worksheet"
          >
            <VBtn
              color="primary"
              style="text-size-adjust: auto; text-transform: none;"
            >
              <VIcon icon="tabler-download text-xl" />
            </VBtn>
          </DownloadExcel>
        </div>
      </div>

      <VDivider class="mt-4" />

      <!-- Data Table -->
      <VDataTableServer
        v-model:items-per-page="itemsPerPage"
        v-model:page="page"
        :headers="ContactsHeaders"
        :items="products"
        :items-length="totalProduct"
        class="text-no-wrap"
        show-select
        @update:options="updateOptions"
      >
        <template #item.product="{ item }">
          <div>
            {{ limitString(item.product, 25) }}
          </div>
        </template>
        <template #item.actions="{ item }">
          <IconBtn>
            <VIcon
              icon="tabler-eye"
              @click="$router.push(`/vendors/view/${item.id}`)"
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
