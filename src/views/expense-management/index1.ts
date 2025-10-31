interface TableHeader {
  title: string
  key: string
  sortable?: boolean
}

export const headers: TableHeader[] = [
  { title: 'Lead Name', key: 'lead_name' },
  { title: 'Activity', key: 'activity' },
  { title: 'Amount', key: 'amount' },
  { title: 'Date', key: 'date', sortable: false },
  { title: 'Status', key: 'status' },
]

export interface AccommodationDetails {
  leadName: string
  activity: string
  file?: string
  requestDate: Date
  attachmentFile: string
  notes: string
  amount: number
  user_id?: number
}
