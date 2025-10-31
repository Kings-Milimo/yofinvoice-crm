<script lang="ts" setup>
import { ActivitiesHeaders } from './index'
import { paginationMeta } from '@api-utils/paginationMeta'

const marker = ref(true)
const iconIndex = ref(0)
const searchQuery = ref('')
const selectedStatus = ref()

// Data table options
const itemsPerPage = ref(50)
const page = ref(1)
const sortBy = ref()
const orderBy = ref()
const startDate = ref(null)
const endDate = ref(null)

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
  { title: 'Expense Management', value: 'Expense Management' },
  { title: 'Pipeline', value: 'Pipeline' },
  { title: 'Schedule', value: 'Schedule' },
  { title: 'Reimbursement Management', value: 'Reimbursement Management' },
])

// Update data table options
const updateOptions = (options: any) => {
  page.value = options.page
  sortBy.value = options.sortBy[0]?.key
  orderBy.value = options.sortBy[0]?.order
}

const limitString = (str: string, maxLength: number) => {
  return str.length > maxLength ? `${str.substring(0, maxLength)}...` : str
}

const resolveStatus = (statusMsg: string) => {
  switch (statusMsg) {
    case 'Expense Management':
      return { text: 'Expense Management', color: 'primary' }
  case 'Pipeline':
      return { text: 'Pipeline', color: 'info' }
  case 'Schedule':
      return { text: 'Schedule', color: 'success' }
  case 'Reimbursement Management':
      return { text: 'Reimbursement Management', color: 'warning' }
  default:
      return { text: statusMsg, color: 'primary' }
  }
}

const { data: activitiesData, execute: fetchActivities } = await useApi<any>(createUrl('/get/UI/activities/reports', {
  query: {
    q: searchQuery,
    status: selectedStatus,
    page,
    itemsPerPage,
    sortBy,
    orderBy,
  },
}))

const activities = computed(() => activitiesData.value.data)
const totalProduct = computed(() => activitiesData.value.total)

watch([startDate, endDate], () => {
  fetchActivities()
})

fetchActivities()
</script>

<template>
  <div>
    <!-- 👉 products -->
    <VCard
      class="mb-6 pt-10"
      title="Activity Logs"
    >
      <div class="d-flex flex-wrap gap-4 mx-5">
        <div class="d-flex align-center">
          <!-- 👉 Search  -->
          <AppTextField
            v-model="searchQuery"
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
        </div>

        <VSpacer />
        <div class="d-flex gap-4 flex-wrap align-center">
          <AppSelect
            v-model="itemsPerPage"
            :items="[5, 10, 20, 25, 50]"
          />
          <DownloadExcel
            :data="activities"
            name="activities.xls"
            worksheet="My Worksheet"
          >
            <VBtn
              color="primary"
              prepend-icon="tabler-download"
              style=" text-size-adjust: auto;text-transform: none;"
            />
          </DownloadExcel>
        </div>
      </div>

      <VDivider class="mt-4" />

      <!-- 👉 Datatable  -->
      <VDataTableServer
        v-model:items-per-page="itemsPerPage"
        v-model:page="page"
        :headers="ActivitiesHeaders"
        :items="activities"
        :items-length="totalProduct"
        class="text-no-wrap"

        @update:options="updateOptions"
      >
        <template #bottom>
          <VDivider />

          <div class="d-flex align-center justify-space-between flex-wrap gap-3 pa-5 pt-3">
            <p class="text-sm text-medium-emphasis mb-0">
              {{ paginationMeta({ page, itemsPerPage }, totalProduct) }}
            </p>

            <VPagination
              v-model="page"
              :length="Math.min(Math.ceil(totalProduct / itemsPerPage), 25)"
              :total-visible="$vuetify.display.xs ? 1 : Math.min(Math.ceil(totalProduct / itemsPerPage), 5)"
            />
          </div>
        </template>
      </VDataTableServer>
    </VCard>
  </div>
</template>
