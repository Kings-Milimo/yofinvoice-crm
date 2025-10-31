<script lang="ts" setup>
import type { Options } from 'flatpickr/dist/types/options'
import { ref } from 'vue'
import { useRoute } from 'vue-router'
import { VDataTable } from 'vuetify/labs/VDataTable'
import Timeout from '../Timeout.vue'
import FollowUpModal from './FollowUpModal.vue'
import type { InteractionType } from './index'
import { requiredValidator } from '@/@core/utils/validators'

definePage({
  meta: {
    action: 'manage',
    subject: 'View Follow Ups',
  },
})

const route = useRoute()
const newStatus = route.query.status || ''

interface EventExtendedProps {
  guests: number[]
  location: string
  description: string
  calendar: string
}

interface Event {
  id: number
  pipelineId: string
  title: string
  start: string
  end: string
  allDay: boolean
  url: string
  extendedProps: EventExtendedProps
}

interface APIEvent {
  data: Event[]
}

const searchQuery = ref('')
const selectedRole = ref()
const selectedPlan = ref()
const selectedStatus = ref(newStatus)
const selectedCalendar = ref()

// Data table options
const itemsPerPage = ref(10)
const page = ref(1)
const sortBy = ref()
const orderBy = ref()

// Headers
const headers = [
  { title: '', key: 'data-table-expand' },
  { title: 'TITLE', key: 'title' },
  { title: 'START', key: 'start' },
  { title: 'END', key: 'end' },
  { title: 'Done', key: 'done' },
  { title: 'TYPE', key: 'status' },
  { title: 'Action', key: 'actions' },
]

const {
  data: followUpData,
  execute: fetchFollowUps,
} = await useApi<APIEvent | null>(createUrl('/all/UI/data/followups', {
  query: {
    q: searchQuery,
    status: selectedStatus,
    plan: selectedPlan,
    role: selectedRole,
    calendar: selectedCalendar,
    itemsPerPage,
    page,
    sortBy,
    orderBy,
  },
}))

const status = ref([
  { title: 'Done', value: '1' },
  { title: 'Not Done', value: '0' },
])

const calendar = ref([
  { title: 'Physical Meeting', value: 'Physical Meeting' },
  { title: 'Online Meeting', value: 'Online Meeting' },
  { title: 'Follow Ups', value: 'Follow Ups' },
  { title: 'Activity', value: 'Activity' },
  { title: 'ETC', value: 'ETC' },
])

const followUps = computed(() => followUpData.value?.data)

fetchFollowUps()

const resolveStatusVariant = (interactionStatus: string) => {
  if (interactionStatus === 'Physical Meetings')
    return { color: 'primary', text: 'Physical Meetings' }
  else if (interactionStatus === 'Online Meetings')
    return { color: 'success', text: 'Online Meetings' }
  else if (interactionStatus === 'Corporate Events')
    return { color: 'error', text: 'Corporate Events' }
  else if (interactionStatus === 'Follow ups')
    return { color: 'warning', text: 'Follow ups' }
  else
    return { color: 'info', text: 'ETC' }
}

const resolveDoneVariant = (stat: string) => {
  if (stat === '1')
    return { color: 'success', text: 'Done' }

  return { color: 'error', text: 'Not Done' }
}

const userData = ref<InteractionType>({
  id: 0,
  interactionDate: '',
  checked: 'done',
  touchPoint: 'Physical Meeting',
  remarks: '',
  veryNextStep: '',
})

function getTodayDate() {
  const today = new Date()
  const year = today.getFullYear()
  const month = String(today.getMonth() + 1).padStart(2, '0')
  const day = String(today.getDate()).padStart(2, '0')

  return `${year}-${month}-${day}`
}

const isSavedData = ref<boolean>(false)

watch(isSavedData, () => {
  fetchFollowUps()
})

const isAddNewInteractionVisible = ref<boolean>(false)

const addNewInteraction = (item: InteractionType) => {
  userData.value.id = item.id
  userData.value.interactionDate = getTodayDate()
  isAddNewInteractionVisible.value = !isAddNewInteractionVisible.value
}

