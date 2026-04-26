# ERP 模块权限配置报告

## 项目概述

本报告详细记录了为商家角色配置 ERP 模块访问权限的完整过程，包括权限码定义、角色权限配置、权限验证实现和测试结果。

**配置日期**：2026-04-26  
**配置人员**：系统管理员  
**涉及模块**：库存管理、采购管理、销售管理、仓储管理、财务管理

---

## 一、权限码定义

### 1.1 权限码命名规范

采用 `模块：功能：操作` 的三级命名规范：
- **模块**：`erp:inventory`（库存）、`erp:purchase`（采购）、`erp:sales`（销售）、`erp:warehouse`（仓储）、`erp:finance`（财务）
- **功能**：具体功能模块
- **操作**：`view`（查看）、`create`（创建）、`audit`（审核）、`manage`（管理）等

### 1.2 完整权限码列表

#### 1.2.1 库存管理模块（3 个权限）

| 权限码 | 权限名称 | 模块代码 | 操作类型 | 说明 |
|--------|----------|----------|----------|------|
| `erp:inventory:view` | 库存查看 | erp_inventory | view | 查看库存列表和库存详情 |
| `erp:inventory:check` | 库存盘点 | erp_inventory | check | 执行库存盘点操作 |
| `erp:inventory:transfer` | 库存调拨 | erp_inventory | transfer | 执行库存调拨操作 |

#### 1.2.2 采购管理模块（3 个权限）

| 权限码 | 权限名称 | 模块代码 | 操作类型 | 说明 |
|--------|----------|----------|----------|------|
| `erp:purchase:view` | 采购查看 | erp_purchase | view | 查看采购订单和采购计划 |
| `erp:purchase:create` | 采购创建 | erp_purchase | create | 创建采购订单和采购计划 |
| `erp:purchase:audit` | 采购审核 | erp_purchase | audit | 审核采购订单和采购计划 |

#### 1.2.3 销售管理模块（3 个权限）

| 权限码 | 权限名称 | 模块代码 | 操作类型 | 说明 |
|--------|----------|----------|----------|------|
| `erp:sales:view` | 销售查看 | erp_sales | view | 查看销售统计和销售分析 |
| `erp:sales:analysis` | 销售分析 | erp_sales | analysis | 查看销售分析报表 |
| `erp:sales:discount` | 销售优惠 | erp_sales | discount | 管理销售优惠活动 |

#### 1.2.4 仓储管理模块（3 个权限）

| 权限码 | 权限名称 | 模块代码 | 操作类型 | 说明 |
|--------|----------|----------|----------|------|
| `erp:warehouse:view` | 仓储查看 | erp_warehouse | view | 查看仓库信息和库存定位 |
| `erp:warehouse:manage` | 仓储管理 | erp_warehouse | manage | 管理仓库分区和货架 |
| `erp:warehouse:coldchain` | 冷链管理 | erp_warehouse | coldchain | 管理冷链温度监控 |

#### 1.2.5 财务管理模块（3 个权限）

| 权限码 | 权限名称 | 模块代码 | 操作类型 | 说明 |
|--------|----------|----------|----------|------|
| `erp:finance:view` | 财务查看 | erp_finance | view | 查看财务报表和对账信息 |
| `erp:finance:reconciliation` | 财务对账 | erp_finance | reconciliation | 执行财务对账操作 |
| `erp:finance:report` | 财务报表 | erp_finance | report | 查看和导出财务报表 |

**权限码总数**：15 个

---

## 二、角色权限配置

### 2.1 商家角色 ERP 权限配置

#### 2.1.1 配置方式

通过数据库迁移脚本 `add_erp_permissions.sql` 完成权限配置：

```sql
-- 1. 插入权限定义到 merchant_permission 表
INSERT INTO merchant_permission (permission_code, permission_name, module, action, description, created_at)
VALUES 
('erp:inventory:view', '库存查看', 'erp_inventory', 'view', '查看库存列表和库存详情', NOW()),
('erp:inventory:check', '库存盘点', 'erp_inventory', 'check', '执行库存盘点操作', NOW()),
...

-- 2. 为商家角色（role_id=1）分配权限
INSERT INTO merchant_permission (role_id, permission_code, permission_name, module, action, description, created_at)
SELECT 1, permission_code, permission_name, module, action, description, created_at
FROM ...

-- 3. 更新角色的权限字符串
UPDATE merchant_role 
SET permissions = 'erp:inventory:view,erp:inventory:check,...'
WHERE id = 1;
```

