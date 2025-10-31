<script lang="ts" setup>
import { VForm } from 'vuetify/components/VForm'
import { VDataTableServer } from 'vuetify/labs/VDataTable'
import type { SetUp } from './index'
import type { User } from '@core/types'

const isProcessing = ref<boolean>(false)
const emailExists = ref<boolean>(false)

const industries = ref([])
const isLoadingIndustries = ref(false)

const loadIndustries = async () => {
  isLoadingIndustries.value = true
  try {
    const response = await $api('/industries/active', {
      method: 'GET',
    })

    industries.value = response.data.map((industry: any) => industry.name)
  }
  catch (error) {
    console.error('Failed to load industries:', error)
  }
  finally {
    isLoadingIndustries.value = false
  }
}

const products = ref([])
const isLoadingProducts = ref(false)

const loadProducts = async () => {
  isLoadingProducts.value = true
  try {
    const response = await $api('/products', {
      method: 'GET',
    })

    products.value = response.map((product: any) => product.name)
  }
  catch (error) {
    console.error('Failed to load products:', error)
  }
  finally {
    isLoadingProducts.value = false
  }
}

onMounted(async () => {
  await loadIndustries()
  await loadProducts()
})

const iconsSteps = [
  {
    title: 'Vendor Checklist',
    icon: 'custom-address',
  },
  {
    title: 'Strategic Fit & Evaluation Criteria',
    icon: 'custom-wizard-personal',
  },
  {
    title: 'Relationship & Integrity Check',
    icon: 'custom-wizard-address',
  },
  {
    title: 'Review & Submit',
    icon: 'custom-wizard-submit',
  },
]

const vendorName = ref('')
const plant = ref('')
const region = ref([])
const category = ref([])
const sapCode = ref('')
const product = ref('')
const localImport = ref('')
const contactPersonName = ref('')
const contactPersonEmail = ref('')
const contactPersonPhone = ref('')
const yearsOfOperation = ref(0)
const paymentTerms = ref(0)

const productServiceQuality = ref('')
const pricing = ref('')
const deliveryCapability = ref('')
const innovation = ref('')

const previousEngagement = ref('')
const staffRelationship = ref('')
const potentialConflictsRisk = ref('')

const siteVisitObservations = ref('')

const phoneNumberValidator = (value: string) => {
  const regex = /^\+(\d{1,3})(\d{9,15})$/
  if (!regex.test(value))
    return 'Please enter a valid phone number with the country code (e.g., +2547XXXXXXXX)'

  const [, countryCode, localNumber] = value.match(regex) || []
  const totalDigits = (countryCode + localNumber).length

  if (totalDigits < 12 || totalDigits > 15)
    return 'Phone number must be between 12 and 15 digits long, including the country code.'

  return true
}

const router = useRouter()
const userData = useCookie<User>('userData')
const userName = ref<string>(userData.value.name)
const currentStep = ref<number>(0)
const isCurrentStepValid = ref(true)
const refAccountForm = ref<VForm>()
const refSetUpForm = ref<VForm>()
const refAddressForm = ref<VForm>()

const setUpForm = ref<SetUp>({
  product: '',
  status: 'Hot',
  priority: 'High',
  source: 'Email',
  associated_user: userName.value,
  industry: '',
  plant: '',
})

const validateAccountForm = () => {
  refAccountForm.value?.validate().then(valid => {
    if (valid.valid) {
      currentStep.value++
      isCurrentStepValid.value = true
    }
    else {
      isCurrentStepValid.value = false
    }
  })
}

const validateSetUpForm = () => {
  refSetUpForm.value?.validate().then(valid => {
    if (valid.valid) {
      currentStep.value++
      isCurrentStepValid.value = true
    }
    else {
      isCurrentStepValid.value = false
    }
  })
}

const validateAddressForm = () => {
  refAddressForm.value?.validate().then(valid => {
    if (valid.valid) {
      currentStep.value++
      isCurrentStepValid.value = true
    }
    else {
      isCurrentStepValid.value = false
    }
  })
}

