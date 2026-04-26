# ERP 权限快速参考指南

## 一、权限码速查表

### 库存管理 (erp:inventory)
```
erp:inventory:view      - 库存查看
erp:inventory:check     - 库存盘点
erp:inventory:transfer  - 库存调拨
```

### 采购管理 (erp:purchase)
```
erp:purchase:view   - 采购查看
erp:purchase:create - 采购创建
erp:purchase:audit  - 采购审核
```

### 销售管理 (erp:sales)
```
erp:sales:view      - 销售查看
erp:sales:analysis  - 销售分析
erp:sales:discount  - 销售优惠
```

### 仓储管理 (erp:warehouse)
```
erp:warehouse:view      - 仓储查看
erp:warehouse:manage    - 仓储管理
erp:warehouse:coldchain - 冷链管理
```

### 财务管理 (erp:finance)
```
erp:finance:view           - 财务查看
erp:finance:reconciliation - 财务对账
erp:finance:report         - 财务报表
```

---

## 二、后端使用示例

### 2.1 Controller 中使用

```java
import com.petshop.config.ErpPermissionConfig;
import com.petshop.security.annotation.RequirePermission;

@RestController
@RequestMapping("/api/merchant/erp/inventory")
public class InventoryController {

    // 查看库存 - 需要查看权限
    @GetMapping
    @RequirePermission(value = {"erp:inventory:view"}, roles = {"merchant"})
    public ResponseEntity<ApiResponse<List<Inventory>>> getInventory() {
        // ...
    }

    // 库存盘点 - 需要盘点权限
    @PostMapping("/check")
    @RequirePermission(value = {"erp:inventory:check"}, roles = {"merchant"})
    public ResponseEntity<ApiResponse<Boolean>> checkInventory(
            @RequestBody InventoryCheckRequest request) {
        // ...
    }

    // 库存调拨 - 需要调拨权限
    @PostMapping("/transfer")
    @RequirePermission(value = {"erp:inventory:transfer"}, roles = {"merchant"})
    public ResponseEntity<ApiResponse<Boolean>> transferInventory(
            @RequestBody InventoryTransferRequest request) {
        // ...
    }
}
```

### 2.2 Service 中使用工具类

```java
import com.petshop.util.ErpPermissionUtil;

@Service
public class InventoryService {
    
    public void doInventoryCheck() {
        // 检查权限
        if (!ErpPermissionUtil.hasPermission("erp:inventory:check")) {
            throw new PermissionDeniedException("没有库存盘点权限");
        }
        
        // 执行业务逻辑
        // ...
    }
    
    public void doInventoryTransfer() {
        // 使用工具类检查
        if (!ErpPermissionUtil.hasInventoryPermission()) {
            throw new PermissionDeniedException("没有库存管理权限");
        }
        
        // 执行业务逻辑
        // ...
    }
}
```

### 2.3 检查模块权限

```java
// 检查是否有任意库存权限
if (ErpPermissionUtil.hasInventoryPermission()) {
    // 显示库存管理菜单
}

// 检查是否有完整 ERP 权限
if (ErpPermissionUtil.hasFullErpAccess()) {
    // 显示所有 ERP 功能
}

// 获取当前用户的所有 ERP 权限
List<String> permissions = ErpPermissionUtil.getCurrentUserErpPermissions();
```

---

## 三、前端使用示例

### 3.1 路由配置

```typescript
// src/router/erp-routes.ts
import { ERP_PERMISSIONS } from '@/constants/erpPermissions'

export const erpRoutes = [
  {
    path: '/erp/inventory',
    name: 'ErpInventory',
    component: () => import('@/views/merchant/erp/inventory/index.vue'),
    meta: {
      title: '库存管理',
      requiresAuth: true,
      permission: ERP_PERMISSIONS.INVENTORY.VIEW,  // 路由权限
    },
  },
]
```

### 3.2 按钮权限控制

```vue
<template>
  <div class="inventory-page">
    <!-- 查看按钮 - 有查看权限就显示 -->
    <el-button v-permission="ERP_PERMISSIONS.INVENTORY.VIEW">
      查看详情
    </el-button>

    <!-- 盘点按钮 - 有盘点权限才显示 -->
    <el-button 
      v-permission="ERP_PERMISSIONS.INVENTORY.CHECK"
      @click="handleCheck"
    >
      库存盘点
    </el-button>

    <!-- 调拨按钮 - 有调拨权限才显示 -->
    <el-button 
      v-permission="ERP_PERMISSIONS.INVENTORY.TRANSFER"
      @click="handleTransfer"
    >
      库存调拨
    </el-button>

    <!-- 多个权限显示一个按钮 -->
    <el-button
      v-permission="[
        ERP_PERMISSIONS.PURCHASE.CREATE,
        ERP_PERMISSIONS.PURCHASE.AUDIT
      ]"
    >
      采购操作
    </el-button>
  </div>
</template>

<script setup lang="ts">
import { ERP_PERMISSIONS } from '@/constants/erpPermissions'
import { useUserStore } from '@/stores/user'

const userStore = useUserStore()

// 在 JS 中检查权限
const canCheck = computed(() => {
  return userStore.permissions?.includes(ERP_PERMISSIONS.INVENTORY.CHECK)
})

const handleCheck = () => {
  if (!canCheck.value) {
    ElMessage.error('没有盘点权限')
    return
  }
  // 执行盘点逻辑
}
</script>
```

