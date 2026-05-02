import { useUserStore } from '@/stores/user'

const permission = {
  mounted(el, binding) {
    const { value } = binding
    
    if (value) {
      const userStore = useUserStore()
      const permissions = userStore.permissions || []
      
      const permissionValues = Array.isArray(value) ? value : [value]
      
      const hasPermission = permissionValues.some((perm) => 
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
        
        const hasPermission = permissionValues.some((perm) => 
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

export function setupPermissionDirective(app) {
  app.directive('permission', permission)
}

export default permission
