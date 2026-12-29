import type { TrackingEvent } from '../types'

const DB_NAME = 'TrackingDB'
const DB_VERSION = 1
const STORE_NAME = 'events'

export class OfflineStorage {
  private db: IDBDatabase | null = null
  private initPromise: Promise<void> | null = null
  
  constructor() {
    this.initPromise = this.init()
  }
  
  private async init(): Promise<void> {
    return new Promise((resolve, reject) => {
      const request = indexedDB.open(DB_NAME, DB_VERSION)
      
      request.onerror = () => {
        reject(request.error)
      }
      
      request.onsuccess = () => {
        this.db = request.result
        resolve()
      }
      
      request.onupgradeneeded = (event) => {
        const db = (event.target as IDBOpenDBRequest).result
        if (!db.objectStoreNames.contains(STORE_NAME)) {
          db.createObjectStore(STORE_NAME, { keyPath: 'eventId' })
        }
      }
    })
  }
  
  async save(event: TrackingEvent): Promise<void> {
    await this.initPromise
    
    if (!this.db) {
      console.warn('IndexedDB not available')
      return
    }
    
    return new Promise((resolve, reject) => {
      const transaction = this.db!.transaction([STORE_NAME], 'readwrite')
      const store = transaction.objectStore(STORE_NAME)
      const request = store.add(event)
      
      request.onsuccess = () => resolve()
      request.onerror = () => reject(request.error)
    })
  }
  
  async getAll(): Promise<TrackingEvent[]> {
    await this.initPromise
    
    if (!this.db) {
      return []
    }
    
    return new Promise((resolve, reject) => {
      const transaction = this.db!.transaction([STORE_NAME], 'readonly')
      const store = transaction.objectStore(STORE_NAME)
      const request = store.getAll()
      
      request.onsuccess = () => resolve(request.result)
      request.onerror = () => reject(request.error)
    })
  }
  
  async clear(): Promise<void> {
    await this.initPromise
    
    if (!this.db) {
      return
    }
    
    return new Promise((resolve, reject) => {
      const transaction = this.db!.transaction([STORE_NAME], 'readwrite')
      const store = transaction.objectStore(STORE_NAME)
      const request = store.clear()
      
      request.onsuccess = () => resolve()
      request.onerror = () => reject(request.error)
    })
  }
  
  async remove(eventIds: string[]): Promise<void> {
    await this.initPromise
    
    if (!this.db) {
      return
    }
    
    return new Promise((resolve, reject) => {
      const transaction = this.db!.transaction([STORE_NAME], 'readwrite')
      const store = transaction.objectStore(STORE_NAME)
      
      let completed = 0
      eventIds.forEach(id => {
        const request = store.delete(id)
        request.onsuccess = () => {
          completed++
          if (completed === eventIds.length) {
            resolve()
          }
        }
        request.onerror = () => reject(request.error)
      })
    })
  }
}
