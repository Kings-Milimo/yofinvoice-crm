<script lang="ts" setup>
import { ref } from 'vue'
import { VDataTable } from 'vuetify/labs/VDataTable'
import type { TableHeader, status } from '@/views/pipeline'
import { ContactsHeaders } from '@/views/pipeline'
import type { InteractionType } from '@/views/pipeline/InteractionType'
import { paginationMeta } from '@api-utils/paginationMeta'

definePage({
  meta: {
    navActiveLink: 'pipeline-contacts-Contacts',
    key: 'tab',
    action: 'manage',
    subject: 'View Contact',
  },
})

const marker = ref(true)
const iconIndex = ref(0)
const searchQuery = ref('')
const router = useRouter()
const isAddNewContact = ref(false)
const isAssociatedContact = ref(false)
const isNewContactAdded = ref(false)
const associationPipeline = ref<number>(0)
const LeadConversion = defineAsyncComponent(() => import('@/views/pipeline/Lead/LeadConversion.vue'))
const InteractionPage = defineAsyncComponent(() => import('@/views/pipeline/InteractionType/InteractionPage.vue'))
const NewContact = defineAsyncComponent(() => import('@/views/pipeline/Contacts/NewContact.vue'))
const AssociatedContact = defineAsyncComponent(() => import('@/views/pipeline/Contacts/AssociatedContact.vue'))
const isEditPipeline = ref(false)
const isContactAsssociated = ref(false)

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

const errors = ref<Record<string, number | undefined>>({
  message: undefined,
  statusCode: undefined,
})

const resetIcon = () => {
  iconIndex.value = 0
}

const sendMessage = () => {
  resetIcon()
  clearMessage()
}

const statusData = ref([
  { title: 'Hot', value: 'hot' },
  { title: 'Warm', value: 'warm' },
  { title: 'Cold', value: 'cold' },
])

interface UserData {
  pipeline_id: number
  firstName: string
  lastName: string
  phone_number: string
  gender: string
  email: string
  owner: string
}

// Update data table options
const updateOptions = (options: any) => {
  page.value = options.page
  sortBy.value = options.sortBy[0]?.key
  orderBy.value = options.sortBy[0]?.order
}

const limitString = (str: string, maxLength: number) => {
  return str.length > maxLength ? `${str.substring(0, maxLength)}...` : str
}

const resolveStatus = (statusMsg: status) => {
  if (statusMsg === 'warm')
    return { text: 'Warm', color: 'warning' }

  if (statusMsg === 'hot')
    return { text: 'Hot', color: 'success' }

  return { text: 'Cold', color: 'error' }
}

const product = ref<string | undefined>()
const currentstatus = ref<string | undefined>()

const filterCompany = ref<string | undefined>('')
const filteredstatus = ref<string | undefined>('')

const queryParams = computed(() => ({
  companyName: filterCompany.value, // Filter value
  filteredstatus: filteredstatus.value, // Filter value
  product: product.value, // Filter value
  currentstatus: currentstatus.value,
  page: page.value,
  itemsPerPage: itemsPerPage.value,
  orderBy: orderBy.value,
  type: 'corporate',
}))

const { data: productsData, execute: fetchProducts } = await useApi<any>(
  createUrl('/get/UI/pipelines/contacts', { query: queryParams.value }),
)

const schedule = async (id: number) => {
  await router.push(`/calendar/schedules?id=${id}`)
}

const extendedContactsHeaders = computed(() => {
  const newHeader: TableHeader = { title: '', key: 'data-table-expand' }

  return [newHeader, ...ContactsHeaders]
})

const associateUser = (id: number) => {
  associationPipeline.value = id
  isAssociatedContact.value = !isAssociatedContact.value
}

const newContactData = (id: number) => {
  associationPipeline.value = id
  isAddNewContact.value = !isAddNewContact.value
}

fetchProducts()

