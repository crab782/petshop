import type { App, Directive } from 'vue'
import { useUserStore } from '@/stores/user'

interface PermissionDirectiveElement extends HTMLElement {
  _permissionDisabled?: boolean
}

const permission: Directive<PermissionDirectiveElement, string | string[]> = {
  mounted(el, binding) {
    const { value } = binding
    
    if (value) {
      const userStore = useUserStore()
      const permissions = userStore.permissions || []
      
      const permissionValues = Array.isArray(value) ? value : [value]
      
      const hasPermission = permissionValues.some((perm: string) => 
        permissions.includes(perm) || permissions.includes('*:*:*')
      )
      
      if (!hasPermission) {
        el._permissionDisabled = true
        el.style.display = 'none'
      }
    }
  },
  updated(el, binding) {
    const { value, oldValue } = binding
    
    if (value !== oldValue) {
      if (el._permissionDisabled) {
        el.style.display = ''
        el._permissionDisabled = false
      }
      
      if (value) {
        const userStore = useUserStore()
        const permissions = userStore.permissions || []
        
        const permissionValues = Array.isArray(value) ? value : [value]
        
        const hasPermission = permissionValues.some((perm: string) => 
          permissions.includes(perm) || permissions.includes('*:*:*')
        )
        
        if (!hasPermission) {
          el._permissionDisabled = true
          el.style.display = 'none'
        }
      }
    }
  }
}

export function setupPermissionDirective(app: App) {
  app.directive('permission', permission)
}

export default permission