const event = ref<Event>()

const startDateTimePickerConfig = computed(() => {
  const config: Options = { enableTime: !event.value?.allDay, dateFormat: `Y-m-d${event.value?.allDay ? '' : ' H:i'}` }

  if (event.value && event.value.end)
    config.maxDate = event.value.end

  return config
})

const endDateTimePickerConfig = computed(() => {
  const config: Options = { enableTime: !event.value?.allDay, dateFormat: `Y-m-d${event.value?.allDay ? '' : ' H:i'}` }

  if (event.value && event.value.start)
    config.minDate = event.value.start

  return config
})

const followUpType = ref('')
const pipelines = ref<{ title: string; value: string }[]>([])

watch(followUpType, newValue => {
  $api(`/pipelines-by-type/${newValue}`)
    .then(res => {
      pipelines.value = []
      res.forEach((pipelineData: any) => {
        pipelines.value.push({
          title: pipelineData.company,
          value: pipelineData.id,
        })
      })
    })
    .catch(err => {
      console.log(err.response.data)
    })
})

const addInteractionModal = ref(false)

const eventData = ref<Event>({
  id: 0,
  pipelineId: '',
  title: '',
  start: '',
  end: '',
  allDay: false,
  url: '',
  extendedProps: {
    guests: [0],
    location: '',
    description: '',
    calendar: '',
  },
})

const addEvent = async () => {
  await $api('/post/UI/event', {
    method: 'POST',
    body: eventData.value,
  })
    .then(() => {
      addInteractionModal.value = false
      isSavedData.value = true
      fetchFollowUps()
    })
    .catch(err => {
      console.log(err.response.data)
    })
}
</script>

