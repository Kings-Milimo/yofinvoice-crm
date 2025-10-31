export interface Opportunity {
  associated_user: string
  branch: string
  company: string
  created_at: string
  department: string
  email: string
  gender: 'male' | 'female'
  id: number
  interaction_type: string
  lead_type: string
  location: string | null
  name: string
  owner: string
  phone_number: string
  point_of_contact: string
  priority: 'high' | 'medium' | 'low' // Adjust based on your actual priority levels
  product: string
  region: string
  source: string
  stage: string
  status: string
  tatDays: number
  updated_at: string
  very_next_step: string
  selected_products: SelectedProduct[] | null
  plant: string
  country: string
  local_import: string
  user_can_approve: boolean | null
  id_number: string | null
}

interface SelectedProduct {
  id: number
  pipeline_id: number
  product_type_id: number
  product_code_id: number | null
  product_code: {
    id: number
    name: string
    product_type: {
      id: number
      name: string
    }
  } | null
  product_type: {
    id: number
    name: string
  }
}

// For an array of Opportunity objects
export interface OpportunityArray {
  [index: number]: Opportunity
}
