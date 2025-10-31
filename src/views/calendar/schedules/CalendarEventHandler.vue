<script lang="ts" setup>
import type { Options } from 'flatpickr/dist/types/options'
import { watch } from 'vue'
import { useRoute } from 'vue-router'
import { PerfectScrollbar } from 'vue3-perfect-scrollbar'
import { VForm } from 'vuetify/components/VForm'
import type { Event, NewEvent } from './types'
import { useCalendarStore } from './useCalendarStore'

const props = defineProps<Props>()

const emit = defineEmits<{
  (e: 'update:isDrawerOpen', val: boolean): void
  (e: 'addEvent', val: NewEvent): void
  (e: 'updateEvent', val: Event): void
  (e: 'removeEvent', eventId: string): void
}>()

const route = useRoute()

interface Guest {
  id: string
  name: string
  avatar: string
}

interface LeadName {
  id: number
  name: string
}

interface ApiResponse {
  data?: Guest[]
}

interface CalendarItem {
  label: string
  color: string
}

interface Props {
  isDrawerOpen: boolean
  pipelineId?: number
  event: (Event | NewEvent)
}

const pipelineType = ref<'Contact' | 'Lead' | 'Opportunity' | 'Closed' | 'Reject' | 'Purchase' | 'Procurement' | 'Legal' | 'Finance' | 'Directors'>('')

// 👉 store
const store = useCalendarStore()
const refForm = ref<VForm>()

// 👉 Event
const event = ref<Event>(JSON.parse(JSON.stringify(props.event)))

const names: Ref<LeadName[] | null> = ref([])

const selectedPipelineId = ref<number>(0)

if (route.query.id && Number(route.query.id) !== 0) {
  selectedPipelineId.value = Number(route.query.id)

  // Get Pipeline Details
  $api(`/get/UI/specific/pipeline/${selectedPipelineId.value}`)
    .then(res => {
      event.value.pipelineType = res.stage
      event.value.pipelineId = res.id
    })
    .catch(err => {
      console.error(err.response.data)
    })
}

if (props.event.pipelineType) {
  $api(`/pipelines-by-type/${props.event.pipelineType}`)
    .then(res => {
      names.value = []
      res.forEach((pipelineData: any) => {
        names.value?.push({
          name: pipelineData.name,
          id: pipelineData.id,
        })
      })
    })
    .catch(err => {
      console.log(err.response.data)
    })

  pipelineType.value = props.event.pipelineType
}

const resetEvent = () => {
  event.value = JSON.parse(JSON.stringify(props.event))
  nextTick(() => {
    refForm.value?.resetValidation()
  })
}

watch(() => props.isDrawerOpen, resetEvent)

const removeEvent = () => {
  emit('removeEvent', String((event.value as Event).id))

  // Close drawer
  emit('update:isDrawerOpen', false)
}

const handleSubmit = () => {
  refForm.value?.validate()
    .then(({ valid }) => {
      if (valid) {
        // If id exist on id => Update event
        if ('id' in event.value && event.value.id !== 0)
          emit('updateEvent', event.value)

        // Else => add new event
        else
          emit('addEvent', event.value)

        // Close drawer
        emit('update:isDrawerOpen', false)
      }
    })
}

const { data: usersData, execute: fetchGuests } = await useApi<ApiResponse | null>(createUrl('/get/UI/invited/guest'))

const leadNames = computed(() => {
  if (!usersData.value || !usersData.value.data)
    return []

  return usersData.value.data
})

fetchGuests()

const onCancel = () => {
  emit('update:isDrawerOpen', false)

  nextTick(() => {
    refForm.value?.reset()
    resetEvent()
    refForm.value?.resetValidation()
  })
}

const startDateTimePickerConfig = computed(() => {
  const config: Options = { enableTime: !event.value.allDay, dateFormat: `Y-m-d${event.value.allDay ? '' : ' H:i'}` }

  if (event.value.end)
    config.maxDate = event.value.end

  return config
})

const endDateTimePickerConfig = computed(() => {
  const config: Options = { enableTime: !event.value.allDay, dateFormat: `Y-m-d${event.value.allDay ? '' : ' H:i'}` }

  if (event.value.start)
    config.minDate = event.value.start

  return config
})

const dialogModelValueUpdate = (val: boolean) => {
  emit('update:isDrawerOpen', val)
}

watch(() => event.value.pipelineType || '', (newType: string) => {
  if (newType !== '') {
    $api(`/pipelines-by-type/${newType}`)
      .then(res => {
        names.value = []
        res.forEach((pipelineData: any) => {
          names.value?.push({
            name: pipelineData.name,
            id: pipelineData.id,
          })
        })
      })
      .catch(err => {
        console.log(err.response.data)
      })
  }
})
</script>

