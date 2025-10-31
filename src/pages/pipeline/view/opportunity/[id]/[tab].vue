<script lang="ts" setup>
import { useRoute } from 'vue-router'
import { computed } from 'vue'
import AccountDetails from '@/views/pipeline/view/pipeline/AccountDetails.vue'
import FollowUps from '@/views/pipeline/view/pipeline/FollowUps.vue'
import PipelineInteraction from '@/views/pipeline/view/pipeline/PipelineInteraction.vue'

const route = useRoute()

const activeTab = computed({
  get: () => route.params.tab,
  set: value => route.params.tab = value,
})

const activeId = computed({
  get: () => route.params.id,
  set: value => route.params.id = value,
})

// tabs
const tabs = [
  { title: 'Account Details', icon: 'tabler-users', tab: 'account', id: activeId.value },
  { title: 'Interactions', icon: 'tabler-lock', tab: 'interactions', id: activeId.value },
  { title: 'Follow Ups', icon: 'tabler-bell', tab: 'followups', id: activeId.value },
]

</script>

<template>
  <div>
    <VTabs
      v-model="activeTab"
      class="v-tabs-pill"
    >
      <VTab
        v-for="item in tabs"
        :key="item.icon"
        :to="{ name: `pipeline-view-pipeline-id-tab`, params: { tab: item.tab, id: item.id } }"
        :value="item.tab"
      >
        <VIcon
          :icon="item.icon"
          size="20"
          start
        />
        {{ item.title }}
      </VTab>
    </VTabs>

    <VWindow
      v-model="activeTab"
      :touch="false"
      class="mt-6 disable-tab-transition"
    >
      <!-- Account -->
      <VWindowItem value="account">
        <AccountDetails v-model:id="activeId" />
      </VWindowItem>

      <!-- Interactions -->
      <VWindowItem value="interactions">
        <PipelineInteraction />
      </VWindowItem>

      <!-- Follow Ups -->
      <VWindowItem value="followups">
        <FollowUps v-model:id="activeId" />
      </VWindowItem>
    </VWindow>
  </div>
</template>
