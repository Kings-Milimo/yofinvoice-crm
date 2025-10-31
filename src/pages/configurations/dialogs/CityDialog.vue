<script lang="ts" setup>
import { useRouter } from 'vue-router'
import { toast } from 'vue3-toastify'
import 'vue3-toastify/dist/index.css'

const props = defineProps<Props>()
const emit = defineEmits<Emit>()
const router = useRouter()

interface Emit {
  (e: 'update:isDialogVisible', value: boolean): void
}

interface Props {
  isDialogVisible: boolean
}

definePage({
  meta: {
    action: 'manage',
    subject: 'Manage Cities',
  },
})

const formData = ref({
  name: '',
  country_id: '', // Added for country selection
})

// Fetch countries data
const { data: countriesData, execute: fetchCountries } = await useApi<any>(createUrl('/countries'))

await fetchCountries()

const countries = countriesData.value.map(country => ({
  title: country.name,
  value: country.id,
}))

const selectedCountry = ref(null)

// Handle form submission
const onSubmit = async () => {
  try {
    console.log('Submitting form data:', formData.value)

    const response = await $api('/cities', {
      method: 'POST',
      body: formData.value,
    })

    console.log('City added successfully:', response) // Log the success response

    toast.success('City added successfully!', {
      position: toast.POSITION.TOP_RIGHT,
    })

    setTimeout(() => {
      nextTick(() => {
        router.go(0) // Refresh the page after a short delay
      })
    }, 3000)

    emit('update:isDialogVisible', false) // Close the dialog
  }
  catch (error) {
    console.error('Add failed:', error)
    toast.error('Failed to add city. Please try again.', {
      position: toast.POSITION.TOP_RIGHT,
    })
  }
}
</script>

<template>
  <VDialog
    :model-value="props.isDialogVisible"
    max-width="500"
    @update:model-value="emit('update:isDialogVisible', $event)"
  >
    <DialogCloseBtn @click="emit('update:isDialogVisible', false)" />
    <VCard>
      <VCardItem>
        <VRow class="pa-4">
          <VCol cols="12">
            <h6 class="text-h6 font-weight-medium mb-2">
              Add New City
            </h6>
          </VCol>

          <VCol cols="12">
            <AppTextField
              v-model="formData.name"
              placeholder="City Name"
              label="City Name"
              class="mb-4"
            />
          </VCol>

          <!-- Dropdown for selecting country -->
          <VCol cols="12">
            <VSelect
              v-model="formData.country_id"
              :items="countries"
              label="Select Country"
              placeholder="Choose a country"
              class="mb-4"
              :loading="!countries.length"
              :menu-props="{ maxHeight: '300px' }"
            />
          </VCol>

          <VCol cols="12">
            <VBtn
              color="success"
              @click="onSubmit"
            >
              Submit
            </VBtn>
          </VCol>
        </VRow>
      </VCardItem>
    </VCard>
  </VDialog>
</template>