<template>
  <Timeout />
  <VSnackbar
    v-model="isSavedData"
    color="success"
    location="top end"
    variant="flat"
  >
    New Interaction added successfully
  </VSnackbar>
  <FollowUpModal
    v-model:interaction-type="userData"
    v-model:isDialogVisible="isAddNewInteractionVisible"
    v-model:isSavedData="isSavedData"
  />
  <h4 class="text-xl mb-2">
    <b>Follow Ups</b>
  </h4>
  <VCard class="mb-6">
    <VCardText>
      <div class="d-flex justify-space-between">
        <VRow>
          <div class="app-user-search-filter d-flex align-center flex-wrap gap-1">
            <!-- 👉 Search  -->
            <div class="d-flex flex-wrap gap-1 mx-5">
              <div class="d-flex align-center">
                <AppTextField
                  v-model="searchQuery"
                  class="me-3"
                  density="compact"
                  placeholder="Search"
                  style="inline-size: 200px;"
                />
                <AppSelect
                  v-model="selectedStatus"
                  class="me-3"
                  :items="status"
                  clear-icon="tabler-x"
                  clearable
                  placeholder="Status"
                  style="inline-size: 200px;"
                />
                <AppSelect
                  v-model="selectedCalendar"
                  :items="calendar"
                  clear-icon="tabler-x"
                  clearable
                  placeholder="Type"
                  style="inline-size: 200px;"
                />
              </div>
            </div>
          </div>
        </VRow>
        <VBtn
          v-if="$can('manage', 'Add Notes')"
          @click="addInteractionModal = true"
        >
          Add Follow Up
        </VBtn>

        <VDialog
          max-width="700"
          :model-value="addInteractionModal"
        >
          <VCard>
            <VCardText>
              <VForm
                class="d-flex flex-column gap-2"
                @submit.prevent="addEvent"
              >
                <AppSelect
                  v-model="followUpType"
                  label="Pipeline Type"
                  :items="['Contact', 'Lead', 'Opportunity']"
                  placeholder="Select Type"
                  :rules="[requiredValidator]"
                />
                <AppSelect
                  v-model="eventData.pipelineId"
                  label="Select Contact/Lead/Opportunity"
                  :items="pipelines"
                  placeholder="Select Contact/Lead/Opportunity"
                  :rules="[requiredValidator]"
                />
                <AppSelect
                  v-model="eventData.extendedProps.calendar"
                  label="Touch Points"
                  :items="calendar"
                  placeholder="Touch Points"
                />

                <VRow>
                  <VCol
                    cols="12"
                    lg="6"
                    sm="12"
                  >
                    <AppTextField
                      :key="JSON.stringify(startDateTimePickerConfig)"
                      v-model="eventData.start"
                      :config="startDateTimePickerConfig"
                      :rules="[requiredValidator]"
                      label="Start date"
                      type="date"
                      placeholder="Select Date"
                    />
                  </VCol>

                  <VCol
                    cols="12"
                    lg="6"
                    sm="12"
                  >
                    <AppTextField
                      :key="JSON.stringify(endDateTimePickerConfig)"
                      v-model="eventData.end"
                      :config="endDateTimePickerConfig"
                      :rules="[requiredValidator]"
                      label="End date"
                      type="date"
                      placeholder="Select End Date"
                    />
                  </VCol>
                </VRow>

                <VTextarea
                  v-model="eventData.extendedProps.description"
                  label="Remarks"
                  placeholder="Enter any remarks"
                  rows="3"
                  outlined
                />
                <div class="d-flex justify-end mt-4">
                  <VBtn
                    text
                    color="secondary"
                    class="mx-1"
                    @click="addInteractionModal = false"
                  >
                    Cancel
                  </VBtn>
                  <VBtn
                    color="primary"
                    type="submit"
                  >
                    Submit
                  </VBtn>
                </div>
              </VForm>
            </VCardText>
          </VCard>
        </VDialog>
      </div>
    </VCardText>
  </VCard>
  <VSpacer />
  <VCard>
    <VDataTable
      :headers="headers"
      :items="followUps"
      :items-per-page="10"
      :sort-desc="[true]"
      expand-on-click
    >
      <!-- Expanded Row Data -->
      <template #expanded-row="slotProps">
        <tr class="v-data-table__tr">
          <td
            :colspan="headers.length"
            style="padding-inline-start:10%;"
          >
            <p
              v-if="slotProps.item.extendedProps.guests.length > 0"
              class="my-1"
            >
              <b>Guests: </b> <span
                v-for="guest in slotProps.item.extendedProps.guests"
                :key="guest"
              >{{ `${guest}, ` }}</span>
            </p>
            <p class="my-1">
              <b>Location: </b>  {{ slotProps.item.extendedProps.location }}
            </p>
            <p> <b> Description: </b> {{ slotProps.item.extendedProps.description }}</p>
          </td>
        </tr>
      </template>
      <!-- full name -->
      <template #item.title="{ item }">
        <div class="d-flex align-center">
          <div class="d-flex flex-column ms-3">
            <span class="d-block font-weight-medium text-high-emphasis text-truncate">{{ item.title }}</span>
            <small> {{ new Date(item.start).toLocaleDateString() }}</small>
          </div>
        </div>
      </template>
      <template #item.start="{ item }">
        <span>{{ new Date(item.start).toLocaleDateString() }}</span>
      </template>

      <template #item.end="{ item }">
        <span>{{ item.end ? new Date(item.end).toLocaleDateString() : '' }}</span>
      </template>
      <template #item.status="{ item }">
        <VChip
          :color="resolveStatusVariant(item.extendedProps.calendar).color"
          class="font-weight-medium"
          size="small"
        >
          {{ item.extendedProps.calendar }}
        </VChip>
      </template>
      <template #item.done="{ item }">
        <VChip
          :color="resolveDoneVariant(item.done).color"
          class="font-weight-medium"
          size="small"
        >
          {{ resolveDoneVariant(item.done).text }}
        </VChip>
      </template>
      <template #item.actions="{ item }">
        <div class="d-flex gap-1">
          <IconBtn @click="addNewInteraction(item)">
            <VIcon icon="tabler-arrow-autofit-width" />
          </IconBtn>
          <IconBtn @click="$router.push(`/pipeline/view/pipeline/${item.pipeline_id}/followups`)">
            <VIcon icon="tabler-eye" />
          </IconBtn>
        </div>
      </template>
    </VDataTable>
  </VCard>
</template>
