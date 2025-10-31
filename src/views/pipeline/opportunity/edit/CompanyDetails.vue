<script lang="ts" setup>
import { ref } from 'vue'
import type { Company } from '../index'
import EditPipeline from '@/views/pipeline/opportunity/EditPipeline.vue'

const props = defineProps<Props>()

interface Props {
  companyDetail: Company
}

const isEditPipeline = ref(false)
const associationPipeline = ref<number>(props.companyDetail.id)
</script>

<template>
  <VRow>
    <!-- SECTION Customer Details -->
    <VCard class="text-high-emphasis text-center">
      <EditPipeline
        v-if="isEditPipeline && associationPipeline > 0"
        v-model:isDialogVisible="isEditPipeline"
        v-model:pipeline="associationPipeline"
      />
    </VCard>
    <VCol cols="12">
      <VCard v-if="props.companyDetail">
        <VCardText class="text-center pt-15">
          <!-- 👉 Avatar -->
          <VAvatar
            :color="!props.companyDetail.username ? 'primary' : undefined"
            :size="100"
            :variant="!props.companyDetail.avatar ? 'tonal' : undefined"
            rounded
          >
            <VImg
              v-if="props.companyDetail.avatar"
              :src="props.companyDetail.avatar"
            />
            <span
              v-else
              class="text-5xl font-weight-medium"
            >
              {{ avatarText(props.companyDetail.username) }}
            </span>
          </VAvatar>

          <!-- 👉 Customer fullName -->
          <h4 class="text-h4  mt-4">
            {{ props.companyDetail.company }}
          </h4>
          <span class="text-sm">Customer ID #{{ props.companyDetail.id }}</span>
        </VCardText>

        <!-- 👉 Customer Details -->
        <VCardText>
          <VDivider class="my-4" />
          <div class="text-disabled text-uppercase text-sm">
            Details
          </div>

          <VList class="card-list mt-2">
            <VListItem>
              <div class="text-body-1">
                <span class="font-weight-medium me-2">Username:</span>
                <span>
                  {{ props.companyDetail.username }}
                </span>
              </div>
            </VListItem>

            <VListItem>
              <div class="text-body-1">
                <span class="font-weight-medium me-2">Email:</span>
                <span>
                  {{ props.companyDetail.email }}
                </span>
              </div>
            </VListItem>

            <VListItem>
              <div class="text-body-1">
                <span class="font-weight-medium me-2">Status:</span>
                <VChip
                  color="success"
                  label
                >
                  {{ props.companyDetail.status }}
                </VChip>
              </div>
            </VListItem>

            <VListItem>
              <div class="text-body-1">
                <span class="font-weight-medium me-2">Contact:</span>
                <span>
                  {{ props.companyDetail.contact }}
                </span>
              </div>
            </VListItem>

            <VListItem>
              <div class="text-body-1">
                <span class="font-weight-medium me-2">County:</span>
                <span>
                  {{ props.companyDetail.county }}
                </span>
              </div>
            </VListItem>
          </VList>
        </VCardText>
        <VBtn @click="isEditPipeline = !isEditPipeline">
          Edit
        </VBtn>
      </VCard>
    </VCol>
  </VRow>
</template>

<style lang="scss" scoped>
.card-list {
  --v-card-list-gap: 0.75rem;
}

.current-plan {
  background: linear-gradient(45deg, rgb(var(--v-theme-primary)) 0%, #9E95F5 100%);
  color: #fff;
}
</style>
