<script lang="ts" setup>
import Timeout from '../Timeout.vue'
import InternalReferrals from '@/views/source-analysis/InternalReferrals.vue'
import OtherSourcingChannel from '@/views/source-analysis/OtherSourcingChannel.vue'

definePage({
  meta: {
    action: 'view',
    subject: 'dashboard',
    authenticatedOnly: true,
  },
})

const cardIndex = ref(1)
</script>

<template>
  <Timeout />
  <div>
    <OtherSourcingChannel v-if="cardIndex === 1" />
    <InternalReferrals v-else-if="cardIndex === 2" />
  </div>
</template>