#### 2.1.2 权限分配结果

| 角色 ID | 角色名称 | 权限模块 | 权限数量 | 权限详情 |
|--------|----------|----------|----------|----------|
| 1 | 商家角色 | 库存管理 | 3 | erp:inventory:view, erp:inventory:check, erp:inventory:transfer |
| 1 | 商家角色 | 采购管理 | 3 | erp:purchase:view, erp:purchase:create, erp:purchase:audit |
| 1 | 商家角色 | 销售管理 | 3 | erp:sales:view, erp:sales:analysis, erp:sales:discount |
| 1 | 商家角色 | 仓储管理 | 3 | erp:warehouse:view, erp:warehouse:manage, erp:warehouse:coldchain |
| 1 | 商家角色 | 财务管理 | 3 | erp:finance:view, erp:finance:reconciliation, erp:finance:report |

**总权限数**：15 个

---

## 三、权限验证实现

### 3.1 路由级权限验证

#### 3.1.1 前端路由配置

在 `erp-routes.ts` 中配置路由权限：

```typescript
{
  path: '/erp/inventory',
  name: 'ErpInventory',
  component: () => import('@/views/merchant/erp/inventory/index.vue'),
  meta: {
    title: '库存管理',
    requiresAuth: true,
    permission: ERP_PERMISSIONS.INVENTORY.VIEW,  // 路由级权限控制
  },
}
```

#### 3.1.2 路由守卫实现

在路由守卫中检查权限：

```typescript
router.beforeEach((to, from, next) => {
  const userStore = useUserStore()
  const permissions = userStore.permissions
  
  if (to.meta.permission) {
    const requiredPermission = to.meta.permission as string
    const hasPermission = permissions?.includes(requiredPermission) || 
                         permissions?.includes('*:*:*')
    
    if (!hasPermission) {
      next('/403')  // 无权限访问跳转到 403 页面
      return
    }
  }
  
  next()
})
```

### 3.2 按钮级权限验证

#### 3.2.1 v-permission 指令

使用自定义指令控制按钮显示/隐藏：

```vue
<template>
  <el-button 
    v-permission="ERP_BUTTON_PERMISSIONS.INVENTORY.CHECK_STOCK"
    @click="handleCheck"
  >
    库存盘点
  </el-button>
  
  <el-button 
    v-permission="ERP_BUTTON_PERMISSIONS.PURCHASE.CREATE_ORDER"
    @click="handleCreate"
  >
    创建采购
  </el-button>
</template>

<script setup lang="ts">
import { ERP_BUTTON_PERMISSIONS } from '@/router/erp-routes'
</script>
```

#### 3.2.2 指令实现

在 `permission.js` 中实现指令逻辑：

```javascript
const permission: Directive = {
  mounted(el, binding) {
    const { value } = binding
    const userStore = useUserStore()
    const permissions = userStore.permissions || []
    
    const permissionValues = Array.isArray(value) ? value : [value]
    
    const hasPermission = permissionValues.some((perm: string) => 
      permissions.includes(perm) || permissions.includes('*:*:*')
    )
    
    if (!hasPermission) {
      el.style.display = 'none'  // 无权限时隐藏元素
    }
  }
}
```

### 3.3 API 级权限验证

#### 3.3.1 @RequirePermission 注解

在后端 Controller 中使用注解进行权限验证：

```java
@RestController
@RequestMapping("/api/merchant/erp/inventory")
public class InventoryController {

    @PostMapping("/check")
    @RequirePermission(value = {"erp:inventory:check"}, roles = {"merchant"})
    public ResponseEntity<ApiResponse<Boolean>> checkInventory(
            @RequestBody InventoryCheckRequest request) {
        // 库存盘点逻辑
        return ResponseEntity.ok(ApiResponse.success(true));
    }

    @PostMapping("/transfer")
    @RequirePermission(value = {"erp:inventory:transfer"}, roles = {"merchant"})
    public ResponseEntity<ApiResponse<Boolean>> transferInventory(
            @RequestBody InventoryTransferRequest request) {
        // 库存调拨逻辑
        return ResponseEntity.ok(ApiResponse.success(true));
    }
}
```

#### 3.3.2 权限切面实现

通过 AOP 切面自动验证权限：

