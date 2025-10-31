<script lang="ts" setup>
import type { Opportunity } from './index'

interface Props {
  data: Opportunity
}

const props = defineProps<Props>()
const opportunity = toRef(props.data)
</script>

<template>
  <VCard class="">
    <VCardText>
      <VRow>
        <VCol
          cols="12"
          md="4"
        >
          <span class="font-weight-medium me-1">Vendor:</span>
          <span>{{ opportunity.company ? opportunity.company : opportunity.name }}</span>
        </VCol>
        <VCol
          cols="12"
          md="4"
        >
          <span class="font-weight-medium me-1">Plant:</span>
          <span>{{ opportunity.plant }}</span>
        </VCol>
        <VCol
          cols="12"
          md="4"
        >
          <span class="font-weight-medium me-1">Local/Import:</span>
          <span>{{ toTitleCase(opportunity.local_import) }}</span>
        </VCol>
        <VCol
          cols="12"
          md="4"
        >
          <span class="font-weight-medium me-1">Product/Service:</span>
          <span>{{ toTitleCase(opportunity.product) }}</span>
        </VCol>
        <VCol
          v-if="opportunity.onboarding"
          cols="12"
          md="4"
        >
          <span class="font-weight-medium me-1">Category:</span>
          <span>{{ toTitleCase(opportunity.onboarding.category.replaceAll('"', '')) }}</span>
        </VCol>
        <VCol
          v-if="opportunity.onboarding"
          cols="12"
          md="4"
        >
          <span class="font-weight-medium me-1">Region:</span>
          <span>{{ toTitleCase(opportunity.region.replaceAll('"', '')) }}</span>
        </VCol>
        <VCol
          v-if="opportunity.onboarding"
          cols="12"
          md="4"
        >
          <span class="font-weight-medium me-1">Years of Operation:</span>
          <span>{{ toTitleCase(opportunity.onboarding.years_of_operation) }}</span>
        </VCol>
        <VCol
          v-if="opportunity.onboarding"
          cols="12"
          md="4"
        >
          <span class="font-weight-medium me-1">Payment Terms:</span>
          <span>{{ toTitleCase(opportunity.onboarding.payment_terms) }} Days</span>
        </VCol>
        <VCol
          v-if="opportunity.country"
          cols="12"
          md="4"
        >
          <span class="font-weight-medium me-1">Country:</span>
          <span>{{ opportunity.country.replaceAll('"', '') }}</span>
        </VCol>
        <VCol
          cols="12"
          md="4"
        >
          <span class="font-weight-medium me-1">Region:</span>
          <span>{{ opportunity.region.replaceAll('"', '') }}</span>
        </VCol>
        <VCol
          cols="12"
          md="4"
        >
          <span class="font-weight-medium me-1">Branch:</span>
          <span>{{ opportunity.branch.replaceAll('"', '') }}</span>
        </VCol>
        <VCol
          cols="12"
          md="4"
        >
          <span class="font-weight-medium me-1">Contact Person's Name:</span>
          <span>{{ opportunity.point_of_contact }}</span>
        </VCol>
        <VCol
          cols="12"
          md="4"
        >
          <span class="font-weight-medium me-1">Contact Person's Email:</span>
          <span>{{ opportunity.email }}</span>
        </VCol>
        <VCol
          cols="12"
          md="4"
        >
          <span class="font-weight-medium me-1">Contact Person's Phone Number:</span>
          <span>{{ opportunity.phone_number }}</span>
        </VCol>
      </VRow>
    </VCardText>
  </VCard>
  <VCard
    v-if="opportunity.financial_details.length > 0"
    class="mt-2"
  >
    <VCol cols="12">
      <h5 class="text-h5">
        Financial Information
      </h5>
    </VCol>
    <VCardText>
      <VRow
        v-for="financial_details in opportunity.financial_details"
        :key="financial_details.id"
      >
        <VCol
          v-if="financial_details.bank_name"
          cols="12"
          md="4"
        >
          <span class="font-weight-medium me-1">Bank Name:</span>
          <span>{{ financial_details.bank_name }}</span>
        </VCol>
        <VCol
          v-if="financial_details.bank_branch"
          cols="12"
          md="4"
        >
          <span class="font-weight-medium me-1">Bank Branch:</span>
          <span>{{ financial_details.bank_branch }}</span>
        </VCol>
        <VCol
          v-if="financial_details.account_name"
          cols="12"
          md="4"
        >
          <span class="font-weight-medium me-1">Account Name:</span>
          <span>{{ financial_details.account_name }}</span>
        </VCol>
        <VCol
          v-if="financial_details.account_number"
          cols="12"
          md="4"
        >
          <span class="font-weight-medium me-1">Account Number:</span>
          <span>{{ financial_details.account_number }}</span>
        </VCol>
        <VCol
          v-if="financial_details.swift_code"
          cols="12"
          md="4"
        >
          <span class="font-weight-medium me-1">SWIFT Code:</span>
          <span>{{ financial_details.swift_code }}</span>
        </VCol>
        <VCol
          v-if="financial_details.iban"
          cols="12"
          md="4"
        >
          <span class="font-weight-medium me-1">IBAN:</span>
          <span>{{ financial_details.iban }}</span>
        </VCol>
        <VCol
          v-if="financial_details.till_number"
          cols="12"
          md="4"
        >
          <span class="font-weight-medium me-1">Mpesa Paybill/Till Number:</span>
          <span>{{ financial_details.till_number }}</span>
        </VCol>
      </VRow>
    </VCardText>
  </VCard>
  <!--
    <VCard class="mt-2">
    <VCardText>
    <VList>
    <VListItem>
    <VListItemTitle>
    <span class="font-weight-medium me-1">Priority:</span>
    <span>{{ toTitleCase(opportunity.priority) }}</span>
    </VListItemTitle>
    <VListItemTitle>
    <span class="font-weight-medium me-1">Status:</span>
    <span>{{ toTitleCase(opportunity.status) }}</span>
    </VListItemTitle>
    </VListItem>
    </VList>
    </VCardText>
    </VCard>
  -->
</template>

<style lang="scss" scoped>
.card-list {
  --v-card-list-gap: 16px;
}
</style>
