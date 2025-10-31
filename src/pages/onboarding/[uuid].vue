<script lang="ts" setup>
import { debounce } from 'lodash'
import { computed } from 'vue'
import { VForm } from 'vuetify/components/VForm'
import type { Account, Address, OtherDetails, SetUp } from '../../views/vendors/form/index'
import { Counties } from '../../views/vendors/form/index'
import Document from '@/views/documents/Document.vue'
import { toTitleCase } from '@/utils/constants'

interface RouteParams {
  uuid?: number
}

const route = useRoute()
const router = useRouter()
const uuid: Ref<number | undefined> = ref((route.params as RouteParams).uuid)

const isLoadingData = ref<boolean>(false)
const isProcessing = ref<boolean>(false)
const emailExists = ref<boolean>(false)

const accountsCount = ref(0)
const directorsCount = ref(0)
const refereesCount = ref(0)

const idNumber = ref('')
const directors = ref([])
const referees = ref([])
const financialDetails = ref([])

interface FileData {
  file: File
  url: string
  name?: string
}

const backendUrl = import.meta.env.VITE_API_BASE_URL

const files = ref<FileData[]>([])

const currentFiles = ref([])

definePage({
  alias: 'documents',
  meta: {
    layout: 'blank',
    public: true,
    unauthenticatedOnly: true,
  },
})

const industries = ref([])
const isLoadingIndustries = ref(false)