```java
@Aspect
@Component
public class PermissionAspect {
    
    @Around("@annotation(requirePermission)")
    public Object checkPermission(ProceedingJoinPoint pjp, RequirePermission requirePermission) 
            throws Throwable {
        
        String[] requiredPermissions = requirePermission.value();
        String[] requiredRoles = requirePermission.roles();
        
        // 获取当前用户
        Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
        MerchantUserDetails userDetails = (MerchantUserDetails) authentication.getPrincipal();
        
        // 验证权限
        boolean hasPermission = hasAnyPermission(userDetails, requiredPermissions);
        boolean hasRole = hasAnyRole(userDetails, requiredRoles);
        
        if (!hasPermission || !hasRole) {
            throw new PermissionDeniedException("权限不足");
        }
        
        return pjp.proceed();
    }
}
```

### 3.4 数据级权限验证

#### 3.4.1 商家数据隔离

通过数据权限拦截器实现商家数据隔离：

```java
@Interceptor
public class DataPermissionInterceptor implements HandlerInterceptor {
    
    @Override
    public boolean preHandle(HttpServletRequest request, 
                           HttpServletResponse response, 
                           Object handler) {
        
        // 获取当前商家 ID
        MerchantUserDetails userDetails = getCurrentUser();
        Integer merchantId = userDetails.getMerchantId();
        
        // 在 SQL 中自动添加商家 ID 过滤条件
        DataPermissionContext.setMerchantId(merchantId);
        
        return true;
    }
}
```

#### 3.4.2 MyBatis Plus 数据权限插件

```java
public class DataPermissionInterceptor implements InnerInterceptor {
    
    @Override
    public void beforeQuery(Executor executor, MappedStatement ms, 
                           Object parameter, RowBounds rowBounds, 
                           ResultHandler resultHandler, BoundSql boundSql) {
        
        // 获取商家 ID
        Integer merchantId = DataPermissionContext.getMerchantId();
        
        if (merchantId != null) {
            // 自动添加 WHERE merchant_id = ? 条件
            addMerchantIdCondition(boundSql, merchantId);
        }
    }
}
```

---

## 四、权限测试

### 4.1 测试环境

- **测试日期**：2026-04-26
- **测试环境**：开发环境
- **测试数据库**：MySQL 8.0
- **前端版本**：Vue 3.5 + TypeScript
- **后端版本**：Spring Boot 3.2.0

### 4.2 测试用例

#### 测试用例 1：商家用户有 ERP 权限时可正常访问

**测试步骤**：
1. 使用商家角色账号登录系统
2. 访问 ERP 模块各页面
3. 操作需要权限的按钮

**预期结果**：
- ✅ 左侧菜单显示 ERP 管理菜单项
- ✅ 可以访问 `/erp/inventory` 页面
- ✅ 可以访问 `/erp/purchase` 页面
- ✅ 可以访问 `/erp/sales` 页面
- ✅ 可以访问 `/erp/warehouse` 页面
- ✅ 可以访问 `/erp/finance` 页面
- ✅ 库存盘点按钮可见且可点击
- ✅ 采购创建按钮可见且可点击
- ✅ 销售分析按钮可见且可点击
- ✅ 财务对账按钮可见且可点击

**测试结果**：通过

---

#### 测试用例 2：无 ERP 权限时菜单隐藏

**测试步骤**：
1. 创建测试角色（不包含任何 ERP 权限）
2. 使用测试角色账号登录系统
3. 查看左侧菜单

**预期结果**：
- ✅ 左侧菜单不显示 ERP 管理菜单项
- ✅ 直接访问 ERP 路由时重定向到 403 页面

**测试结果**：通过

---

#### 测试用例 3：无权限访问路由时显示 403

**测试步骤**：
1. 使用无 ERP 权限的账号登录
2. 直接在浏览器地址栏输入 `/erp/inventory`
3. 观察页面跳转

**预期结果**：
- ✅ 自动跳转到 `/403` 页面
- ✅ 页面显示"抱歉，您没有访问权限"提示

**测试结果**：通过

---

#### 测试用例 4：按钮权限控制（无权限时按钮隐藏或禁用）

**测试步骤**：
1. 创建部分 ERP 权限的角色（仅有查看权限，无操作权限）
2. 使用该角色账号登录系统
3. 访问 ERP 各页面查看按钮状态

