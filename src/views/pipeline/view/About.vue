<script lang="ts" setup>
import type { Opportunity } from './index'

interface Props {
  data: Opportunity
}

const props = defineProps<Props>()
const opportunity = toRef(props.data)
</script>

<template>
  <VCard class="mb-4">
    <VCardText>
      <h4 class="text-md text-decoration-underline">
        ABOUT
      </h4>

      <VList class="card-list text-medium-emphasis">
        <VListItem>
          <template #prepend>
            <VIcon
              class="me-2"
              icon="tabler-user"
              size="20"
            />
          </template>
          <VListItemTitle>
            <span class="font-weight-medium me-1">Name:</span>
            <span>{{ opportunity.name }}</span>
          </VListItemTitle>
          <VListItemTitle>
            <span class="font-weight-medium me-1">Branch:</span>
            <span>{{ opportunity.branch }}</span>
          </VListItemTitle>
          <VListItemTitle>
            <span class="font-weight-medium me-1">Department:</span>
            <span>{{ opportunity.department }}</span>
          </VListItemTitle>
          <VListItemTitle>
            <span class="font-weight-medium me-1">Interaction Type:</span>
            <span>{{ opportunity.interaction_type }}</span>
          </VListItemTitle>
          <VListItemTitle>
            <span class="font-weight-medium me-1">Gender Type:</span>
            <span>{{ opportunity.gender }}</span>
          </VListItemTitle>
        </VListItem>
      </VList>

      <p class="text-md text-decoration-underline my-2">
        CONTACTS
      </p>

      <VList class="card-list text-medium-emphasis">
        <VListItem>
          <template #prepend>
            <VIcon
              class="me-2"
              icon="tabler-mail"
              size="20"
            />
          </template>
          <VListItemTitle>
            <span class="font-weight-medium me-1">Email:</span>
            <span>{{ opportunity.email }}</span>
          </VListItemTitle>
          <VListItemTitle>
            <span class="font-weight-medium me-1">Phone Number:</span>
            <span>{{ opportunity.phone_number }}</span>
          </VListItemTitle>
          <VListItemTitle>
            <span class="font-weight-medium me-1">Priority:</span>
            <span>{{ opportunity.priority }}</span>
          </VListItemTitle>
        </VListItem>
      </VList>

      <br>

      <VList
        v-if="(opportunity.selected_products ?? []).length > 0"
        class="card-list text-medium-emphasis"
      >
        <VListItemTitle>
          <span class="font-weight-medium me-1">Product(s):</span>
        </VListItemTitle>
        <VListItem class="d-flex flex-wrap">
          <template
            v-for="(product, index) in opportunity.selected_products"
            :key="product.id"
          >
            <span
              v-if="product.product_type.name === 'Dealer Financing'"
              :class="index !== 0 ? 'mx-1' : ''"
            >{{ product.product_type.name }}
              <span v-if="index !== (opportunity.selected_products ?? []).length - 1">,</span>
            </span>
            <span
              v-if="product.product_code"
              :class="index !== 0 ? 'mx-1' : ''"
            >{{ product.product_code.name }}<span v-if="index !== (opportunity.selected_products ?? []).length - 1">,</span></span>
          </template>
        </VListItem>
      </VList>
    </VCardText>
  </VCard>

  <VCard>
    <VCardText>
      <p class="text-md text-decoration-underline">
        OVERVIEW
      </p>

      <VList class="card-list text-medium-emphasis">
        <VListItem>
          <template #prepend>
            <VIcon
              class="me-2"
              icon="tabler-eye"
              size="20"
            />
          </template>
          <VListItemTitle>
            <span class="font-weight-medium me-1">Region:</span>
            <span>{{ opportunity.region }}</span>
          </VListItemTitle>
          <VListItemTitle>
            <span class="font-weight-medium me-1">Source:</span>
            <span>{{ opportunity.source }}</span>
          </VListItemTitle>
          <VListItemTitle>
            <span class="font-weight-medium me-1">TAT:</span>
            <span>{{ opportunity.tatDays }}</span>
          </VListItemTitle>
          <VListItemTitle>
            <span class="font-weight-medium me-1">Very Next Step:</span>
            <span>{{ opportunity.very_next_step }}</span>
          </VListItemTitle>
        </VListItem>
      </VList>
    </VCardText>
  </VCard>
</template>

<style lang="scss" scoped>
.card-list {
  --v-card-list-gap: 16px;
}
</style>
