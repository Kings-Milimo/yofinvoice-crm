<script lang="ts" setup>
import { VDataTableServer } from 'vuetify/lib/labs/components.mjs'
import type { Opportunity } from '@/views/vendors/view'
import About from '@/views/vendors/view/About.vue'
import ActivityLogs from '@/views/vendors/view/ActivityLogs.vue'
import Documents from '@/views/vendors/view/Documents.vue'

definePage({
  meta: {
    navActiveLink: 'vendors-all-tab',
    key: 'tab',
    action: 'manage',
    subject: 'View Vendor Management',
  },
})

const isApproveDialogVisible = ref(false)
const isRejectedDialogVisible = ref(false)

const isProcessing = ref(false)

const router = useRoute('vendors-view-id')
const profileTabData = ref<Opportunity>()
const userID = ref(router.params.id)

const fetchAboutData = async () => {
  profileTabData.value = await $api(`/get/UI/pipeline/${userID.value}`).catch(err => console.log(err))
}

onMounted(() => {
  fetchAboutData()
})
watch(router, fetchAboutData, { immediate: true })

const rejectionReason = ref('')
const responseStatus = ref(0)
const responseMessage = ref('')

const isNotificationVisible = ref(false)

const approve = async (vendorId: number) => {
  isProcessing.value = true
  try {
    await $api('/vendors/status/update', {
      method: 'POST',
      body: {
        vendor_id: vendorId,
        status: 'approved',
      },
    })
      .then(async res => {
        responseStatus.value = 200
        responseMessage.value = 'Vendor Updated Successfully'
        isApproveDialogVisible.value = false
        await fetchAboutData()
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
    isProcessing.value = false
  }
}

const reject = async (vendorId: number) => {
  isProcessing.value = true
  try {
    await $api('/vendors/status/update', {
      method: 'POST',
      body: {
        vendor_id: vendorId,
        status: 'rejected',
        rejection_reason: rejectionReason.value,
      },
    })
      .then(async () => {
        responseStatus.value = 200
        responseMessage.value = 'Vendor Updated Successfully'
        rejectionReason.value = ''
        isRejectedDialogVisible.value = false
        await fetchAboutData()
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
    isProcessing.value = false
  }
}

const resendLink = async (vendorId: number) => {
  isProcessing.value = true
  try {
    await $api(`/vendors/${vendorId}/link/resend`, {
      method: 'GET',
    })
      .then(async res => {
        console.log(res)
        responseStatus.value = 200
        responseMessage.value = 'Link sent successfully'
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
  <div
    v-if="profileTabData"
    class="d-flex justify-space-between mb-2"
  >
    <div>
      <h4 class="text-h4">
        <strong>Stage</strong>: <span class="text-primary">{{ profileTabData.stage }}</span>
      </h4>
    </div>
    <div class="d-flex gap-1">
      <VBtn
        v-if="profileTabData.can_edit"
        color="warning"
        @click="$router.push(`/vendors/edit/${profileTabData.id}`)"
      >
        Edit
      </VBtn>
      <VBtn
        v-if="profileTabData.can_resend_link"
        color="link"
        :loading="isProcessing"
        @click="resendLink(profileTabData.id)"
      >
        Resend Form Link
      </VBtn>
      <VBtn
        v-if="profileTabData.user_can_approve"
        color="primary"
        @click="isApproveDialogVisible = true"
      >
        Approve
      </VBtn>
      <VDialog
        v-model="isApproveDialogVisible"
        persistent
        class="v-dialog-sm"
      >
        <!-- Dialog close btn -->
        <DialogCloseBtn @click="isApproveDialogVisible = false" />

        <!-- Dialog Content -->
        <VCard>
          <VCardText>
            Are you sure you want to approve this Vendor: {{ profileTabData.company ? profileTabData.company : profileTabData.name }}? <br>
          </VCardText>

          <VCardText class="d-flex justify-end gap-3 flex-wrap">
            <VBtn
              color="secondary"
              variant="tonal"
              @click="isApproveDialogVisible = false"
            >
              Cancel
            </VBtn>
            <VBtn
              color="success"
              @click="approve(profileTabData.id)"
            >
              Approve
            </VBtn>
          </VCardText>
        </VCard>
      </VDialog>
      <VBtn
        v-if="profileTabData.user_can_approve"
        color="error"
        @click="isRejectedDialogVisible = true"
      >
        Reject
      </VBtn>
      <VDialog
        v-model="isRejectedDialogVisible"
        persistent
        class="v-dialog-sm"
      >
        <!-- Dialog close btn -->
        <DialogCloseBtn @click="isRejectedDialogVisible = false" />

        <!-- Dialog Content -->
        <VCard>
          <VCardText>
            Are you sure you want to reject this Vendor: {{ profileTabData.company ? profileTabData.company : profileTabData.name }}? <br>
          </VCardText>
          <VCardText>
            <AppTextarea
              v-model="rejectionReason"
              label="Add Rejection Reason"
            />
          </VCardText>
          <VCardText class="d-flex justify-end gap-3 flex-wrap">
            <VBtn
              color="secondary"
              variant="tonal"
              @click="isRejectedDialogVisible = false"
            >
              Cancel
            </VBtn>
            <VBtn
              color="error"
              @click="reject(profileTabData.id)"
            >
              Reject
            </VBtn>
          </VCardText>
        </VCard>
      </VDialog>
    </div>
  </div>
  <VRow v-if="profileTabData">
    <VCol
      cols="12"
      md="12"
    >
      <About :data="profileTabData" />
    </VCol>

    <VCol
      cols="12"
      md="12"
    >
      <VCard
        v-if="profileTabData.directors.length > 0"
        class="mb-4"
      >
        <VCol cols="12">
          <h5 class="text-h5">
            Directors
          </h5>
        </VCol>
        <VCol cols="12">
          <VDataTableServer
            :headers="[
              { title: 'Name', key: 'name' },
              { title: 'Email', key: 'email' },
              { title: 'Phone Number', key: 'phone_number' },
              { title: 'ID No.', key: 'id_number' },
              { title: 'Nationality', key: 'nationality' },
              { title: 'Shareholdings', key: 'shareholding' },
            ]"
            :items="profileTabData.directors"
            :items-length="profileTabData.directors.length"
            class="text-no-wrap"
          />
        </VCol>
      </VCard>
      <VCard
        v-if="profileTabData.onboarding"
        class="mb-2"
      >
        <VCol cols="12">
          <h6 class="text-base font-weight-medium mb-2">
            Strategic Fit & Evaluation Criteria
          </h6>

          <div class="mb-4 d-flex gap-6">
            <div
              v-for="(data, key) in Object.keys(profileTabData.onboarding.strategic_fit_evaluation_criteria)"
              :key="key"
              class="d-flex gap-2"
            >
              <p class="">
                <strong>
                  {{ data }}:
                </strong>
              </p>
              <p>
                <span class="mx-2">Score:</span>
                <strong>
                  {{ Object.values(profileTabData.onboarding.strategic_fit_evaluation_criteria)[key] }}/5
                </strong>
              </p>
            </div>
          </div>
        </VCol>
      </VCard>
      <VCard
        v-if="profileTabData.onboarding"
        class="mb-2"
      >
        <VCol cols="12">
          <div>
            <h6 class="text-base font-weight-medium my-2">
              Relationship & Integrity Check
            </h6>
            <template
              v-for="(data, key) in Object.keys(profileTabData.onboarding.relationship_integrity_check)"
              :key="key"
            >
              <p class="mb-1">
                <strong>
                  {{ data }}
                </strong>
              </p>
              <p>
                {{ Object.values(profileTabData.onboarding.relationship_integrity_check)[key] }}
              </p>
            </template>
          </div>
        </VCol>
      </VCard>
      <VCard
        v-if="profileTabData.referees.length > 0"
        class="mb-4"
      >
        <VCol cols="12">
          <h5 class="text-h5">
            Client References
          </h5>
        </VCol>
        <VCol cols="12">
          <VDataTableServer
            :headers="[
              { title: 'Company Name', key: 'company_name' },
              { title: 'Name', key: 'name' },
              { title: 'Email', key: 'email' },
              { title: 'Phone Number', key: 'phone_number' },
              { title: 'Designation', key: 'designation' },
              { title: 'Years of Business', key: 'years_of_business' },
            ]"
            :items="profileTabData.referees"
            :items-length="profileTabData.referees.length"
            class="text-no-wrap"
          />
        </VCol>
      </VCard>
      <VRow>
        <VCol cols="12">
          <Documents :id="router.params.id" />
        </VCol>
      </VRow>
      <div class="mt-2">
        <ActivityLogs :id="router.params.id" />
      </div>
      <!--
        <VCard
        v-if="profileTabData.activity_logs.length > 0"
        class="mt-2"
        >
        <VCol
        cols="12"
        class="mt-2"
        >
        <h5 class="text-h5">
        Activity Logs
        </h5>
        </VCol>
        <VCol cols="12">
        <VDataTableServer
        :headers="[
        { title: 'Subject', key: 'subject_type' },
        { title: 'Description', key: 'description' },
        { title: 'Created At', key: 'created_at' },
        ]"
        :items="profileTabData.activity_logs"
        :items-length="profileTabData.activity_logs.length"
        class="text-no-wrap"
        >
        <template #item.created_at="{ item }">
        {{ new Date(item.created_at).toLocaleString('en-UK') }}
        </template>
        </VDataTableServer>
        </VCol>
        </VCard>
      -->
    </VCol>
  </VRow>
</template>
