<script setup lang="ts">
import { defineEmits, defineProps, nextTick, ref, watch } from 'vue'
import { PerfectScrollbar } from 'vue3-perfect-scrollbar'
import { VFileInput, VForm } from 'vuetify/components'
import type { AccommodationDetails } from './index'
import type { User } from '@core/types'

interface Emit {
  (e: 'update:isDrawerOpen', value: boolean): void
  (e: 'userData', value: AccommodationDetails): void
}

interface Props {
  isDrawerOpen: boolean
}

const props = defineProps<Props>()
const emit = defineEmits<Emit>()
const file = ref<FileList | null>(null)
const loading = ref(false)

watch(file, () => {
  loading.value = file.value === null || file.value.length === 0
})

const user = useCookie<User>('userData')
const isFormValid = ref(false)
const refForm = ref<VForm>()
const leadName = ref('')
const type = ref('')
const requestDate = ref('')
const activity = ref('')
const amount = ref('')
const notes = ref('')

// drawer close
const closeNavigationDrawer = () => {
  emit('update:isDrawerOpen', false)
  nextTick(() => {
    refForm.value?.reset()
    refForm.value?.resetValidation()
  })
}

const onSubmit = () => {
  refForm.value?.validate().then(({ valid }) => {
    if (valid) {
      const formData = new FormData()

      formData.append('leadName', leadName.value)
      formData.append('type', type.value)
      formData.append('activity', activity.value)
      formData.append('requestDate', requestDate.value)
      formData.append('amount', amount.value)
      formData.append('notes', notes.value)
      if (file.value && file.value[0])
        formData.append('file', file.value[0])

      emit('userData', formData)
      emit('update:isDrawerOpen', false)
      nextTick(() => {
        refForm.value?.reset()
        refForm.value?.resetValidation()
      })
    }
    else {
      console.error('Form validation failed')
    }
  })
}

const handleDrawerModelValueUpdate = (val: boolean) => {
  emit('update:isDrawerOpen', val)
}

interface LeadName {
  id: number
  name: string
}

const { data: namesData, execute: fetchLeadName } = await useApi<LeadName[] | null>(createUrl('/get/lead/names'))

const names: Ref<LeadName[] | null> = computed(() => namesData.value)

fetchLeadName()
</script>

<template>
  <VNavigationDrawer
    :model-value="props.isDrawerOpen"
    :width="400"
    class="scrollable-content"
    location="end"
    temporary
    @update:model-value="handleDrawerModelValueUpdate"
  >
    <!-- 👉 Title -->
    <AppDrawerHeaderSection
      title="New Expense"
      @cancel="closeNavigationDrawer"
    />

    <PerfectScrollbar :options="{ wheelPropagation: false }">
      <VCard flat>
        <VCardText>
          <!-- 👉 Form -->
          <VForm
            ref="refForm"
            v-model="isFormValid"
            @submit.prevent="onSubmit"
          >
            <VRow>
              <!-- 👉 Full name -->

              <VCol cols="12">
                <AppAutocomplete
                  v-model="leadName"
                  :item-title="(item:LeadName) => item.name"
                  :item-value="(item:LeadName) => item.name"
                  :items="names"
                  :rules="[requiredValidator]"
                  chips
                  closable-chips
                  label="LeadName"
                />
              </VCol>

              <!-- 👉 Country -->
              <VCol cols="12">
                <AppSelect
                  v-model="activity"
                  :items="['Airtime', 'Accomodation', 'Travel', 'Internet']"
                  :rules="[requiredValidator]"
                  label="Select Expense Purpose"
                  placeholder="Accomodation"
                />
              </VCol>

              <!-- 👉 Type -->
              <VCol cols="12">
                <AppSelect
                  v-model="type"
                  :items="['New Request', 'Reimbursement']"
                  :rules="[requiredValidator]"
                  label="Type"
                  placeholder="Type"
                />
              </VCol>
              <!-- 👉 Username -->
              <VCol cols="12">
                <AppDateTimePicker
                  v-model="requestDate"
                  append-inner-icon="tabler-calendar-due"
                  label="Date"
                  placeholder="Select Date"
                />
              </VCol>

              <VCol cols="12">
                <VFileInput
                  v-model="file"
                  :loading="loading"
                  append-inner-icon="tabler-paperclip"
                  color="primary"
                  label="Attatch Document"
                  prepend-icon=""
                />
              </VCol>

              <!-- 👉 company -->
              <VCol cols="12">
                <AppTextField
                  v-model="amount"
                  :rules="[requiredValidator]"
                  label="Amount"
                  placeholder="Amount"
                  type="number"
                />
              </VCol>

              <!-- 👉 Role -->
              <VCol cols="12">
                <VTextarea
                  v-model="notes"
                  auto-grow
                  label="Notes"
                  placeholder="Any Additional Details"
                  rows="2"
                />
              </VCol>

              <!-- 👉 Submit and Cancel -->
              <VCol cols="12">
                <VBtn
                  class="me-3"
                  type="submit"
                >
                  Submit
                </VBtn>
                <VBtn
                  color="secondary"
                  type="reset"
                  variant="outlined"
                  @click="closeNavigationDrawer"
                >
                  Cancel
                </VBtn>
              </VCol>
            </VRow>
          </VForm>
        </VCardText>
      </VCard>
    </PerfectScrollbar>
  </VNavigationDrawer>
</template>
