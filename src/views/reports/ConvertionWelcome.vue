<script lang="ts" setup>
interface WidgetDataItem {
  id: number
  icon: string
  color: string
  average_time: number
  value: string
  isHover: boolean
}

interface ConversionAnalysis {
  average_time: number
  type: string
}

const widgetData: Ref<WidgetDataItem[]> = ref([])

const { data: productsData, execute: fetchProducts } = await useApi<any>(createUrl('/get/UI/report/widget/convertion/data'))

fetchProducts()

const { data: analysisData, execute: fetchAnalysisData } = await useApi<ConversionAnalysis>(createUrl('/get/UI/pipelines/wedget/convertion/analysis/data'))

const averageTime = computed(() => analysisData.value?.average_time || 0)
const timeType = computed(() => analysisData.value?.type || '')

watchEffect(() => {
  if (productsData.value)
    widgetData.value = productsData.value
})
fetchAnalysisData()

const donutChartColors = {
  donut: {
    series1: '#1b64bf',
    series2: '#2ceacc',
    series3: '#98c2e0',
    series4: '#53D28C',
    series5: '#7EDDA9',
  },
}

const timeSpendingChartConfig = {
  chart: {
    height: 157,
    width: 130,
    parentHeightOffset: 0,
    type: 'donut',
  },
  labels: ['Average Time'],
  colors: [
    donutChartColors.donut.series1,
  ],
  stroke: {
    width: 0,
  },
  dataLabels: {
    enabled: false,
    formatter(val: string) {
      return `${Number.parseInt(val)}%`
    },
  },
  legend: {
    show: false,
  },
  tooltip: {
    theme: false,
  },
  grid: {
    padding: {
      top: 0,
    },
  },
  plotOptions: {
    pie: {
      donut: {
        size: '75%',
        labels: {
          show: true,
          value: {
            fontSize: '1.5rem',
            color: 'rgba(var(--v-theme-on-background), var(--v-high-emphasis-opacity))',
            fontWeight: 500,
            offsetY: -15,
            formatter(val: string) {
              return `${Number.parseInt(val)} ${timeType.value}`
            },
          },
          name: {
            offsetY: 20,
          },
          total: {
            show: true,
            fontSize: '.7rem',
            label: 'Average',
            color: 'rgba(var(--v-theme-on-background), var(--v-disabled-opacity))',
            formatter() {
              return `${averageTime.value}`
            },
          },
        },
      },
    },
  },
}

const icons = ref({
  Contact: 'tabler-check',
  Lead: 'tabler-checkbox',
  Opportunity: 'tabler-checks',
})
</script>

<template>
  <VRow class="py-6">
    <!-- 👉 Welcome -->
    <VCol
      :class="$vuetify.display.mdAndUp ? 'border-e' : 'border-b'"
      cols="12"
      md="8"
    >
      <div class="pe-3">
        <h3 class="text-h4 text-high-emphasis mb-4">
          Conversion Analysis
        </h3>

        <div class="d-flex justify-space-between flex-wrap gap-4 flex-column flex-md-row">
          <div
            v-for="(data, index) in productsData"
            :key="data.average_time"
          >
            <div class="d-flex">
              <VAvatar
                :color="data.color"
                class="text-primary me-4"
                rounded
                size="54"
                variant="tonal"
              >
                <VIcon
                  :icon="icons[index]"
                  size="38"
                />
              </VAvatar>
              <div>
                <span class="text-base">{{ data.initial_stage }} <VIcon icon="tabler-arrow-right" /> {{ data.new_stage }} </span>
                <h4
                  :class="`text-${data.color}`"
                  class="text-h4 font-weight-medium"
                >
                  {{ data.average_time }}   {{ data.type }}
                </h4>
              </div>
            </div>
          </div>
        </div>
      </div>
    </VCol>
    <VCol
      cols="12"
      md="4"
    >
      <div class="d-flex justify-space-between align-center">
        <div class="d-flex flex-column ps-3">
          <h5 class="text-h5 text-high-emphasis mb-2 text-no-wrap">
            Overall Average Time
          </h5>
          <span class="mb-7"> Report</span>
          <div class="text-h3 mb-2">
            {{ averageTime }}
          </div>
          <div>
            <VChip
              color="primary"
              label
            >
              {{ timeType }}
            </VChip>
          </div>
        </div>
        <div>
          <VueApexCharts
            :options="timeSpendingChartConfig"
            :series="[averageTime]"
            height="150"
            type="donut"
            width="150"
          />
        </div>
      </div>
    </VCol>
  </VRow>
</template>
