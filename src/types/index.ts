export interface Firm {
  id: string
  name: string
}

export interface Client {
  id: string
  name: string
  email?: string
  pan?: string
  gstin?: string
  phone?: string
}

export interface Service {
  id: string
  name: string
  frequency: string
}

export interface Deadline {
  id: string
  due_date: string
  status: 'pending' | 'completed'
  period_label: string | null
  clients: Client
  services: Service
}

export interface Proof {
  id: string
  file_name: string
  file_path: string
  uploaded_at: string
  users?: { full_name: string }
}

export interface ClientService {
  id: string
  service_id: string
  services: Service
}
