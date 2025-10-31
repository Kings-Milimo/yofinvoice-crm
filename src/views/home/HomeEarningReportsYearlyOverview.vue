<script lang="ts" setup>
import { computed, ref } from 'vue'
import { useTheme } from 'vuetify'

const vuetifyTheme = useTheme()

// const currentTab = ref<number>(0)

const refVueApexChart = ref()

// const currentTheme = vuetifyTheme.current.value.colors
// const variableTheme = vuetifyTheme.current.value.variables

// const labelPrimaryColor = `rgba(${hexToRgb(currentTheme.primary)},${variableTheme['dragged-opacity']})`
// const legendColor = `rgba(${hexToRgb(currentTheme['on-background'])},${variableTheme['high-emphasis-opacity']})`
// const borderColor = `rgba(${hexToRgb(String(variableTheme['border-color']))},${variableTheme['border-opacity']})`
// const labelColor = `rgba(${hexToRgb(currentTheme['on-surface'])},${variableTheme['disabled-opacity']})`

// const chartConfigs = ref({})

// const seriesHeaders = ref([
//   { title: 'Contacts', icon: 'tabler-phone' },
//   { title: 'Leads', icon: 'tabler-download' },
//   { title: 'Opportunities', icon: 'tabler-file-spreadsheet' },
//   { title: 'Closed', icon: 'tabler-dashboard' },
// ])

// const seriesValue = ref([
//   { title: 'Contacts', icon: 'tabler-phone' },
//   { title: 'Leads', icon: 'tabler-download' },
//   { title: 'Opportunities', icon: 'tabler-file-spreadsheet' },
//   { title: 'Closed', icon: 'tabler-dashboard' },
// ])

