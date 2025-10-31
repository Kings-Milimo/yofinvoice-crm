<script setup lang="ts">
import { computed, ref, watchEffect } from 'vue'
import { useDisplay, useTheme } from 'vuetify'
import { hexToRgb } from '@layouts/utils'

const vuetifyTheme = useTheme()
const display = useDisplay()
const { data: productsData, execute: fetchData } = await useApi<any>(createUrl('/get/UI/reports/widget/products/data'))

// Fetch the data from the API
fetchData()

const series = ref<number[]>([])
const labels = ref<string[]>([])

watchEffect(() => {
  if (productsData.value) {
    // Process the fetched data
    const data = productsData.value

    series.value = Object.values(data)
    labels.value = Object.keys(data)
  }
})

const chartOptions = computed(() => {
  const currentTheme = vuetifyTheme.current.value.colors
  const variableTheme = vuetifyTheme.current.value.variables

  const labelSuccessColor = `rgba(${hexToRgb(currentTheme.success)},0.2)`
  const headingColor = `rgba(${hexToRgb(currentTheme['on-background'])},${variableTheme['high-emphasis-opacity']})`

  const chartColors = {
    donut: {
      series1: '#1b64bf',
      series2: '#38df8b',
      series3: '#1ed7ed',
      series4: '#53D28C',
      series5: '#7EDDA9',
    },
  }

  return {
    chart: {
      parentHeightOffset: 0,
      type: 'donut',
    },
    labels: labels.value,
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
      show: false,
    },
    tooltip: {
      theme: false,
    },
    grid: {
      padding: {
        top: 0,
        bottom: -10,
        right: -20,
        left: -20,
      },
    },
    states: {
      hover: {
        filter: {
          type: 'none',
        },
      },
    },
    plotOptions: {
      pie: {
        donut: {
          size: '70%',
          labels: {
            show: true,
            value: {
              fontSize: '1.375rem',
              fontFamily: 'Public Sans',
              color: headingColor,
              fontWeight: 600,
              offsetY: -15,
              formatter(val: string) {
                return `${Number.parseInt(val)}%`
              },
            },
            name: {
              offsetY: 20,
              fontFamily: 'Public Sans',
            },
            total: {
              show: false,
              showAlways: true,
              color: currentTheme.success,
              fontSize: '.8125rem',
              label: 'Total',
              fontFamily: 'Public Sans',
              formatter() {
                return series.value.reduce((a, b) => a + b, 0).toString()
              },
            },
          },
        },
      },
    },
    responsive: [
      {
        breakpoint: display.thresholds.value.lg,
        options: {
          chart: { width: 200, height: 160 },
        },
      },
      {
        breakpoint: 420,
        options: {
          chart: { width: 150, height: 120 },
        },
      },
    ],
  }
})
</script>

<template>
  <VCard class="overflow-visible">
    <VCardText class="d-flex justify-space-between">
      <div class="d-flex">
        <div
          class="mr-4"
          style="font-size: 0.75rem;"
        >
          <ul>
            <li
              v-for="(value, index) in series"
              :key="index"
            >
              <strong>{{ labels[index] }}:</strong> {{ value }}
            </li>
          </ul>
        </div>
        <VueApexCharts
          :options="chartOptions"
          :series="series"
          :height="120"
          :width="120"
        />
      </div>
    </VCardText>
  </VCard>
</template>
