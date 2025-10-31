<script lang="ts" setup>
const Contacts = defineAsyncComponent(() =>
  import('@/views/pipeline/Contacts/contacts.vue'),
)

const Corporate = defineAsyncComponent(() =>
  import('@/views/pipeline/Contacts/corporate.vue'),
)

const currentTab = ref('Contacts')

const tabComponentItems: Record<string, string> = {
  Contacts: 'Individuals',
  Corporate: 'Corporate',
}

const tabComponents: Component = {
  Corporate,
  Contacts,
}

const items = Object.keys(tabComponentItems)
</script>

<template>
  <div>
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
