<script setup lang="ts">
import Timeout from '@/pages/Timeout.vue'
import All from '@/views/vendors/all.vue'
import CardWidgets from '@/views/vendors/CardWidgets.vue'
import Closed from '@/views/vendors/Closed.vue'
import Directors from '@/views/vendors/Directors.vue'
import Finance from '@/views/vendors/Finance.vue'
import Legal from '@/views/vendors/Legal.vue'
import Procurement from '@/views/vendors/Procurement.vue'
import Purchase from '@/views/vendors/Purchase.vue'
import Rejects from '@/views/vendors/Rejects.vue'

definePage({
  meta: {
    navActiveLink: 'vendors-directors-tab',
    key: 'tab',
    action: 'manage',
    subject: 'View Directors',
    authenticatedOnly: true,
  },
})

const route = useRoute('vendors-directors-tab')

const activeTab = computed({
  get: () => route.params.tab,
  set: () => route.params.tab,
})

// tabs
const tabs = [
  { title: 'All', icon: 'tabler-user-check', tab: 'All' },
  { title: 'Initiator', icon: 'tabler-user-check', tab: 'Purchase' },
  { title: 'Procurement', icon: 'tabler-users', tab: 'Procurement' },
  { title: 'Legal', icon: 'tabler-layout-grid', tab: 'Legal' },
  { title: 'Finance', icon: 'tabler-coffee-off', tab: 'Finance' },
  { title: 'Directors', icon: 'tabler-coffee-off', tab: 'Directors' },
  { title: 'Rejected', icon: 'tabler-flag-cancel', tab: 'Rejects' },
  { title: 'Vendor Master List', icon: 'tabler-link', tab: 'Closed' },
]
</script>

<template>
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
      :to="{ name: 'vendors-directors-tab', params: { tab: item.tab } }"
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
    <VWindowItem value="Purchase">
      <Purchase />
    </VWindowItem>

    <!-- Teams -->
    <VWindowItem value="Procurement">
      <Procurement />
    </VWindowItem>

    <!-- Projects -->
    <VWindowItem value="Finance">
      <Finance />
    </VWindowItem>

    <VWindowItem value="Legal">
      <Legal />
    </VWindowItem>

    <!-- Connections -->
    <VWindowItem value="Directors">
      <Directors />
    </VWindowItem>

    <VWindowItem value="Rejects">
      <Rejects />
    </VWindowItem>

    <VWindowItem value="Closed">
      <Closed />
    </VWindowItem>
  </VWindow>
</template>
