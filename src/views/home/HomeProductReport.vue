<script setup lang="ts">
import { ref, watch } from 'vue'

const dateRange = ref('')

const {
  data: fetchedData,
  execute: fetchProducts,
} = await useApi<any>(createUrl('/get/UI/reports/conversion/analysis', {
  query: {
    date: dateRange,
  },
}))

const chartColors = {
  donut: {
    series1: '#1b64bf',
    series2: '#38df8b',
    series3: '#1ed7ed',
    series4: '#ff9966',
    series5: '#7EDDA9',
  },
}

const headingColor = 'rgba(var(--v-theme-on-background), var(--v-high-emphasis-opacity))'
const labelColor = 'rgba(var(--v-theme-on-background), var(--v-medium-emphasis-opacity))'

const deliveryExceptionsChartSeries = ref<number[]>([])
const deliveryExceptionsChartLabels = ref<string[]>([])

const deliveryExceptionsChartConfig = ref({
  labels: deliveryExceptionsChartLabels,
  colors: [
    chartColors.donut.series1,
    chartColors.donut.series2,
    chartColors.donut.series3,
    chartColors.donut.series4,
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
    show: true,
    position: 'bottom',
    offsetY: 10,
    markers: {
      width: 8,
      height: 8,
      offsetX: -3,
    },
    itemMargin: {
      horizontal: 15,
      vertical: 5,
    },
    fontSize: '13px',
    fontWeight: 400,
    labels: {
      colors: headingColor,
      useSeriesColors: false,
    },
  },
  tooltip: {
    theme: false,
  },
  grid: {
    padding: {
      top: 15,
    },
  },
  plotOptions: {
    pie: {
      donut: {
        size: '75%',
        labels: {
          show: true,
          value: {
            fontSize: '24px',
            color: headingColor,
            fontWeight: 500,
            offsetY: -20,
            formatter(val: string) {
              return `${Number.parseInt(val)}`
            },
          },
          name: { offsetY: 20 },
          total: {
            show: true,
            fontSize: '0.9375rem',
            fontWeight: 400,
            label: '',
            color: labelColor,
            formatter() {
              return ''
            },
          },
        },
      },
    },
  },
  responsive: [
    {
      breakpoint: 420,
      options: {
        chart: {
          height: 400,
        },
      },
    },
  ],
})

watch(fetchedData, newData => {
  if (newData) {
    deliveryExceptionsChartSeries.value = newData.map(item => Number(item.value))
    deliveryExceptionsChartLabels.value = newData.map(item => item.title)
  }
}, { immediate: true })
</script>

<template>
  <VCard>
    <VCardItem title="Pipeline Distribution" />
    <VCardText>
      <VueApexCharts
        type="donut"
        height="400"
        :options="deliveryExceptionsChartConfig"
        :series="deliveryExceptionsChartSeries"
      />
    </VCardText>
  </VCard>
</template>
