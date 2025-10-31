<script setup lang="ts">
interface stats {
  link: string
  title: string
  stats: number
  icon: string
  color: string
}

const formData = ref<stats[]>([])

const fetchSourceData = async () => {
  try {
    const response = await $api('/get/UI/report/pipeine/stages/counts')

    formData.value = response.data
  }
  catch (error) {
    console.error(error)
  }
}

onMounted(() => {
  fetchSourceData()
})
</script>

<template>
  <VCard title="Pipelines Count">
    <template #append>
      <RouterLink
        class="text-primary"
        :to="{ path: '/vendors/new' }"
      >
        Add New
      </RouterLink>
    </template>

    <VCardText>
      <div class="d-flex flex-wrap gap-2 justify-space-between">
        <div
          v-for="item in formData"
          :key="item.title"
        >
          <div class="d-flex align-center gap-4 mt-md-9 mt-0">
            <VAvatar
              :color="item.color"
              variant="tonal"
              rounded
              size="40"
            >
              <VIcon :icon="item.icon" />
            </VAvatar>

            <div class="d-flex flex-column">
              <h5 class="text-h5">
                {{ item.stats }}
              </h5>

              <RouterLink :to="`${item.link}`">
                <div class="text-sm">
                  {{ item.title }}
                </div>
              </RouterLink>
            </div>
          </div>
        </div>
      </div>
    </VCardText>
  </VCard>
</template>
