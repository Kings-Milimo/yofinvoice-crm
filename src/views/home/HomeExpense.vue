<script setup lang="ts">
import { VDataTableServer } from 'vuetify/labs/VDataTable'
import { paginationMeta } from '@api-utils/paginationMeta'

// Data table headers for expenses
const headers = [
  { title: 'Lead Name', key: 'lead_name' },
  { title: 'Type', key: 'type' },
  { title: 'Activity', key: 'activity' },
  { title: 'Amount', key: 'amount' },
  { title: 'Status', key: 'status' },
  { title: 'Approved Date', key: 'approved_date' },
  { title: 'Notes', key: 'notes' },
  { title: 'Date', key: 'date' },
]

const displayStatus = (status: string) => {
  return status === 'pending_checker_approval' ? 'Pending' : status
}

const status = ref([
  { title: 'Approved', value: 'approved' },
  { title: 'Pending', value: 'pending' },
])

// Filters and data variables
const searchQuery = ref('')
const itemsPerPage = ref(10)
const page = ref(1)
const sortBy = ref()
const orderBy = ref()

// Update options function for data table
const updateOptions = (options: any) => {
  page.value = options.page
  sortBy.value = options.sortBy[0]?.key
  orderBy.value = options.sortBy[0]?.order
}

// Fetch expenses function
const { data: expenseData, execute: fetchExpenses } = await useApi<any>('/expense/management', {
  params: {
    q: searchQuery,
    page,
    itemsPerPage,
    sortBy,
    orderBy,
  },
})

const resolveUserStatusVariant = (stat: string) => {
  const statLowerCase = stat.toLowerCase()
  if (statLowerCase === 'pending' || statLowerCase === 'pending_checker_approval')
    return 'warning'
  if (statLowerCase === 'approved')
    return 'success'
  if (statLowerCase === 'inactive')
    return 'secondary'

  return 'primary'
}

// Computed properties for expenses and total count
const expenses = computed(() => expenseData.value.data)
const totalExpenses = computed(() => expenseData.value.total)

// Delete expense function
const deleteExpense = async (id: number) => {
  await $api(`/expense/management/${id}`, {
    method: 'DELETE',
  })
  fetchExpenses()
}
</script>

<template>
  <div>
    <!-- Expense Management Card -->
    <VCard class="mb-6">
      <VCardText class="d-flex justify-space-between py-4 gap-4">
        <h4 class="my-auto">
          Latest Expenses
        </h4>
        <div class="d-flex flex-wrap gap-4">
          <RouterLink to="/expense/management">
            View All
          </RouterLink>
        </div>
      </VCardText>

      <VDivider class="my-4" />

      <!-- Expense Management Data Table -->
      <VDataTableServer
        v-model:items-per-page="itemsPerPage"
        v-model:page="page"
        :headers="headers"
        :items="expenses"
        :items-length="totalExpenses"
        class="text-no-wrap"
        @update:options="updateOptions"
      >
        <!-- Delete Action Button -->
        <template #item.actions="{ item }">
          <IconBtn @click="deleteExpense(item.id)">
            <VIcon icon="tabler-trash" />
          </IconBtn>
        </template>

        <!-- Status Chip -->
        <template #item.status="{ item }">
          <VChip
            :color="resolveUserStatusVariant(item.status)"
            class="text-capitalize"
            size="small"
          >
            {{ displayStatus(item.status) }}
          </VChip>
        </template>

        <!-- Pagination and Meta Information -->
        <template #bottom>
          <VDivider />
          <div class="d-flex align-center justify-space-between flex-wrap gap-3 pa-5 pt-3">
            <p class="text-sm text-medium-emphasis mb-0">
              {{ paginationMeta({ page, itemsPerPage }, totalExpenses) }}
            </p>
            <VPagination
              v-model="page"
              :length="Math.min(Math.ceil(totalExpenses / itemsPerPage), 5)"
              :total-visible="$vuetify.display.xs ? 1 : Math.min(Math.ceil(totalExpenses / itemsPerPage), 5)"
            >
              <template #prev="slotProps">
                <VBtn
                  variant="tonal"
                  color="default"
                  v-bind="slotProps"
                  :icon="false"
                >
                  Previous
                </VBtn>
              </template>
              <template #next="slotProps">
                <VBtn
                  variant="tonal"
                  color="default"
                  v-bind="slotProps"
                  :icon="false"
                >
                  Next
                </VBtn>
              </template>
            </VPagination>
          </div>
        </template>
      </VDataTableServer>
    </VCard>
  </div>
</template>