### 3.3 菜单权限控制

```vue
<template>
  <el-menu>
    <!-- 库存管理菜单 - 有任意库存权限就显示 -->
    <el-sub-menu 
      v-if="hasAnyInventoryPermission"
      index="inventory"
    >
      <template #title>
        <el-icon><Box /></el-icon>
        <span>库存管理</span>
      </template>
      <el-menu-item index="inventory-list">库存列表</el-menu-item>
      <el-menu-item index="inventory-check">库存盘点</el-menu-item>
      <el-menu-item index="inventory-transfer">库存调拨</el-menu-item>
    </el-sub-menu>

    <!-- 采购管理菜单 -->
    <el-sub-menu 
      v-if="hasAnyPurchasePermission"
      index="purchase"
    >
      <template #title>
        <el-icon><ShoppingCart /></el-icon>
        <span>采购管理</span>
      </template>
      <el-menu-item index="purchase-list">采购订单</el-menu-item>
      <el-menu-item index="purchase-create">创建采购</el-menu-item>
    </el-sub-menu>
  </el-menu>
</template>

<script setup lang="ts">
import { ERP_PERMISSIONS } from '@/constants/erpPermissions'
import { useUserStore } from '@/stores/user'
import { computed } from 'vue'

const userStore = useUserStore()
const permissions = computed(() => userStore.permissions || [])

// 检查是否有库存管理模块的任意权限
const hasAnyInventoryPermission = computed(() => {
  const inventoryPerms = Object.values(ERP_PERMISSIONS.INVENTORY)
  return inventoryPerms.some(perm => permissions.value.includes(perm))
})

// 检查是否有采购管理模块的任意权限
const hasAnyPurchasePermission = computed(() => {
  const purchasePerms = Object.values(ERP_PERMISSIONS.PURCHASE)
  return purchasePerms.some(perm => permissions.value.includes(perm))
})
</script>
```

### 3.4 权限组合使用

```vue
<template>
  <div>
    <!-- 场景 1: 只有查看权限 -->
    <div v-if="hasViewOnly">
      <p>您只能查看，不能操作</p>
    </div>

    <!-- 场景 2: 有查看 + 操作权限 -->
    <div v-else-if="hasViewAndOperate">
      <p>您可以查看和操作</p>
      <el-button v-permission="ERP_PERMISSIONS.INVENTORY.CHECK">
        盘点
      </el-button>
    </div>

    <!-- 场景 3: 有完整权限 -->
    <div v-else-if="hasFullAccess">
      <p>您是管理员，拥有所有权限</p>
      <el-button v-permission="ERP_PERMISSIONS.INVENTORY.CHECK">
        盘点
      </el-button>
      <el-button v-permission="ERP_PERMISSIONS.INVENTORY.TRANSFER">
        调拨
      </el-button>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ERP_PERMISSIONS } from '@/constants/erpPermissions'
import { useUserStore } from '@/stores/user'
import { computed } from 'vue'

const userStore = useUserStore()
const permissions = computed(() => userStore.permissions || [])

const hasViewOnly = computed(() => {
  return permissions.value.includes(ERP_PERMISSIONS.INVENTORY.VIEW) &&
         !permissions.value.includes(ERP_PERMISSIONS.INVENTORY.CHECK) &&
         !permissions.value.includes(ERP_PERMISSIONS.INVENTORY.TRANSFER)
})

const hasViewAndOperate = computed(() => {
  return permissions.value.includes(ERP_PERMISSIONS.INVENTORY.VIEW) &&
         (permissions.value.includes(ERP_PERMISSIONS.INVENTORY.CHECK) ||
          permissions.value.includes(ERP_PERMISSIONS.INVENTORY.TRANSFER))
})

const hasFullAccess = computed(() => {
  const allInventoryPerms = Object.values(ERP_PERMISSIONS.INVENTORY)
  return allInventoryPerms.every(perm => permissions.value.includes(perm))
})
</script>
```

---

## 四、API 接口使用

### 4.1 获取权限列表

```typescript
// 获取所有 ERP 权限定义
import { getPermissionList } from '@/api/merchantPermission'

const fetchPermissions = async () => {
  const res = await getPermissionList()
  const allPermissions = res.data
  const erpPermissions = allPermissions.filter(p => 
    p.code.startsWith('erp:')
  )
  return erpPermissions
}
```

### 4.2 为角色分配权限

