# 商品分类和规格系统使用指南

## 目录
1. [系统概述](#系统概述)
2. [数据库迁移](#数据库迁移)
3. [后端使用说明](#后端使用说明)
4. [前端使用说明](#前端使用说明)
5. [API 接口文档](#API 接口文档)
6. [常见问题](#常见问题)

## 系统概述

商品分类和规格系统为宠物服务平台提供了完整的商品 SKU 管理能力，包括：

### 核心功能
- **多级分类管理**：支持三级分类结构，树形展示
- **规格管理**：支持颜色、尺寸、型号等多种规格
- **规格模板**：可复用的规格组合，提高配置效率
- **SKU 生成器**：根据规格自动生成 SKU 组合
- **SKU 管理**：支持价格、库存、图片等属性管理

### 数据库表结构
```
product_spec           - 商品规格表
product_spec_value     - 规格值表
product_spec_template  - 规格模板表
product_sku            - 商品 SKU 表
product_spec_category  - 规格分类关联表
```

## 数据库迁移

### 步骤 1：执行迁移脚本
```bash
# 进入 MySQL
mysql -u root -p cg

# 执行迁移脚本
source e:\g\petshop\migrations\V20260426__create_product_spec_sku_system.sql
```

### 步骤 2：验证表结构
```sql
-- 查看所有新增的表
SHOW TABLES LIKE 'product_%';

-- 查看规格表结构
DESC product_spec;

-- 查看 SKU 表结构
DESC product_sku;
```

### 步骤 3：查看默认数据
```sql
-- 查看默认规格
SELECT * FROM product_spec WHERE merchant_id = 0;

-- 查看默认规格值
SELECT * FROM product_spec_value;
```

## 后端使用说明

### 1. 实体类说明

#### ProductSpec（商品规格）
```java
- id: 规格 ID
- merchantId: 商家 ID（0 表示平台默认规格）
- name: 规格名称（如：颜色）
- code: 规格编码（如：color）
- type: 规格类型（text/image/number）
- sortOrder: 排序
- enabled: 是否启用
```

#### ProductSku（商品 SKU）
```java
- id: SKU ID
- productId: 商品 ID
- merchantId: 商家 ID
- skuCode: SKU 编码（可选）
- specs: 规格组合（JSON）
- specText: 规格文本描述
- price: 价格
- originalPrice: 原价
- costPrice: 成本价
- stock: 库存
- image: SKU 图片
- barcode: 条形码
- status: 状态
- salesCount: 销量
```

### 2. Service 使用示例

```java
@Autowired
private ProductSpecService productSpecService;

// 获取商家的所有规格
List<ProductSpec> specs = productSpecService.getSpecsByMerchantId(merchantId);

// 获取规格值
List<ProductSpecValue> values = productSpecService.getSpecValues(specId);

// 保存规格
ProductSpec spec = new ProductSpec();
spec.setMerchantId(merchantId);
spec.setName("颜色");
spec.setCode("color");
spec.setType("image");
List<ProductSpecValue> specValues = new ArrayList<>();
// ... 添加规格值
productSpecService.saveSpec(spec, specValues);

// 生成 SKU 组合
List<Map<String, Object>> specList = new ArrayList<>();
// ... 准备规格数据
List<Map<String, Object>> combinations = productSpecService.generateSkuCombinations(specList);

// 保存商品 SKU
List<ProductSku> skus = new ArrayList<>();
// ... 准备 SKU 数据
productSpecService.saveProductSkus(productId, merchantId, skus);
```

### 3. Controller API

所有 API 接口都在 `ProductSpecController` 中定义，基础路径：`/api/merchant/product-specs`

## 前端使用说明

### 1. API 接口导入

```typescript
import {
  getProductSpecs,
  getSpecValues,
  saveSpec,
  deleteSpec,
  getSpecTemplates,
  saveSpecTemplate,
  generateSkuCombinations,
  getProductSkus,
  saveProductSkus,
  batchDeleteSkus,
  updateSkuStatus,
  type ProductSpec,
  type ProductSpecValue,
  type ProductSku
} from '@/api/merchant'
```

### 2. 使用 SKU 生成器组件

```vue
<template>
  <div>
    <h3>商品 SKU 管理</h3>
    <SkuGenerator
      :product-id="productId"
      :merchant-id="merchantId"
      @skus-saved="handleSkusSaved"
    />
  </div>
</template>

<script setup lang="ts">
import SkuGenerator from '@/components/SkuGenerator.vue'

const productId = 123
const merchantId = 456

const handleSkusSaved = (skus: ProductSku[]) => {
  console.log('SKU 保存成功', skus)
}
</script>
```

### 3. 规格管理页面示例

创建 `petshop-vue/src/views/merchant/specs/index.vue`：

```vue
<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { ElMessage } from 'element-plus'
import { getProductSpecs, saveSpec, deleteSpec, type ProductSpec } from '@/api/merchant'

const specs = ref<ProductSpec[]>([])
const dialogVisible = ref(false)
const form = ref({
  name: '',
  code: '',
  type: 'text'
})

const loadSpecs = async () => {
  specs.value = await getProductSpecs()
}

const handleAdd = () => {
  form.value = { name: '', code: '', type: 'text' }
  dialogVisible.value = true
}

const handleSubmit = async () => {
  await saveSpec(form.value)
  ElMessage.success('保存成功')
  dialogVisible.value = false
  loadSpecs()
}

const handleDelete = async (id: number) => {
  await deleteSpec(id)
  ElMessage.success('删除成功')
  loadSpecs()
}

onMounted(() => {
  loadSpecs()
})
</script>

<template>
  <div class="merchant-specs">
    <el-button type="primary" @click="handleAdd">添加规格</el-button>
    
    <el-table :data="specs">
      <el-table-column prop="name" label="规格名称" />
      <el-table-column prop="code" label="规格编码" />
      <el-table-column prop="type" label="类型" />
      <el-table-column label="操作">
        <template #default="{ row }">
          <el-button @click="handleDelete(row.id)">删除</el-button>
        </template>
      </el-table-column>
    </el-table>
    
    <el-dialog v-model="dialogVisible" title="添加规格">
      <el-form :model="form">
        <el-form-item label="规格名称">
          <el-input v-model="form.name" />
        </el-form-item>
        <el-form-item label="规格编码">
          <el-input v-model="form.code" />
        </el-form-item>
        <el-form-item label="规格类型">
          <el-select v-model="form.type">
            <el-option label="文本" value="text" />
            <el-option label="图片" value="image" />
            <el-option label="数字" value="number" />
          </el-select>
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="dialogVisible = false">取消</el-button>
        <el-button type="primary" @click="handleSubmit">确定</el-button>
      </template>
    </el-dialog>
  </div>
</template>
```

## API 接口文档

### 获取规格列表
```
GET /api/merchant/product-specs
Response: ProductSpec[]
```

### 获取规格值
```
GET /api/merchant/product-specs/{specId}/values
Response: ProductSpecValue[]
```

### 保存规格
```
POST /api/merchant/product-specs
Body: {
  name: string
  code: string
  type: string
  values?: ProductSpecValue[]
}
```

### 删除规格
```
DELETE /api/merchant/product-specs/{id}
```

### 获取规格模板
```
GET /api/merchant/product-specs/templates
Response: ProductSpecTemplate[]
```

### 保存规格模板
```
POST /api/merchant/product-specs/templates
Body: ProductSpecTemplate
```

### 生成 SKU 组合
```
POST /api/merchant/product-specs/generate-sku-combinations
Body: specs[] (规格数组)
Response: 组合数组
```

### 获取商品 SKU
```
GET /api/merchant/product-specs/products/{productId}/skus
Response: ProductSku[]
```

### 保存商品 SKU
```
POST /api/merchant/product-specs/products/{productId}/skus
Body: ProductSku[]
```

### 批量删除 SKU
```
DELETE /api/merchant/product-specs/skus/batch
Body: ids[] (ID 数组)
```

### 更新 SKU 状态
```
PUT /api/merchant/product-specs/skus/{id}/status
Body: { status: 'enabled' | 'disabled' }
```

## 常见问题

### Q1: 如何添加新的规格？
A: 可以通过以下方式添加：
1. 直接插入数据库（平台默认规格）
2. 通过 API 接口添加（商家自定义规格）
3. 在前端规格管理页面添加

### Q2: SKU 组合太多怎么办？
A: 建议采取以下措施：
1. 限制每个规格的可选值数量（建议不超过 5 个）
2. 限制规格数量（建议不超过 3 个规格）
3. 使用规格模板，只选择常用的组合

### Q3: 如何处理 SKU 图片？
A: SKU 图片有两种方式：
1. 使用规格值的图片（如颜色对应的图片）
2. 单独上传 SKU 图片（覆盖商品主图）

### Q4: 库存如何管理？
A: 库存管理策略：
1. 每个 SKU 独立管理库存
2. 商品总库存 = 所有 SKU 库存之和
3. 支持库存预警功能

### Q5: 价格如何设置？
A: 价格设置建议：
1. 为每个 SKU 设置独立价格
2. 支持批量设置价格
3. 商品价格范围自动更新（min_price, max_price）

## 最佳实践

### 1. 规格命名规范
- 使用简洁明了的名称
- 规格编码使用英文小写
- 保持规格名称的一致性

### 2. SKU 编码规则
建议采用以下格式：
```
{商品 ID}-{规格 1 编码}-{规格 2 编码}
例：123-red-xl
```

### 3. 图片上传
- 规格值图片建议使用统一尺寸
- SKU 图片可选，用于展示该规格的具体外观
- 图片上传到 CDN，存储 URL

### 4. 性能优化
- 限制最大 SKU 组合数量（建议不超过 100 个）
- 使用缓存存储常用规格模板
- 批量操作使用事务处理

## 下一步开发建议

1. **完善分类管理**
   - 实现树形分类展示
   - 添加拖拽排序功能
   - 支持分类图标上传

2. **增强 SKU 管理**
   - 添加 SKU 图片上传
   - 支持 SKU 批量导入导出
   - 实现 SKU 销售统计

3. **优化用户体验**
   - 添加规格选择预览
   - 实现快速复制 SKU
   - 提供规格推荐功能

4. **数据可视化**
   - SKU 销售排行
   - 规格偏好分析
   - 库存预警报表