// // const chartConfigs = computed(() => {
// //   return [
// //     {
// //       title: 'Contacts',
// //       icon: 'tabler-phone-plus',
// //       chartOptions: {
// //         chart: {
// //           parentHeightOffset: 0,
// //           type: 'bar',
// //           toolbar: {
// //             show: false,
// //           },
// //         },
// //         plotOptions: {
// //           bar: {
// //             columnWidth: '32%',
// //             startingShape: 'rounded',
// //             borderRadius: 4,
// //             distributed: true,
// //             dataLabels: {
// //               position: 'top',
// //             },
// //           },
// //         },
// //         grid: {
// //           show: false,
// //           padding: {
// //             top: 0,
// //             bottom: 0,
// //             left: -10,
// //             right: -10,
// //           },
// //         },
// //         colors: [
// //           labelPrimaryColor,
// //           labelPrimaryColor,
// //           `rgba(${hexToRgb(currentTheme.primary)},1)`,
// //           labelPrimaryColor,
// //           labelPrimaryColor,
// //           labelPrimaryColor,
// //           labelPrimaryColor,
// //           labelPrimaryColor,
// //           labelPrimaryColor,
// //         ],
// //         dataLabels: {
// //           enabled: true,
// //           formatter(val: unknown) {
// //             return `${val}`
// //           },
// //           offsetY: -25,
// //           style: {
// //             fontSize: '15px',
// //             colors: [legendColor],
// //             fontWeight: '600',
// //             fontFamily: 'Public Sans',
// //           },
// //         },
// //         legend: {
// //           show: false,
// //         },
// //         tooltip: {
// //           enabled: false,
// //         },
// //         xaxis: {
// //           categories: [],
// //           axisBorder: {
// //             show: true,
// //             color: borderColor,
// //           },
// //           axisTicks: {
// //             show: false,
// //           },
// //           labels: {
// //             style: {
// //               colors: labelColor,
// //               fontSize: '13px',
// //               fontFamily: 'Public Sans',
// //             },
// //           },
// //         },
// //         yaxis: {
// //           labels: {
// //             offsetX: -15,
// //             formatter(val: number) {
// //               return `${Number.parseInt(String(val / 1))}`
// //             },
// //             style: {
// //               fontSize: '13px',
// //               colors: labelColor,
// //               fontFamily: 'Public Sans',
// //             },
// //             min: 0,
// //             max: 60000,
// //             tickAmount: 6,
// //           },
// //         },
// //         responsive: [
// //           {
// //             breakpoint: 1441,
// //             options: {
// //               plotOptions: {
// //                 bar: {
// //                   columnWidth: '41%',
// //                 },
// //               },
// //             },
// //           },
// //           {
// //             breakpoint: 590,
// //             options: {
// //               plotOptions: {
// //                 bar: {
// //                   columnWidth: '61%',
// //                 },
// //               },
// //               yaxis: {
// //                 labels: {
// //                   show: false,
// //                 },
// //               },
// //               grid: {
// //                 padding: {
// //                   right: 0,
// //                   left: -20,
// //                 },
// //               },
// //               dataLabels: {
// //                 style: {
// //                   fontSize: '12px',
// //                   fontWeight: '400',
// //                 },
// //               },
// //             },
// //           },
// //         ],
// //       },
// //     },
// //     {
// //       title: 'Leads',
// //       icon: 'tabler-pointer-heart',
// //       chartOptions: {
// //         chart: {
// //           parentHeightOffset: 0,
// //           type: 'bar',
// //           toolbar: {
// //             show: false,
// //           },
// //         },
// //         plotOptions: {
// //           bar: {
// //             columnWidth: '32%',
// //             startingShape: 'rounded',
// //             borderRadius: 4,
// //             distributed: true,
// //             dataLabels: {
// //               position: 'top',
// //             },
// //           },
// //         },
// //         grid: {
// //           show: false,
// //           padding: {
// //             top: 0,
// //             bottom: 0,
// //             left: -10,
// //             right: -10,
// //           },
// //         },
// //         colors: [
// //           labelPrimaryColor,
// //           labelPrimaryColor,
// //           labelPrimaryColor,
// //           labelPrimaryColor,
// //           labelPrimaryColor,
// //           labelPrimaryColor,
// //           currentTheme.primary,
// //           labelPrimaryColor,
// //           labelPrimaryColor,
// //         ],
// //         dataLabels: {
// //           enabled: true,
// //           formatter(val: number) {
// //             return `${val}`
// //           },
// //           offsetY: -25,
// //           style: {
// //             fontSize: '15px',
// //             colors: [legendColor],
// //             fontWeight: '600',
// //             fontFamily: 'Public Sans',
// //           },
// //         },
// //         legend: {
// //           show: false,
// //         },
// //         tooltip: {
// //           enabled: false,
// //         },
// //         xaxis: {
// //           categories: [],
// //           axisBorder: {
// //             show: true,
// //             color: borderColor,
// //           },
// //           axisTicks: {
// //             show: false,
// //           },
// //           labels: {
// //             style: {
// //               colors: labelColor,
// //               fontSize: '13px',
// //               fontFamily: 'Public Sans',
// //             },
// //           },
// //         },
// //         yaxis: {
// //           labels: {
// //             offsetX: -15,
// //             formatter(val: number) {
// //               return `${Number.parseInt(String(val / 1))}`
// //             },
// //             style: {
// //               fontSize: '13px',
// //               colors: labelColor,
// //               fontFamily: 'Public Sans',
// //             },
// //             min: 0,
// //             max: 60000,
// //             tickAmount: 6,
// //           },
// //         },
// //         responsive: [
// //           {
// //             breakpoint: 1441,
// //             options: {
// //               plotOptions: {
// //                 bar: {
// //                   columnWidth: '41%',
// //                 },
// //               },
// //             },
// //           },
// //           {
// //             breakpoint: 590,
// //             options: {
// //               plotOptions: {
// //                 bar: {
// //                   columnWidth: '61%',
// //                 },
// //               },
// //               grid: {
// //                 padding: {
// //                   right: 0,
// //                 },
// //               },
// //               dataLabels: {
// //                 style: {
// //                   fontSize: '12px',
// //                   fontWeight: '400',
// //                 },
// //               },
// //               yaxis: {
// //                 labels: {
// //                   show: false,
// //                 },
// //               },
// //             },
// //           },
// //         ],
// //       },
// //     },
// //     {
// //       title: 'Opportunity',
// //       icon: 'tabler-ease-in-out-control-points',
// //       chartOptions: {
// //         chart: {
// //           parentHeightOffset: 0,
// //           type: 'bar',
// //           toolbar: {
// //             show: false,
// //           },
// //         },
// //         plotOptions: {
// //           bar: {
// //             columnWidth: '32%',
// //             startingShape: 'rounded',
// //             borderRadius: 4,
// //             distributed: true,
// //             dataLabels: {
// //               position: 'top',
// //             },
// //           },
// //         },
// //         grid: {
// //           show: false,
// //           padding: {
// //             top: 0,
// //             bottom: 0,
// //             left: -10,
// //             right: -10,
// //           },
// //         },
// //         colors: [
// //           labelPrimaryColor,
// //           labelPrimaryColor,
// //           labelPrimaryColor,
// //           labelPrimaryColor,
// //           currentTheme.primary,
// //           labelPrimaryColor,
// //           labelPrimaryColor,
// //           labelPrimaryColor,
// //           labelPrimaryColor,
// //         ],
// //         dataLabels: {
// //           enabled: true,
// //           formatter(val: number) {
// //             return `${val}`
// //           },
// //           offsetY: -25,
// //           style: {
// //             fontSize: '15px',
// //             colors: [legendColor],
// //             fontWeight: '600',
// //             fontFamily: 'Public Sans',
// //           },
// //         },
// //         legend: {
// //           show: false,
// //         },
// //         tooltip: {
// //           enabled: false,
// //         },
// //         xaxis: {
// //           categories: [],
// //           axisBorder: {
// //             show: true,
// //             color: borderColor,
// //           },
// //           axisTicks: {
// //             show: false,
// //           },
// //           labels: {
// //             style: {
// //               colors: labelColor,
// //               fontSize: '13px',
// //               fontFamily: 'Public Sans',
// //             },
// //           },
// //         },
// //         yaxis: {
// //           labels: {
// //             offsetX: -15,
// //             formatter(val: number) {
// //               return `${Number.parseInt(String(val / 1))}`
// //             },
// //             style: {
// //               fontSize: '13px',
// //               colors: labelColor,
// //               fontFamily: 'Public Sans',
// //             },
// //             min: 0,
// //             max: 60000,
// //             tickAmount: 6,
// //           },
// //         },
// //         responsive: [
// //           {
// //             breakpoint: 1441,
// //             options: {
// //               plotOptions: {
// //                 bar: {
// //                   columnWidth: '41%',
// //                 },
// //               },
// //             },
// //           },
// //           {
// //             breakpoint: 590,
// //             options: {
// //               plotOptions: {
// //                 bar: {
// //                   columnWidth: '61%',
// //                 },
// //               },
// //               grid: {
// //                 padding: {
// //                   right: 0,
// //                 },
// //               },
// //               dataLabels: {
// //                 style: {
// //                   fontSize: '12px',
// //                   fontWeight: '400',
// //                 },
// //               },
// //               yaxis: {
// //                 labels: {
// //                   show: false,
// //                 },
// //               },
// //             },
// //           },
// //         ],
// //       },
// //     },
// //     {
// //       title: 'Closed',
// //       icon: 'tabler-eye-closed',
// //       chartOptions: {
// //         chart: {
// //           parentHeightOffset: 0,
// //           type: 'bar',
// //           toolbar: {
// //             show: false,
// //           },
// //         },
// //         plotOptions: {
// //           bar: {
// //             columnWidth: '32%',
// //             startingShape: 'rounded',
// //             borderRadius: 4,
// //             distributed: true,
// //             dataLabels: {
// //               position: 'top',
// //             },
// //           },
// //         },
// //         grid: {
// //           show: false,
// //           padding: {
// //             top: 0,
// //             bottom: 0,
// //             left: -10,
// //             right: -10,
// //           },
// //         },
// //         colors: [
// //           labelPrimaryColor,
// //           labelPrimaryColor,
// //           labelPrimaryColor,
// //           labelPrimaryColor,
// //           labelPrimaryColor,
// //           labelPrimaryColor,
// //           labelPrimaryColor,
// //           labelPrimaryColor,
// //           currentTheme.primary,
// //         ],
// //         dataLabels: {
// //           enabled: true,
// //           formatter(val: number) {
// //             return `${val}`
// //           },
// //           offsetY: -25,
// //           style: {
// //             fontSize: '15px',
// //             colors: [legendColor],
// //             fontWeight: '600',
// //             fontFamily: 'Public Sans',
// //           },
// //         },
// //         legend: {
// //           show: false,
// //         },
// //         tooltip: {
// //           enabled: false,
// //         },
// //         xaxis: {
// //           categories: [],
// //           axisBorder: {
// //             show: true,
// //             color: borderColor,
// //           },
// //           axisTicks: {
// //             show: false,
// //           },
// //           labels: {
// //             style: {
// //               colors: labelColor,
// //               fontSize: '13px',
// //               fontFamily: 'Public Sans',
// //             },
// //           },
// //         },
// //         yaxis: {
// //           labels: {
// //             offsetX: -15,
// //             formatter(val: number) {
// //               return `${Number.parseInt(String(val / 1))}`
// //             },
// //             style: {
// //               fontSize: '13px',
// //               colors: labelColor,
// //               fontFamily: 'Public Sans',
// //             },
// //             min: 0,
// //             max: 60000,
// //             tickAmount: 6,
// //           },
// //         },
// //         responsive: [
// //           {
// //             breakpoint: 1441,
// //             options: {
// //               plotOptions: {
// //                 bar: {
// //                   columnWidth: '41%',
// //                 },
// //               },
// //             },
// //           },
// //           {
// //             breakpoint: 590,
// //             options: {
// //               plotOptions: {
// //                 bar: {
// //                   columnWidth: '50%',
// //                 },
// //               },
// //               dataLabels: {
// //                 style: {
// //                   fontSize: '12px',
// //                   fontWeight: '400',
// //                 },
// //               },
// //               grid: {
// //                 padding: {
// //                   right: 0,
// //                 },
// //               },
// //               yaxis: {
// //                 labels: {
// //                   show: false,
// //                 },
// //               },
// //             },
// //           },
// //         ],
// //       },
// //     },
// //   ]
// // })

