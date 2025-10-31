<script lang="ts" setup>
import { VDataTableServer } from 'vuetify/labs/VDataTable'
import { toast } from 'vue3-toastify'
import type { AccommodationDetails } from '@/views/expense-management'
import { headers } from '@/views/expense-management'
import NewExpense from '@/views/expense-management/NewExpense.vue'
import { paginationMeta } from '@api-utils/paginationMeta'
import 'vue3-toastify/dist/index.css'

definePage({
  meta: {
    action: 'view',
    subject: 'dashboard',
  },
})

const toast = useToast()

const searchQuery = ref('')
const marker = ref(true)
const iconIndex = ref(0)
const selectedRole = ref()
const selectedPlan = ref()
const selectedStatus = ref()
const selectedItems = ref<number[]>([])

// Data table options
const itemsPerPage = ref(10)
const page = ref(1)
const sortBy = ref()
const orderBy = ref()

// Update data table options
const updateOptions = (options: any) => {
  page.value = options.page
  sortBy.value = options.sortBy[0]?.key
  orderBy.value = options.sortBy[0]?.order
}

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
  { title: 'Approved', value: 'approved' },
  { title: 'Pending', value: 'pending' },
])

// 👉 Fetching users
const { data: usersData, execute: fetchExpense } = await useApi<any>(createUrl('/expense/management', {
  query: {
    q: searchQuery,
    status: selectedStatus,
    plan: selectedPlan,
    role: selectedRole,
    itemsPerPage,
    page,
    sortBy,
    orderBy,
  },
}))

const users = computed(() => usersData.value.data)
const totalUsers = computed(() => usersData.value.total)

const resolveUserStatusVariant = (stat: string) => {
  const statLowerCase = stat.toLowerCase()
  if (statLowerCase === 'pending')
    return 'warning'

  if (statLowerCase === 'approved')
    return 'success'

  if (statLowerCase === 'inactive')
    return 'secondary'

  return 'primary'
}

const isVisibleButton = computed(() => {
  return selectedItems.value.length < 1
})

const isAddNewExpenseDataVisible = ref(false)

const addExpense = async (expenseData: AccommodationDetails) => {
  try {
    await $api('/new/UI/expense', {
      method: 'POST',
      body: expenseData,
    })

    // Prefetch Expense
    await fetchExpense()

    // Show a success notification
    toast.success('Expense added successfully!')
  }
  catch (error) {
    // Show an error notification
    toast.error('Failed to add expense. Please try again.')
  }
}

const approve = async () => {
  await $api('/approve/UI/expense', {
    method: 'POST',
    body: selectedItems.value,
  })

  // prefetch Expense
  await fetchExpense()

  selectedItems.value = []
}

fetchExpense()
</script>

<template>
  <section>
    <h4 class="text-h4 text-high-emphasis mb-1">
      Expense Management
    </h4>
    <VCard>
      <VCardText class="d-flex flex-wrap py-4 gap-4">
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
          </div>

          <VSpacer />
          <div class="d-flex gap-4 flex-wrap align-center">
            <AppSelect
              v-model="itemsPerPage"
              :items="[5, 10, 20, 25, 50]"
            />
            <!-- 👉 Export button -->
            <VBtn
              color="primary"
              prepend-icon="tabler-download"
              style=" text-size-adjust: auto;text-transform: none;"
            />
          </div>
          <!-- 👉 Add user button -->-
          <VBtn
            prepend-icon="tabler-plus"
            @click="isAddNewExpenseDataVisible = true"
          >
            Request Expense
          </VBtn>
          <!--
            <VBtn
            :disabled="isVisibleButton"
            prepend-icon="tabler-list-check"
            @click="approve"
            >
            Approve
            </VBtn>
          -->
        </div>
      </VCardText>

      <VDivider />

      <!-- SECTION datatable -->

      <VDataTableServer
        v-model="selectedItems"
        v-model:items-per-page="itemsPerPage"
        v-model:page="page"
        :headers="headers"
        :items="users"
        :items-length="totalUsers"
        class="text-no-wrap"
        show-select
        expand-on-click
        @update:options="updateOptions"
      >
        <template #expanded-row="slotProps">
          <tr class="v-data-table__tr">
            <td :colspan="headers.length">
              <div
                class="my-2"
                style="display: flex; padding-left:10%"
              >
                <div style="flex: 1;">
                  <p><strong>Lead Name:</strong> {{ slotProps.item.lead_name }}</p>
                  <p><strong>Type:</strong> {{ slotProps.item.type }}</p>
                  <p><strong>Activity:</strong> {{ slotProps.item.activity }}</p>
                  <p><strong>Amount:</strong> {{ slotProps.item.amount }}</p>
                  <p><strong>Request Date:</strong> {{ slotProps.item.date }}</p>
                  <p><strong>Approval Date:</strong> {{ slotProps.item.approved_date }}</p>
                  <p>
                    <strong>Notes:</strong>
                    {{ slotProps.item.notes !== null ? slotProps.item.notes : 'No notes available' }}
                  </p>
                  <p>
                    <strong>Download Document:</strong>
                    <a
                      :href="slotProps.item.attachment"
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      Download
                    </a>
                  </p>
                </div>
                <div style="flex:0.8; display: flex; justify-content: flex-end; align-items: center;">
                  <p v-if="slotProps.item.attachment">
                    <img
                      :src="slotProps.item.attachment"
                      alt="Attachment Image"
                      style="max-width: 100%; max-height: 100%; object-fit: cover;"
                    >
                  </p>
                </div>
              </div>
            </td>
            <td />
            <td />
            <td />
          </tr>

          <!-- Render dropdown for single item only -->
          <tr v-if="selectedItems.length === 1 && selectedItems[0] === slotProps.item.id">
            <!-- Render dropdown content here -->
          </tr>
        </template>

        <!-- Status -->
        <template #item.amount="{ item }">
          <span :style="{ color: `${$vuetify.theme.global.current.colors.success}` }">{{ item.amount }}
          </span>
        </template>
        <template #item.status="{ item }">
          <VChip
            :color="resolveUserStatusVariant(item.status)"
            class="text-capitalize"
            size="small"
          >
            {{ item.status }}
          </VChip>
        </template>

        <!-- pagination -->

        <template #bottom>
          <VDivider />

          <div class="d-flex align-center justify-space-between flex-wrap gap-3 pa-5 pt-3">
            <p class="text-sm text-medium-emphasis mb-0">
              {{ paginationMeta({ page, itemsPerPage }, totalUsers) }}
            </p>

            <VPagination
              v-model="page"
              :length="Math.min(Math.ceil(totalUsers / itemsPerPage), 5)"
              :total-visible="$vuetify.display.xs ? 1 : Math.min(Math.ceil(totalUsers / itemsPerPage), 5)"
            />
          </div>
        </template>
      </VDataTableServer>
      <!-- SECTION -->
    </VCard>
    <!-- 👉 Add New User -->
    <NewExpense
      v-model:isDrawerOpen="isAddNewExpenseDataVisible"
      @user-data="addExpense"
    />
  </section>
</template>
