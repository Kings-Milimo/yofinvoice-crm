<script lang="ts" setup>
import eventLabel from '@images/icons/project-icons/event.png'

definePage({
  meta: {
    navActiveLink: 'pipeline-leads-Leads',
    key: 'tab',
    action: 'manage',
    subject: 'View Lead',
  },
})

const route = useRoute()

interface InteractionType {
  id: string
  stage: string
  touchPoint: string
  description: string
  date: Date | null
  due_date: Date | null
}

const { data: interactionData, execute: fetchInteraction } = await useApi<any>(createUrl('/get/stored/interaction', {
  query: {
    id: route.params.id,
  },
}))

const dataFetched: Ref<InteractionType> = computed(() => interactionData.value)

fetchInteraction()
</script>

<template>
  <VRow v-if="dataFetched">
    <VCol
      v-for="team in dataFetched"
      :key="team.id"
      cols="12"
      lg="4"
      md="6"
    >
      <VCard :title="team.stage">
        <template #prepend>
          <VAvatar
            :image="eventLabel"
            size="38"
          />
        </template>

        <VCardText v-if="team.description">
          <span class="text-base">{{ team.description }}</span>
        </VCardText>
        <VCardText v-else>
          <span class="text-base text-warning">No Comments were added</span>
        </VCardText>
        <VCardText>
          <div class="d-flex align-center justify-space-between flex-wrap gap-2">
            <VChip
              color="success"
              label
              size="small"
            >
              {{ team.touchPoint }}
            </VChip>
          </div>
          <div class="d-flex align-center justify-space-between flex-wrap gap-2 mt-1">
            <VChip
              color="info"
              label
              size="small"
            >
              Created On: {{ team.date }}
            </VChip>
            <VChip
              v-if="team.due_date"
              color="warning"
              label
              size="small"
            >
              Due Date: {{ team.due_date }}
            </VChip>
          </div>
        </VCardText>
      </VCard>
    </VCol>
  </VRow>
  <VRow v-else>
    <VCol
      cols="12"
      lg="4"
      md="6"
    >
      <VCard title="No Interaction">
        <template #prepend>
          <VAvatar
            :image="eventLabel"
            size="38"
          />
        </template>

        <template #append>
          <div class="me-n3">
            <IconBtn>
              <VIcon
                class="text-disabled"
                icon="tabler-star"
                size="20"
              />
            </IconBtn>
          </div>
        </template>

        <VCardText>
          <span class="text-base" />
        </VCardText>

        <VCardText class="d-flex align-center">
          <div class="v-avatar-group" />

          <VSpacer />

          <div class="d-flex align-center gap-2" />
        </VCardText>
        <VCardText>
          <div class="d-flex align-center justify-space-between flex-wrap gap-2">
            <VChip
              color="error"
              label
              size="small"
            />
            <VChip
              color="info"
              label
              size="small"
            />
          </div>
        </VCardText>
      </VCard>
    </VCol>
  </VRow>
</template>