const submitContact = async (data: UserData) => {
  try {
    await $api('/post/UI/new/contact', {
      method: 'POST',
      body: data,
      onResponseError({ response }) {
        errors.value = response._data.errors
      },
    })

    isNewContactAdded.value = true

    // const { message } = res

    isNewContactAdded.value = true
    await fetchProducts()
  }
  catch (err) {
    console.error(err)
  }
}

const submittedContactAssociation = async () => {
  isNewContactAdded.value = !isNewContactAdded.value
  await fetchProducts()
}

const editOpportunity = (id: number) => {
  associationPipeline.value = id
  isEditPipeline.value = !isEditPipeline.value
}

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
  userData.value.id = item.id
  userData.value.name = item.name
  userData.value.stage = item.stage
  isAddNewInteractionVisible.value = !isAddNewInteractionVisible.value
}

// Watch for change in page
watch(page, async (newPage: number) => {
  page.value = newPage

  const { data: products, execute: refreshProductsData } = await useApi<any>(
    createUrl('/get/UI/pipelines/contacts', { query: queryParams.value }),
  )

  refreshProductsData()

  productsData.value = products.value
})

watch(itemsPerPage, async (newPage: number) => {
  itemsPerPage.value = newPage

  const { data: products, execute: refreshProductsData } = await useApi<any>(
    createUrl('/get/UI/pipelines/contacts', { query: queryParams.value }),
  )

  refreshProductsData()

  productsData.value = products.value
})

const filter = async () => {
  const { data: products, execute: refreshProductsData } = await useApi<any>(
    createUrl('/get/UI/pipelines/contacts', { query: queryParams.value }),
  )

  refreshProductsData()

  productsData.value = products.value
}

