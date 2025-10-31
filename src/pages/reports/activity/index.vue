<script lang="ts" setup>
import { VDataTableServer } from 'vuetify/labs/VDataTable'
import { jsPDF } from 'jspdf'
import Timeout from '@/pages/Timeout.vue'
import { headers } from '@/views/reports'
import { paginationMeta } from '@api-utils/paginationMeta'
import 'jspdf-autotable'

definePage({
  meta: {
    action: 'manage',
    subject: 'View Activity Report',
    authenticatedOnly: true,
  },
})

interface User {
  id: string
  fullName: string
  avatar: string
}

const searchQuery = ref('')
const marker = ref(true)
const iconIndex = ref(0)
const selectedStatus = ref<string>()
const dateRange = ref<[string, string] | null>(null)
const selectedUser = ref<User | null>(null)
const selectedItems = ref<number[]>([])
const user = ref()
const date = ref()
const selectedRole = ref()
const selectedPlan = ref()
const itemsPerPage = ref(50)
const page = ref(1)
const sortBy = ref<string>()
const orderBy = ref<string>()

const { data: logsData, execute: fetchLogs } = await useApi<any>(createUrl('/get/UI/activities/report/data', {
  query: {
    q: searchQuery,
    status: selectedStatus,
    dateRange,
    user_id: user,
    date,
    plan: selectedPlan,
    role: selectedRole,
    itemsPerPage,
    page,
    sortBy,
    orderBy,
  },
}, {
  onResponse: ({ response }) => {
    if (response.status === 401)
      handleUnauthorized()
  },
}))

const updateOptions = (options: any) => {
  page.value = options.page
  itemsPerPage.value = options.itemsPerPage
  sortBy.value = options.sortBy[0]?.key
  orderBy.value = options.sortBy[0]?.order

  fetchLogs()
}

const toggleMarker = () => {
  marker.value = !marker.value
}

const clearMessage = () => {
  searchQuery.value = ''
}

const resetIcon = () => {
  iconIndex.value = 0
}

const sendMessage = () => {
  resetIcon()
  clearMessage()
  fetchLogs()
}

function handleUnauthorized() {
  window.location.href = '/login' // Replace with your actual login page URL
}

const logs = computed(() => logsData.value?.data || [])
const totalLogs = computed(() => logsData.value?.total || 0)

fetchLogs()

watch(searchQuery, () => {
  fetchLogs()
})

watch([selectedStatus, dateRange, selectedUser], () => {
  fetchLogs()
})

const exportToPDF = () => {
  const doc = new jsPDF()

  const logo = '/crm/logo.png'
  const logoWidth = 50
  const logoHeight = 12
  const pageWidth = doc.internal.pageSize.getWidth()

  doc.addImage(logo, 'PNG', (pageWidth - logoWidth) / 2, 5, logoWidth, logoHeight)

  const title = 'Activity Logs'
  const description = 'This document contains the activity logs from our application.'

  doc.setFont('times', 'bold')
  doc.setFontSize(13)
  doc.text(title, pageWidth / 2, 25, { align: 'center' })

  doc.setFont('times', 'normal')
  doc.setFontSize(12)
  doc.text(description, pageWidth / 2, 30, { align: 'center' })

  const columns = [
    { header: 'Section', dataKey: 'section' },
    { header: 'User', dataKey: 'user' },
    { header: 'Description', dataKey: 'description' },
    { header: 'IP Address', dataKey: 'ip_address' },
    { header: 'Created At', dataKey: 'created_at' },
  ]

  const rows = logs.value.map(log => ({
    section: log.section,
    user: log.user,
    description: log.description,
    ip_address: log.ip_address,
    created_at: log.created_at,
  }))

  doc.setFont('times', 'normal')
  doc.setFontSize(8)
  doc.setTextColor(30, 30, 30)

  doc.autoTable({
    columns,
    body: rows,
    theme: 'striped',
    margin: { top: 35 },
    columnStyles: {
      section: { cellWidth: 30 },
      user: { cellWidth: 25 },
      description: { cellWidth: 50 },
      ip_address: { cellWidth: 30 },
      created_at: { cellWidth: 30 },
    },
    didDrawCell: data => {
      doc.setFont('times', 'normal')
      doc.setFontSize(7)
      if (data.column.index % 2 === 0)
        doc.setFillColor(255, 255, 255)
      else
        doc.setFillColor(245, 245, 245)
    },
  })

  const pageCount = doc.internal.getNumberOfPages()
  for (let i = 1; i <= pageCount; i++) {
    doc.setPage(i)

    doc.setFont('times', 'normal')
    doc.setFontSize(10)
    doc.setTextColor(70)

    const footerText = `Yofinvoice. All Rights Reserved © ${new Date().getFullYear()}`

    doc.text(footerText, pageWidth / 2, doc.internal.pageSize.height - 10, { align: 'center' })

    doc.setFont('times', 'normal')
    doc.setFontSize(8)
    doc.text(`Page ${i} of ${pageCount}`, 190, doc.internal.pageSize.height - 10)
  }

  doc.save('activity-logs.pdf')
}

// Add beforeunload event listener to handle logout
window.addEventListener('beforeunload', async () => {
  await $api('/auth/UI/logouts', {
    method: 'POST',
  })
})
</script>

<template>
  <Timeout />
  <VCard
    title="Activity Logs"
    class="mb-6"
  >
    <div class="d-flex flex-wrap gap-4 mx-5">
      <div class="d-flex align-center">
        <AppTextField
          v-model="searchQuery"
          :append-inner-icon="marker ? 'tabler-search' : 'tabler-map-pin-off'"
          class="me-3"
          clear-icon="tabler-circle-x"
          clearable
          color="primary"
          placeholder="Search Activity"
          type="text"
          density="compact"
          style="inline-size: 200px;"
          @click:append-inner="toggleMarker"
          @click:append="sendMessage"
        />
      </div>
      <VSpacer />
      <div class="d-flex gap-4 flex-wrap align-center">
        <AppSelect
          v-model="itemsPerPage"
          :items="[5, 10, 15, 20, 25, 50, 100]"
          @change="fetchLogs"
        />
        <VBtn
          variant="tonal"
          color="primary"
          prepend-icon="tabler-download"
          @click="exportToPDF"
        >
          Export
        </VBtn>
      </div>
    </div>

    <VDivider class="mt-4" />

    <VDataTableServer
      v-model="selectedItems"
      v-model:items-per-page="itemsPerPage"
      v-model:page="page"
      :headers="headers"
      :items="logs"
      :items-length="totalLogs"
      class="text-no-wrap"
      show-select
      @update:options="updateOptions"
    >
      <template #item.url="{ item }">
        <span :style="{ color: `${$vuetify.theme.global.current.colors.success}` }">
          {{ item.url }}
        </span>
      </template>

      <template #bottom>
        <VDivider />
        <div class="d-flex align-center justify-sm-space-between justify-center flex-wrap gap-3 pa-5 pt-3">
          <p class="text-sm text-disabled mb-0">
            {{ paginationMeta({ page, itemsPerPage }, totalLogs) }}
          </p>
          <VPagination
            v-model="page"
            :length="Math.ceil(totalLogs / itemsPerPage)"
            :total-visible="$vuetify.display.xs ? 1 : Math.ceil(totalLogs / itemsPerPage)"
          />
        </div>
      </template>
    </VDataTableServer>
  </VCard>
</template>
