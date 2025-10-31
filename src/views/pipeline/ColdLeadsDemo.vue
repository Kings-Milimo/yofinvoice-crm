<script lang="ts" setup>
  import type { InteractionType } from '@/views/pipeline/InteractionType'
import { paginationMeta } from '@api-utils/paginationMeta'
import { ref } from 'vue'
import { VDataTableServer } from 'vuetify/labs/VDataTable'
import { ColdLeadsHeaders } from './index'
  const selectedDate = ref('')
  
  definePage({
    meta: {
      navActiveLink: 'lead-pipeline-leads-tab',
      key: 'tab',
    },
  })
  
  interface TableHeader {
    title: string
    key: string
    sortable?: boolean
  }
  
  const header = ref<TableHeader[]>(ColdLeadsHeaders)
  const InteractionPage = defineAsyncComponent(() => import('@/views/pipeline/InteractionType/InteractionPage.vue'))
  
  const router = useRouter()
  
  const marker = ref(true)
  const iconIndex = ref(0)
  const searchQuery = ref('')
  const selectedStatus = ref()
  const isAdmin = ref(false)
  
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

const resolveStatus = (statusMsg: string) => {
  if (statusMsg === 'warm')
    return { text: 'Warm', color: 'warning' }

  if (statusMsg === 'hot')
    return { text: 'Hot', color: 'success' }

  return { text: 'cold', color: 'error' }
}


  // Update data table options
  const updateOptions = (options: any) => {
    page.value = options.page
    sortBy.value = options.sortBy[0]?.key
    orderBy.value = options.sortBy[0]?.order
  }
  
  const { data: productsData, execute: fetchProducts } = await useApi<any>(createUrl('/get/UI/pipelines/cold-leads',
    {
      query: {
        q: searchQuery,
        status: selectedStatus,
        page,
        itemsPerPage,
        sortBy,
        orderBy,
        date: selectedDate,
      },
    },
  ))
  
  const products = computed(() => productsData.value.data)
const totalProduct = computed(() => productsData.value.total)



fetchProducts()

  
  const userData = ref<InteractionType>({
    id: 0,
    stage: 'Contact',
    name: '',
    touchPoint: 'Physical Meeting',
    remarks: '',
    veryNextStep: '',
  })
  
  const isAddNewInteractionVisible = ref<boolean>(false)
  const isSavedData = ref<boolean>(false)
  
  const addNewInteraction = (item: InteractionType) => {
    console.log('type', item)
    userData.value.id = item.id
    userData.value.name = item.name
    userData.value.stage = item.stage
    isAddNewInteractionVisible.value = !isAddNewInteractionVisible.value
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
      <!-- 👉 products -->
      <VCard class="mb-6 pt-10">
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
              v-model="selectedDate"
              :append-inner-icon="marker ? 'tabler-calendar' : 'tabler-map-pin-off'"
              class="me-3"
          
              clearable
              color="primary"
              placeholder="Date"
              style="inline-size: 200px;"
              type="date"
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
              :data="products"
              name="leads.xls"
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
          :headers="header"
          :items="products"
          :items-length="totalProduct"
          class="text-no-wrap"
          show-select
          @update:options="updateOptions"
        >
          <template
            v-if="isAdmin"
            #item.sales
          >
            <div class="d-flex align-center gap-x-2">
              <div class="d-flex flex-column">
                <span>{{ cookies.name }}</span>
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
  
  
  
  