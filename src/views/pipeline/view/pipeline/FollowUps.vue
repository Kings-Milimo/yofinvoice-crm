<script lang="ts" setup>
import socialLabel from '@images/icons/project-icons/social.png'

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
  id: number
  stage: string
  touchPoint: string
  description: string
  checked: string
  date: Date
  done: number
}

const { data: interactionData, execute: fetchInteraction } = await useApi<any>(createUrl('/get/UI/followup/meetings', {
  query: {
    id: route.params.id,
  },
}))

const dataFetched: Ref<InteractionType> = computed(() => interactionData.value)

fetchInteraction()

const resolveDoneVariant = (stat: string) => {
  if (stat === 'Done')
    return { color: 'success', text: 'Done' }

  return { color: 'error', text: 'Not Done' }
}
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
            :image="socialLabel"
            size="38"
          />
        </template>

        <VCardText class="d-flex flex-column">
          <span
            v-if="team.meta_data && team.meta_data.description"
            class="text-base"
          ><strong>Description: </strong>{{ team.meta_data.description }}</span>
          <span
            v-if="team.meta_data && team.meta_data.location"
            class="text-base"
          ><strong>Location: </strong>{{ team.meta_data.location }}</span>
        </VCardText>
        <VCardText>
          <div class="demo-space-x">
            <VChip
              :color="resolveDoneVariant(team.checked).color"
              class="font-weight-medium"
              size="small"
            >
              {{ resolveDoneVariant(team.checked).text }}
            </VChip>
          </div>
        </VCardText>
        <VCardText class="d-flex align-center">
          <div class="v-avatar-group" />

          <VSpacer />

          <div class="d-flex align-center gap-2" />
        </VCardText>
        <VCardText>
          <div class="d-flex align-center justify-space-between gap-2">
            <div>
              <strong>Start Date</strong>
              <VChip
                color="warning"
                label
                size="small"
              >
                {{ team.start_date }}
              </VChip>
            </div>
            <div>
              <strong>End Date</strong>
              <VChip
                color="info"
                label
                size="small"
              >
                {{ team.end_date }}
              </VChip>
            </div>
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
      <VCard title="No Data">
        <template #prepend>
          <VAvatar
            :image="socialLabel"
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
        <VCardText>
          <div class="demo-space-x">
            <VCheckbox
              color="success"
              false-value="Not Done"
              label="No Follow Up"
              readonly
              true-value="Done"
            />
          </div>
        </VCardText>
        <VCardText class="d-flex align-center">
          <div class="v-avatar-group" />

          <VSpacer />

          <div class="d-flex align-center gap-2" />
        </VCardText>
        <VCardText>
          <div class="d-flex align-center justify-space-between flex-wrap gap-2">
            <VChip
              color="success"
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
