const TOUCH_POINTS = {
  PhysicalMeeting: 'Physical Meeting',
  OnlineMeeting: 'Online Meeting',
  FollowUps: 'Follow Ups',
  Activity: 'Activity',
  Other: 'Other',
} as const

type TouchPointType = typeof TOUCH_POINTS[keyof typeof TOUCH_POINTS]

export interface InteractionType {
  id: number
  stage: 'Contact' | 'Lead' | 'Opportunity' | 'Closed' | 'Purchase' | 'Procurement' | 'Finance' | 'Legal' | 'Directors'
  name: string
  touchPoint: TouchPointType
  remarks: string
  veryNextStep: string
  due_date: string | ''
}

export const touchPoints = ref(Object.values(TOUCH_POINTS))