<template>
  <VNavigationDrawer
    :model-value="props.isDrawerOpen"
    class="scrollable-content"
    location="end"
    temporary
    width="420"
    @update:model-value="dialogModelValueUpdate"
  >
    <!-- 👉 Header -->
    <AppDrawerHeaderSection
      :title="event.id && event.id !== 0 ? 'Update Interaction' : 'Add Interaction'"
      @cancel="$emit('update:isDrawerOpen', false)"
    >
      <template #beforeClose>
        <IconBtn
          v-show="event.id"
          @click="removeEvent"
        >
          <VIcon
            icon="tabler-trash"
            size="18"
          />
        </IconBtn>
      </template>
    </AppDrawerHeaderSection>

    <PerfectScrollbar :options="{ wheelPropagation: false }">
      <VCard flat>
        <VCardText>
          <!-- SECTION Form -->
          <VForm
            ref="refForm"
            @submit.prevent="handleSubmit"
          >
            <VRow>
              <VCol cols="12">
                <AppSelect
                  v-model="event.pipelineType"
                  label="Pipeline Type"
                  :items="['Contact', 'Lead', 'Opportunity', 'Closed', 'Reject', 'Purchase', 'Procurement', 'Legal', 'Finance', 'Directors']"
                  placeholder="Select Type"
                  :rules="[requiredValidator]"
                />
              </VCol>

              <!-- 👉 Title -->
              <VCol cols="12">
                <AppSelect
                  v-model="event.pipelineId"
                  :item-title="(item:LeadName) => item.name"
                  :item-value="(item:LeadName) => item.id"
                  :items="names"
                  :rules="[requiredValidator]"
                  label="Pipeline"
                />
              </VCol>

              <!-- 👉 Title -->
              <VCol cols="12">
                <AppTextField
                  v-model="event.title"
                  :rules="[requiredValidator]"
                  label="Title"
                />
              </VCol>

              <!-- 👉 Calendar -->
              <VCol cols="12">
                <AppSelect
                  v-model="event.extendedProps.calendar"
                  :item-title="(item:CalendarItem) => item.label"
                  :item-value="(item:CalendarItem) => item.label"
                  :items="store.availableCalendars"
                  :rules="[requiredValidator]"
                  label="Type of Event"
                  placeholder="Select type of Event"
                >
                  <template #selection="{ item }">
                    <div
                      v-show="event.extendedProps.calendar"
                      :class="event.extendedProps.calendar ? 'd-flex' : ''"
                      class="align-center"
                    >
                      <VBadge
                        :color="item.raw.color"
                        class="pa-1 pb-2"
                        dot
                        inline
                      />
                      <span>{{ item.raw.label }}</span>
                    </div>
                  </template>
                </AppSelect>
              </VCol>

              <!-- 👉 Start date -->
              <VCol cols="12">
                <AppDateTimePicker
                  :key="JSON.stringify(startDateTimePickerConfig)"
                  v-model="event.start"
                  :config="startDateTimePickerConfig"
                  :rules="[requiredValidator]"
                  label="Start date"
                  placeholder="Select Date"
                />
              </VCol>

              <!-- 👉 End date -->
              <VCol cols="12">
                <AppDateTimePicker
                  :key="JSON.stringify(endDateTimePickerConfig)"
                  v-model="event.end"
                  :config="endDateTimePickerConfig"
                  :rules="[requiredValidator]"
                  label="End date"
                  placeholder="Select End Date"
                />
              </VCol>

              <!-- 👉 All day -->
              <VCol cols="12">
                <VSwitch
                  v-model="event.allDay"
                  label="All day"
                />
              </VCol>

              <!-- 👉 Event URL -->
              <!--
                <VCol cols="12">
                <AppTextField
                v-model="event.url"
                :rules="[urlValidator]"
                label="Event URL"
                placeholder="https://event.com/meeting"
                type="url"
                />
                </VCol>
              -->

              <!-- 👉 Guests -->
              <VCol cols="12">
                <AppSelect
                  v-model="event.extendedProps.guests"
                  :item-title="(item:Guest) => item.name"
                  :item-value="(item:Guest) => item.name"
                  :items="leadNames"
                  chips
                  eager
                  label="Guests"
                  multiple
                  placeholder="Select Lead"
                />
              </VCol>

              <!-- 👉 Location -->
              <VCol cols="12">
                <AppTextField
                  v-model="event.extendedProps.location"
                  label="Location"
                  placeholder="Meeting room"
                />
              </VCol>

              <!-- 👉 Description -->
              <VCol cols="12">
                <AppTextarea
                  v-model="event.extendedProps.description"
                  label="Description"
                  placeholder="Meeting description"
                />
              </VCol>

              <!-- 👉 Form buttons -->
              <VCol cols="12">
                <VBtn
                  class="me-3"
                  type="submit"
                >
                  Submit
                </VBtn>
                <VBtn
                  color="secondary"
                  variant="outlined"
                  @click="onCancel"
                >
                  Cancel
                </VBtn>
              </VCol>
            </VRow>
          </VForm>
          <!-- !SECTION -->
        </VCardText>
      </VCard>
    </PerfectScrollbar>
  </VNavigationDrawer>
</template>
