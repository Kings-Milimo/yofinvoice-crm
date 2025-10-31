<script lang="ts" setup>
import StatisticsCards from '@/views/reports/StatisticsCards.vue'

const LeadReport = defineAsyncComponent(() =>
  import('@/views/reports/LeadReport.vue'),
)

const ProductReport = defineAsyncComponent(() =>
  import('@/views/reports/ProductReport.vue'),
)

const InteractionReport = defineAsyncComponent(() =>
  import('@/views/reports/InteractionReport.vue'),
)

const ClosedDeal = defineAsyncComponent(() =>
  import('@/views/reports/ClosedDeal.vue'),
)

const ConversionReport = defineAsyncComponent(() =>
  import('@/views/reports/ConversionReport.vue'),
)

const currentTab = ref('LeadReport')

const tabComponentItems: Record<string, string> = {
  LeadReport: 'Leads Reports',
  ProductReport: 'Product Reports',
  InteractionReport: 'Interaction Reports',
  ClosedDeal: 'Closed Deals',
  ConversionReport: 'Conversion Reports',
}

const tabComponents: Component = {
  LeadReport,
  InteractionReport,
  ProductReport,
  ClosedDeal,
  ConversionReport,
}

const items = Object.keys(tabComponentItems)
</script>

<template>
  <div>
    <!-- 👉 widgets -->
    <div class="mb-2">
      <StatisticsCards />
    </div>
    <!-- 👉 products -->
    <VCard>
      <VTabs v-model="currentTab">
        <VTab
          v-for="item in tabComponentItems"
          :key="item"
        >
          {{ item }}
        </VTab>
      </VTabs>

      <VCardText>
        <VWindow v-model="currentTab">
          <VWindowItem
            v-for="item in items"
            :key="item"
            :value="item"
          >
            <component :is="tabComponents[item]" />
          </VWindowItem>
        </VWindow>
      </VCardText>
    </VCard>
  </div>
</template>

<style lang="scss" scoped>
.product-widget {
  border-block-end: 1px solid rgba(var(--v-theme-on-surface), var(--v-border-opacity));
  padding-block-end: 1rem;
}
</style>
