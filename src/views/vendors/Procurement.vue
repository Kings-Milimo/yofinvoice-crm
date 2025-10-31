<script lang="ts" setup>
import { ref } from 'vue'
import { VDataTableServer } from 'vuetify/labs/VDataTable'
import { LeadsHeaders } from './index'
import { paginationMeta } from '@api-utils/paginationMeta'
import type { InteractionType } from '@/views/pipeline/InteractionType'

definePage({
  meta: {
    navActiveLink: 'vendors-procurement-Leads',
    key: 'tab',
    action: 'view',
    subject: 'dashboard',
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

interface Vendor {
  id: number
  name: string | null
  company: string | null
}

const header = ref<TableHeader[]>(LeadsHeaders)
const InteractionPage = defineAsyncComponent(() => import('@/views/pipeline/InteractionType/InteractionPage.vue'))

const router = useRouter()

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
  createUrl('get/UI/vendors/procurement', { query: queryParams.value }),
)

// Update data table options
const updateOptions = (options: any) => {
  page.value = options.page
  sortBy.value = options.sortBy[0]?.key
  orderBy.value = options.sortBy[0]?.order
}

const products = computed(() => productsData.value.data)
const totalProduct = computed(() => productsData.value.total)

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
  stage: 'Procurement',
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

const isApproveDialogVisible = ref(false)
const isRejectedDialogVisible = ref(false)
const selectedVendor = ref<Vendor>()

const showApproveDialog = (vendor: Vendor) => {
  selectedVendor.value = vendor
  isApproveDialogVisible.value = true
}

const showRejectDialog = (vendor: Vendor) => {
  selectedVendor.value = vendor
  isRejectedDialogVisible.value = true
}

const isProcessing = ref(false)
const responseStatus = ref(0)
const responseMessage = ref('')
const isNotificationVisible = ref(false)

const approve = async (vendorId: number) => {
  isProcessing.value = true
  try {
    await $api('/vendors/status/update', {
      method: 'POST',
      body: {
        vendor_id: vendorId,
        status: 'approved',
      },
    })
      .then(async res => {
        console.log(res)
        responseStatus.value = 200
        responseMessage.value = 'Vendor Updated Successfully'
        isApproveDialogVisible.value = false
        await fetchProducts()
      })
      .catch(err => {
        responseStatus.value = err.response.status

        // responseMessage.value = err.response._data.message
        Object.values(err.response._data).forEach(message => {
          responseMessage.value = `${responseMessage.value} ${message}, `
        })
      })
      .finally(() => {
        isNotificationVisible.value = true
        isProcessing.value = false
      })
  }
  catch (err) {
    console.log(err)
    isProcessing.value = false
  }
}

const rejectionReason = ref('')

const reject = async (vendorId: number) => {
  isProcessing.value = true
  try {
    await $api('/vendors/status/update', {
      method: 'POST',
      body: {
        vendor_id: vendorId,
        status: 'rejected',
        rejection_reason: rejectionReason.value,
      },
    })
      .then(async res => {
        console.log(res)
        responseStatus.value = 200
        responseMessage.value = 'Vendor Updated Successfully'
        rejectionReason.value = ''
        isRejectedDialogVisible.value = false
        await fetchProducts()
      })
      .catch(err => {
        responseStatus.value = err.response.status

        // responseMessage.value = err.response._data.message
        Object.values(err.response._data).forEach(message => {
          responseMessage.value = `${responseMessage.value} ${message}, `
        })
      })
      .finally(() => {
        isNotificationVisible.value = true
        isProcessing.value = false
      })
  }
  catch (err) {
    console.log(err)
    isProcessing.value = false
  }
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
    <VSnackbar
      v-model="isNotificationVisible"
      location="top end"
      variant="flat"
    >
      {{ responseMessage }}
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
            placeholder="Company Name"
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
            v-model="filterDate"
            :append-inner-icon="marker ? 'tabler-calendar' : 'tabler-map-pin-off'"
            class="me-3"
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
          class=""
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
          <VIcon
            color="primary"
            icon="tabler-eye"
            title="View Details"
            @click="$router.push(`/vendors/view/${item.id}`)"
          />
          <IconBtn>
            <VIcon icon="tabler-dots-vertical" />
            <VMenu activator="parent">
              <VList>
                <VListItem
                  v-if="item.can_edit"
                  prepend-icon="tabler-pencil"
                  value="duplicate"
                  @click="$router.push(`/vendors/edit/${item.id}`)"
                >
                  Edit
                </VListItem>
                <VListItem
                  v-if="item.user_can_approve"
                  prepend-icon="tabler-status-change"
                  @click="showApproveDialog(item)"
                >
                  Approve
                </VListItem>
                <VListItem
                  v-if="item.user_can_approve"
                  prepend-icon="tabler-status-change"
                  @click="showRejectDialog(item)"
                >
                  Reject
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
  <VDialog
    v-model="isApproveDialogVisible"
    persistent
    class="v-dialog-sm"
  >
    <!-- Dialog close btn -->
    <DialogCloseBtn @click="isApproveDialogVisible = false" />

    <!-- Dialog Content -->
    <VCard>
      <VCardText>
        Are you sure you want to approve this Vendor: {{ selectedVendor?.company ? selectedVendor?.company : selectedVendor?.name }}? <br>
      </VCardText>

      <VCardText class="d-flex justify-end gap-3 flex-wrap">
        <VBtn
          color="secondary"
          variant="tonal"
          @click="isApproveDialogVisible = false"
        >
          Cancel
        </VBtn>
        <VBtn
          color="success"
          :disabled="isProcessing"
          :loading="isProcessing"
          @click="approve(selectedVendor.id)"
        >
          Approve
        </VBtn>
      </VCardText>
    </VCard>
  </VDialog>
  <VDialog
    v-model="isRejectedDialogVisible"
    persistent
    class="v-dialog-sm"
  >
    <!-- Dialog close btn -->
    <DialogCloseBtn @click="isRejectedDialogVisible = false" />

    <!-- Dialog Content -->
    <VCard>
      <VCardText>
        Are you sure you want to reject this Vendor: {{ selectedVendor?.company ? selectedVendor?.company : selectedVendor?.name }}? <br>
      </VCardText>
      <VCardText>
        <AppTextarea
          v-model="rejectionReason"
          label="Add Rejection Reason"
        />
      </VCardText>
      <VCardText class="d-flex justify-end gap-3 flex-wrap">
        <VBtn
          color="secondary"
          variant="tonal"
          @click="isRejectedDialogVisible = false"
        >
          Cancel
        </VBtn>
        <VBtn
          color="error"
          :disabled="isProcessing"
          :loading="isProcessing"
          @click="reject(selectedVendor?.id)"
        >
          Reject
        </VBtn>
      </VCardText>
    </VCard>
  </VDialog>
</template>

<style lang="scss" scoped>
.product-widget {
  border-block-end: 1px solid rgba(var(--v-theme-on-surface), var(--v-border-opacity));
  padding-block-end: 1rem;
}
</style>
