<script lang="ts" setup>
import { saveAs } from 'file-saver'
import { toast } from 'vue3-toastify'
import { VDataTableServer } from 'vuetify/labs/VDataTable'
import Timeout from '../Timeout.vue'
import type { AccommodationDetails } from '@/views/expense-management'
import { headers, reimbursementheaders } from '@/views/expense-management'

import NewExpense from '@/views/expense-management/NewExpense.vue'
import { paginationMeta } from '@api-utils/paginationMeta'
import 'vue3-toastify/dist/index.css'
import XLSX from 'xlsx'
import { userInfo } from 'node:os'

definePage({
  meta: {
    action: 'manage',
    subject: 'View Expenses',
  },
})

// const user = {
//   action: 'manage' as const,
//   subject: 'View Expenses' as const,
// }
// const expenseStatus = ref()

const searchQuery = ref('')
const marker = ref(true)
const iconIndex = ref(0)
const selectedRole = ref()
const selectedPlan = ref()
const selectedStatus = ref()
const selectedType = ref()
const searchDate = ref()
const selectedUser = ref()
const selectedItems = ref<number[]>([])
const bulkactions = ref()

// Data table options
const itemsPerPage = ref(50)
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
  { title: 'Pending', value: 'pending' },
  { title: 'Approved', value: 'approved' },
  { title: 'Closed', value: 'closed' },
])

const type = ref([
  { title: 'Reimbursement', value: 'reimbursement' },
  { title: 'New Request', value: 'new request' },
])

// 👉 Fetching expenses
const { data: expensesData, execute: fetchExpense } = await useApi<any>(createUrl('/expense/management', {
  query: {
    q: searchQuery,
    status: selectedStatus,
    type: selectedType,
    requestedBy: selectedUser,
    plan: selectedPlan,
    role: selectedRole,
    date: searchDate,
    itemsPerPage,
    page,
    sortBy,
    orderBy,
  },
}))

const expenses = computed(() => expensesData.value.data)
const totalUsers = computed(() => expensesData.value.total)

const resolveUserStatusVariant = (stat: string) => {
  const statLowerCase = stat.toLowerCase()
  if (statLowerCase === 'pending')
    return { text: 'Pending', color: 'warning' }

  if (statLowerCase === 'pending_checker_approval')
    return { text: 'Pending Checker', color: 'warning' }

  if (statLowerCase === 'approved')
    return { text: 'Approved', color: 'success' }

  if (statLowerCase === 'rejected')
    return { text: 'Rejected', color: 'error' }

  if (statLowerCase === 'inactive')
    return { text: 'Inactive', color: 'secondary' }

  return { text: stat, color: 'primary' }
}

const isAddNewExpenseDataVisible = ref(false)

// 👉 Add new expense
const addExpense = async (expenseData: AccommodationDetails) => {
  await $api('/new/UI/expense', {
    method: 'POST',
    body: expenseData,
  })

  fetchExpense()
  toast.success('Expense created successfully!')
}

const updateStatus = async (id: any) => {
  try {
    await $api('/update/UI/expenses/status', {
      method: 'POST',
      body: {
        ids: id,
        status: bulkactions.value,
      },
    })
    await fetchExpense()
    toast.success('Status updated successfully!')
  }
  catch (error) {
    toast.error('Error updating status.')
  }
}

watch(bulkactions, val => {
  if (val && selectedItems.value.length)
    updateStatus(selectedItems.value)
})

const currentTab = ref('item-1')

fetchExpense()

const approve = async (ids: number[]) => {
  try {
    await $api('/approve/UI/expense', {
      method: 'POST',
      body: { selected_ids: ids },
    })
    await fetchExpense()
    toast.success('Expense approved successfully!')
  }
  catch (error) {
    toast.error('Error approving expense.')
  }
}

const isRejectDialogVisible = ref(false)
const rejectExpenseReason = ref('')

const rejectDialogModelValueUpdate = (val: boolean) => {
  isRejectDialogVisible.value = val
}

