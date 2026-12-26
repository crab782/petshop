import request from './request'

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
  images?: string[]
}

export const submitAdoptionApplication = (data: AdoptionApplicationPayload) => {
  return request.post('/api/adoptions/apply', data)
}
