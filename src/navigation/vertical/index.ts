export default [
  {
    title: 'Home',
    to: { name: 'home' },
    icon: { icon: 'tabler-smart-home' },
    action: 'manage',
    subject: 'View Dashboard',
  },

  {
    title: 'Pipeline',
    icon: { icon: 'tabler-test-pipe-2' },
    children: [
      {
        title: 'New',
        to: { name: 'pipeline-new' },
        action: 'manage',
        subject: 'Add Contact',
      },
      {
        title: 'Contacts',
        to: { name: 'pipeline-contacts-tab', params: { tab: 'Contacts' } },
        action: 'manage',
        subject: 'View Contact',
      },
      {
        title: 'Leads',
        to: { name: 'pipeline-leads-tab', params: { tab: 'Leads' } },
        action: 'manage',
        subject: 'View Lead',
      },
      {
        title: 'Opportunity',
        to: { name: 'pipeline-opportunity-tab', params: { tab: 'Opportunity' } },
        action: 'manage',
        subject: 'View Opportunity',
      },
      {
        title: 'Closed',
        to: { name: 'pipeline-closed-tab', params: { tab: 'Closed' } },
        action: 'manage',
        subject: 'View Closed',
      },
    ],
  },

  {
    title: 'Calendar',
    icon: { icon: 'tabler-calendar' },
    children: [
      {
        title: 'Schedules',
        to: 'calendar-schedules',
        action: 'manage',
        subject: 'View Schedules',
      },
      {
        title: 'Follow Ups',
        to: 'calendar-followups',
        action: 'manage',
        subject: 'View Follow Ups',
      },
    ],
  },
  {
    title: 'Tasks',
    to: { name: 'tasks' },
    icon: { icon: 'tabler-clipboard' },
    action: 'manage',
    subject: 'View Tasks',
  },
  {
    title: 'Expense Management',
    to: { name: 'expense-management' },
    icon: { icon: 'tabler-cash-banknote' },
    action: 'manage',
    subject: 'View Expenses',
  },
  {
    title: 'Reports',
    icon: { icon: 'tabler-report' },
    children: [
      {
        title: 'Products',
        to: 'reports-products',
        action: 'manage',
        subject: 'View Products Report',
      },
      {
        title: 'Activity',
        to: 'reports-activity',
        action: 'manage',
        subject: 'View Activity Report',
      },
      {
        title: 'Conversion Analysis',
        to: 'reports-convertion-analysis',
        action: 'manage',
        subject: 'View Conversion Analysis Report',
      },
      {
        title: 'Source Analysis',
        to: { name: 'source-analysis' },
        icon: { icon: 'tabler-truck-loading' },
        action: 'manage',
        subject: 'View Source Analysis',
      },
    ],
  },

]