const selectedToRejectExpense = (id: number) => {
  selectedItems.value.push(id)
  isRejectDialogVisible.value = true
}

const reject = async () => {
  try {
    await $api('/reject/UI/expense', {
      method: 'POST',
      body: { expense_ids: selectedItems.value, reason: rejectExpenseReason.value },
    })
    await fetchExpense()
    isRejectDialogVisible.value = false
    selectedItems.value = []
    rejectExpenseReason.value = ''
    toast.success('Expense rejected successfully!')
  }
  catch (error) {
    toast.error('Error rejecting expense.')
  }
}

const isCloseDialogVisible = ref(false)
const selectedClosedDate = ref('')

const dialogModelValueUpdate = (val: boolean) => {
  isCloseDialogVisible.value = val
}

const selectedToCloseExpense = (id: number) => {
  selectedItems.value.push(id)
  isCloseDialogVisible.value = true
}

const onFormReset = () => {
  selectedItems.value = []
  selectedClosedDate.value = ''
  isCloseDialogVisible.value = false
}

const onRejectFormReset = () => {
  selectedItems.value = []
  rejectExpenseReason.value = ''
  isRejectDialogVisible.value = false
}

const closeExpense = async () => {
  try {
    await $api('/close/UI/expense', {
      method: 'POST',
      body: { expense_ids: selectedItems.value, closed_date: selectedClosedDate.value },
    })
    await fetchExpense()
    onFormReset()
    toast.success('Expense closed successfully!')
  }
  catch (error) {
    toast.error('Error closing expense.')
  }
}
</script>

