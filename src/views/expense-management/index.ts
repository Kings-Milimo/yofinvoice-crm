interface TableHeader {
  title: string
  key: string
  sortable?: boolean
}

export const headers: TableHeader[] = [
  { title: 'Lead Name', key: 'lead_name' },
  { title: 'Type', key: 'type' },
  { title: 'Activity', key: 'activity' },
  { title: 'Amount', key: 'amount' },
  { title: 'Request Date', key: 'date', sortable: false },
  { title: 'Approval Date', key: 'approved_date', sortable: false },
  { title: 'Closed Date', key: 'paid_date', sortable: false },
  { title: 'Status', key: 'status' },
  { title: 'Actions', key: 'actions' },
]

export const reimbursementheaders: TableHeader[] = [
  { title: 'Lead Name', key: 'lead_name' },
  { title: 'Type', key: 'type' },
  { title: 'Activity', key: 'activity' },
  { title: 'Amount', key: 'amount' },
  { title: 'Approval Date', key: 'approval_date', sortable: false },
  { title: 'Request Date', key: 'date', sortable: false },
  { title: 'Status', key: 'status' },
]

export interface AccommodationDetails {
  leadName: string
  type: string
  activity: string
  file?: File
  requestDate: Date
  attachmentFile: string
  notes: string
  amount: number
  user_id?: number
}

export interface ReimbursementDetails {
  leadName: string
  file?: File
  requestDate: Date
  attachmentFile: string
  notes: string
  amount: number
  user_id?: number
}
