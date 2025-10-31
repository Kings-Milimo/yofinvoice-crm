<script lang="ts" setup>
import type { Options } from 'flatpickr/dist/types/options'
import { ref, watch } from 'vue'
import type { InteractionType } from './index'
import { requiredValidator } from '@/@core/utils/validators'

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

interface Props {
  isAddDialogVisible: boolean
  isNewDataSaved: boolean
}

const props = defineProps<Props>()

const emit = defineEmits<Emit>()

const errors = ref<Record<string, number | undefined>>({
  message: undefined,
  statusCode: undefined,
})

interface Emit {
  (e: 'submit', value: InteractionType): void

  (e: 'update:isAddDialogVisible', val: boolean): void

  (e: 'update:isNewDataSaved', val: boolean): void
}

const dialogModelValueUpdate = (val: boolean) => {
  emit('update:isAddDialogVisible', val)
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
      emit('update:isAddDialogVisible', false)
      emit('update:isNewDataSaved', true)
    })
    .catch(err => {
      console.log(err.response.data)
    })
}

const calendar = ref([
  { title: 'Physical Meeting', value: 'Physical Meeting' },
  { title: 'Online Meeting', value: 'Online Meeting' },
  { title: 'Follow Ups', value: 'Follow Ups' },
  { title: 'Activity', value: 'Activity' },
  { title: 'ETC', value: 'ETC' },
])
</script>

<template>
  <VDialog
    :model-value="props.isAddDialogVisible"
    :width="$vuetify.display.smAndDown ? 'auto' : 677"
    @update:model-value="dialogModelValueUpdate"
  >
    <!-- Dialog close btn -->
    <DialogCloseBtn @click="dialogModelValueUpdate(false)" />

    <VCard>
      <VCardText>
        <VForm
          class="d-flex flex-column gap-2"
          @submit.prevent="addEvent"
        >
          <AppSelect
            v-model="followUpType"
            label="Type"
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
              <AppDateTimePicker
                :key="JSON.stringify(startDateTimePickerConfig)"
                v-model="eventData.start"
                :config="startDateTimePickerConfig"
                :rules="[requiredValidator]"
                label="Start date"
                placeholder="Select Date"
              />
            </VCol>

            <VCol
              cols="12"
              lg="6"
              sm="12"
            >
              <AppDateTimePicker
                :key="JSON.stringify(endDateTimePickerConfig)"
                v-model="eventData.end"
                :config="endDateTimePickerConfig"
                :rules="[requiredValidator]"
                label="End date"
                placeholder="Select End Date"
              />
            </VCol>

            <VCol cols="12">
              <VSwitch
                v-model="eventData.allDay"
                label="All day"
              />
            </VCol>
          </VRow>

          <VTextarea
            v-model="eventData.extendedProps.description"
            label="Remark"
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
</template>