const clearFilters = () => {
  filterCompany.value = ''
  filteredstatus.value = ''

  filter()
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
    <InteractionPage
      v-model:interaction-type="userData"
      v-model:isDialogVisible="isAddNewInteractionVisible"
      v-model:isSavedData="isSavedData"
    />
    <VSnackbar
      v-model="isNewContactAdded"
      color="success"
      location="top end"
      variant="flat"
    >
      New Contact Added Successfully
    </VSnackbar>
    <VSnackbar
      v-model="isContactAsssociated"
      color="success"
      location="top end"
      variant="flat"
    >
      New Contact associated successfully
    </VSnackbar>
    <VCard class="text-high-emphasis text-center">
      <NewContact
        v-model:isDialogVisible="isAddNewContact"
        v-model:isNewContactAdded="isNewContactAdded"
        v-model:pipeline="associationPipeline"
        @submit="submitContact"
      />
    </VCard>
    <VCard class="text-high-emphasis text-center">
      <AssociatedContact
        v-model:isContactAsssociated="isContactAsssociated"
        v-model:isDialogVisible="isAssociatedContact"
        v-model:pipeline="associationPipeline"
        @update:is-dialog-visible="submittedContactAssociation"
      />
    </VCard>
    <VCard class="text-high-emphasis text-center">
      <LeadConversion
        v-if="isEditPipeline && associationPipeline > 0"
        v-model:isDialogVisible="isEditPipeline"
        v-model:pipeline="associationPipeline"
      />
    </VCard>
    <!-- 👉 products -->
    <div class="d-flex flex-wrap gap-4">
      <div class="d-flex align-center">
        <!-- 👉 Search  -->
        <AppTextField
          v-model="filterCompany"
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
          v-model="filteredstatus"
          :items="statusData"
          clear-icon="tabler-x"
          clearable
          placeholder="Status"
          style="inline-size: 200px;"
        />

        <VBtn
          class="ml-2"
          color="primary"
          style="text-size-adjust: auto; text-transform: none;"
          @click="filter"
        >
          <VIcon icon="tabler-search text-xl" />
        </VBtn>
        <VBtn
          class="ml-2"
          style="text-size-adjust: auto; text-transform: none;"
          @click="clearFilters"
        >
          <VIcon icon="tabler-refresh text-xl" />
        </VBtn>
      </div>

      <VSpacer />
      <div class="d-flex gap-4 flex-wrap align-center">
        <AppSelect
          v-model="itemsPerPage"
          :items="[10, 20, 25, 50]"
        />
        <DownloadExcel
          :data="corporates"
          name="corporates.xls"
          worksheet="My Worksheet"
        >
          <VBtn
            color="primary"
            style=" text-size-adjust: auto;text-transform: none;"
          >
            <VIcon icon="tabler-download text-xl" />
          </VBtn>
        </DownloadExcel>

        <VBtn
          v-if="$can('manage', 'Add Contact')"
          color="primary"
          @click="$router.push('/pipeline/new')"
        >
          New
        </VBtn>
      </div>
    </div>

    <VDivider class="mt-4" />

    <!-- 👉 Datatable  -->
    <VDataTable
      v-model:items-per-page="itemsPerPage"
      v-model:page="page"
      :headers="extendedContactsHeaders"
      :items="productsData.data"
      :items-length="productsData.total"
      class="text-no-wrap"
      expand-on-click
      @update:options="updateOptions"
    >
      <template #expanded-row="slotProps">
        <tr
          v-for="contact in slotProps.item.contacts"
          :key="contact.id"
          class="v-data-table__tr"
        >
          <td />
          <td>Name: {{ contact.name }}</td>
          <td>Department: {{ contact.department }}</td>
          <td>Region: {{ contact.region }}</td>
          <td>Gender: {{ contact.gender }}</td>
          <td>Source: {{ contact.source }}</td>
          <td>
            <VChip
              density="default"
              label
              v-bind="resolveStatus(contact.status)"
            />
          </td>
          <td>
            <VIcon
              icon="tabler-edit"
              @click="$router.push(`/pipeline/edit/${contact.id}`)"
            />
          </td>
        </tr>
      </template>
      <template #item.email="{ item }">
        <span :title="item.email">{{ limitString(item.email, 10) }}</span>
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
        <IconBtn v-if="item.can_edit">
          <VIcon
            icon="tabler-eye"
            @click="$router.push(`/pipeline/view/pipeline/${item.id}/account`)"
          />
        </IconBtn>
        <IconBtn>
          <VIcon icon="tabler-dots-vertical" />
          <VMenu activator="parent">
            <VList>
              <VListItem
                prepend-icon="tabler-pencil"
                @click="$router.push(`/pipeline/edit/${item.id}`)"
              >
                Edit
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
                v-if="item.can_edit"
                prepend-icon="tabler-pencil"
                value="download"
                @click="newContactData(item.id)"
              >
                Add a Contact
              </VListItem>
              <VListItem
                v-if="item.can_edit"
                prepend-icon="tabler-link"
                value="download"
                @click="associateUser(item.id)"
              >
                Associate Contact
              </VListItem>
              <VListItem
                v-if="item.can_edit"
                prepend-icon="tabler-mail"
                value="download"
                @click="schedule(item.id)"
              >
                Schedule Event
              </VListItem>

              <VListItem
                v-if="item.can_edit"
                prepend-icon="tabler-share"
                value="convertToLead"
                @click="editOpportunity(item.id)"
              >
                Convert to Lead
              </VListItem>
            </VList>
          </VMenu>
        </IconBtn>
      </template>

      <template #bottom>
        <VDivider />

        <div class="d-flex align-center justify-space-between flex-wrap gap-3 pa-5 pt-3">
          <p class="text-sm text-medium-emphasis mb-0">
            {{ paginationMeta({ page, itemsPerPage }, productsData.total) }}
          </p>

          <VPagination
            v-model="page"
            :length="Math.min(Math.ceil(productsData.total / itemsPerPage), 5)"
            :total-visible="$vuetify.display.xs ? 1 : Math.min(Math.ceil(productsData.total / itemsPerPage), 5)"
          />
        </div>
      </template>
    </VDataTable>
  </div>
</template>

<style lang="scss" scoped>
.product-widget {
  border-block-end: 1px solid rgba(var(--v-theme-on-surface), var(--v-border-opacity));
  padding-block-end: 1rem;
}
</style>
