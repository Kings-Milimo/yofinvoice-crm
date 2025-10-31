<script lang="ts" setup>
import { computed, ref, watch } from 'vue'
import { VDataTableServer } from 'vuetify/labs/VDataTable'
import { OpportunitiesHeaders } from './index'
import { paginationMeta } from '@api-utils/paginationMeta'
import type { InteractionType } from '@/views/pipeline/InteractionType'

definePage({
  meta: {
    navActiveLink: 'vendors-finance-tab',
    key: 'tab',
  },
})

interface Vendor {
  id: number
  name: string | null
  company: string | null
}

const router = useRouter()

const InteractionPage = defineAsyncComponent(() => import('@/views/pipeline/InteractionType/InteractionPage.vue'))
const KYCDocuments = defineAsyncComponent(() => import('@/views/pipeline/opportunity/KYCDocuments.vue'))
const EditPipeline = defineAsyncComponent(() => import('@/views/pipeline/opportunity/EditPipeline.vue'))

const marker = ref(true)
const iconIndex = ref(0)
const searchQuery = ref('')
const selectedStatus = ref<string | null>(null)
const selectedSortBy = ref<string>('name') // Default sorting column
const selectedSortOrder = ref<string>('desc') // Default sorting order (ascending)
const isAssociatedContact = ref(false)
const isSent = ref<boolean>(false)
const isEditPipeline = ref(false)
const associationPipeline = ref<number>(0)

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

  return { text: 'Cold', color: 'error' }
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
  createUrl('get/UI/vendors/finance', { query: queryParams }),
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
    // Apply filters for company name and status
    const filteredProducts = newData.filter(item => {
      const matchesCompany = product.value ? item.company === product.value : true // Check company if set
      const matchesStatus = currentstatus.value ? item.status === currentstatus.value : true

      const matchesBank = currentBank.value
        ? (() => {
          // Convert both to lowercase for case-insensitive comparison
          const productBank = item.bank_name?.toLowerCase().trim()

          filteredBank.value = currentBank.value?.toLowerCase().trim()

          return productBank === filteredBank.value
        })()
        : true

      return matchesCompany && matchesStatus && matchesBank // Both conditions must be true
    })

    // Update the reactive productsData value with the filtered results
    productsData.value.data = filteredProducts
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

const products = computed(() => productsData.value.data)
const totalProduct = computed(() => productsData.value.total)

fetchProducts()

const userData = ref<InteractionType>({
  id: 0,
  stage: 'Finance',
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

const schedule = async (id: number) => {
  await router.push(`/calendar/schedules?id=${id}`)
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
      color="success"
      location="top end"
      variant="flat"
    >
      {{ responseMessage }}
    </VSnackbar>
    <InteractionPage
      v-model:interaction-type="userData"
      v-model:isDialogVisible="isAddNewInteractionVisible"
      v-model:isSavedData="isSavedData"
    />
    <VSnackbar
      v-model="isSent"
      color="success"
      location="top start"
    >
      Documents Successfully Shared
    </VSnackbar>
    <VCard class="text-high-emphasis text-center">
      <KYCDocuments
        v-if="isAssociatedContact && associationPipeline > 0"
        v-model:isDialogVisible="isAssociatedContact"
        v-model:isSent="isSent"
        v-model:pipeline="associationPipeline"
      />
    </VCard>
    <VCard class="text-high-emphasis text-center">
      <EditPipeline
        v-if="isEditPipeline && associationPipeline > 0"
        v-model:isDialogVisible="isEditPipeline"
        v-model:pipeline="associationPipeline"
      />
    </VCard>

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
            placeholder="Search Company"
            style="inline-size: 200px;"
            type="text"
            @click:append-inner="toggleMarker"
            @click:append="sendMessage"
          />
          <AppSelect
            v-model="filteredstatus"
            :items="status"
            class="me-3"
            clear-icon="tabler-circle-x"
            clearable
            placeholder="Status"
            style="inline-size: 200px;"
          />
          <!-- Sorting Options -->
          <AppSelect
            v-model="selectedSortOrder"
            :items="[
              { title: 'ASC', value: 'asc' },
              { title: 'DESC', value: 'desc' },
              { title: 'Created', value: 'created_at' },
            ]"
            class="me-3"
            placeholder="Sort Order"
            style="inline-size: 200px;"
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

        <div class="d-flex gap-1 flex-wrap align-center">
          <AppSelect
            v-model="itemsPerPage"
            :items="[10, 20, 25, 50, 100]"
            style="flex: 1 1 auto;"
          />
          <!-- Export button -->
          <!--
            <DownloadExcel
            :data="products"
            name="opportunity.xls"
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
        <template #item.status="{ item }">
          <VChip
            density="default"
            label
            v-bind="resolveStatus(item.status)"
          />
        </template>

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
                  v-if="item.can_edit"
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
              :length="Math.ceil(totalProduct / itemsPerPage)"
              :total-visible="$vuetify.display.xs ? 1 : Math.min(Math.ceil(totalProduct / itemsPerPage), 5)"
              active-color="primary"
              next-icon="tabler-caret-right"
              prev-icon="tabler-caret-left"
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
