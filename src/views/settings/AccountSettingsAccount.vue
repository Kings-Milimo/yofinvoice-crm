<script lang="ts" setup>
import avatar1 from '@images/avatars/avatar-14.png'
import { QuillEditor } from '@vueup/vue-quill'
import '@vueup/vue-quill/dist/vue-quill.snow.css'
import { toast } from 'vue3-toastify'
import 'vue3-toastify/dist/index.css'

const body = ref('')

const accountData = ref({
  avatarImg: avatar1,
  name: '',
  email: '',
  phone: '',
  signature: '',
})

const createEditor = ref(null)

const refInputEl = ref<HTMLElement>()

const changeDescription = () => {
  body.value = createEditor.value.getHTML().toString()
}

const userData = async () => {
  await $api('user')
    .then(res => {
      accountData.value.name = res.name
      accountData.value.email = res.email
      accountData.value.phone = res.phone_number
      accountData.value.signature = res.email_configuration?.signature
      body.value = res.email_configuration?.signature
      res.avatar ? accountData.value.avatarImg = res.avatar : accountData.value.avatarImg = avatar1
    })
}

userData()

// changeAvatar function
const changeAvatar = (file: Event) => {
  const fileReader = new FileReader()
  const { files } = file.target as HTMLInputElement

  if (files && files.length) {
    fileReader.readAsDataURL(files[0])
    fileReader.onload = () => {
      if (typeof fileReader.result === 'string')
        accountData.value.avatarImg = fileReader.result
    }

    const formData = new FormData()

    formData.append('name', accountData.value.name)
    formData.append('email', accountData.value.email)
    formData.append('phone_number', accountData.value.phone)
    formData.append('signature', body.value)
    formData.append('avatar', files[0])

    $api('/UI/user/update', {
      method: 'POST',
      body: formData,
    })
      .then(() => {
        toast.success('Data Updated Successfully')
        userData()
      })
      .catch(err => {
        console.log(err.response.data.message)
      })
  }
}

const updateData = async () => {
  try {
    await $api('/UI/user/update', {
      method: 'POST',
      body: {
        name: accountData.value.name,
        email: accountData.value.email,
        phone_number: accountData.value.phone,
        signature: body.value,
      },
    })
      .then(() => {
        toast.success('Data Updated Successfully')
        userData()
      })
      .catch(err => {
        console.log('err', err.response.data)
        toast.error(err.data.message)
      })
  }
  catch (err) {
    console.log(err)
  }
}
</script>

<template>
  <VRow>
    <VCol cols="12">
      <VCard title="Profile Details">
        <VCardText class="d-flex">
          <!-- 👉 Avatar -->
          <VAvatar
            rounded
            size="100"
            class="me-6"
            :image="accountData.avatarImg"
          />

          <!-- 👉 Upload Photo -->
          <form class="d-flex flex-column justify-center gap-4">
            <div class="d-flex flex-wrap gap-2">
              <VBtn
                color="primary"
                @click="refInputEl?.click()"
              >
                <VIcon
                  icon="tabler-cloud-upload"
                  class="d-sm-none"
                />
                <span class="d-none d-sm-block">Upload new photo</span>
              </VBtn>

              <input
                ref="refInputEl"
                type="file"
                name="file"
                accept=".jpeg,.png,.jpg,GIF"
                hidden
                @input="changeAvatar"
              >
            </div>

            <p class="text-body-1 mb-0">
              Allowed JPG, GIF or PNG. Max size of 800K
            </p>
          </form>
        </VCardText>

        <VDivider />

        <VCardText class="pt-2">
          <!-- 👉 Form -->
          <VForm
            class="mt-6"
            @submit.prevent="updateData"
          >
            <VRow>
              <!-- 👉 First Name -->
              <VCol
                md="6"
                cols="12"
              >
                <AppTextField
                  v-model="accountData.name"
                  placeholder="John"
                  label="First Name"
                />
              </VCol>

              <!-- 👉 Email -->
              <VCol
                cols="12"
                md="6"
              >
                <AppTextField
                  v-model="accountData.email"
                  label="E-mail"
                  placeholder="johndoe@gmail.com"
                  type="email"
                  disabled
                />
              </VCol>

              <!-- 👉 Phone -->
              <VCol
                cols="12"
                md="6"
              >
                <AppTextField
                  v-model="accountData.phone"
                  label="Phone Number"
                  placeholder="07000000"
                />
              </VCol>

              <VCol
                cols="12"
                md="12"
              >
                <Label for="Email Configurations">
                  Email Signature
                </Label>
                <QuillEditor
                  ref="createEditor"
                  theme="snow"
                  @editor-change="changeDescription"
                />
              </VCol>

              <VCol
                cols="12"
                class="d-flex flex-wrap gap-4 mt-14"
              >
                <VBtn type="submit">
                  Save changes
                </VBtn>
              </VCol>
            </VRow>
          </VForm>
        </VCardText>
      </VCard>
    </VCol>
  </VRow>
</template>