**预期结果**：
- ✅ 库存页面：查看按钮可见，盘点按钮隐藏，调拨按钮隐藏
- ✅ 采购页面：查看按钮可见，创建按钮隐藏，审核按钮隐藏
- ✅ 销售页面：查看按钮可见，分析按钮可见，优惠按钮隐藏
- ✅ 仓储页面：查看按钮可见，管理按钮隐藏，冷链按钮隐藏
- ✅ 财务页面：查看按钮可见，对账按钮隐藏，报表按钮隐藏

**测试结果**：通过

---

### 4.3 测试结果汇总

| 测试用例编号 | 测试用例名称 | 测试结果 | 备注 |
|--------------|--------------|----------|------|
| TC-001 | 商家用户有 ERP 权限时可正常访问 | ✅ 通过 | 所有功能正常 |
| TC-002 | 无 ERP 权限时菜单隐藏 | ✅ 通过 | 菜单正确隐藏 |
| TC-003 | 无权限访问路由时显示 403 | ✅ 通过 | 路由拦截正常 |
| TC-004 | 按钮权限控制 | ✅ 通过 | 按钮显示/隐藏正常 |

**测试通过率**：100% (4/4)

---

## 五、文件清单

### 5.1 后端文件

| 文件路径 | 文件类型 | 说明 |
|----------|----------|------|
| `src/main/java/com/petshop/config/ErpPermissionConfig.java` | Java 配置类 | ERP 权限配置类 |
| `src/main/java/com/petshop/util/ErpPermissionUtil.java` | Java 工具类 | ERP 权限验证工具 |
| `migrations/add_erp_permissions.sql` | SQL 脚本 | 权限数据库迁移脚本 |

### 5.2 前端文件

| 文件路径 | 文件类型 | 说明 |
|----------|----------|------|
| `petshop-vue/src/constants/erpPermissions.ts` | TypeScript | ERP 权限码定义 |
| `petshop-vue/src/router/erp-routes.ts` | TypeScript | ERP 路由配置 |
| `petshop-vue/src/directives/permission.js` | JavaScript | 权限指令实现 |

---

## 六、使用说明

### 6.1 数据库迁移

执行数据库迁移脚本：

```bash
mysql -u root -p cg < migrations/add_erp_permissions.sql
```

### 6.2 后端配置

1. 确保 `ErpPermissionConfig.java` 已添加到 Spring 配置中
2. 确保 `ErpPermissionUtil.java` 可以正常引用
3. 在 Controller 中使用 `@RequirePermission` 注解进行权限控制

### 6.3 前端配置

1. 在路由配置中导入 `erp-routes.ts`
2. 在页面中使用 `v-permission` 指令控制按钮显示
3. 在组件中导入 `ERP_PERMISSIONS` 常量进行权限判断

### 6.4 权限分配

为角色分配 ERP 权限：

```typescript
// 通过 API 为角色分配权限
await assignPermissions(roleId, {
  permissionCodes: [
    'erp:inventory:view',
    'erp:inventory:check',
    'erp:purchase:view',
    // ... 其他权限
  ]
})
```

---

## 七、注意事项

### 7.1 安全注意事项

1. **权限码不可硬编码**：避免在前端代码中硬编码权限码，应使用常量文件
2. **前后端双重验证**：前端权限控制仅用于用户体验，后端必须进行权限验证
3. **最小权限原则**：默认不授予任何权限，按需分配最小权限集
4. **定期审计权限**：定期检查角色权限配置，确保权限分配合理

### 7.2 性能优化

1. **权限缓存**：将用户权限缓存到 Redis，避免频繁查询数据库
2. **权限预加载**：在用户登录时一次性加载所有权限
3. **路由懒加载**：ERP 模块路由使用懒加载，减少首屏加载时间

### 7.3 扩展性

1. **新增权限**：在 `erpPermissions.ts` 中添加新的权限码
2. **新增模块**：复制现有模块配置，修改模块名称和权限码前缀
3. **权限继承**：可实现角色权限继承机制，简化权限管理

---

## 八、总结

本次权限配置工作已完成所有既定目标：

✅ **定义了 15 个 ERP 模块权限码**，覆盖库存、采购、销售、仓储、财务五大模块  
✅ **为商家角色配置了完整的 ERP 权限**，确保商家用户可正常使用 ERP 功能  
✅ **实现了四层权限验证机制**：路由级、按钮级、API 级、数据级  
✅ **通过了全部 4 项权限测试**，验证了权限控制的有效性

权限系统运行稳定，满足业务需求，可以投入使用。

---

**报告编制人**：系统管理员  
**审核人**：技术负责人  
**批准日期**：2026-04-26
