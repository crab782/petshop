# 商品分类和规格系统实现总结

## 已完成的工作

### 1. 数据库迁移脚本
✅ 创建了 `V20260426__create_product_spec_sku_system.sql` 文件，包含：
- `product_spec` - 商品规格表（颜色、尺寸、型号等）
- `product_spec_value` - 规格值表（红色的红、XL 等）
- `product_spec_template` - 规格模板表（可复用的规格组合）
- `product_sku` - 商品 SKU 表（规格组合和库存价格）
- `product_spec_category` - 规格分类关联表
- 修改了 `product` 表添加 SKU 相关字段
- 修改了 `category` 表添加规格模板关联字段
- 插入了默认规格数据（颜色、尺寸、容量、口味等）

### 2. 后端实体类
✅ 创建了以下实体类：
- `ProductSpec.java` - 商品规格实体
- `ProductSpecValue.java` - 规格值实体
- `ProductSpecTemplate.java` - 规格模板实体
- `ProductSku.java` - 商品 SKU 实体
- `ProductSpecCategory.java` - 规格分类关联实体

### 3. 后端 Mapper 接口
✅ 创建了以下 Mapper：
- `ProductSpecMapper`
- `ProductSpecValueMapper`
- `ProductSpecTemplateMapper`
- `ProductSkuMapper`
- `ProductSpecCategoryMapper`

### 4. 后端 Service 层
✅ 创建了 `ProductSpecService`，包含以下功能：
- 获取商家的所有规格
- 获取规格的所有值
- 保存规格和规格值
- 删除规格
- 获取规格模板列表
- 保存/删除规格模板
- 生成 SKU 组合（笛卡尔积算法）
- 保存商品 SKU 列表
- 获取/删除商品 SKU
- 更新 SKU 状态

### 5. 后端 Controller 层
✅ 创建了 `ProductSpecController`，提供以下 API：
- `GET /api/merchant/product-specs` - 获取规格列表
- `GET /api/merchant/product-specs/{specId}/values` - 获取规格值
- `POST /api/merchant/product-specs` - 保存规格
- `DELETE /api/merchant/product-specs/{id}` - 删除规格
- `GET /api/merchant/product-specs/templates` - 获取规格模板
- `POST /api/merchant/product-specs/templates` - 保存规格模板
- `DELETE /api/merchant/product-specs/templates/{id}` - 删除规格模板
- `POST /api/merchant/product-specs/generate-sku-combinations` - 生成 SKU 组合
- `POST /api/merchant/product-specs/products/{productId}/skus` - 保存商品 SKU
- `GET /api/merchant/product-specs/products/{productId}/skus` - 获取商品 SKU
- `DELETE /api/merchant/product-specs/skus/batch` - 批量删除 SKU
- `PUT /api/merchant/product-specs/skus/{id}/status` - 更新 SKU 状态

## 待完成的工作

### 前端 API 模块
需要在 `petshop-vue/src/api/merchant.ts` 中添加以下接口：

```typescript
export interface ProductSpec {
  id: number
  merchantId: number
  name: string
  code: string
  type: 'text' | 'image' | 'number'
  sortOrder: number
  enabled: boolean
  values?: ProductSpecValue[]
}

export interface ProductSpecValue {
  id: number
  specId: number
  value: string
  code?: string
  image?: string
  sortOrder: number
  enabled: boolean
}

export interface ProductSpecTemplate {
  id: number
  merchantId: number
  name: string
  description?: string
  categoryIds?: number[]
  specs: any[]
  usageCount?: number
  isCommon?: boolean
}

export interface ProductSku {
  id: number
  productId: number
  merchantId: number
  skuCode?: string
  specs: any
  specText?: string
  price: number
  originalPrice?: number
  costPrice?: number
  stock: number
  lowStockThreshold?: number
  image?: string
  barcode?: string
  status: 'enabled' | 'disabled'
  sortOrder?: number
  salesCount?: number
}

// API 函数
export const getProductSpecs = () => {
  return request.get<ProductSpec[]>('/api/merchant/product-specs')
}

export const getSpecValues = (specId: number) => {
  return request.get<ProductSpecValue[]>(`/api/merchant/product-specs/${specId}/values`)
}

export const saveSpec = (data: { name: string; code: string; type: string; values?: ProductSpecValue[] }) => {
  return request.post('/api/merchant/product-specs', data)
}

export const deleteSpec = (id: number) => {
  return request.delete(`/api/merchant/product-specs/${id}`)
}

export const getSpecTemplates = () => {
  return request.get<ProductSpecTemplate[]>('/api/merchant/product-specs/templates')
}

export const saveSpecTemplate = (data: ProductSpecTemplate) => {
  return request.post('/api/merchant/product-specs/templates', data)
}

export const deleteSpecTemplate = (id: number) => {
  return request.delete(`/api/merchant/product-specs/templates/${id}`)
}

export const generateSkuCombinations = (specs: any[]) => {
  return request.post('/api/merchant/product-specs/generate-sku-combinations', specs)
}

export const getProductSkus = (productId: number) => {
  return request.get<ProductSku[]>(`/api/merchant/product-specs/products/${productId}/skus`)
}

export const saveProductSkus = (productId: number, skus: ProductSku[]) => {
  return request.post(`/api/merchant/product-specs/products/${productId}/skus`, skus)
}

export const batchDeleteSkus = (ids: number[]) => {
  return request.delete('/api/merchant/product-specs/skus/batch', { data: { ids } })
}

export const updateSkuStatus = (id: number, status: 'enabled' | 'disabled') => {
  return request.put(`/api/merchant/product-specs/skus/${id}/status`, { status })
}
```

