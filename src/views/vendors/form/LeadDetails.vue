<script lang="ts" setup>
import { ref } from 'vue'

const props = defineProps<Props>()

const errors = ref<Record<string, number | undefined>>({
  message: undefined,
  statusCode: undefined,
})

interface FormData {
  region: string
  status: 'hot' | 'warm' | 'cold'
  branch: string
}

// Initial formData without gender
const baseFormData: FormData = {
  region: '',
  status: 'hot',
  branch: 'Nairobi',
}

const formData = ref<FormData>(baseFormData)

const counties = [
  'Baringo',
  'Bomet',
  'Bungoma',
  'Busia',
  'Elgeyo Marakwet',
  'Embu',
  'Garissa',
  'Homa Bay',
  'Isiolo',
  'Kajiado',
  'Kakamega',
  'Kericho',
  'Kiambu',
  'Kilifi',
  'Kirinyaga',
  'Kisii',
  'Kisumu',
  'Kitui',
  'Kwale',
  'Laikipia',
  'Lamu',
  'Machakos',
  'Makueni',
  'Mandera',
  'Marsabit',
  'Meru',
  'Migori',
  'Mombasa',
  'Murang\'a',
  'Nairobi',
  'Nakuru',
  'Nandi',
  'Narok',
  'Nyamira',
  'Nyandarua',
  'Nyeri',
  'Samburu',
  'Siaya',
  'Taita Taveta',
  'Tana River',
  'Tharaka-Nithi',
  'Trans Nzoia',
  'Turkana',
  'Uasin Gishu',
  'Vihiga',
  'Wajir',
  'West Pokot',
]

interface Props {
  pipeline?: string
}

const router = useRouter()

const LeadDetails = {
  stage: 'Lead',
  pointOfContact: '',
  region: '',
  branch: '',
  status: 'Hot',
}

const isConfirmDialogOpen = ref(false)
const LeadDetailsLocal = ref(structuredClone(LeadDetails))
const isAccountDeactivated = ref(false)

const validateAccountDeactivation = [(v: string) => !!v || 'Please confirm before saving the details']

const resetForm = () => {
  LeadDetailsLocal.value = structuredClone(LeadDetails)
}

const saveData = async () => {
  try {
    const res = await $api(`/store/UI/pipeline/lead/data/${props.pipeline}`, {
      method: 'POST',
      body: LeadDetailsLocal.value,
      onResponseError({ response }) {
        errors.value = response._data.errors
      },
    })

    console.log(res)

    const { message } = res

    console.log(message)

    await nextTick(() => {
      router.push('/pipeline/leads/Leads')
    })
  }
  catch (err) {
    console.error(err)
  }
}

const fetchPipelineData = async () => {
  const data = await $api(`/get/UI/pipeline/${props.pipeline}`).catch(err => console.log(err))

  formData.value = data[0]
  LeadDetailsLocal.value.status = formData.value.status
  LeadDetailsLocal.value.branch = formData.value.branch
  LeadDetailsLocal.value.region = formData.value.region
}

onMounted(() => {
  fetchPipelineData()
})
</script>

<template>
  <VRow>
    <VCol cols="12">
      <VCard>
        <VCardText>
          <!-- 👉 Form -->
          <VForm class="mt-6">
            <VRow>
              <!-- 👉 Last Name -->
              <VCol
                cols="12"
                md="6"
              >
                <AppTextField
                  v-model="LeadDetailsLocal.pointOfContact"
                  label="Point of Contact"
                  placeholder="Point of Contact"
                />
              </VCol>

              <!-- 👉 Email -->
              <VCol
                cols="12"
                md="6"
              >
                <AppSelect
                  v-model="LeadDetailsLocal.region"
                  :items="counties"
                  :rules="[requiredValidator]"
                  label="Region"
                  placeholder="Nairobi"
                />
              </VCol>

              <VCol
                cols="12"
                md="6"
              >
                <AppTextField
                  v-model="LeadDetailsLocal.branch"
                  label="Branch"
                  placeholder="Branch"
                />
              </VCol>
              <VCol
                cols="12"
                md="6"
              >
                <AppSelect
                  v-model="LeadDetailsLocal.status"
                  :items="['hot', 'warm', 'cold']"
                  label="Status"
                  placeholder="Select Status"
                />
              </VCol>
              <VCol
                class="d-flex flex-wrap gap-4"
                cols="12"
              >
                <VBtn
                  color="secondary"
                  type="reset"
                  variant="tonal"
                  @click.prevent="resetForm"
                >
                  Reset
                </VBtn>
              </VCol>
            </VRow>
          </VForm>
        </VCardText>
      </VCard>
    </VCol>

    <VCol cols="12">
      <VCard title="Converting Contact to Lead">
        <VCardText>
          <!-- 👉 Checkbox and Button  -->
          <div>
            <VCheckbox
              v-model="isAccountDeactivated"
              :rules="validateAccountDeactivation"
              label="I confirm that the details are correct"
            />
          </div>

          <VBtn
            :disabled="!isAccountDeactivated"
            class="mt-3"
            color="error"
            @click="isConfirmDialogOpen = true"
          >
            Save
          </VBtn>
        </VCardText>
      </VCard>
    </VCol>
  </VRow>

  <!-- Confirm Dialog -->
  <ConfirmDialog
    v-model:isDialogVisible="isConfirmDialogOpen"
    cancel-msg="Leads contact Cancelled!"
    cancel-title="Cancelled"
    confirm-msg="Your account has been saved successfully."
    confirm-title="Saved!"
    confirmation-question="Are you sure you want to save this details?"
    @confirm="saveData"
  />
</template>
