<script lang="ts" setup>
import { VDataTableServer } from 'vuetify/labs/VDataTable'
import { paginationMeta } from '@/plugins/fake-api/utils/paginationMeta'

interface Props {
  id: string
}

const props = defineProps<Props>()

const itemsPerPage = ref(20)
const page = ref(1)

const queryParams = computed(() => ({
  page: page.value,
  itemsPerPage: itemsPerPage.value,
}))

const { data: logs, execute: fetchLogs } = await useApi<any>(
  createUrl(`/get/UI/pipeline/${props.id}/logs`, { query: queryParams.value }),
)

const logsData = computed(() => logs.value.data)
const totalLogs = computed(() => logs.value.total)

const updateOptions = (options: any) => {
  page.value = options.page
}

watch(queryParams, fetchLogs, { immediate: true })

fetchLogs()
</script>

<template>
  <VCard>
    <VCardItem>
      <VCardTitle>Vendor Logs</VCardTitle>
    </VCardItem>
    <VCardText>
      <div class="d-flex flex-wrap gap-4">
        <!--
          <div class="d-flex justify-space-between">
          <div />
          <VSpacer />
          <div class="d-flex gap-1 flex-wrap align-center">
          <AppSelect
          v-model="itemsPerPage"
          :items="[5, 10, 20, 25, 50]"
          />
          </div>
          </div>
        -->
        <VDataTableServer
          v-model:items-per-page="itemsPerPage"
          v-model:page="page"
          :headers="[
            { title: 'Subject', key: 'subject_type' },
            { title: 'Description', key: 'description' },
            { title: 'Created At', key: 'created_at' },
          ]"
          :items="logsData"
          :items-length="totalLogs"
          class="text-no-wrap"
          item-key="id"
          @update:options="updateOptions"
        >
          <template #item.created_at="{ item }">
            {{ new Date(item.created_at).toLocaleString('en-UK') }}
          </template>
          <template #bottom>
            <VDivider />
            <div class="d-flex align-center justify-space-between flex-wrap gap-3 pa-5 pt-3">
              <p class="text-sm text-medium-emphasis mb-0">
                {{ paginationMeta({ page, itemsPerPage }, totalLogs) }}
              </p>
              <VPagination
                v-model="page"
                :length="Math.ceil(totalLogs / itemsPerPage)"
                :total-visible="$vuetify.display.xs ? 1 : Math.min(Math.ceil(totalLogs / itemsPerPage), 5)"
                active-color="primary"
                next-icon="tabler-caret-right"
                prev-icon="tabler-caret-left"
              />
            </div>
          </template>
        </VDataTableServer>
      </div>
    </VCardText>
  </VCard>
</template>