const currentYear = ref(new Date().getFullYear())

const thisYear = ref(new Date().getFullYear())

const selectedPeriod = ref(currentYear.value) // ✅ Make sure it's the value, not a ref object

const xAxisLabels = ref(['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'])

const seriesData = ref([
  {
    name: 'Purchase',
    data: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
  },
  {
    name: 'Procurement',
    data: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
  },
  {
    name: 'Legal',
    data: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
  },
  {
    name: 'Finance',
    data: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
  },
  {
    name: 'Directors',
    data: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
  },
  {
    name: 'Closed',
    data: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
  },
])

const periodOptions = ref([
  'Past 3 Months',
  'Past 6 Months',
  'Past 1 Year',
  'Past 2 Years',
  'Past 3 Years',
  'Past 5 Years',
])

const periodKey = computed(() => {
  switch (selectedPeriod.value) {
    case 'Past 3 Months':
    return 'past_3_months'
    case 'Past 6 Months':
    return 'past_6_months'
    case 'Past 1 Year':
    return 'past_year'
    case 'Past 2 Years':
    return 'past_2_years'
    case 'Past 3 Years':
    return 'past_3_years'
    case 'Past 5 Years':
    return 'past_5_years'
    default:
    return selectedPeriod.value.toString()
  }
})

const pipelineData = ref({})

