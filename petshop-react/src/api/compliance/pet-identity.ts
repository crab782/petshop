import request from '@/api/request'

export type PetIdentity = any
export type PetChipInfo = any
export type PetVaccinationRecord = any

const identityBase = '/api/compliance/pet-identity'
const chipBase = '/api/compliance/pet-chip'
const immunityBase = '/api/compliance/pet-immunity'

export function getPetIdentityList(params?: any) {
  const { page, pageSize, ...rest } = params || {}
  return request.get(`${identityBase}/search`, { params: rest })
}

export function getPetIdentityDetail(id: number | string) {
  return request.get(`${identityBase}/${id}`)
}

export function createPetIdentity(data: any) {
  return request.post(identityBase, data)
}

export function updatePetIdentity(id: number | string, data: any) {
  return request.put(`${identityBase}/${id}`, data)
}

export function deletePetIdentity(id: number | string) {
  return request.delete(`${identityBase}/${id}`)
}

export function searchPetIdentities(params?: any) {
  const { keyword, chipCode, page, pageSize, ...rest } = params || {}
  return request.get(`${identityBase}/search`, { params: { ...rest, name: rest.name || keyword } })
}

export function generateArchive(id: number | string) {
  return request.get(`${identityBase}/${id}/archive`)
}

export function registerLost(id: number | string, data: any) {
  return request.put(`${identityBase}/${id}/lost`, null, {
    params: { notes: data?.notes || data?.description || '' },
  })
}

export async function getChipInfo(petId: number | string) {
  try {
    const pet: any = await getPetIdentityDetail(petId)
    if (!pet) return null
    if (pet.chipId) {
      const chip: any = await request.get(`${chipBase}/${pet.chipId}`).catch(() => null)
      if (chip) return chip
    }
    if (pet.chipCode) {
      return {
        chipCode: pet.chipCode,
        petId: pet.id ?? petId,
        petName: pet.name,
        implantDate: pet.chipImplantDate,
        implantLocation: pet.chipImplantLocation,
        chipBrand: pet.chipBrand,
        isActive: pet.chipActive,
      }
    }
    return null
  } catch {
    return null
  }
}

export async function saveChipInfo(petId: number | string, data: any) {
  const payload = {
    chipCode: data?.chipCode,
    petId: Number(petId),
    implantDate: data?.implantDate || undefined,
    implantLocation: data?.implantLocation,
    chipBrand: data?.chipBrand,
    isActive: data?.isActive ?? true,
  }
  let chipId = data?.id
  if (chipId) {
    const updated: any = await request.put(`${chipBase}/${chipId}`, payload)
    chipId = updated?.id ?? chipId
  } else {
    const created: any = await request.post(chipBase, payload)
    chipId = created?.id
  }
  if (chipId) {
    await request.post(`${identityBase}/${petId}/chip`, null, { params: { chipId } })
  }
  return { ...payload, id: chipId }
}

export function getChipByCode(chipCode: string) {
  return request.get(`${chipBase}/code/${chipCode}`)
}

export function getVaccinationRecords(petId: number | string) {
  return request.get(`${immunityBase}/pet/${petId}`)
}

export function addVaccinationRecord(petId: number | string, data: any) {
  return request.post(immunityBase, {
    petId: Number(petId),
    vaccineName: data?.vaccineName,
    vaccineBatch: data?.vaccineBatch,
    immunityDate: data?.immunityDate,
    validityPeriod: data?.validityPeriod ? Number(data.validityPeriod) : undefined,
    nextImmunityDate: data?.nextImmunityDate,
    veterinaryName: data?.veterinaryName,
    immunityCertificate: data?.immunityCertificate,
  })
}

export function deleteVaccinationRecord(recordId: number | string) {
  return request.delete(`${immunityBase}/${recordId}`)
}

export function getDueImmunities() {
  return request.get(`${immunityBase}/due`)
}

export function downloadArchive(id: number | string) {
  return generateArchive(id)
}

export default {
  getPetIdentityList,
  getPetIdentityDetail,
  createPetIdentity,
  updatePetIdentity,
  deletePetIdentity,
  searchPetIdentities,
  generateArchive,
  registerLost,
  getChipInfo,
  saveChipInfo,
  getChipByCode,
  getVaccinationRecords,
  addVaccinationRecord,
  deleteVaccinationRecord,
  getDueImmunities,
  downloadArchive,
}