<template>
  <Timeout />
  <VDialog
    :model-value="isCloseDialogVisible"
    :width="$vuetify.display.smAndDown ? 'auto' : 677"
    @update:model-value="dialogModelValueUpdate"
  >
    <!-- Dialog close btn -->
    <DialogCloseBtn @click="isCloseDialogVisible = false" />

    <VCard class="pa-sm-8 pa-5">
      <VCardItem class="text-center">
        <VCardTitle class="text-h3 mb-3">
          Closed Date
        </VCardTitle>
      </VCardItem>

      <VCardText>
        <!-- 👉 Form -->
        <VForm
          class="mt-6"
          @submit.prevent="closeExpense"
        >
          <VRow>
            <VCol
              cols="12"
              md="12"
            >
              <AppTextField
                v-model="selectedClosedDate"
                label="Select Closed Date"
                placeholder="Select Date"
                type="date"
              />
            </VCol>

            <!-- 👉 Submit and Cancel -->
            <VCol
              class="d-flex flex-wrap justify-center gap-4"
              cols="12"
            >
              <VBtn type="submit">
                Submit
              </VBtn>

              <VBtn
                color="secondary"
                variant="tonal"
                @click="onFormReset"
              >
                Cancel
              </VBtn>
            </VCol>
          </VRow>
        </VForm>
      </VCardText>
    </VCard>
  </VDialog>
  <VDialog
    :model-value="isRejectDialogVisible"
    :width="$vuetify.display.smAndDown ? 'auto' : 677"
    @update:model-value="rejectDialogModelValueUpdate"
  >
    <!-- Dialog close btn -->
    <DialogCloseBtn @click="isRejectDialogVisible = false" />

    <VCard class="pa-sm-8 pa-5">
      <VCardItem class="text-center">
        <VCardTitle class="text-h3 mb-3">
          Rejection Reason
        </VCardTitle>
      </VCardItem>

      <VCardText>
        <!-- 👉 Form -->
        <VForm
          class="mt-6"
          @submit.prevent="reject"
        >
          <VRow>
            <VCol
              cols="12"
              md="12"
            >
              <AppTextarea
                v-model="rejectExpenseReason"
                label="Enter Rejection Reason"
                placeholder="Reason for rejection"
              />
            </VCol>

            <!-- 👉 Submit and Cancel -->
            <VCol
              class="d-flex flex-wrap justify-center gap-4"
              cols="12"
            >
              <VBtn type="submit">
                Submit
              </VBtn>

              <VBtn
                color="secondary"
                variant="tonal"
                @click="onRejectFormReset"
              >
                Cancel
              </VBtn>
            </VCol>
          </VRow>
        </VForm>
      </VCardText>
    </VCard>
  </VDialog>
  <section>
    <h4 class="text-h4 text-high-emphasis mb-1">
      Expense Management
    </h4>
    <VCard>
      <!-- SECTION datatable -->
      <VWindow v-model="currentTab">
        <VWindowItem>
          <div class="d-flex flex-wrap justify-space-between gap-4 mx-4 mt-2">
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
                clear-icon="tabler-circle-x"
                clearable
                placeholder="Status"
                style="inline-size: 200px;"
              />
              <AppSelect
                v-model="selectedType"
                :items="type"
                class="me-3"
                clear-icon="tabler-circle-x"
                clearable
                placeholder="Type"
                style="inline-size: 200px;"
              />
              <AppDateTimePicker
                v-model="searchDate"
                :append-inner-icon="marker ? 'tabler-calendar' : 'tabler-map-pin-off'"
                class="me-3"
                clear-icon="tabler-circle-x"
                clearable
                placeholder="Request Date"
                style="inline-size: 200px;"
              />
            </div>

            <div class="d-flex gap-4 flex-wrap align-center">
              <AppSelect
                v-model="itemsPerPage"
                :items="[10, 20, 25, 50]"
              />
              <VBtn
                v-if="$can('manage', 'Add Expense')"
                prepend-icon="tabler-plus"
                @click="isAddNewExpenseDataVisible = true"
              >
                Request Expense
              </VBtn>
            </div>
          </div>
          <VDataTableServer
            v-model="selectedItems"
            v-model:items-per-page="itemsPerPage"
            v-model:page="page"
            :headers="headers"
            :items="expenses"
            :items-length="totalUsers"
            class="text-no-wrap"
            expand-on-click
            @update:options="updateOptions"
          >
            <!-- Expanded Row Data -->
            <template #expanded-row="slotProps">
              <tr class="v-data-table__tr">
                <td :colspan="headers.length">
                  <div class="d-flex flex-wrap gap-4 justify-space-evenly mt-2">
                    <p><strong>Requested By:</strong> {{ slotProps.item.user }}</p>
                    <p><strong>Pipeline Name:</strong> {{ slotProps.item.lead_name }}</p>
                    <p><strong>Activity:</strong> {{ slotProps.item.activity }}</p>
                    <p><strong>Amount:</strong> {{ slotProps.item.amount }}</p>
                    <p><strong>Request Date:</strong> {{ slotProps.item.date }}</p>
                    <p v-if="slotProps.item.approved_date">
                      <strong>Approval Date:</strong> {{ slotProps.item.approved_date }}
                    </p>
                    <p v-if="slotProps.item.paid_date">
                      <strong>Paid/Closed Date:</strong> {{ slotProps.item.paid_date }}
                    </p>
                    <p v-if="slotProps.item.notes">
                      <strong>Notes:</strong> {{ slotProps.item.notes }}
                    </p>
                    <p v-if="slotProps.item.attachment">
                      <strong>Attachment:</strong> <a
                        :href="slotProps.item.attachment"
                        target="_blank"
                        rel="noopener noreferrer"
                      >View Attachment</a>
                    </p>
                  </div>
                  <p
                    v-if="slotProps.item.rejection_reason"
                    class="text-center"
                  >
                    <strong>Rejection Reason:</strong> {{ slotProps.item.rejection_reason }}
                  </p>
                </td>
              </tr>
            </template>
            <!-- Status -->
            <template #item.amount="{ item }">
              <span :style="{ color: `${$vuetify.theme.global.current.colors.success}` }">{{ item.amount }}
              </span>
            </template>
            <template #item.status="{ item }">
              <VChip
                class="text-capitalize"
                size="small"
                v-bind="resolveUserStatusVariant(item.status)"
              />
            </template>

            <template #item.actions="{ item }">
              <VIcon
                icon="tabler-chevron-down"
                class="text-primary"
              />
              <IconBtn>
                <VIcon
                  v-if="item.status !== 'closed' && item.status !== 'rejected'"
                  icon="tabler-dots-vertical"
                />
                <VMenu activator="parent">
                  <VList>
                    <VListItem
                      v-if="item.attachment"
                      prepend-icon="tabler-eye"
                    >
                      <a
                        :href="item.attachment"
                        target="_blank"
                        rel="noopener noreferrer"
                      >
                        View Attachment
                      </a>
                    </VListItem>

                    <VListItem
                      v-if="(item.status === 'pending_checker_approval' || item.status === 'pending') && item.user_can_approve"
                      value="approve"
                      prepend-icon="tabler-thumb-up"
                      @click="approve([item.id])"
                    >
                      Approve
                    </VListItem>
                    <VListItem
                      v-if="(item.status === 'pending_checker_approval' || item.status === 'pending') && item.user_can_approve"
                      value="approve"
                      prepend-icon="tabler-thumb-down"
                      @click="selectedToRejectExpense(item.id)"
                    >
                      Reject
                    </VListItem>

                    <VListItem
                      v-if="item.status === 'approved' && item.user_can_approve"
                      value="close"
                      prepend-icon="tabler-check"
                      @click="selectedToCloseExpense(item.id)"
                    >
                      Close
                    </VListItem>
                  </VList>
                </VMenu>
              </IconBtn>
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
        </VWindowItem>
        <VWindowItem>
          <div class="d-flex flex-wrap justify-space-between gap-4 mx-4 mt-2">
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
                clear-icon="tabler-circle-x"
                clearable
                placeholder="Status"
                style="inline-size: 200px;"
              />
              <AppDateTimePicker
                v-model="searchDate"
                :append-inner-icon="marker ? 'tabler-calendar' : 'tabler-map-pin-off'"
                class="me-3"
                clear-icon="tabler-circle-x"
                clearable
                placeholder="Select Date"
                style="inline-size: 200px;"
              />
            </div>

            <div class="d-flex gap-4 flex-wrap align-center">
              <AppSelect
                v-model="itemsPerPage"
                :items="[5, 10, 20, 25, 50]"
              />
              <!-- 👉 Export button -->
              <VBtn
                color="primary"
                style=" text-size-adjust: auto;text-transform: none;"
                @click="exportReimbursementsToExcel"
              >
                <VIcon icon="tabler-download text-lg" />
              </VBtn>
              <!-- 👉 Add user button -->
              <VBtn
                prepend-icon="tabler-plus"
                @click="isAddNewExpenseDataVisible = true"
              >
                Request Expense
              </VBtn>
            </div>
          </div>
          <VDataTableServer
            v-model="selectedItems"
            v-model:items-per-page="itemsPerPage"
            v-model:page="page"
            :headers="reimbursementheaders"
            :items="reimbursements"
            :items-length="totalReimbursements"
            class="text-no-wrap"
            show-select
            @update:options="updateOptions"
          >
            <!-- Status -->
            <template #item.amount="{ item }">
              <span :style="{ color: `${$vuetify.theme.global.current.colors.success}` }">{{ item.amount }}
              </span>
            </template>
            <template #item.status="{ item }">
              <VChip
                class="text-capitalize"
                size="small"
                v-bind="resolveUserStatusVariant(item.status)"
              />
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
        </VWindowItem>
      </VWindow>

      <!-- SECTION -->
    </VCard>
    <!-- 👉 Add New User -->
    <NewExpense
      v-model:isDrawerOpen="isAddNewExpenseDataVisible"
      @user-data="addExpense"
    />
    <!--
      <NewReimbursement
      v-model:isDrawerOpen="isAddNewReimbursementDataVisible"
      @user-data="addReimbursement"
      />
    -->
  </section>
</template>