// Function to generate X-axis labels dynamically
const generateXAxisLabels = (period: any) => {
  const labels = []
  const today = new Date()
  const currentMonth = today.getMonth()
  const currentYearLabel = today.getFullYear()

  if (period === 'past_3_months') {
    for (let i = 2; i >= 0; i--) {
      const month = new Date(currentYearLabel, currentMonth - i, 1)

      // globalAdd = 2
      labels.push(month.toLocaleString('default', { month: 'short' }))
    }
  }
  else if (period === 'past_6_months') {
    for (let i = 5; i >= 0; i--) {
      const month = new Date(currentYearLabel, currentMonth - i, 1)

      // globalAdd = 5
      labels.push(month.toLocaleString('default', { month: 'short' }))
    }
  }
  else if (period === 'past_year' || period === 'past_2_years') {
    for (let i = 1; i >= 0; i--) {
      // globalAdd = 1
      labels.push((currentYearLabel - i).toString())
    }
  }

  // else if (period === 'past_2_years') {
  //   for (let i = 1; i >= 0; i--) {
  //     globalAdd = 1
  //     labels.push((currentYearLabel - i).toString())
  //   }
  // }
  else if (period === 'past_3_years') {
    for (let i = 2; i >= 0; i--) {
      // globalAdd = 2
      labels.push((currentYearLabel - i).toString())
    }
  }
  else if (period === 'past_5_years') {
    for (let i = 4; i >= 0; i--) {
      // globalAdd = 4
      labels.push((currentYearLabel - i).toString())
    }
  }
  else if (period === currentYearLabel.toString()) {
    labels.push(...['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'])
  }

  return labels
}

