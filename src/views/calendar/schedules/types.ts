export interface CalendarEvent {
  id: number
  url: string
  title: string
  start: Date | string
  end: Date | string
  allDay: boolean
  pipelineId?: number
  pipelineType?: 'Contact' | 'Lead' | 'Opportunity' | 'Closed' | 'Reject'
  extendedProps: Record<string, any>
}

export interface Event extends CalendarEvent {
  extendedProps: {
    calendar?: string
    location: string
    description: string
    guests: string[]
  }
}

export type NewEvent = Event
