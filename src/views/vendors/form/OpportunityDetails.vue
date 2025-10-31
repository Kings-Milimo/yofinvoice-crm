<script lang="ts" setup>
import { debounce } from 'lodash'
import { computed } from 'vue'
import { VForm } from 'vuetify/components/VForm'
import type { Account, Address, OtherDetails, SetUp } from './index'
import { Counties } from './index'
import type { User } from '@core/types'
import Document from '@/views/documents/Document.vue'

const isProcessing = ref<boolean>(false)
const emailExists = ref<boolean>(false)
const directorsCount = ref<number>(0)
const accountsCount = ref<number>(1)

interface FileData {
  file: File
  url: string
  name?: string
}

const files = ref<FileData[]>([])
const idNumber = ref('')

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
const refDirectorsDetailsForm = ref<VForm>()
const refFinancialDetailsForm = ref<VForm>()

const requiredDocuments = ref([])

const directorsNames = ref([])
const directorsEmails = ref([])
const directorsPhoneNumbers = ref([])
const directorsIds = ref([])
const directorsNationalities = ref([])
const directorsShareholdings = ref([])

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
  status: 'Hot',
  priority: 'High',
  source: 'Email',
  associated_user: userName.value,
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

const responseStatus = ref<number>()
const responseMessage = ref<string>('')
const selectedOption = ref('')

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
  formData.append('contact_person_id', idNumber.value)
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

  formData.append('bank_names', JSON.stringify(bankNames.value))
  formData.append('branches', JSON.stringify(bankBranches.value))
  formData.append('account_names', JSON.stringify(accountNames.value))
  formData.append('account_numbers', JSON.stringify(accountNumbers.value))
  formData.append('swift_codes', JSON.stringify(switftCodes.value))
  formData.append('iban', JSON.stringify(ibans.value))
  formData.append('currencies', JSON.stringify(currencies.value))
  formData.append('till_numbers', JSON.stringify(tillNumbers.value))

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
    key: 'whatsappNumber',
    type: 'text',
    model: 'whatsappNumber',
    label: 'Corporate WhatsApp Phone Number',
    placeholder: '+2547XXXXXXXXX',
    rules: [phoneNumberValidator],
  },
  {
    key: 'phoneNumber',
    type: 'text',
    model: 'phone_number',
    label: 'Corporate Phone Number',
    placeholder: '+2547XXXXXXXX',
    rules: [phoneNumberValidator],
  },
  {
    key: 'firstName',
    type: 'text',
    model: 'firstName',
    label: 'Contact First Name',
    placeholder: 'Enter Name',
  },
  {
    key: 'lastName',
    type: 'text',
    model: 'lastName',
    label: 'Contact Last Name',
    placeholder: 'Enter Name',
  },
  {
    key: 'phoneNumber',
    type: 'text',
    model: 'contact_phone_number',
    label: 'Contact Phone Number',
    placeholder: '+2547XXXXXXXXX',
    rules: [phoneNumberValidator],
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
  },
  {
    key: 'department',
    type: 'text',
    model: 'department',
    label: 'Department',
    placeholder: 'ICT',
  },
])

const contactFields = computed(() => [
  {
    key: 'firstName',
    type: 'text',
    model: 'firstName',
    label: 'First Name',
    placeholder: 'Enter Name',
    condition: true,
  },
  {
    key: 'lastName',
    type: 'text',
    model: 'lastName',
    label: 'Last Name',
    placeholder: 'Enter Name',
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
  },
  {
    key: 'whatsappNumber',
    type: 'text',
    model: 'whatsappNumber',
    label: 'WhatsApp Phone Number',
    placeholder: '+2547XXXXXXXXXX',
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

onMounted(async () => {
  await $api('/get/countries')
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
})

const isDialogVisible = ref(false)
const isLinkGenerated = ref(false)

watch(isDialogVisible, value => {
  if (!value)
    return

  setTimeout(() => {
    isDialogVisible.value = false
    isLinkGenerated.value = true
  }, 4000)
})

watch(selectedOption, async (selectedDocumentOption: string) => {
  // Fetch Required Documents Based on selected option
  requiredDocuments.value = []
  files.value = []
  requiredDocuments.value = await $api(`/documents-configuration?section=${selectedDocumentOption}`)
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

const addDirector = () => {
  directorsCount.value++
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
                  placeholder="Select Vendor Type"
                  return-object
                  single-line
                  :rules="[requiredValidator]"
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
                  <template v-if="field.type === 'text' && field.key !== whatsappNumber">
                    <AppTextField
                      v-model="accountForm[field.model]"
                      :label="field.label"
                      :placeholder="field.placeholder"
                      :rules="field.rules"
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
                  label="Product"
                  placeholder="Product"
                  :loading="isLoadingProducts"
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
                />
              </VCol>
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
                  :loading="isLoadingIndustries"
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
                  chips
                  closable-chips
                  label="Region"
                />
                <AppTextField
                  id="region-text-input"
                  v-model="addressForm.region"
                  class="d-none"
                  :placeholder="addressForm.country"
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
                  <VBtn @click="addDirector">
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
                <h5>Required Documents for {{ selectedOption }}</h5>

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
              <p class="mb-1">
                <strong>
                  Last Name:
                </strong>
                {{ accountForm.firstName }}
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
                Status:
              </strong>
              {{ setUpForm.status }}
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
