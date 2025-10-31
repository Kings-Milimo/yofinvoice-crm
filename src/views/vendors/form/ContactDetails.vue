<script lang="ts" setup>
import { debounce } from 'lodash'
import { computed } from 'vue'
import { VForm } from 'vuetify/components/VForm'
import type { Account, Address, OtherDetails, SetUp } from './index'
import { Counties } from './index'
import type { User } from '@core/types'

const industries = ref([])
const isLoadingIndustries = ref(false)

const isProcessing = ref<boolean>(false)
const emailExists = ref<boolean>(false)

const loadIndustries = async () => {
  isLoadingIndustries.value = true
  try {
    const response = await $api('/industries', {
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

onMounted(async () => {
  await loadIndustries()
})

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

const errors = ref<Record<string, any | undefined>>({
  message: undefined,
  statusCode: undefined,
})

/// TODO: Updates to checks

// const success = ref<Record<string, any | undefined>>({
//   message: undefined,
//   statusCode: undefined,
// })

const iconsSteps = [
  {
    title: 'Account Details',
    icon: 'custom-address',
  },
  {
    title: 'Account Info',
    icon: 'custom-wizard-personal',
  },
  {
    title: 'Address',
    icon: 'custom-wizard-address',
  },
  {
    title: 'Other Details',
    icon: 'custom-wizard-social-link',
  },
  {
    title: 'Review & Submit',
    icon: 'custom-wizard-submit',
  },
]

const router = useRouter()
const userData = useCookie<User>('userData')
const userName = ref<string>(userData.value.name)
const currentStep = ref<number>(0)
const isCompany = ref<boolean>(false)
const isSameAsPhone = ref<boolean>(false)
const leadTypeItems = ['Individual', 'Corporate']
const isCurrentStepValid = ref(true)
const refAccountForm = ref<VForm>()
const refSetUpForm = ref<VForm>()
const refOtherDetailsForm = ref<VForm>()
const refAddressForm = ref<VForm>()

const responseMessage = ref<string>('')
const responseStatus = ref<number>()

const accountForm = ref<Account>({
  lead_type: 'Individual',
  name: '',
  firstName: '',
  lastName: '',
  websiteUrl: '',
  email: '',
  contactRole: '',
  contactEmail: '',
  contact_phone_number: '',
  whatsapp_number: '',
  gender: 'Male',
  department: 'None',
})

const setUpForm = ref<SetUp>({
  product: 'Vendor Financing Receivable',
  status: 'Hot',
  priority: 'High',
  source: 'Email',
  associated_user: userName.value,
  industry: '',
})

const addressForm = ref<Address>({
  country: 'Kenya',
  region: 'Nairobi',
  location: '',
  branch: '',
})

const otherDetailsForm = ref<OtherDetails>({
  company: '',
  note: '',
  interaction_type: 'Email',
  tatDays: 20,
  owner: userName.value,
  very_next_step: 'Call',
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

const validateOtherDetailsFormForm = () => {
  refOtherDetailsForm.value?.validate().then(valid => {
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

const checkEmailExists = debounce(async (email: string) => {
  try {
    const { exists } = await $api('/check/email', {
      method: 'POST',
      query: {
        email,
      },
    })

    if (exists) {
      errors.value.message = 'Email already exists.'
      emailExists.value = true
    }
    else {
      errors.value.message = ''
      emailExists.value = false
    }
  }
  catch (error) {
    errors.value.message = 'Error checking email.'
  }
}, 500)

watchEffect(() => {
  isCompany.value = accountForm.value.lead_type !== 'Corporate'
})

const whatsappNumber = computed({
  get() {
    return isSameAsPhone.value ? accountForm.value.phone_number : accountForm.value.whatsapp_number
  },
  set(value) {
    if (isSameAsPhone.value)
      accountForm.value.phone_number = value
    else
      accountForm.value.whatsapp_number = value
  },
})

const companyName = computed({
  get() {
    return accountForm.value.lead_type === 'Corporate' ? accountForm.value.name : otherDetailsForm.value.company
  },
  set(value) {
    if (accountForm.value.lead_type === 'Corporate')
      otherDetailsForm.value.company = accountForm.value.name
    else
      otherDetailsForm.value.company = value
  },
})

// interface ApiResponse<T> {
//   data: T
// }

const isDialogVisible = ref(false)
const isLinkGenerated = ref(false)

// const companyDetail = ref<Company>()
// const route = useRoute()
// const pipeline = ref<string | undefined>((route.params as RouteParams).id)

const { data: pipelineData, execute: fetchData } = await useApi<any>(createUrl('/details/UI/bank/documents'))

// interface Mapped {
//   name: string
//   bank_id: number
// }

// const mappedDocuments = computed<Mapped[]>(() => {
//   return pipelineData.value.data.map((doc: BankDocument) => ({
//     name: doc.name,
//     bank_id: doc.id,
//   }))
// })

// const selectedOption = ref({
//   name: mappedDocuments.value[0].name,
//   bank_id: mappedDocuments.value[0].bank_id,
// })

const onSubmit = async () => {
  isProcessing.value = true
  try {
    await $api('/store/UI/pipeline/contact/data', {
      method: 'POST',
      body: {
        ...accountForm.value,
        ...setUpForm.value,
        ...addressForm.value,
        ...otherDetailsForm.value,

        // bank_id: selectedOption.value.bank_id,
      },
    })
      .then(res => {
        console.log(res.data)
        responseStatus.value = 200
        responseMessage.value = 'Contact Created Successfully'
        setTimeout(() => {
          // navigateToPipelineWithTab('Contacts')
          router.push({ path: '/pipeline/contacts/Contacts' })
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
    console.log(err)
    responseStatus.value = 500
    responseMessage.value = 'An unexpected error occurred while creating the pipeline'
    isNotificationVisible.value = true
    isProcessing.value = false
  }
}

watch(() => accountForm.value.email, newEmail => {
  errors.value.message = ''
  if (newEmail)
    checkEmailExists(newEmail)
})

const commonFields = computed(() => [
  {
    key: 'leadType',
    type: 'select',
    model: 'lead_type',
    label: 'Lead Type',
    placeholder: 'Select Lead Type',
    items: leadTypeItems,
    condition: true,
  },
])

const corporateFormFields = computed(() => [
  {
    key: 'corporateName',
    type: 'text',
    model: 'name',
    label: 'Corporate Name',
    placeholder: 'Enter Name',
    rules: [requiredValidator],
  },
  {
    key: 'email',
    type: 'email',
    model: 'email',
    label: 'Corporate Email',
    placeholder: 'Enter Email',
    rules: [requiredValidator, emailValidator],
  },

  {
    key: 'websiteURL',
    type: 'text',
    model: 'websiteUrl',
    label: 'Website URL',
    placeholder: 'Website URL',
  },
  {
    key: whatsappNumber,
    type: 'text',
    model: whatsappNumber,
    label: 'Corporate WhatsApp Phone Number',
    placeholder: '+2547XXXXXXX',
    rules: [requiredValidator, phoneNumberValidator],
  },
  {
    key: 'phoneNumber',
    type: 'text',
    model: 'phone_number',
    label: 'Corporate Phone Number',
    placeholder: '+2547XXXXXXX',
    rules: [requiredValidator, phoneNumberValidator],

  },
  {
    key: 'firstName',
    type: 'text',
    model: 'firstName',
    label: 'Contact First Name',
    placeholder: 'Enter Name',
    rules: [requiredValidator],
  },
  {
    key: 'lastName',
    type: 'text',
    model: 'lastName',
    label: 'Contact Last Name',
    placeholder: 'Enter Name',
    rules: [requiredValidator],
  },
  {
    key: 'phoneNumber',
    type: 'text',
    model: 'contact_phone_number',
    label: 'Contact Phone Number',
    placeholder: '+2547XXXXXXX',
    rules: [requiredValidator, phoneNumberValidator],
  },
  {
    key: 'email',
    type: 'email',
    model: 'contactEmail',
    label: 'Contact Email',
    placeholder: 'contact@mail.com',
    rules: [requiredValidator, emailValidator],
  },
  {
    key: 'contact_role',
    type: 'text',
    model: 'contactRole',
    label: 'Contact Role',
    placeholder: 'Manager',
    rules: [requiredValidator],
  },
  {
    key: 'department',
    type: 'text',
    model: 'department',
    label: 'Department',
    placeholder: 'ICT',
    rules: [requiredValidator],
  },
])

const contactFields = computed(() => [
  {
    key: 'firstName',
    type: 'text',
    model: 'name',
    label: 'First Name *',
    placeholder: 'Enter First Name',
    rules: [requiredValidator],
    condition: true,
    required: true,
  },
  {
    key: 'lastName',
    type: 'text',
    model: 'lastName',
    label: 'Last Name *',
    placeholder: 'Enter Last Name',
    rules: [requiredValidator],
  },
  {
    key: 'email',
    type: 'email',
    model: 'email',
    label: 'Email',
    placeholder: 'Enter Email *',
    rules: [requiredValidator, emailValidator],
  },
  {
    key: 'phoneNumber',
    type: 'text',
    model: 'phone_number',
    label: 'Phone Number *',
    placeholder: '+2547XXXXXXX',
    rules: [requiredValidator, phoneNumberValidator],
  },
  {
    key: whatsappNumber,
    type: 'text',
    model: 'whatsapp_number',
    label: 'WhatsApp Phone Number *',
    placeholder: '+2547XXXXXXX',
    rules: [requiredValidator, phoneNumberValidator],
  },
  {
    key: 'gender',
    type: 'select',
    model: 'gender',
    label: 'Gender',
    placeholder: 'Select Gender',
    items: ['Male', 'Female'],
  },
  {
    key: 'contact_role',
    type: 'text',
    model: 'contactRole',
    label: 'Individual Role *',
    placeholder: 'Manager',
    rules: [requiredValidator],
  },
])

const dynamicFormFields = computed(() => {
  let fields = [...commonFields.value]

  if (accountForm.value.lead_type === 'Individual')
    fields = fields.concat(contactFields.value)
  else if (accountForm.value.lead_type === 'Corporate')
    fields = fields.concat(corporateFormFields.value)

  return fields
})

const countries = ref<string[]>()

const computedCountries = ref<string[]>([])

onMounted(async () => {
  if (addressForm.value.country.toLocaleLowerCase() === 'kenya')
    computedCountries.value = Counties
  else
    computedCountries.value = await $api(`/get/counties/${addressForm.value.country}`)
})

watch(addressForm, async newValue => {
  if (newValue.country.toLocaleLowerCase() === 'kenya')
    computedCountries.value = Counties
  else
    computedCountries.value = await $api(`/get/counties/${newValue.country}`)
}, { deep: true })
onMounted(async () => {
  countries.value = await $api('/get/countries')
})

definePage({
  meta: {
    navActiveLink: 'pipeline-opportunity-tab',
    key: 'Opportunity',
  },
})

fetchData()

onBeforeMount(() => fetchData())

// const { data, error } = await useApi<ApiResponse<Company>>(`/company/detail/${pipeline.value}`)

watch(isDialogVisible, value => {
  if (!value)
    return

  setTimeout(() => {
    isDialogVisible.value = false
    isLinkGenerated.value = true
  }, 4000)
})

// if (data.value)
//   companyDetail.value = data.value.data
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

  <VCard>
    <div class="my-2">
      <AppStepper
        v-model:current-step="currentStep"
        :is-active-step-valid="isCurrentStepValid"
        :items="iconsSteps"
      />
    </div>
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
                    Account Details
                  </h6>
                </VCol>
                <template
                  v-for="field in dynamicFormFields"
                  :key="field.key"
                >
                  <VCol
                    cols="12"
                    md="6"
                  >
                    <template v-if="field.type === 'text' && field.key !== whatsappNumber">
                      <AppTextField
                        v-model="accountForm[field.model]"
                        :label="field.label"
                        :placeholder="field.placeholder"
                        :rules="field.rules"
                        :required="field.required"
                      />
                    </template>
                    <template v-if="field.type === 'text' && field.key === whatsappNumber">
                      <AppTextField
                        v-model="whatsappNumber"
                        :label="field.label"
                        :placeholder="field.placeholder"
                        :rules="field.rules"
                      />
                      <VCheckbox
                        v-model="isSameAsPhone"
                        label="Same as Phone Number"
                      />
                    </template>
                    <template v-if="field.type === 'email'">
                      <AppTextField
                        v-model="accountForm[field.model]"
                        :error-messages="errors.message"
                        :label="field.label"
                        :placeholder="field.placeholder"
                        :rules="field.rules"
                        @change="checkEmailExists(accountForm[field.model])"
                      />
                    </template>
                    <template v-else-if="field.type === 'select'">
                      <AppSelect
                        v-model="accountForm[field.model]"
                        :items="field.items"
                        :label="field.label"
                        :placeholder="field.placeholder"
                        :rules="field.rules"
                      />
                    </template>
                  </VCol>
                </template>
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
                    Account Info
                  </h6>
                </VCol>

                <!--
                  <VCol
                  cols="12"
                  md="6"
                  >
                  <AppSelect
                  v-model="setUpForm.product"
                  :items="['Vendor Financing', 'Dealer Financing', 'Factoring']"
                  :rules="[requiredValidator]"
                  label="Product Type"
                  placeholder="Select Product Type"
                  />
                  </VCol>
                -->
                <VCol
                  cols="12"
                  md="6"
                >
                  <AppSelect
                    v-model="setUpForm.status"
                    :items="['Hot', 'Cold', 'Warm']"
                    :rules="[requiredValidator]"
                    label="Status"
                    placeholder="Status"
                  />
                </VCol>
                <VCol
                  cols="12"
                  md="6"
                >
                  <AppSelect
                    v-model="setUpForm.priority"
                    :items="['High', 'Medium', 'Low']"
                    :rules="[requiredValidator]"
                    label="Priority"
                    placeholder="Priority"
                  />
                </VCol>

                <VCol
                  cols="12"
                  md="6"
                >
                  <AppSelect
                    v-model="setUpForm.source"
                    :items="['Email',
                             'Marketing',
                             'Outdoor',
                             'LinkedIn',
                             'Messages',
                             'Google',
                             'Adverts']"
                    label="Source"
                    placeholder="Source"
                  />
                </VCol>

                <VCol
                  cols="12"
                  md="6"
                >
                  <AppTextField
                    v-model="setUpForm.associated_user"
                    :rules="[requiredValidator]"
                    label="Associated User"
                    placeholder="Select Associated User"
                    readonly
                  />
                </VCol>
                <VCol
                  cols="12"
                  md="6"
                >
                  <AppSelect
                    v-model="setUpForm.industry"
                    :items="industries"
                    :rules="[requiredValidator]"
                    :loading="isLoadingIndustries"
                    label="Industry"
                    placeholder="Select Industry"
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
            <VForm
              ref="refAddressForm"
              @submit.prevent="validateAddressForm"
            >
              <VRow>
                <VCol cols="12">
                  <h6 class="text-h6 font-weight-medium">
                    Address
                  </h6>
                  <p class="mb-0">
                    Enter Your Address.
                  </p>
                </VCol>
                <VCol
                  cols="12"
                  md="6"
                >
                  <AppAutocomplete
                    v-model="addressForm.country"
                    :items="countries"
                    :rules="[requiredValidator]"
                    chips
                    closable-chips
                    label="Country"
                    placeholder="Kenya"
                  />
                </VCol>
                <VCol
                  cols="12"
                  md="6"
                >
                  <AppAutocomplete
                    v-model="addressForm.region"
                    :items="computedCountries"
                    :placeholder="addressForm.country"
                    :rules="[requiredValidator]"
                    chips
                    closable-chips
                    label="Region"
                  />
                </VCol>

                <VCol
                  cols="12"
                  md="6"
                >
                  <AppTextField
                    v-model="addressForm.location"
                    label="Location"
                    placeholder="Location"
                  />
                </VCol>

                <VCol
                  cols="12"
                  md="6"
                >
                  <AppTextField
                    v-model="addressForm.branch"
                    label="Branch"
                    placeholder="branch"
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
            <VForm
              ref="refOtherDetailsForm"
              @submit.prevent="validateOtherDetailsFormForm"
            >
              <VRow>
                <VCol cols="12">
                  <h6 class="text-h6 font-weight-medium">
                    Other Details
                  </h6>
                  <p class="mb-0">
                    Add Details
                  </p>
                </VCol>
                <VCol
                  cols="12"
                  md="6"
                >
                  <AppTextField
                    v-model="companyName"
                    label="Company"
                    placeholder="Company"
                  />
                </VCol>
                <VCol
                  cols="12"
                  md="6"
                >
                  <AppTextField
                    v-model="otherDetailsForm.owner"
                    :placeholder="userName"
                    :value="userName"
                    label="Owner"
                    readonly
                  />
                </VCol>
                <VCol
                  cols="12"
                  md="6"
                >
                  <AppTextarea
                    v-model="otherDetailsForm.note"
                    :label="`Add a Note for ${accountForm.name}`"
                    :placeholder="`Add you note here about ${accountForm.name} for example a reminder`"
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
                Account
              </h6>

              <p class="mb-1">
                <strong>
                  Lead Type:
                </strong>

                {{ accountForm.lead_type }}
              </p>
              <p class="mb-1">
                <strong>
                  Name:
                </strong>
                {{ accountForm.name }}
              </p>
              <p class="mb-1">
                <strong>
                  Email:
                </strong>
                {{ accountForm.email }}
              </p>
              <div v-if="accountForm.lead_type === 'Individual'">
                <p class="mb-1">
                  <strong>
                    First Name:
                  </strong>
                  {{ accountForm.name }}
                </p>
                <p
                  v-if="accountForm.lastName"
                  class="mb-1"
                >
                  <strong>
                    Last Name:
                  </strong>
                  {{ accountForm.lastName }}
                </p>
              </div>
              <div v-else>
                <p class="mb-1">
                  <strong>
                    Company Name:
                  </strong>
                  {{ accountForm.name }}
                </p>
              </div>
              <p class="mb-1">
                <strong>
                  Phone Number:
                </strong>
                {{ accountForm.phone_number }}
              </p>
              <p class="mb-1">
                <strong>
                  WhatsApp Number:
                </strong>
                {{ accountForm.whatsapp_number }}
              </p>
              <p
                v-if="isCompany"
                class="mb-1"
              >
                <strong>
                  Gender:
                </strong>
                {{ accountForm.gender }}
              </p>
              <p
                v-if="isCompany"
                class="mb-1"
              >
                <strong>
                  Website URL:
                </strong>
                {{ accountForm.websiteUrl }}
              </p>

              <VDivider class="my-4" />
              <div v-if="accountForm.lead_type === 'Corporate'">
                <h6 class="text-base font-weight-medium mb-2">
                  Contact Details
                </h6>

                <p class="mb-1">
                  <strong>
                    First Name:
                  </strong>

                  {{ accountForm.firstName }}
                </p>
                <p class="mb-1">
                  <strong>
                    Last Name:
                  </strong>
                  {{ accountForm.lastName }}
                </p>
                <p class="mb-1">
                  <strong>
                    Phone Number:
                  </strong>
                  {{ accountForm.contact_phone_number }}
                </p>
                <p class="mb-1">
                  <strong>
                    Email:
                  </strong>
                  {{ accountForm.contactEmail }}
                </p>
              </div>
              <VDivider class="my-4" />

              <h6 class="text-base font-weight-medium mb-2">
                Contact Info
              </h6>

              <!--
                <p class="mb-1">
                <strong>
                Product Type:
                </strong>
                {{ setUpForm.product }}
                </p>
              -->
              <p class="mb-1">
                <strong>
                  Status:
                </strong>
                {{ setUpForm.status }}
              </p>
              <p class="mb-1">
                <strong>
                  Source:
                </strong>
                {{ setUpForm.source }}
              </p>
              <p class="mb-1">
                <strong>
                  Associated User
                </strong>
                {{ setUpForm.associated_user }}
              </p>
              <p class="mb-1">
                <strong>
                  Industry
                </strong>
                {{ setUpForm.industry }}
              </p>

              <VDivider class="my-4" />

              <h6 class="text-base font-weight-medium mb-2">
                Address
              </h6>

              <p class="mb-1">
                <strong>
                  Country:
                </strong>
                {{ addressForm.country }}
              </p>
              <p class="mb-1">
                <strong>
                  Region:
                </strong>
                {{ addressForm.region }}
              </p>
              <p class="mb-1">
                <strong>
                  Location:
                </strong>
                {{ addressForm.location }}
              </p>
              <p class="mb-1">
                <strong>
                  Branch:
                </strong>
                {{ addressForm.branch }}
              </p>

              <VDivider class="my-4" />

              <h6 class="text-base font-weight-medium mb-2">
                Other Details
              </h6>
              <p class="mb-1">
                <strong>
                  Owner:
                </strong>
                {{ otherDetailsForm.owner }}
              </p>
              <p class="mb-1">
                <strong>
                  Note:
                </strong>
                {{ otherDetailsForm.note }}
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
  </VCard>
</template>