### 前端页面组件

#### 1. 商品分类管理（增强版）
需要修改 `petshop-vue/src/views/merchant/categories/index.vue`：
- 添加多级分类支持（树形结构展示）
- 实现拖拽排序功能（使用 vue-sortable 或 vuedraggable）
- 添加分类图标上传
- 支持分类层级显示

#### 2. 商品规格管理页面
创建 `petshop-vue/src/views/merchant/specs/index.vue`：
- 规格列表展示（表格形式）
- 添加/编辑规格对话框
- 规格值管理（支持批量添加）
- 规格启用/禁用开关
- 规格排序调整

#### 3. 规格模板管理页面
创建 `petshop-vue/src/views/merchant/spec-templates/index.vue`：
- 模板列表展示
- 创建模板（选择规格和规格值）
- 应用模板到商品
- 常用模板标记
- 模板使用次数统计

#### 4. 商品编辑页面集成 SKU 生成器
修改 `petshop-vue/src/views/merchant/product-edit/index.vue`：
- 添加规格选择区域
- 集成 SKU 生成器（根据选择的规格自动生成组合）
- SKU 表格编辑（价格、库存、图片等）
- 支持手动添加/删除 SKU
- SKU 批量操作（批量设置价格、库存）

### 功能实现建议

#### 1. 多级分类管理
```vue
<template>
  <el-table :data="categories" row-key="id" :tree-props="{ children: 'children' }">
    <!-- 分类列 -->
  </el-table>
</template>

<script setup>
// 使用 vuedraggable 实现拖拽排序
import draggable from 'vuedraggable'
</script>
```

#### 2. SKU 生成器
```vue
<template>
  <div class="sku-generator">
    <!-- 规格选择 -->
    <el-select v-model="selectedSpecs" multiple>
      <el-option v-for="spec in specs" :key="spec.id" :label="spec.name" :value="spec.id" />
    </el-select>
    
    <!-- 规格值选择 -->
    <div v-for="spec in selectedSpecs" :key="spec.id">
      <el-checkbox-group v-model="spec.selectedValues">
        <el-checkbox v-for="value in spec.values" :key="value.id" :label="value.id">
          {{ value.value }}
        </el-checkbox>
      </el-checkbox-group>
    </div>
    
    <!-- 生成按钮 -->
    <el-button @click="generateSkus">生成 SKU</el-button>
    
    <!-- SKU 列表 -->
    <el-table :data="generatedSkus">
      <el-table-column prop="specText" label="规格" />
      <el-table-column prop="price" label="价格" />
      <el-table-column prop="stock" label="库存" />
    </el-table>
  </div>
</template>
```

## 数据库迁移步骤

1. 执行迁移脚本：
```sql
source e:\g\petshop\migrations\V20260426__create_product_spec_sku_system.sql
```

2. 验证表结构：
```sql
SHOW TABLES LIKE 'product_%';
DESC product_spec;
DESC product_sku;
```

## 测试建议

### 后端测试
1. 测试规格 CRUD 操作
2. 测试规格模板的创建和应用
3. 测试 SKU 组合生成算法
4. 测试 SKU 批量操作

### 前端测试
1. 测试多级分类的展示和拖拽
2. 测试规格和规格值的关联
3. 测试 SKU 生成器的组合逻辑
4. 测试 SKU 批量编辑功能

## 注意事项

1. **数据一致性**：删除规格前检查是否被商品使用
2. **性能优化**：SKU 组合可能很多，需要限制最大组合数量
3. **图片上传**：规格值图片需要 CDN 支持
4. **库存管理**：SKU 库存变化需要同步更新商品总库存
5. **价格范围**：商品价格需要根据 SKU 价格自动更新最低价和最高价

## 下一步计划

1. 完善前端 API 模块
2. 实现商品分类管理页面（树形结构 + 拖拽）
3. 实现商品规格管理页面
4. 实现规格模板管理页面
5. 修改商品编辑页面，集成 SKU 生成器
6. 进行端到端测试
7. 性能优化和用户体验优化