```typescript
// 为商家角色分配 ERP 权限
import { assignPermissions } from '@/api/merchantRole'
import { ERP_PERMISSIONS } from '@/constants/erpPermissions'

const assignErpPermissions = async (roleId: number) => {
  const erpPermissionCodes = Object.values(ERP_PERMISSIONS).flatMap(module =>
    Object.values(module)
  )
  
  await assignPermissions(roleId, {
    permissionCodes: erpPermissionCodes
  })
}

// 只分配部分权限
const assignPartialPermissions = async (roleId: number) => {
  await assignPermissions(roleId, {
    permissionCodes: [
      ERP_PERMISSIONS.INVENTORY.VIEW,
      ERP_PERMISSIONS.INVENTORY.CHECK,
      ERP_PERMISSIONS.PURCHASE.VIEW,
      ERP_PERMISSIONS.SALES.VIEW,
    ]
  })
}
```

### 4.3 检查用户权限

```typescript
// 在 store 中检查权限
import { useUserStore } from '@/stores/user'
import { ERP_PERMISSIONS } from '@/constants/erpPermissions'

const userStore = useUserStore()

// 检查单个权限
const hasInventoryView = userStore.hasPermission(ERP_PERMISSIONS.INVENTORY.VIEW)

// 检查多个权限（任意一个）
const hasAnyInventoryPerm = userStore.hasAnyPermission([
  ERP_PERMISSIONS.INVENTORY.VIEW,
  ERP_PERMISSIONS.INVENTORY.CHECK,
])

// 检查多个权限（所有）
const hasAllInventoryPerm = userStore.hasAllPermissions([
  ERP_PERMISSIONS.INVENTORY.VIEW,
  ERP_PERMISSIONS.INVENTORY.CHECK,
  ERP_PERMISSIONS.INVENTORY.TRANSFER,
])
```

---

## 五、常见问题

### Q1: 如何添加新的 ERP 权限？

**A:** 按以下步骤操作：

1. 在 `erpPermissions.ts` 中添加新权限码
2. 执行 SQL 脚本插入权限定义
3. 为相关角色分配新权限
4. 在路由和组件中使用新权限码

```typescript
// 1. 添加权限码
export const ERP_PERMISSIONS = {
  INVENTORY: {
    VIEW: 'erp:inventory:view',
    CHECK: 'erp:inventory:check',
    TRANSFER: 'erp:inventory:transfer',
    EXPORT: 'erp:inventory:export',  // 新增导出权限
  },
  // ...
}
```

```sql
-- 2. 插入权限定义
INSERT INTO merchant_permission 
(permission_code, permission_name, module, action, description, created_at)
VALUES 
('erp:inventory:export', '库存导出', 'erp_inventory', 'export', '导出库存数据', NOW());
```

### Q2: 如何实现权限继承？

**A:** 在角色表中设置父角色，子角色自动继承父角色的所有权限。

```sql
-- 创建角色时指定父角色
INSERT INTO merchant_role (name, description, parent_role_id)
VALUES ('高级商家', '拥有更多权限', 1);  -- 1 为商家角色 ID

-- 查询时自动包含父角色权限
SELECT DISTINCT permission_code
FROM merchant_permission
WHERE role_id = 当前角色 ID OR role_id = (SELECT parent_role_id FROM merchant_role WHERE id = 当前角色 ID)
```

### Q3: 如何临时授予权限？

**A:** 使用权限有效期字段（需先在表中添加 `expire_at` 字段）。

```sql
-- 授予临时权限（7 天有效）
INSERT INTO merchant_permission 
(role_id, permission_code, permission_name, module, action, description, created_at, expire_at)
VALUES 
(1, 'erp:inventory:export', '库存导出', 'erp_inventory', 'export', '临时导出权限', NOW(), DATE_ADD(NOW(), INTERVAL 7 DAY));

-- 查询时过滤掉过期的权限
SELECT * FROM merchant_permission 
WHERE role_id = 1 AND (expire_at IS NULL OR expire_at > NOW());
```

### Q4: 如何记录权限使用日志？

**A:** 在权限验证时记录日志。

```java
@Aspect
@Component
public class PermissionLogAspect {
    
    @Around("@annotation(requirePermission)")
    public Object logPermission(ProceedingJoinPoint pjp, RequirePermission requirePermission) 
            throws Throwable {
        
        String permission = Arrays.toString(requirePermission.value());
        String method = pjp.getSignature().getName();
        String user = getCurrentUsername();
        
        log.info("权限使用 - 用户：{}, 方法：{}, 权限：{}", user, method, permission);
        
        return pjp.proceed();
    }
}
```

---

## 六、最佳实践

1. **权限命名统一**：使用 `模块：功能：操作` 格式
2. **最小权限原则**：默认不授予权限，按需分配
3. **前后端双重验证**：前端控制 UI，后端控制数据
4. **权限缓存**：将权限缓存到 Redis，提高性能
5. **定期审计**：定期检查权限分配情况
6. **权限分组**：按模块分组管理权限
7. **文档化**：维护权限码清单和使用说明

---

**最后更新**：2026-04-26  
**维护人**：开发团队
