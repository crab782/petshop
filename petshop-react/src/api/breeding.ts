import request from './request'

export interface BreedingPet {
  id: number
  name: string
  type?: string
  breed?: string
  age?: number | string
  gender?: string
  weight?: number | string
  color?: string
  image?: string
  avatar?: string
  images?: string[]
  description?: string
  healthStatus?: string
  vaccinated?: boolean
  neutered?: boolean
  bloodline?: string
  pedigree?: string
  bloodlineCertificate?: boolean
  studFee?: number | string
  price?: number | string
  location?: string
  contactPhone?: string
  status?: string
  createdAt?: string
  owner?: {
    id?: number
    name?: string
    avatar?: string
    phone?: string
    email?: string
    address?: string
    rating?: number
    breedingCount?: number
  }
  reviews?: Array<{
    id: number
    userName?: string
    rating?: number
    content?: string
    createdAt?: string
  }>
  reviewCount?: number
}

export interface BreedingPetPage {
  data: BreedingPet[]
  total: number
  page: number
  pageSize: number
  totalPages: number
}

export interface BreedingAppointmentPayload {
  userPhone: string
  preferredDate: string
  message?: string
}

export const getBreedingPets = (params?: {
  keyword?: string
  type?: string
  gender?: string
  status?: string
  page?: number
  pageSize?: number
}) => {
  return request.get<BreedingPetPage>('/api/breeding/pets', { params })
}

export const getBreedingPetDetail = (id: number) => {
  return request.get<BreedingPet>(`/api/breeding/pets/${id}`)
}

export const getMyBreedingAppointment = (petId: number) => {
  return request.get<{ id?: number; status?: string; preferredDate?: string } | null>(
    `/api/breeding/appointments/pet/${petId}`
  )
}

export const submitBreedingAppointment = (petId: number, data: BreedingAppointmentPayload) => {
  return request.post(`/api/breeding/pets/${petId}/appointments`, data)
}
