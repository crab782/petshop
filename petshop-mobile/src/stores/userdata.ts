import { defineStore } from 'pinia'
import { ref } from 'vue'
import { userApi } from '../api/user'
import type { Pet, Address } from '../types'

export const useUserdataStore = defineStore('userdata', () => {
  const pets = ref<Pet[]>([])
  const addresses = ref<Address[]>([])

  async function fetchPets() {
    try {
      const result = await userApi.getPets()
      pets.value = result
      return result
    } catch (error) {
      throw error
    }
  }

  async function addPet(data: Partial<Pet>) {
    try {
      const pet = await userApi.addPet(data)
      pets.value.push(pet)
      return pet
    } catch (error) {
      throw error
    }
  }

  async function updatePet(id: number, data: Partial<Pet>) {
    try {
      const pet = await userApi.updatePet(id, data)
      const index = pets.value.findIndex((p) => p.id === id)
      if (index !== -1) {
        pets.value[index] = pet
      }
      return pet
    } catch (error) {
      throw error
    }
  }

  async function deletePet(id: number) {
    try {
      await userApi.deletePet(id)
      pets.value = pets.value.filter((p) => p.id !== id)
    } catch (error) {
      throw error
    }
  }

  async function fetchAddresses() {
    try {
      const result = await userApi.getAddresses()
      addresses.value = result
      return result
    } catch (error) {
      throw error
    }
  }

  async function addAddress(data: Partial<Address>) {
    try {
      const address = await userApi.addAddress(data)
      addresses.value.push(address)
      return address
    } catch (error) {
      throw error
    }
  }

  async function updateAddress(id: number, data: Partial<Address>) {
    try {
      const address = await userApi.updateAddress(id, data)
      const index = addresses.value.findIndex((a) => a.id === id)
      if (index !== -1) {
        addresses.value[index] = address
      }
      return address
    } catch (error) {
      throw error
    }
  }

  async function deleteAddress(id: number) {
    try {
      await userApi.deleteAddress(id)
      addresses.value = addresses.value.filter((a) => a.id !== id)
    } catch (error) {
      throw error
    }
  }

  async function setDefaultAddress(id: number) {
    try {
      await userApi.setDefaultAddress(id)
      addresses.value.forEach((a) => {
        a.isDefault = a.id === id
      })
    } catch (error) {
      throw error
    }
  }

  return {
    pets,
    addresses,
    fetchPets,
    addPet,
    updatePet,
    deletePet,
    fetchAddresses,
    addAddress,
    updateAddress,
    deleteAddress,
    setDefaultAddress,
  }
})