// const contactsData = ref([])
// const leadsData = ref([])
// const opportunitiesData = ref([])
// const closedData = ref([])

async function fetchPipelineData(period = thisYear.value.toString()) {
  try {
    const response = await useApi<any>(createUrl('get/UI/count/each/stage'), {
      params: { period: periodKey.value },
    })

    pipelineData.value = response.data._value || {}

    seriesData.value = [
      {
        name: 'Contact',
        data: pipelineData.value.contact,
      },
      {
        name: 'Lead',
        data: pipelineData.value.lead,
      },
      {
        name: 'Opportunity',
        data: pipelineData.value.opportunity,
      },
      {
        name: 'Purchase',
        data: pipelineData.value.purchase,
      },
      {
        name: 'Procurement',
        data: pipelineData.value.procurement,
      },
      {
        name: 'Legal',
        data: pipelineData.value.legal,
      },
      {
        name: 'Finance',
        data: pipelineData.value.finance,
      },
      {
        name: 'Directors',
        data: pipelineData.value.directors,
      },
      {
        name: 'Closed',
        data: pipelineData.value.closed,
      },
    ]

    xAxisLabels.value = generateXAxisLabels(period)
  }
  catch (error) {
    console.error('Error fetching pipeline data:', error)
  }

  // nextTick(() => {
  //   chartConfigs.value = {
  //     chart: {
  //       parentHeightOffset: 0,
  //       type: 'bar',
  //       toolbar: {
  //         show: false,
  //       },
  //     },
  //     plotOptions: {
  //       bar: {
  //         columnWidth: '32%',
  //         startingShape: 'rounded',
  //         borderRadius: 4,
  //         distributed: true,
  //         dataLabels: {
  //           position: 'top',
  //         },
  //       },
  //     },
  //     grid: {
  //       show: false,
  //       padding: {
  //         top: 0,
  //         bottom: 0,
  //         left: -10,
  //         right: -10,
  //       },
  //     },
  //     colors: [
  //       labelPrimaryColor,
  //       labelPrimaryColor,
  //       `rgba(${hexToRgb(currentTheme.primary)},1)`,
  //       labelPrimaryColor,
  //       labelPrimaryColor,
  //       labelPrimaryColor,
  //       labelPrimaryColor,
  //       labelPrimaryColor,
  //       labelPrimaryColor,
  //     ],
  //     series: [
  //       {
  //         data: seriesData.value,
  //       },
  //     ],
  //     dataLabels: {
  //       enabled: true,
  //       formatter(val: unknown) {
  //         return `${val}`
  //       },
  //       offsetY: -25,
  //       style: {
  //         fontSize: '15px',
  //         colors: [legendColor],
  //         fontWeight: '600',
  //         fontFamily: 'Public Sans',
  //       },
  //     },
  //     legend: {
  //       show: false,
  //     },
  //     tooltip: {
  //       enabled: false,
  //     },
  //     xaxis: {
  //       categories: xAxisLabels.value,
  //       axisBorder: {
  //         show: true,
  //         color: borderColor,
  //       },
  //       axisTicks: {
  //         show: false,
  //       },
  //       labels: {
  //         style: {
  //           colors: labelColor,
  //           fontSize: '13px',
  //           fontFamily: 'Public Sans',
  //         },
  //       },
  //     },
  //     yaxis: {
  //       labels: {
  //         offsetX: -15,
  //         formatter(val: number) {
  //           return `${Number.parseInt(String(val / 1))}`
  //         },
  //         style: {
  //           fontSize: '13px',
  //           colors: labelColor,
  //           fontFamily: 'Public Sans',
  //         },
  //         min: 0,
  //         max: 60000,
  //         tickAmount: 6,
  //       },
  //     },
  //     responsive: [
  //       {
  //         breakpoint: 1441,
  //         options: {
  //           plotOptions: {
  //             bar: {
  //               columnWidth: '41%',
  //             },
  //           },
  //         },
  //       },
  //       {
  //         breakpoint: 590,
  //         options: {
  //           plotOptions: {
  //             bar: {
  //               columnWidth: '61%',
  //             },
  //           },
  //           yaxis: {
  //             labels: {
  //               show: false,
  //             },
  //           },
  //           grid: {
  //             padding: {
  //               right: 0,
  //               left: -20,
  //             },
  //           },
  //           dataLabels: {
  //             style: {
  //               fontSize: '12px',
  //               fontWeight: '400',
  //             },
  //           },
  //         },
  //       },
  //     ],
  //   }
  // })
}

