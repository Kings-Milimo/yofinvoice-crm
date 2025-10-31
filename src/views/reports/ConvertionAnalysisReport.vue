<script lang="ts" setup>
import { computed, ref, watch } from 'vue'
import { VDataTableServer } from 'vuetify/labs/VDataTable'
import moment from 'moment'
import { ConversionAnalysisHeader } from './index'
import { paginationMeta } from '@api-utils/paginationMeta'

definePage({
  meta: {
    action: 'manage',
    subject: 'View Reports',
  },
})

const marker = ref(true)
const iconIndex = ref(0)
const searchQuery = ref('')
const selectedStatus = ref<string | null>(null)
const selectedSortBy = ref<string>('name')
const selectedSortOrder = ref<string>('asc')

// Data table options
const itemsPerPage = ref(5)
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

const updateOptions = (options: any) => {
  page.value = options.page
  sortBy.value = options.sortBy[0]?.key
  orderBy.value = options.sortBy[0]?.order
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
  createUrl('/get/UI/pipelines/reports/convertion/analysis', { query: queryParams }),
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

watch(
  () => productsData.value.data, // Watching the 'data' field of productsData
  newData => {
    // Check if product value exists and filter based on it
    if (product.value) {
      // Preprocess the product value (remove double spaces, convert to lowercase)
      const normalizedProduct = product.value
        .replace(/\s+/g, ' ') // Replace multiple spaces with a single space
        .toLowerCase()

      // Filter the data
      const filteredProducts = newData.filter((item: any) => {
        // Normalize the pipeline_name field
        const normalizedPipelineName = item.pipeline_name
          .replace(/\s+/g, ' ') // Replace multiple spaces with a single space
          .toLowerCase()

        // Perform the comparison
        return normalizedPipelineName === normalizedProduct
      }) || []

      // Update the reactive productsData value with the filtered results
      productsData.value.data = filteredProducts
    }
  },
  { immediate: true }, // Trigger the watcher immediately for the initial state
)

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

const products = computed(() => productsData.value.data.data)
const totalProduct = computed(() => productsData.value.total)

fetchProducts()

const limitString = (str: string, maxLength: number) => {
  return str.length > maxLength ? `${str.substring(0, maxLength)}...` : str
}
</script>

<template>
  <div>
    <VCard class="mb-6 pt-10">
      <div class="d-flex flex-wrap justify-space-between gap-4 mx-4">
        <div class="d-flex align-center">
          <!-- Search -->
          <AppTextField
            v-model="filterCompany"
            :append-inner-icon="marker ? 'tabler-search' : 'tabler-map-pin-off'"
            class="me-3"
            clear-icon="tabler-circle-x"
            clearable
            color="primary"
            placeholder="Search Pipeline"
            style="inline-size: 200px;"
            type="text"
            @click:append-inner="toggleMarker"
            @click:append="sendMessage"
          />

          <VBtn
            color="primary mx-1"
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

        <div class="d-flex gap-4 flex-wrap align-center">
          <!-- <AppSelect v-model="itemsPerPage" :items="[5, 10, 20, 25, 50]" /> -->
          <AppSelect
            v-model="itemsPerPage"
            :items="[5, 10, 20, 25, 50, 100]"
            style="flex: 1 1 auto;"
          />
        </div>
      </div>

      <VDivider class="mt-4" />

      <VDataTableServer
        v-model:items-per-page="itemsPerPage"
        v-model:page="page"
        :headers="ConversionAnalysisHeader"
        :items="products"
        :items-length="totalProduct"
        class="text-no-wrap"
        expand-on-click
        @update:options="updateOptions"
      >
        <template #expanded-row="slotProps">
          <tr
            class="v-data-table__tr"
            style="background-color: #F5F5F5;"
          >
            <td
              :colspan="ConversionAnalysisHeader.length"
              class="my-auto"
            >
              <div
                class="d-flex align-center mb-2"
                style="padding-inline-start:6%;"
              >
                <div class="d-flex align-center">
                  <span class="text-md me-2">Pipeline:</span>
                  <span class="text-md">{{ slotProps.item.pipeline_name }}</span>
                </div>
                <div class="d-flex align-center mx-4">
                  <span class="text-md me-2">Stages:</span>
                  <span class="text-md">{{ slotProps.item.stages.length }}</span>
                </div>
              </div>
              <div
                class="d-flex"
                style="padding-inline-start:6%;"
              >
                <div
                  v-for="(stage, index) in slotProps.item.stages"
                  :key="index"
                  class="d-flex me-4 w-100"
                >
                  <span class="text-md">{{ stage.initial_stage }}</span>
                  <div class="d-flex flex-column mx-1">
                    <VIcon
                      icon="tabler-arrow-right"
                      class="mx-auto text-md"
                      color="primary"
                    />
                    <span class="text-primary">{{ formatTime(stage.period) }}</span>
                  </div>
                  <span class="text-md">{{ stage.new_stage }}</span>
                </div>
              </div>
            </td>
          </tr>
        </template>

        <template #item.initial_stage="{ item }">
          <span v-if="!item.initial_stage">{{ item.stage }}</span>
          <span v-else>{{ item.initial_stage }}</span>
        </template>

        <template #item.current_stage="{ item }">
          <span v-if="!item.current_stage">{{ item.stage }}</span>
          <span v-else>{{ item.current_stage }}</span>
        </template>

        <template #item.entered_at="{ item }">
          <span v-if="!item.entered_at">{{ moment(item.created_at).format('DD-MM-YYYY') }}</span>
          <span v-else>{{ item.entered_at }}</span>
        </template>

        <template #item.email="{ item }">
          <span :title="item.email">{{ limitString(item.email, 10) }}</span>
        </template>

        <template #item.actions="{ item }">
          <IconBtn>
            <VIcon
              icon="tabler-eye"
              @click="$router.push(`/reports/convertion/view/${item.id}`)"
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
              :length="Math.ceil(totalProduct / itemsPerPage)"
              :total-visible="$vuetify.display.xs ? 1 : Math.min(Math.ceil(totalProduct / itemsPerPage), 5)"
            />
          </div>
        </template>
      </VDataTableServer>
    </VCard>
  </div>
</template>
