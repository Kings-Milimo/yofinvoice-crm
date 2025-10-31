<script lang="ts" setup>
import { toast } from 'vue3-toastify';
import 'vue3-toastify/dist/index.css';

definePage({
  meta: {
    navActiveLink: 'users-list',
    action: 'manage',
    subject: 'Add/Edit Users',
  },
})

const contactNumberValidator = (value: string) => {
  const regex = /^\+(\d{1,3})(\d{9,15})$/;
  if (!regex.test(value)) {
    return 'Please enter a valid phone number with the country code (e.g., +2547XXXXXXXX)';
  }
  return true;
}

const route = useRoute('users-view-id')

const numberedSteps = [
  {
    title: 'User Details',
    icon: 'tabler-building',
  },
]
const router = useRouter()
const currentStep = ref(0)
const selectedModule = ref<'Bank' | 'Company'>('Bank')
const selectedRoleType = ref<'Dealer' | 'Vendor' | 'Anchor'>('Dealer')

const resendLoginLink = ref(false)

interface DataInterface {
  user_id: string
  module: 'Bank' | 'Company'
  category: string
  role: string
  name: string
  email: string
  contactNumber: string
}

const { data: roleData, execute: fetchRoles } = await useApi<any>(createUrl('/get/UI/user/roles', {
  query: {
    roleType: selectedRoleType,
  },
}))

fetchRoles()

const { data: userData } = await useApi<any>(`/get/UI/user/roles/${route.params.id}`)

const defaultData = {
  module: '',
  category: '',
  role: userData.value?.role,
  user_id: route.params.id,
  name: userData.value?.name,
  email: userData.value?.email,
  contactNumber: userData.value?.phone_number,
}

const handleCheckboxChange = () => {
  resendLoginLink.value = !resendLoginLink.value
}

const formData = ref<DataInterface>(<DataInterface>structuredClone(defaultData))

const roles = computed(() => roleData.value)

const commonFields = [
  {
    key: 'name',
    show: true,
    type: 'text',
    model: 'name',
    label: 'Full Name',
    placeholder: 'Enter Full Name',
    rules: [requiredValidator],
  },
  {
    key: 'email',
    show: true,
    type: 'email',
    model: 'email',
    label: 'Email',
    placeholder: 'Enter Email',
    rules: [requiredValidator, emailValidator],
    readonly: true
  },
  {
    key: 'contactNumber',
    type: 'text',
    show: true,
    model: 'contactNumber',
    label: 'Contact No.',
    placeholder: '+2547XXXXXXXX',
    rules: [requiredValidator, contactNumberValidator],
  },
]

const formFields = [
  {
    key: 'typeOfModule',
    type: 'select',
    show: false,
    model: 'selectedModule',
    label: 'Module',
    placeholder: 'Module',
    items: ['Bank', 'Company'],
    rules: [requiredValidator],
  },
]

const crmFields = computed(() => [
  {
    key: 'roles',
    type: 'select',
    show: true,
    model: 'role',
    label: 'Roles',
    placeholder: 'Roles',
    items: roles.value,
    rules: [requiredValidator],
  },
])

watch(selectedModule, (newModule) => {
  formData.value.module = newModule
})

const isFlatSnackbarVisible = ref(false)

const dynamicFormFields = computed(() => {
  let fields = [...formFields]

  fields = fields.concat(crmFields.value)
  return fields.concat(commonFields)
})

const onSubmit = async () => {
  try {
    const res = await $api('/auth/UI/edit/user', {
      method: 'POST',
      body: {
        user_id: route.params.id,
        name: formData.value.name,
        email: formData.value.email,
        contactNumber: formData.value.contactNumber,
        role: userData.value?.role,
        resendLoginLink: resendLoginLink.value
      },
      onResponseError({ response }) {
        const errorMessage = response?.data?.message || 'An error occurred while updating the user';
        
        toast.error(errorMessage, {
          position: 'top-right',
          autoClose: 3000,
        });
      },
    });

    const { message } = res;
    if (message) {
      toast.success(message, {
        position: 'top-right',
        autoClose: 3000,
      });
      
      // Redirect to users list page
      await nextTick(() => {
        router.push('/configurations/Users'); 
      });
    }
  } catch (err) {
  }
};
</script>

<template>
  <div v-if="userData">
    <VSnackbar
      v-model="isFlatSnackbarVisible"
      color="success"
      location="top end"
      variant="flat"
    >
      User updated Successfully
    </VSnackbar>
    <VCard>
      <VRow>
        <VCol
          :class="$vuetify.display.smAndDown ? 'border-b' : 'border-e'"
          cols="12"
          md="4"
        >
          <VCardText>
            <!-- 👉 Stepper -->
            <AppStepper
              v-model:current-step="currentStep"
              :items="numberedSteps"
              class="stepper-icon-step-bg"
              direction="vertical"
              icon-size="24"
            />
          </VCardText>
        </VCol>
        <!-- 👉 stepper content -->
        <VCol
          cols="12"
          md="8"
        >
          <VCardText>
            <VForm>
              <VWindow
                v-model="currentStep"
                class="disable-tab-transition"
              >
                <VWindowItem>
                  <VRow>
                    <template
                      v-for="field in dynamicFormFields"
                      :key="field.key"
                    >
                      <template v-if="field.type === 'select' && field.key === 'roleTypes' && !field.show">
                        <VCol
                          cols="12"
                          md="6"
                        >
                          <AppSelect
                            v-model="selectedRoleType"
                            :items="field.items"
                            :label="field.label"
                            :placeholder="field.placeholder"
                            :rules="field.rules"
                          />
                        </VCol>
                      </template>
                      <template v-else-if="field.type === 'select' && field.show">
                        <VCol
                          cols="12"
                          md="6"
                        >
                          <AppSelect
                            v-model="formData[field.model]"
                            :items="field.items"
                            :label="field.label"
                            :placeholder="field.placeholder"
                            :rules="field.rules"
                          />
                        </VCol>
                      </template>
                      <template v-else-if="field.type === 'text'">
                        <VCol
                          cols="12"
                          md="6"
                        >
                          <AppTextField
                            v-model="formData[field.model]"
                            :label="field.label"
                            :placeholder="field.placeholder"
                            :readonly="field.readonly"
                            :rules="field.rules"
                          />
                        </VCol>
                      </template>
                      <template v-else-if="field.type === 'email'">
                        <VCol
                          cols="12"
                          md="6"
                        >
                          <AppTextField
                            v-model="formData[field.model]"
                            :label="field.label"
                            :placeholder="field.placeholder"
                            :readonly="field.readonly"
                            :rules="field.rules"
                          />
                        </VCol>
                      </template>
                    </template>
                  </VRow>
                  <VCheckbox
                    class="mt-2"
                    v-model="resendLoginLink"
                    label="Resend Login Link"
                    @click="handleCheckboxChange"
                  />
                </VWindowItem>
    
              </VWindow>

              <div class="d-flex flex-wrap gap-4 justify-sm-space-between justify-center mt-8">
                <VBtn
                  append-icon="tabler-check"
                  color="success"
                  @click="onSubmit"
                >
                  submit
                </VBtn>
              </div>
            </VForm>
          </VCardText>
        </VCol>
      </VRow>
    </VCard>
  </div>
</template>