// // const seriesValue = computed(() => {
// //   const title = chartConfigs.value[Number(currentTab.value)].title

// //   const global = new Array(globalAdd).fill(0)

// //   const stageMapping = {
// //     Contacts: [...global, ...(pipelineData.value.contacts || [])],
// //     Leads: [...global, ...(pipelineData.value.leads || [])],
// //     Opportunity: [...global, ...(pipelineData.value.opportunitys || [])],
// //     Closed: [...global, ...(pipelineData.value.closeds || [])],
// //   }

// //   return [{ data: stageMapping[title] || [] }]
// // })

watch(selectedPeriod, () => {
  const period = periodKey.value
  if (period)
    fetchPipelineData(period)
})

// // Watch for tab changes and refetch data if needed
// watch(currentTab, async () => {
//   const period = periodKey.value
//   if (period)
//     await fetchPipelineData(period)
// })

// // Initial data fetch
fetchPipelineData(thisYear.value.toString())
</script>

<template>
  <VCard title="Yearly Pipeline Distribution">
    <VCardText>
      <div class="d-flex align-center justify-between mb-3">
        <!-- Title and subtitle on the left -->

        <div>
          <div class="subtitle-text">
            {{ currentYear }}, Pipeline Distribution
          </div>
        </div>
        <!-- Dropdown pushed to the far right -->
        <!--
          <div class="ms-auto mr-3">
          <VSelect
          v-model="selectedPeriod"
          :items="periodOptions"
          label="Select Period"
          outlined
          dense
          />
          </div>
        -->
      </div>

      <!-- Yearly chart (remains unchanged) -->
      <!--
        <VSlideGroup
        v-model="currentTab"
        mandatory
        show-arrows
        >
        <VSlideGroupItem
        v-for="(report, index) in seriesHeaders"
        :key="report.title"
        v-slot="{ isSelected, toggle }"
        :value="index"
        >
        <div
        :class="isSelected ? 'border' : 'border border-dashed'"
        :style="isSelected ? 'border-color:rgb(var(--v-theme-primary)) !important' : ''"
        class="d-flex flex-column justify-center align-center cursor-pointer rounded px-5 py-2 me-6"
        style="block-size: 94px; inline-size: 110px;"
        @click="toggle"
        >
        <VAvatar
        :color="isSelected ? 'primary' : 'secondary'"
        class="mb-2"
        rounded
        size="38"
        variant="tonal"
        >
        <VIcon :icon="report.icon" />
        </VAvatar>
        <p class="mb-0 font-weight-medium">
        {{ report.title }}
        </p>
        </div>
        </VSlideGroupItem>
        </VSlideGroup>
      -->

      <VueApexCharts
        ref="refVueApexChart"
        :options="{
          chart: { type: 'bar' },
          xaxis: { categories: xAxisLabels },
        }"
        :series="seriesData"
        class="mt-3"
        height="240"
      />

      <!--
        <VueApexCharts
        :key="currentTab + JSON.stringify(seriesHeaders)"
        ref="refVueApexChart"
        :options="chartConfigs"
        :series="seriesData"
        class="mt-3"
        height="240"
        />
      -->
    </VCardText>
  </VCard>
</template>