const isNotificationVisible = ref(false)

// const checkEmailExists = debounce(async (email: string) => {
//   try {
//     const { exists } = await $api('/check/email', {
//       method: 'POST',
//       query: {
//         email,
//       },
//     })

//     if (exists) {
//       errors.value.message = 'Email already exists.'
//       emailExists.value = true
//     }
//     else {
//       errors.value.message = ''
//       emailExists.value = false
//     }
//   }
//   catch (error) {
//     console.error('Error checking email:', error)
//     errors.value.message = 'Error checking email.'
//   }
// }, 500)

const responseStatus = ref<number>()
const responseMessage = ref<string>('')

const onSubmit = async () => {
  isProcessing.value = true

  const formData = new FormData()

  formData.append('vendor_name', vendorName.value)
  formData.append('plant', plant.value)
  formData.append('product', product.value)
  formData.append('local_import', localImport.value)
  formData.append('region', JSON.stringify(region.value))
  formData.append('category', JSON.stringify(category.value))
  formData.append('sap_code', sapCode.value)
  formData.append('contact_person_name', contactPersonName.value)
  formData.append('contact_person_email', contactPersonEmail.value)
  formData.append('contact_person_phone', contactPersonPhone.value)
  formData.append('years_of_operation', yearsOfOperation.value.toString())
  formData.append('payment_terms', paymentTerms.value.toString())

  // Strategic Fit & Evaluation Criteria
  formData.append('product_service_quality', productServiceQuality.value)
  formData.append('pricing', pricing.value)
  formData.append('delivery_capability', deliveryCapability.value)
  formData.append('innovation', innovation.value)

  // Relationship & Integrity Check
  formData.append('previous_engagement', previousEngagement.value)
  formData.append('staff_relationship', staffRelationship.value)
  formData.append('potential_conflicts_risk', potentialConflictsRisk.value)
  formData.append('site_visit_observations', siteVisitObservations.value)

  try {
    await $api('/vendors/store', {
      method: 'POST',
      body: formData,
    })
      .then(() => {
        responseStatus.value = 200
        responseMessage.value = 'Vendor Created Successfully'
        setTimeout(() => {
          router.push({ path: '/vendors/purchase/Purchase' })
        }, 2000)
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
    responseStatus.value = 500
    responseMessage.value = 'An unexpected error occurred while creating the vendor'
    isNotificationVisible.value = true
    isProcessing.value = false
  }
}
</script>

<template>
  <VSnackbar
    v-model="isNotificationVisible"
    :color="responseStatus === 200 ? 'success' : 'error'"
    location="top end"
    variant="flat"
  >
    {{ responseMessage }}
  </VSnackbar>
  <!-- 👉 Stepper -->
  <VCardText>
    <!-- 👉 Stepper -->
    <AppStepper
      v-model:current-step="currentStep"
      :is-active-step-valid="isCurrentStepValid"
      :items="iconsSteps"
    />
  </VCardText>

  <VDivider />
  <VCardText>
    <!-- 👉 stepper content -->
    <VForm>
      <VWindow
        v-model="currentStep"
        class="disable-tab-transition"
      >
        <VWindowItem>
          <VForm
            ref="refAccountForm"
            @submit.prevent="validateAccountForm"
          >
            <VRow>
              <VCol cols="12">
                <h6 class="text-h6 font-weight-medium">
                  Vendor Checklist
                </h6>
                <p class="mb-0">
                  Enter Vendor Account Details
                </p>
              </VCol>
              <VCol
                cols="12"
                md="6"
              >
                <AppTextField
                  v-model="vendorName"
                  label="Vendor Name"
                  :rules="[requiredValidator]"
                />
              </VCol>

              <VCol
                cols="12"
                md="6"
              >
                <AppSelect
                  v-model="localImport"
                  :items="['Local', 'Import']"
                  item-title="name"
                  item-value="Import"
                  label="Local/Import"
                  placeholder="Select Vendor Type"
                  return-object
                  single-line
                  :rules="[requiredValidator]"
                />
              </VCol>

              <VCol
                cols="12"
                md="6"
              >
                <AppTextField
                  v-model="region"
                  label="Region"
                  placeholder="Region"
                  :rules="[requiredValidator]"
                />
              </VCol>

              <VCol
                cols="12"
                md="6"
              >
                <AppTextField
                  v-model="plant"
                  label="Plant"
                  placeholder="Plant"
                  :rules="[requiredValidator]"
                />
              </VCol>
              <VCol
                cols="12"
                md="6"
              >
                <AppTextField
                  v-model="product"
                  label="Product/Service"
                  placeholder="Product/Service"
                  :rules="[requiredValidator]"
                />
              </VCol>
              <VCol
                cols="12"
                md="6"
              >
                <AppTextField
                  v-model="category"
                  label="Category"
                  placeholder="Category"
                  :rules="[requiredValidator]"
                />
              </VCol>
              <VCol
                cols="12"
                md="6"
              >
                <AppTextField
                  v-model="sapCode"
                  label="SAP Code"
                  placeholder="SAP Code"
                />
              </VCol>

              <VCol
                cols="12"
                md="6"
              >
                <AppTextField
                  v-model="contactPersonName"
                  label="Contact Person Name"
                  placeholder="Contact Person Name"
                />
              </VCol>

              <VCol
                cols="12"
                md="6"
              >
                <AppTextField
                  v-model="contactPersonEmail"
                  label="Contact Person Email"
                  placeholder="Contact Person Email"
                  :rules="[requiredValidator]"
                />
              </VCol>

              <VCol
                cols="12"
                md="6"
              >
                <AppTextField
                  v-model="contactPersonPhone"
                  label="Contact Person Phone Number"
                  placeholder="Contact Person Phone Number"
                  :rules="[phoneNumberValidator]"
                />
              </VCol>

              <VCol
                cols="12"
                md="6"
              >
                <AppTextField
                  v-model="yearsOfOperation"
                  type="number"
                  min="0"
                  label="Years of Operation"
                  placeholder="Years of Operation"
                  :rules="[requiredValidator]"
                />
              </VCol>

              <VCol
                cols="12"
                md="6"
              >
                <AppTextField
                  v-model="paymentTerms"
                  type="number"
                  min="0"
                  label="Payment Terms (Days)"
                  placeholder="Payment Terms (Days)"
                  :rules="[requiredValidator]"
                />
              </VCol>

              <VCol cols="12">
                <div class="d-flex flex-wrap gap-4 justify-sm-space-between justify-center mt-8">
                  <VBtn
                    color="secondary"
                    variant="tonal"
                    @click="currentStep--"
                  >
                    <VIcon
                      class="flip-in-rtl"
                      icon="tabler-arrow-left"
                      start
                    />
                    Previous
                  </VBtn>

                  <VBtn
                    :disabled="emailExists"
                    type="submit"
                  >
                    Next
                    <VIcon
                      class="flip-in-rtl"
                      end
                      icon="tabler-arrow-right"
                    />
                  </VBtn>
                </div>
              </VCol>
            </VRow>
          </VForm>
        </VWindowItem>

        <VWindowItem>
          <VForm
            ref="refSetUpForm"
            @submit.prevent="validateSetUpForm"
          >
            <VRow>
              <VCol cols="12">
                <h6 class="text-h6 font-weight-medium">
                  Strategic Fit & Evaluation Criteria
                </h6>
                <small>Scoring Guide: <strong>1 = Poor</strong> | <strong>3 = Average</strong> | <strong>5 = Excellent</strong></small>
              </VCol>

              <VCol
                cols="12"
                md="6"
              >
                <AppTextField
                  v-model="productServiceQuality"
                  type="number"
                  label="Product Service/Quality (Score 1-5)"
                  placeholder="Product Service/Quality"
                  :rules="[requiredValidator, value => value >= 1 && value <= 5 || 'Value must be between 1 and 5']"
                />
                <small>Meets required standards and specifications</small>
              </VCol>
              <VCol
                cols="12"
                md="6"
              >
                <AppTextField
                  v-model="pricing"
                  type="number"
                  label="Pricing (Score 1-5)"
                  placeholder="Pricing"
                  :rules="[requiredValidator, value => value >= 1 && value <= 5 || 'Value must be between 1 and 5']"
                />
                <small>Competitiveness and offers value for money</small>
              </VCol>
              <VCol
                cols="12"
                md="6"
              >
                <AppTextField
                  v-model="deliveryCapability"
                  type="number"
                  label="Delivery Capability (Score 1-5)"
                  placeholder="Delivery Capability"
                  :rules="[requiredValidator, value => value >= 1 && value <= 5 || 'Value must be between 1 and 5']"
                />
                <small>Can meet timelines and volume, logistical efficiency</small>
              </VCol>
              <VCol
                cols="12"
                md="6"
              >
                <AppTextField
                  v-model="innovation"
                  type="number"
                  label="Innovation (Score 1-5)"
                  placeholder="Innovation"
                  :rules="[requiredValidator, value => value >= 1 && value <= 5 || 'Value must be between 1 and 5']"
                />
                <small>Offers unique solutions and improvements</small>
              </VCol>

              <VCol cols="12">
                <div class="d-flex flex-wrap gap-4 justify-sm-space-between justify-center mt-8">
                  <VBtn
                    color="secondary"
                    variant="tonal"
                    @click="currentStep--"
                  >
                    <VIcon
                      class="flip-in-rtl"
                      icon="tabler-arrow-left"
                      start
                    />
                    Previous
                  </VBtn>

                  <VBtn type="submit">
                    Next
                    <VIcon
                      class="flip-in-rtl"
                      end
                      icon="tabler-arrow-right"
                    />
                  </VBtn>
                </div>
              </VCol>
            </VRow>
          </VForm>
        </VWindowItem>

        <VWindowItem>
          <VForm
            ref="refAddressForm"
            @submit.prevent="validateAddressForm"
          >
            <VRow>
              <VCol cols="12">
                <h6 class="text-h6 font-weight-medium">
                  Relationship & Integrity Check
                </h6>
              </VCol>
              <VCol
                cols="12"
                md="12"
              >
                <AppTextarea
                  v-model="previousEngagement"
                  label="Describe any previous engagement if applicable"
                  placeholder="Previous Engagement"
                />
              </VCol>
              <VCol
                cols="12"
                md="12"
              >
                <AppTextarea
                  v-model="staffRelationship"
                  label="Provide names and departments of any staff with known relationships with the vendor"
                  placeholder="Staff Relationship with vendor"
                />
              </VCol>

              <VCol
                cols="12"
                md="12"
              >
                <AppTextarea
                  v-model="potentialConflictsRisk"
                  label="Describe any potential conflicts of interest or risks associated with engaging this vendor"
                  placeholder="Vendor Potential Conflicts/Risks"
                />
              </VCol>

              <VCol
                cols="12"
                md="12"
              >
                <AppTextarea
                  v-model="siteVisitObservations"
                  label="Describe any observations from site visits or inspections if applicable"
                  placeholder="Site Visit Observations"
                />
              </VCol>

              <VCol cols="12">
                <div class="d-flex flex-wrap gap-4 justify-sm-space-between justify-center mt-8">
                  <VBtn
                    color="secondary"
                    variant="tonal"
                    @click="currentStep--"
                  >
                    <VIcon
                      class="flip-in-rtl"
                      icon="tabler-arrow-left"
                      start
                    />
                    Previous
                  </VBtn>

                  <VBtn type="submit">
                    Next
                    <VIcon
                      class="flip-in-rtl"
                      end
                      icon="tabler-arrow-right"
                    />
                  </VBtn>
                </div>
              </VCol>
            </VRow>
          </VForm>
        </VWindowItem>

        <VWindowItem>
          <div class="text-base">
            <h6 class="text-base font-weight-medium mb-2">
              Vendor Checklist Summary
            </h6>

            <p class="mb-1">
              <strong>
                Vendor Name:
              </strong>

              {{ vendorName }}
            </p>
            <p class="mb-1">
              <strong>
                Region:
              </strong>
              {{ region }}
            </p>
            <p class="mb-1">
              <strong>
                Category:
              </strong>
              {{ category }}
            </p>
            <p class="mb-1">
              <strong>
                SAP Code:
              </strong>
              {{ sapCode }}
            </p>

            <VDivider class="my-4" />
            <div>
              <h6 class="text-base font-weight-medium mb-2">
                Contact Details
              </h6>

              <p class="mb-1">
                <strong>
                  Name:
                </strong>

                {{ contactPersonName }}
              </p>
              <p class="mb-1">
                <strong>
                  Phone Number:
                </strong>
                {{ contactPersonPhone }}
              </p>
              <p class="mb-1">
                <strong>
                  Email:
                </strong>
                {{ contactPersonEmail }}
              </p>
            </div>
            <p class="mb-1">
              <strong>
                Plant:
              </strong>
              {{ plant }}
            </p>
            <p class="mb-1">
              <strong>
                Product:
              </strong>
              {{ setUpForm.product }}
            </p>
            <p class="mb-1">
              <strong>
                Years of Operation:
              </strong>
              {{ yearsOfOperation }}
            </p>
            <p class="mb-1">
              <strong>
                Payment Terms (Days):
              </strong>
              {{ paymentTerms }}
            </p>

            <VDivider class="my-4" />

            <h6 class="text-base font-weight-medium mb-2">
              Strategic Fit & Evaluation Criteria
            </h6>

            <div class="mb-4">
              <VDataTableServer
                :headers="[{
                             title: 'Criteria',
                             value: 'criteria',
                           }, {
                             title: 'Description',
                             value: 'description',
                           },
                           {
                             title: 'Score (1-5)',
                             value: 'score',
                           }]"
                :items="[
                  { criteria: 'Product Service/Quality', description: 'Meets required standards and specifications', score: productServiceQuality },
                  { criteria: 'Pricing', description: 'Competitiveness and offers value for money', score: pricing },
                  { criteria: 'Delivery Capability', description: 'Can meet timelines and volume, logistical efficiency', score: deliveryCapability },
                  { criteria: 'Innovation', description: 'Offers unique solutions and improvements', score: innovation },
                ]"
                :items-length="4"
                class="text-no-wrap"
              >
                <template #bottom />
              </VDataTableServer>
            </div>

            <h6 class="text-base font-weight-medium mb-2">
              Relationship & Integrity Check
            </h6>
            <p class="mb-1">
              <strong>
                Previous Relationship/Engagment:
              </strong>
            </p>
            <p>
              {{ previousEngagement }}
            </p>
            <p class="mb-1">
              <strong>
                Known Relationships with Staff:
              </strong>
            </p>
            <p>
              {{ staffRelationship }}
            </p>
            <p class="mb-1">
              <strong>
                Potential Conflicts/Risks:
              </strong>
            </p>
            <p>
              {{ potentialConflictsRisk }}
            </p>
            <p class="mb-1">
              <strong>
                Operational Capability & Site Visit Observations:
              </strong>
            </p>
            <p>
              {{ siteVisitObservations }}
            </p>
          </div>
          <VCol cols="12">
            <div class="d-flex flex-wrap gap-4 justify-sm-space-between justify-center mt-8">
              <VBtn
                color="secondary"
                variant="tonal"
                @click="currentStep--"
              >
                <VIcon
                  class="flip-in-rtl"
                  icon="tabler-arrow-left"
                  start
                />
                Previous
              </VBtn>

              <VBtn
                v-if="iconsSteps.length - 1 === currentStep"
                append-icon="tabler-check"
                color="success"
                :disabled="isProcessing"
                @click="onSubmit"
              >
                Submit
              </VBtn>
            </div>
          </VCol>
        </VWindowItem>
      </VWindow>
    </VForm>
  </VCardText>
</template>