const loadIndustries = async () => {
  isLoadingIndustries.value = true
  try {
    const response = await $api('/vendor/onboarding/industries', {
      method: 'GET',
    })

    industries.value = response.map((industry: any) => industry.name)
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
  isLoadingIndustries.value = true
  try {
    const response = await $api('/vendor/onboarding/products', {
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

const errors = ref<Record<string, any | undefined>>({
  message: undefined,
  statusCode: undefined,
})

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
    title: 'Directors Details',
    icon: 'custom-user',
  },
  {
    title: 'Financial Details',
    icon: 'custom-address',
  },
  {
    title: 'Client Referees',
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

const currentStep = ref<number>(0)
const isCompany = ref<boolean>(false)
const leadTypeItems = ['Individual', 'Corporate']
const isCurrentStepValid = ref(true)
const refAccountForm = ref<VForm>()
const refSetUpForm = ref<VForm>()
const refOtherDetailsForm = ref<VForm>()
const refRefereesForm = ref<VForm>()
const refAddressForm = ref<VForm>()
const refDirectorsDetailsForm = ref<VForm>()
const refFinancialDetailsForm = ref<VForm>()

const requiredDocuments = ref([])

const directorsNames = ref([])
const directorsEmails = ref([])
const directorsPhoneNumbers = ref([])
const directorsIds = ref([])
const directorsNationalities = ref([])
const directorsShareholdings = ref([])

const refereesCompaniesNames = ref([])
const refereesNames = ref([])
const refereesEmails = ref([])
const refereesPhoneNumbers = ref([])
const refereesDesignation = ref([])
const refereesYearsOfBusiness = ref([])

const bankNames = ref([])
const bankBranches = ref([])
const accountNames = ref([])
const accountNumbers = ref([])
const switftCodes = ref([])
const ibans = ref([])
const currencies = ref([])
const tillNumbers = ref([])

const accountForm = ref<Account>({
  lead_type: 'Individual',
  name: '',
  firstName: '',
  lastName: '',
  websiteUrl: '',
  email: '',
  contactRole: '',
  contactEmail: '',
  phone_number: '',
  contact_phone_number: '',
  whatsapp_number: '',
  gender: 'Male',
  department: 'None',
})

const setUpForm = ref<SetUp>({
  product: '',
  industry: '',
  plant: '',
})

const addressForm = ref<Address>({
  country: 'Kenya',
  region: 'Nairobi',
  location: '',
  branch: '',
})

const otherDetailsForm = ref<OtherDetails>({
  company: '',
  interaction_type: 'Email',
  tatDays: 20,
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

const validateRefereesForm = () => {
  refRefereesForm.value?.validate().then(valid => {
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

const validateDirectorsDetailsForm = () => {
  refDirectorsDetailsForm.value?.validate().then(valid => {
    if (valid.valid) {
      currentStep.value++
      isCurrentStepValid.value = true
    }
    else {
      isCurrentStepValid.value = false
    }
  })
}

const validateFinancialDetailsForm = () => {
  refFinancialDetailsForm.value?.validate().then(valid => {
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
    console.error('Error checking email:', error)
    errors.value.message = 'Error checking email.'
  }
}, 500)

watchEffect(() => {
  isCompany.value = accountForm.value.lead_type !== 'Corporate'
})

// const companyName = computed({
//   get() {
//     return accountForm.value.lead_type === 'Corporate' ? accountForm.value.company : otherDetailsForm.value.company
//   },
//   set(value) {
//     if (accountForm.value.lead_type === 'Corporate')
//       otherDetailsForm.value.company = accountForm.value.company
//     else
//       otherDetailsForm.value.company = value
//   },
// })

const responseStatus = ref<number>()
const responseMessage = ref<string>('')
const selectedOption = ref('')

const commonFields = computed(() => [
  {
    key: 'leadType',
    type: 'select',
    model: 'lead_type',
    label: 'Vendor Type',
    placeholder: 'Select Vendor Type',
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
    placeholder: '@your domain.com',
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
    key: 'whatsapp_number',
    type: 'text',
    model: 'whatsapp_number',
    label: 'Corporate WhatsApp Phone Number',
    placeholder: '+2547XXXXXXXXX',
  },
  {
    key: 'phone_number',
    type: 'text',
    model: 'phone_number',
    label: 'Corporate Phone Number',
    placeholder: '+2547XXXXXXXX',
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
    placeholder: '+2547XXXXXXXXX',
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
    label: 'First Name',
    placeholder: 'Enter Name',
    rules: [requiredValidator],
    condition: true,
  },
  {
    key: 'lastName',
    type: 'text',
    model: 'lastName',
    label: 'Last Name',
    placeholder: 'Enter Name',
    rules: [requiredValidator],
  },
  {
    key: 'email',
    type: 'email',
    model: 'email',
    label: 'Email',
    placeholder: '@your domain.com',
    rules: [requiredValidator, emailValidator],
  },
  {
    key: 'phoneNumber',
    type: 'text',
    model: 'phone_number',
    label: 'Phone Number',
    placeholder: '+2547XXXXXXXXX',
    rules: [requiredValidator, phoneNumberValidator],
  },
  {
    key: 'whatsapp_number',
    type: 'text',
    model: 'whatsapp_number',
    label: 'WhatsApp Number',
    placeholder: '+2547XXXXXXXXXX',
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
    label: 'Individual Role',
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

interface CountryDetail {
  id: number
  name: string
}

interface CountryFormDetail {
  title: string
  value: string
}

const countries = ref<CountryFormDetail[]>([])

const computedCountries = ref<string[]>([])

onMounted(async () => {
  if (addressForm.value.country.toLocaleLowerCase() === 'kenya')
    computedCountries.value = Counties
  else
    computedCountries.value = await $api(`/get/counties/${addressForm.value.country}`)
})

watch(addressForm, async newValue => {
  if (newValue.country.toLocaleLowerCase() === 'kenya') {
    computedCountries.value = Counties
  }
  else {
    computedCountries.value = await $api(`/get/counties/${newValue.country}`)
    if (computedCountries.value.length > 0)
      addressForm.value.region = computedCountries.value[0]
    else
      addressForm.value.region = ''
  }
}, { deep: true })

const owner = ref(null)

onMounted(async () => {
  await $api('/vendor/onboarding/countries')
    .then(res => {
      res.forEach((CountryDetails: CountryDetail) => {
        countries.value.push({
          title: CountryDetails.name,
          value: CountryDetails.name,
        })
      })
    })
    .catch(err => {
      console.log(err)
    })

  // Get uploaded pipeline data
  await $api(`/vendor/onboarding/data/${uuid.value}`)
    .then(response => {
      selectedOption.value = toTitleCase(response.pipeline.local_import)

      accountForm.value.lead_type = toTitleCase(response.pipeline.lead_type)

      accountForm.value.name = response.pipeline.company
      accountForm.value.firstName = response.pipeline.point_of_contact.split(' ')[0]
      accountForm.value.lastName = response.pipeline.point_of_contact.split(' ')[1]

      // accountForm.value.websiteUrl = response.pipeline.websiteUrl
      accountForm.value.email = response.pipeline.email

      // accountForm.value.contactRole = response.pipeline.contact_role
      accountForm.value.contactEmail = response.pipeline.email

      accountForm.value.phone_number = response.pipeline.phone_number
      accountForm.value.contact_phone_number = response.pipeline.phone_number

      // accountForm.value.contact_phone_number = response.pipeline.phone_number
      accountForm.value.whatsapp_number = response.pipeline.whatsapp_number
      accountForm.value.contactRole = response.pipeline.contact_role

      accountForm.value.gender = toTitleCase(response.pipeline.gender)
      accountForm.value.department = response.pipeline.department

      setUpForm.value.product = response.pipeline.product
      setUpForm.value.plant = response.pipeline.plant
      setUpForm.value.industry = response.pipeline.industry

      addressForm.value.country = response.pipeline.country
      addressForm.value.region = response.pipeline.region
      addressForm.value.location = response.pipeline.location
      addressForm.value.branch = response.pipeline.branch

      otherDetailsForm.value.company = response.pipeline.company

      currentFiles.value = response.uploaded_documents

      owner.value = response.pipeline.owner

      idNumber.value = response.pipeline.id_number

      directors.value = response.pipeline.directors
      directors.value.forEach(director => {
        directorsNames.value.push(director.name)
        directorsEmails.value.push(director.email)
        directorsPhoneNumbers.value.push(director.phone_number)
        directorsNationalities.value.push(director.nationality)
        directorsIds.value.push(director.id_number)
        directorsShareholdings.value.push(director.shareholding)
      })
      directorsCount.value = directors.value.length

      referees.value = response.pipeline.referees
      referees.value.forEach(director => {
        refereesCompaniesNames.value.push(director.company_name)
        refereesNames.value.push(director.name)
        refereesEmails.value.push(director.email)
        refereesPhoneNumbers.value.push(director.phone_number)
        refereesDesignation.value.push(director.designation)
        refereesYearsOfBusiness.value.push(director.years_of_business)
      })
      refereesCount.value = referees.value.length

      financialDetails.value = response.pipeline.financial_details
      financialDetails.value.forEach(financeDetails => {
        bankNames.value.push(financeDetails.bank_name)
        bankBranches.value.push(financeDetails.bank_branch)
        accountNames.value.push(financeDetails.account_name)
        accountNumbers.value.push(financeDetails.account_number)
        switftCodes.value.push(financeDetails.swift_code)
        ibans.value.push(financeDetails.iban)
        tillNumbers.value.push(financeDetails.till_number)
      })
      accountsCount.value = financialDetails.value.length
      if (accountsCount.value === 0)
        accountsCount.value = 1
    })
    .catch(err => {
      console.log(err)
      responseStatus.value = 200
      responseMessage.value = 'Data already saved successfully'
      setTimeout(() => {
        router.push({ path: '/onboarding/uploaded' })
      }, 2000)
    })
    .finally(() => {
      isLoadingData.value = false
    })
})

watch(selectedOption, async (selectedDocumentOption: string) => {
  // Fetch Required Documents Based on selected option
  requiredDocuments.value = []
  files.value = []
  requiredDocuments.value = await $api(`/vendor/onboarding/required-documents?section=${selectedDocumentOption}`)
})

const handleFileDataUpdate = (newFileData: FileData) => {
  files.value.push(newFileData)
}

const handleFileRemove = (fileToRemove: FileData) => {
  files.value = files.value.filter(
    file => file.file.name !== fileToRemove.file.name
      || file.file.lastModified !== fileToRemove.file.lastModified,
  )
}

const onSubmit = async () => {
  isProcessing.value = true

  const formData = new FormData()

  Object.values(accountForm.value).forEach((value, key) => {
    formData.append(Object.keys(accountForm.value)[key], value)
  })

  Object.values(setUpForm.value).forEach((value, key) => {
    formData.append(Object.keys(setUpForm.value)[key], value)
  })

  Object.values(addressForm.value).forEach((value, key) => {
    formData.append(Object.keys(addressForm.value)[key], value)
  })

  Object.values(otherDetailsForm.value).forEach((value, key) => {
    formData.append(Object.keys(otherDetailsForm.value)[key], value)
  })

  formData.append('local_import', selectedOption.value)
  formData.append('required_documents', JSON.stringify(requiredDocuments.value))
  files.value.forEach(fileData => {
    formData.append(`uploaded_file[${fileData.name}]`, fileData.file)
  })

  formData.append('directors_names', JSON.stringify(directorsNames.value))
  formData.append('directors_emails', JSON.stringify(directorsEmails.value))
  formData.append('directors_phone_numbers', JSON.stringify(directorsPhoneNumbers.value))
  formData.append('directors_ids', JSON.stringify(directorsIds.value))
  formData.append('directors_nationalities', JSON.stringify(directorsNationalities.value))
  formData.append('directors_shareholdings', JSON.stringify(directorsShareholdings.value))

  formData.append('referees_companies_names', JSON.stringify(refereesCompaniesNames.value))
  formData.append('referees_names', JSON.stringify(refereesNames.value))
  formData.append('referees_emails', JSON.stringify(refereesEmails.value))
  formData.append('referees_phone_numbers', JSON.stringify(refereesPhoneNumbers.value))
  formData.append('referees_designations', JSON.stringify(refereesDesignation.value))
  formData.append('referees_years_of_business', JSON.stringify(refereesYearsOfBusiness.value))

  formData.append('bank_names', JSON.stringify(bankNames.value))
  formData.append('branches', JSON.stringify(bankBranches.value))
  formData.append('account_names', JSON.stringify(accountNames.value))
  formData.append('account_numbers', JSON.stringify(accountNumbers.value))
  formData.append('swift_codes', JSON.stringify(switftCodes.value))
  formData.append('iban', JSON.stringify(ibans.value))
  formData.append('currencies', JSON.stringify(currencies.value))
  formData.append('till_numbers', JSON.stringify(tillNumbers.value))

  formData.append('pipeline_id', uuid.value)

  try {
    await $api('/vendors/user/store', {
      method: 'POST',
      body: formData,
    })
      .then(() => {
        responseStatus.value = 200
        responseMessage.value = 'Data saved successfully'
        setTimeout(() => {
          router.push({ path: '/onboarding/uploaded' })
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
    responseMessage.value = 'An unexpected error occurred while submitting the data'
    isNotificationVisible.value = true
    isProcessing.value = false
  }
}

const termsChecked = ref(false)

const termsDialogVisible = ref(false)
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
                  Account Details
                </h6>
                <p class="mb-0">
                  Enter your Account Details
                </p>
              </VCol>
              <VCol
                cols="12"
                md="6"
              >
                <AppSelect
                  v-model="selectedOption"
                  :items="['Local', 'Import']"
                  item-title="name"
                  item-value="Import"
                  label="Local/Import"
                  placeholder="Select Local or Import"
                  return-object
                  single-line
                />
              </VCol>

              <template
                v-for="field in dynamicFormFields"
                :key="field.key"
              >
                <VCol
                  cols="12"
                  md="6"
                >
                  <template v-if="field.type === 'text'">
                    <AppTextField
                      v-model="accountForm[field.model]"
                      :label="field.label"
                      :placeholder="field.placeholder"
                      :rules="field.rules"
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
              <VCol
                v-if="accountForm.lead_type === 'Individual'"
                cols="12"
                md="6"
              >
                <AppTextField
                  v-model="idNumber"
                  label="ID Number"
                  placeholder="ID Number"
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
                  Account Info
                </h6>
                <p class="mb-0">
                  Setup Information
                </p>
              </VCol>

              <VCol
                cols="12"
                md="6"
              >
                <AppSelect
                  v-model="setUpForm.product"
                  :items="products"
                  :rules="[requiredValidator]"
                  label="Product"
                  placeholder="Product"
                />
              </VCol>
              <VCol
                cols="12"
                md="6"
              >
                <AppTextField
                  v-model="setUpForm.plant"
                  label="Plant"
                  placeholder="Enter Plant"
                  :rules="[requiredValidator]"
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
                  label="Industy"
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
                  id="region-select-input"
                  v-model="addressForm.region"
                  :items="computedCountries"
                  :placeholder="addressForm.country"
                  :rules="[requiredValidator]"
                  chips
                  closable-chips
                  label="Region"
                />
                <AppTextField
                  id="region-text-input"
                  v-model="addressForm.region"
                  class="d-none"
                  :placeholder="addressForm.country"
                  :rules="[requiredValidator]"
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
            ref="refDirectorsDetailsForm"
            @submit.prevent="validateDirectorsDetailsForm"
          >
            <VRow>
              <VCol cols="12">
                <div class="d-flex justify-space-between">
                  <h6 class="text-h6 font-weight-medium">
                    Directors Details
                  </h6>
                  <VBtn @click="directorsCount++">
                    Add Director
                  </VBtn>
                </div>
              </VCol>
              <VRow
                v-for="n in directorsCount"
                :key="n"
              >
                <VCol
                  cols="12"
                  md="3"
                >
                  <AppTextField
                    v-model="directorsNames[n - 1]"
                    label="Director Name"
                    placeholder="Director Name"
                  />
                </VCol>
                <VCol
                  cols="12"
                  md="3"
                >
                  <AppTextField
                    v-model="directorsEmails[n - 1]"
                    label="Director Email"
                    placeholder="Director Email"
                  />
                </VCol>
                <VCol
                  cols="12"
                  md="3"
                >
                  <AppTextField
                    v-model="directorsPhoneNumbers[n - 1]"
                    label="Director Phone Number"
                    placeholder="Director Phone Number"
                  />
                </VCol>
                <VCol
                  cols="12"
                  md="3"
                >
                  <AppTextField
                    v-model="directorsIds[n - 1]"
                    label="Director ID"
                    placeholder="Director ID"
                  />
                </VCol>
                <VCol
                  cols="12"
                  md="3"
                >
                  <AppTextField
                    v-model="directorsNationalities[n - 1]"
                    label="Director Nationality"
                    placeholder="Director Nationality"
                  />
                </VCol>
                <VCol
                  cols="12"
                  md="3"
                >
                  <AppTextField
                    v-model="directorsShareholdings[n - 1]"
                    label="Director Shareholding"
                    placeholder="Director Shareholding"
                  />
                </VCol>
              </VRow>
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
            ref="refRefereesForm"
            @submit.prevent="validateRefereesForm"
          >
            <VRow>
              <VCol cols="12">
                <div class="d-flex justify-space-between">
                  <h6 class="text-h6 font-weight-medium">
                    Client References
                  </h6>
                  <VBtn @click="refereesCount++">
                    Add Reference
                  </VBtn>
                </div>
              </VCol>
              <VRow
                v-for="n in refereesCount"
                :key="n"
              >
                <VCol
                  cols="12"
                  md="3"
                >
                  <AppTextField
                    v-model="refereesCompaniesNames[n - 1]"
                    label="Company Name"
                    placeholder="Company Name"
                  />
                </VCol>
                <VCol
                  cols="12"
                  md="3"
                >
                  <AppTextField
                    v-model="refereesNames[n - 1]"
                    label="Contact Name"
                    placeholder="Contact Name"
                  />
                </VCol>
                <VCol
                  cols="12"
                  md="3"
                >
                  <AppTextField
                    v-model="refereesEmails[n - 1]"
                    label="Contact Email"
                    placeholder="Contact Email"
                  />
                </VCol>
                <VCol
                  cols="12"
                  md="3"
                >
                  <AppTextField
                    v-model="refereesPhoneNumbers[n - 1]"
                    label="Contact Phone Number"
                    placeholder="Contact Phone Number"
                  />
                </VCol>
                <VCol
                  cols="12"
                  md="3"
                >
                  <AppTextField
                    v-model="refereesDesignation[n - 1]"
                    label="Desgination"
                    placeholder="Desgination"
                  />
                </VCol>
                <VCol
                  cols="12"
                  md="3"
                >
                  <AppTextField
                    v-model="refereesYearsOfBusiness[n - 1]"
                    label="Years of Business"
                    placeholder="Years of Business"
                  />
                </VCol>
              </VRow>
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
            ref="refFinancialDetailsForm"
            @submit.prevent="validateFinancialDetailsForm"
          >
            <VRow>
              <VCol cols="12">
                <div class="d-flex justify-space-between">
                  <h6 class="text-h6 font-weight-medium">
                    Financial Details
                  </h6>
                </div>
              </VCol>
              <VRow
                v-for="n in accountsCount"
                :key="n"
              >
                <VCol
                  cols="12"
                  md="3"
                >
                  <AppTextField
                    v-model="bankNames[n - 1]"
                    label="Bank Name"
                    placeholder="Enter Bank Name"
                  />
                </VCol>
                <VCol
                  cols="12"
                  md="3"
                >
                  <AppTextField
                    v-model="bankBranches[n - 1]"
                    label="Bank Branch"
                    placeholder="Enter Bank Branch"
                  />
                </VCol>
                <VCol
                  cols="12"
                  md="3"
                >
                  <AppTextField
                    v-model="accountNames[n - 1]"
                    label="Bank Account Name"
                    placeholder="Enter Bank Account Name"
                  />
                </VCol>
                <VCol
                  cols="12"
                  md="3"
                >
                  <AppTextField
                    v-model="accountNumbers[n - 1]"
                    label="Bank Account Number"
                    placeholder="Enter Bank Account Number"
                  />
                </VCol>
                <VCol
                  cols="12"
                  md="3"
                >
                  <AppTextField
                    v-model="switftCodes[n - 1]"
                    label="SWIFT Code/BIC (if applicable)"
                    placeholder="Enter SWIFT Code (if applicable)"
                  />
                </VCol>
                <VCol
                  cols="12"
                  md="3"
                >
                  <AppTextField
                    v-model="ibans[n - 1]"
                    label="IBAN (if applicable)"
                    placeholder="Enter IBAN (if applicable)"
                  />
                </VCol>
                <VCol
                  cols="12"
                  md="3"
                >
                  <AppTextField
                    v-model="currencies[n - 1]"
                    label="Currency"
                    placeholder="Enter Currency"
                  />
                </VCol>
                <VCol
                  cols="12"
                  md="3"
                >
                  <AppTextField
                    v-model="tillNumbers[n - 1]"
                    label="Mpesa Paybill/Till Number (if applicable)"
                    placeholder="Mpesa Paybill/Till Number (if applicable)"
                  />
                </VCol>
              </VRow>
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
              </VCol>
              <!--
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
              -->
              <VCol cols="12">
                <h5 class="text-h4">
                  Required Documents for {{ selectedOption }}
                </h5>

                <VRow>
                  <VCol
                    v-for="(document, id) in requiredDocuments"
                    :key="id"
                    cols="12"
                    md="6"
                  >
                    <Document
                      :document="document.name"
                      @change="handleFileRemove"
                      @update:file-data="handleFileDataUpdate"
                    />
                  </VCol>
                </VRow>
              </VCol>
              <VCol
                v-if="currentFiles.length > 0"
                cols="12"
              >
                <h5 class="text-h5">
                  Uploaded files
                </h5>
                <VRow>
                  <VCol
                    v-for="(document, id) in currentFiles"
                    :key="id"
                    cols="12"
                    md="4"
                  >
                    <VBtn color="link">
                      <a
                        :href="`${backendUrl}/../storage/${document.path}`"
                        target="_blank"
                        rel="noopener noreferrer"
                      >
                        Preview {{ document.document_name }}
                      </a>
                    </VBtn>
                  </VCol>
                </VRow>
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
          <div class="">
            <h6 class="text-h4 font-weight-medium mb-4">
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
              <p class="mb-1">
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
              <h6 class="text-h4 font-weight-medium mb-2">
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
            <p class="mb-1">
              <strong>
                Plant:
              </strong>
              {{ setUpForm.plant }}
            </p>
            <p class="mb-1">
              <strong>
                Product:
              </strong>
              {{ setUpForm.product }}
            </p>
            <p class="mb-1">
              <strong>
                Industry
              </strong>
              {{ setUpForm.industry }}
            </p>

            <VDivider class="my-4" />

            <h6 class="text-h4 font-weight-medium mb-2">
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
              Directors
            </h6>

            <div
              v-for="(key) in directorsCount"
              :key="key"
              class="mb-4"
            >
              <div class="d-flex gap-4">
                <span>{{ key }}.</span>
                <span>Name: <strong>{{ directorsNames[key - 1] }}</strong></span>
                <span>Email: <strong>{{ directorsEmails[key - 1] }}</strong></span>
                <span>Phone Number: <strong>{{ directorsPhoneNumbers[key - 1] }}</strong></span>
                <span>ID No.: <strong>{{ directorsIds[key - 1] }}</strong></span>
                <span>Nationality: <strong>{{ directorsNationalities[key - 1] }}</strong></span>
                <span>Shareholding: <strong>{{ directorsShareholdings[key - 1] }}</strong></span>
              </div>
              <hr class="my-2">
            </div>

            <h6 class="text-base font-weight-medium mb-2">
              Financial Details
            </h6>

            <div
              v-for="(key) in accountsCount"
              :key="key"
              class="mb-4"
            >
              <div class="d-flex gap-4">
                <span>{{ key }}.</span>
                <span>Bank Name: <strong>{{ bankNames[key - 1] }}</strong></span>
                <span>Branch: <strong>{{ bankBranches[key - 1] }}</strong></span>
                <span>Account Name: <strong>{{ accountNames[key - 1] }}</strong></span>
                <span>Account Number: <strong>{{ accountNumbers[key - 1] }}</strong></span>
                <span>SWIFT Code/BIC: <strong>{{ switftCodes[key - 1] }}</strong></span>
                <span>IBAN: <strong>{{ ibans[key - 1] }}</strong></span>
                <span>Currency: <strong>{{ currencies[key - 1] }}</strong></span>
                <span>Mpesa Paybill/Till Number: <strong>{{ tillNumbers[key - 1] }}</strong></span>
              </div>
              <hr class="my-2">
            </div>

            <h6 class="text-base font-weight-medium mb-2">
              Client References
            </h6>

            <div
              v-for="(key) in refereesCount"
              :key="key"
              class="mb-4"
            >
              <div class="d-flex gap-4">
                <span>{{ key }}.</span>
                <span>Company Name: <strong>{{ refereesCompaniesNames[key - 1] }}</strong></span>
                <span>Name: <strong>{{ refereesNames[key - 1] }}</strong></span>
                <span>Email: <strong>{{ refereesEmails[key - 1] }}</strong></span>
                <span>Phone Number: <strong>{{ refereesPhoneNumbers[key - 1] }}</strong></span>
                <span>Designation: <strong>{{ refereesDesignation[key - 1] }}</strong></span>
                <span>Years Of Business: <strong>{{ refereesYearsOfBusiness[key - 1] }}</strong></span>
              </div>
              <hr class="my-2">
            </div>

            <h6 class="text-h4 font-weight-medium mb-2">
              Other Details
            </h6>
            <p class="mb-1">
              <strong>
                Company:
              </strong>
              {{ otherDetailsForm.company }}
            </p>
            <br>
            <h4 class="text-h5">
              Required Documents for {{ selectedOption }}
            </h4>
            <span
              v-for="document in requiredDocuments"
              :key="document.id"
              class="d-flex gap-1"
            >
              {{ document.name }}
              <span v-if="files.some(file => file.name === document.name)">
                <span>: </span>
                <VChip :color="files.some(file => file.name === document.name) ? 'success' : 'secondary'">
                  {{ files.some(file => file.name === document.name) ? 'Uploaded' : '' }}
                </VChip>
              </span>
            </span>
            <br>
            <h5
              v-if="currentFiles.length > 0"
              class="text-h5 my-2"
            >
              Previously Uploaded files
            </h5>
            <small
              v-if="currentFiles.length > 0"
              class="mb-2"
            >These files were uploaded by {{ owner }}</small>
            <template v-if="currentFiles.length > 0">
              <div
                v-for="(document, id) in currentFiles"
                :key="id"
                class="mb-8"
              >
                <span>
                  {{ document.document_name }}
                </span>
              </div>
            </template>
          </div>
          <span
            class="text-primary"
            @click="termsDialogVisible = true"
          >Read Terms and Conditions</span>
          <VCheckbox
            v-model="termsChecked"
            label="I agree to the terms and conditions and consent that the information provided is accurate."
          />
          <VDialog
            v-model="termsDialogVisible"
            persistent
            class="v-dialog-sm"
          >
            <DialogCloseBtn @click="termsDialogVisible = false" />

            <VCard>
              <VCardText>
                We declare that the information provided in this application is true, accurate and complete. We undertake to promptly notify BIDCO Africa Ltd. in writing of
                any subsequent changes to the information provided and understand that failure to do so may result in liability for fraudulent misrepresentation and any
                resulting consequences. We also arm that we are duly authorized to complete and sign this form in the capacity indicated below
              </VCardText>

              <VCardText class="d-flex justify-end gap-3 flex-wrap">
                <VBtn
                  color="secondary"
                  variant="tonal"
                  @click="termsDialogVisible = false"
                >
                  Close
                </VBtn>
              </VCardText>
            </VCard>
          </VDialog>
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
                :disabled="isProcessing || !termsChecked"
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
