<script lang="ts" setup>
import { VDataTableServer } from 'vuetify/labs/VDataTable'
import { CustomersFeedbackHeaders } from './index'
import { paginationMeta } from '@api-utils/paginationMeta'

const marker = ref(true)
const iconIndex = ref(0)
const searchQuery = ref('')
const selectedStatus = ref()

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


const updateOptions = (options: any) => {
  page.value = options.page
  sortBy.value = options.sortBy[0]?.key
  orderBy.value = options.sortBy[0]?.order
}

const limitString = (str: string, maxLength: number) => {
  return str.length > maxLength ? `${str.substring(0, maxLength)}...` : str
}



const { data: feedbacksData, execute: fetchfeedbacks } = await useApi<any>(createUrl('/get/UI/pipeline/feedback/data',
  {
    query: {
      q: searchQuery,
      page,
      itemsPerPage,
      sortBy,
      orderBy,
    },
  },
))

const feedbacks = computed(() => feedbacksData.value.data)
const totalProduct = computed(() => feedbacksData.value.total)

fetchfeedbacks()
</script>

<template>
  <div>
    <!-- 👉 feedbacks -->
    <VCard
      class="mb-6 pt-10"
      title="Customer Feedback Report"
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

          <AppSelect
            v-model="selectedStatus"
            :items="status"
            class="me-3"
            clear-icon="tabler-x"
            clearable
            placeholder="Status"
            style="inline-size: 200px;"
          />
          <AppDateTimePicker
                v-model="searchDate"
                :append-inner-icon="marker ? 'tabler-calendar' : 'tabler-map-pin-off'"
                class="me-3"
                clear-icon="tabler-x"
                clearable
                placeholder="Select Date"
                style="inline-size: 200px;"
          />
        </div>

        <VSpacer />
        <div class="d-flex gap-4 flex-wrap align-center">
          <AppSelect
            v-model="itemsPerPage"
            :items="[5, 10, 20, 25, 50]"
          />
          <DownloadExcel
            :data="feedbacks"
            name="contacts.xls"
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
        :headers="CustomersFeedbackHeaders"
        :items="feedbacks"
        :items-length="totalProduct"
        class="text-no-wrap"
        show-select
        @update:options="updateOptions"
      >
        <template #item.email="{ item }">
          <span :title="item.email">{{ limitString(item.email, 10) }}</span>
        </template>
        <!-- status -->
        <template #item.product="{ item }">
          <VChip
            density="default"
            label
            v-bind="resolveStatus(item.product)"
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
