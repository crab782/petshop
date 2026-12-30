import request from './request'

export interface AdoptionPet {
  id: number
  name: string
  type: 'cat' | 'dog' | 'other'
  breed: string
  age: number
  gender: 'male' | 'female'
  image: string
  images?: string[]
  description: string
  adoptionRequirements: string
  healthStatus: string
  vaccinationStatus: string
  sterilized: boolean
  location: string
  contactPhone: string
  status: 'available' | 'adopted' | 'pending' | 'offline'
  createdAt: string
  personality?: string
  specialNeeds?: string
  story?: string
}

export interface AdoptionApplicationPayload {
  petId: number
  petName?: string
  petType?: string
  petBreed?: string
  petAge?: string
  adoptionReason: string
  petExperience: string
  housingType?: string
  hasOtherPets?: boolean
  hasChildren?: boolean
  hasYard?: boolean
  carePlan?: string
  userAddress?: string
  userPhone?: string
  images?: string[]
}

export interface AdoptionApplication {
  id?: number
  applicationNo?: string
  userId?: number
  petId?: number
  userName?: string
  userPhone?: string
  userEmail?: string
  contactName?: string
  userAddress?: string
  contactName?: string
  housingType?: string
  hasOtherPets?: boolean
  petExperience?: string
  adoptionReason?: string
  carePlan?: string
  status?: 'pending' | 'approved' | 'rejected' | 'cancelled'
  reviewNotes?: string
  createdAt?: string
  updatedAt?: string
}

export interface AdoptionPetPage {
  data: AdoptionPet[]
  total: number
  page: number
  pageSize: number
  totalPages: number
}

export const getAdoptionPets = (params?: {
  keyword?: string
  type?: string
  gender?: string
  minAge?: number
  maxAge?: number
  status?: string
  page?: number
  pageSize?: number
}) => {
  return request.get<AdoptionPetPage>('/api/adoptions/pets', { params })
}

export const getAdoptionPetDetail = (id: number) => {
  return request.get<AdoptionPet>(`/api/adoptions/pets/${id}`)
}

export const getMyAdoptionApplication = (petId: number) => {
  return request.get<AdoptionApplication | null>(`/api/adoptions/applications/pet/${petId}`)
}

export const submitAdoptionApplication = (data: AdoptionApplicationPayload) => {
  return request.post<AdoptionApplication>('/api/adoptions/apply', data)
}

export const adminGetAdoptionPets = (params?: {
  keyword?: string
  type?: string
  gender?: string
  minAge?: number
  maxAge?: number
  status?: string
  page?: number
  pageSize?: number
}) => {
  return request.get<AdoptionPetPage>('/api/admin/adoption-pets', { params })
}

export const adminCreateAdoptionPet = (data: Partial<AdoptionPet>) => {
  return request.post<AdoptionPet>('/api/admin/adoption-pets', data)
}

export const adminUpdateAdoptionPet = (id: number, data: Partial<AdoptionPet>) => {
  return request.put<AdoptionPet>(`/api/admin/adoption-pets/${id}`, data)
}

export const adminDeleteAdoptionPet = (id: number) => {
  return request.delete<void>(`/api/admin/adoption-pets/${id}`)
}

export const adminUpdateAdoptionPetStatus = (id: number, status: AdoptionPet['status']) => {
  return request.put<AdoptionPet>(`/api/admin/adoption-pets/${id}/status`, undefined, {
    params: { status },
  })
}
