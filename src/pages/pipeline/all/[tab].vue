<script setup lang="ts">
import CardWidgets from '@/views/pipeline/CardWidgets.vue'
import Closed from '@/views/pipeline/Closed.vue'
import ColdLeads from '@/views/pipeline/ColdLeads.vue'
import Contacts from '@/views/pipeline/Contacts.vue'
import Leads from '@/views/pipeline/Leads.vue'
import All from '@/views/pipeline/all.vue'
import Opportunity from '@/views/pipeline/Opportunity.vue'
import Rejects from '@/views/pipeline/Rejects.vue'
import Timeout from '@/pages/Timeout.vue'

definePage({
  meta: {
    navActiveLink: 'pipeline-all-All',
    key: 'tab',
    action: 'view',
    subject: 'dashboard',
    authenticatedOnly: true,
  },
})

const route = useRoute('pipeline-all-tab')

const activeTab = computed({
  get: () => route.params.tab,
  set: () => route.params.tab,
})

// tabs
const tabs = [
  { title: 'All', icon: 'tabler-user-check', tab: 'All' },
  { title: 'Contacts', icon: 'tabler-user-check', tab: 'Contacts' },
  { title: 'Leads', icon: 'tabler-users', tab: 'Leads' },
  { title: 'Opportunities', icon: 'tabler-layout-grid', tab: 'Opportunity' },
  { title: 'Cold', icon: 'tabler-coffee-off', tab: 'ColdLeads' },
  { title: 'Rejects', icon: 'tabler-flag-cancel', tab: 'Rejects' },
  { title: 'Closed', icon: 'tabler-link', tab: 'Closed' },
]
</script>

<template>
  <Timeout />
  <div>
    <CardWidgets />
  </div>

  <VTabs
    v-model="activeTab"
    class="v-tabs-pill"
  >
    <VTab
      v-for="item in tabs"
      :key="item.icon"
      :value="item.tab"
      :to="{ name: 'pipeline-all-tab', params: { tab: item.tab } }"
    >
      <VIcon
        size="20"
        start
        :icon="item.icon"
      />
      {{ item.title }}
    </VTab>
  </VTabs>

  <VWindow
    v-model="activeTab"
    class="mt-5 disable-tab-transition"
    :touch="false"
  >
    <VWindowItem value="All">
      <All />
    </VWindowItem>
    <!-- Profile -->
    <VWindowItem value="Contacts">
      <Contacts />
    </VWindowItem>

    <!-- Teams -->
    <VWindowItem value="Leads">
      <Leads />
    </VWindowItem>

    <!-- Projects -->
    <VWindowItem value="Opportunity">
      <Opportunity />
    </VWindowItem>

    <!-- Connections -->
    <VWindowItem value="ColdLeads">
      <ColdLeads />
    </VWindowItem>
    <VWindowItem value="Rejects">
      <Rejects />
    </VWindowItem>
    <VWindowItem value="Closed">
      <Closed />
    </VWindowItem>
  </VWindow>
</template>
