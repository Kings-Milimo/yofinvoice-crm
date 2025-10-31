<script lang="ts" setup>
import { VDataTableServer } from 'vuetify/labs/VDataTable'
import { sourcingHeaders } from './index'
import { paginationMeta } from '@api-utils/paginationMeta'

const searchQuery = ref('')
const selectedStatus = ref()

const itemsPerPage = ref(10)
const page = ref(1)
const sortBy = ref()
const orderBy = ref()

const updateOptions = (options: any) => {
  page.value = options.page
  sortBy.value = options.sortBy[0]?.key
  orderBy.value = options.sortBy[0]?.order
}

const { data: productsData, execute: fetchProducts } = await useApi<any>(createUrl('/other/sourcing/channels',
  {
    query: {
      q: searchQuery,
      status: selectedStatus,
      page,
      itemsPerPage,
      sortBy,
      orderBy,
    },
  },
))

const products = computed(() => productsData.value.data)
const totalProduct = computed(() => productsData.value.total ?? 7)

fetchProducts()

const downloadCSV = async () => {
  try {
    const response = await $api('/other/sourcing/channels/export', {
      method: 'GET',
      responseType: 'arrayBuffer',
    })

    const blob = new Blob([response], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' })
    const fileURL = window.URL.createObjectURL(blob)
    const fileLink = document.createElement('a')

    fileLink.href = fileURL
    fileLink.setAttribute('download', 'Source_Analysis.xlsx')
    document.body.appendChild(fileLink)

    fileLink.click()
    document.body.removeChild(fileLink)
  }
  catch (error) {
    console.error('Error exporting data:', error)
  }
}
</script>

<template>
  <VCard class="mb-6 py-2">
    <div class="d-flex flex-wrap gap-4 mx-5">
      <VSpacer />
      <div class="d-flex gap-4 flex-wrap align-center">
        <AppSelect
          v-model="itemsPerPage"
          :items="[5, 10, 20, 25, 50]"
        />
        <!-- Export button -->
        <VBtn
          color="primary"
          style="text-size-adjust: auto; text-transform: none;"
          @click="downloadCSV"
        >
          <VIcon icon="tabler-download text-lg" />
        </VBtn>
      </div>
    </div>

    <VDivider class="mt-4" />

    <!-- Datatable -->
    <VDataTableServer
      v-model:items-per-page="itemsPerPage"
      v-model:page="page"
      :headers="sourcingHeaders"
      :items="products"
      :items-length="totalProduct"
      class="text-no-wrap"
      @update:options="updateOptions"
    >
      <template #item.contact_count="{ item }">
        <RouterLink to="/pipeline/contacts/Contacts">
          {{ item.contact_count }}
        </RouterLink>
      </template>

      <template #item.lead_count="{ item }">
        <RouterLink to="/pipeline/contacts/Leads">
          {{ item.lead_count }}
        </RouterLink>
      </template>

      <template #item.opportunity_count="{ item }">
        <RouterLink to="/pipeline/contacts/Opportunity">
          {{ item.opportunity_count }}
        </RouterLink>
      </template>

      <template #item.cold_count="{ item }">
        <RouterLink to="/pipeline/contacts/ColdLeads">
          {{ item.cold_count }}
        </RouterLink>
      </template>

      <template #item.reject_count="{ item }">
        <RouterLink to="/pipeline/contacts/Rejects">
          {{ item.reject_count }}
        </RouterLink>
      </template>

      <template #bottom>
        <VDivider />

        <div class="d-flex align-center justify-space-between flex-wrap gap-3 pa-5 pt-3">
          <p class="text-sm text-medium-emphasis mb-0">
            {{ paginationMeta({ page, itemsPerPage }, totalProduct) }}
          </p>

          <VPagination
            v-model="page"
            :length="Math.min(Math.ceil(totalProduct / itemsPerPage), 5)"
            :total-visible="$vuetify.display.xs ? 1 : Math.min(Math.ceil(totalProduct / itemsPerPage), 5)"
          />
        </div>
      </template>
    </VDataTableServer>
  </VCard>
</template>

<style lang="scss" scoped>
.product-widget {
  border-block-end: 1px solid rgba(var(--v-theme-on-surface), var(--v-border-opacity));
  padding-block-end: 1rem;
}
</style>
