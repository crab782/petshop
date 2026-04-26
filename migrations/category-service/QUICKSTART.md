# 类目与服务目录管理系统 - 快速开始指南

## 概述

类目与服务目录管理系统是宠物服务平台的核心基础模块，用于统一管理服务和商品的分类体系、准入规则、属性定义以及服务模板。

## 系统组成

### 核心功能

1. **类目管理** - 支持三级树形结构的服务和商品分类
2. **准入规则** - 定义商家入驻类目的资质要求
3. **属性管理** - 定义商品/服务的属性字段
4. **服务模板** - 提供标准化服务套餐模板

### 数据库表

- `service_category` - 服务类目表（6 个一级类目）
- `product_category` - 商品类目表（7 个一级类目）
- `category_access_rule` - 类目准入规则表（8 条规则）
- `category_attribute` - 类目属性表（16 个属性）
- `service_template` - 服务模板表（8 个模板）
- `service_template_item` - 模板服务项表（15 个服务项）
- `category_operation_log` - 类目操作日志表

## 快速开始

### 1. 执行数据库迁移

**方式一：一键执行（推荐）**

```powershell
# 使用 PowerShell 执行
Get-Content e:\g\petshop\migrations\category-service\run_migrations.sql | mysql -u root -p
```

**方式二：分步执行**

```powershell
# 步骤 1：创建表结构
Get-Content e:\g\petshop\migrations\category-service\001_create_category_tables.sql | mysql -u root -p

# 步骤 2：插入初始化数据（等待 5 秒后执行）
Start-Sleep -Seconds 5
Get-Content e:\g\petshop\migrations\category-service\002_init_category_data.sql | mysql -u root -p
```

### 2. 验证数据

```powershell
# 执行验证脚本
Get-Content e:\g\petshop\migrations\category-service\verify_migrations.sql | mysql -u root -p
```

### 3. 查看结果

验证脚本会显示：
- ✅ 服务一级类目：6 个（美容、医疗、训练、寄养、殡葬、其他）
- ✅ 商品一级类目：7 个（食品、药品、活体、智能设备、洗护用品、玩具用品、其他）
- ✅ 准入规则：8 条
- ✅ 类目属性：16 个
- ✅ 服务模板：8 个
- ✅ 模板服务项：15 个
- ✅ 外键约束：全部通过

## 类目体系

### 服务类目（6 个一级类目）

```
美容
├── （可添加二级类目：洗澡、修剪、SPA 等）
医疗
├── （可添加二级类目：诊疗、疫苗、体检等）
训练
├── （可添加二级类目：基础训练、技能训练等）
寄养
├── （可添加二级类目：日托、长期寄养等）
殡葬
├── （可添加二级类目：火化、安葬等）
其他
```

### 商品类目（7 个一级类目）

```
食品
├── （可添加二级类目：主粮、零食、营养品等）
药品
├── （可添加二级类目：处方药、非处方药等）
活体
├── （可添加二级类目：猫、狗、小宠等）
智能设备
├── （可添加二级类目：喂食器、饮水机、猫砂盆等）
洗护用品
├── （可添加二级类目：香波、护毛素、清洁剂等）
玩具用品
├── （可添加二级类目：玩具、窝垫、牵引绳等）
其他
```

## 常用 SQL 操作

### 1. 添加二级类目

```sql
-- 在美容类目下添加"洗澡"二级类目
INSERT INTO service_category (parent_id, level, name, icon, description, sort_order, status, is_leaf)
VALUES (1, 2, '洗澡', '/icons/service/bath.svg', '宠物洗澡服务', 1, 'enabled', 1);

-- 在美容类目下添加"修剪"二级类目
INSERT INTO service_category (parent_id, level, name, icon, description, sort_order, status, is_leaf)
VALUES (1, 2, '修剪', '/icons/service/haircut.svg', '宠物毛发修剪', 2, 'enabled', 1);
```

### 2. 查询类目树

```sql
-- 查询所有一级类目
SELECT id, name, description, sort_order 
FROM service_category 
WHERE level = 1 
ORDER BY sort_order;

-- 查询美容类目的所有子类目
SELECT id, name, level, sort_order 
FROM service_category 
WHERE parent_id = 1 
ORDER BY sort_order;
```

### 3. 查询类目属性

```sql
-- 查询美容类目的所有属性
SELECT ca.attribute_name, ca.attribute_type, ca.attribute_values, ca.is_required
FROM category_attribute ca
WHERE ca.category_type = 'service' AND ca.category_id = 1
ORDER BY ca.sort_order;
```

### 4. 查询服务模板

```sql
-- 查询所有服务模板及其服务项
SELECT 
  st.template_name,
  st.base_price,
  st.base_duration,
  sti.item_name,
  sti.price_adjustment,
  sti.is_optional
FROM service_template st
LEFT JOIN service_template_item sti ON st.id = sti.template_id
WHERE st.category_id = 1
ORDER BY st.id, sti.sort_order;
```

### 5. 查询准入规则

```sql
-- 查询医疗类目的准入规则
SELECT rule_name, rule_description, required_materials, is_mandatory
FROM category_access_rule
WHERE category_type = 'service' AND category_id = 2
ORDER BY sort_order;
```

## 业务场景

### 场景 1：商家申请入驻美容类目

1. 商家在后台选择"美容"类目
2. 系统展示准入规则：
   - 营业执照（必填）
   - 美容师资格证书（可选）
3. 商家上传所需材料
4. 平台管理员审核
5. 审核通过后，商家可以发布美容服务

### 场景 2：商家发布服务

1. 商家选择"美容 > 洗澡"类目
2. 系统展示该类目的属性：
   - 宠物体型（必填）：小型犬/中型犬/大型犬
   - 毛发长度（可选）：短毛/中毛/长毛
   - 服务包含（可选）：洗澡/剪毛/修甲/洁耳
3. 商家可以选择使用模板或自定义
4. 填写服务详情和价格
5. 提交后平台审核（如需要）

### 场景 3：用户搜索服务

1. 用户选择"美容"类目
2. 系统展示所有美容服务
3. 用户可以使用属性筛选：
   - 宠物体型：小型犬
   - 服务包含：洗澡
4. 系统返回匹配的服务列表

## 开发指南

### 后端集成

```java
// 1. 创建实体类
@Data
@Entity
@Table(name = "service_category")
public class ServiceCategory {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Integer id;
    
    private Integer parentId;
    private Integer level;
    private String name;
    private String icon;
    private String description;
    private Integer sortOrder;
    private String status;
    private Boolean isLeaf;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;
}

// 2. 创建 Mapper 接口
@Mapper
public interface ServiceCategoryMapper extends BaseMapper<ServiceCategory> {
    List<ServiceCategory> selectByParentId(Integer parentId);
    List<ServiceCategory> selectByLevel(Integer level);
}

// 3. 创建 Service
@Service
public class ServiceCategoryService extends ServiceImpl<ServiceCategoryMapper, ServiceCategory> {
    
    // 获取一级类目
    public List<ServiceCategory> getLevel1Categories() {
        return lambdaQuery()
            .eq(ServiceCategory::getLevel, 1)
            .orderByAsc(ServiceCategory::getSortOrder)
            .list();
    }
    
    // 获取类目树
    public List<ServiceCategory> getCategoryTree(Integer parentId) {
        return lambdaQuery()
            .eq(ServiceCategory::getParentId, parentId)
            .orderByAsc(ServiceCategory::getSortOrder)
            .list();
    }
}

// 4. 创建 Controller
@RestController
@RequestMapping("/api/categories/services")
public class ServiceCategoryController {
    
    @Autowired
    private ServiceCategoryService categoryService;
    
    @GetMapping
    public ApiResponse<List<ServiceCategory>> getCategories() {
        return ApiResponse.success(categoryService.getLevel1Categories());
    }
    
    @GetMapping("/{id}/children")
    public ApiResponse<List<ServiceCategory>> getChildren(@PathVariable Integer id) {
        return ApiResponse.success(categoryService.getCategoryTree(id));
    }
}
```

### 前端集成

```typescript
// 1. 创建 API 模块
// src/api/category.ts
import request from '@/utils/request'

export function getServiceCategories() {
  return request({
    url: '/api/categories/services',
    method: 'get'
  })
}

export function getServiceCategoryChildren(id: number) {
  return request({
    url: `/api/categories/services/${id}/children`,
    method: 'get'
  })
}

// 2. 在组件中使用
<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { getServiceCategories } from '@/api/category'

const categories = ref([])

onMounted(async () => {
  const result = await getServiceCategories()
  categories.value = result.data
})
</script>

<template>
  <el-select v-model="selectedCategory">
    <el-option
      v-for="cat in categories"
      :key="cat.id"
      :label="cat.name"
      :value="cat.id"
    />
  </el-select>
</template>
```

## 文件清单

```
migrations/category-service/
├── 001_create_category_tables.sql    # 表结构创建脚本
├── 002_init_category_data.sql        # 初始化数据脚本
├── run_migrations.sql                # 主迁移脚本
├── verify_migrations.sql             # 数据验证脚本
├── README.md                         # 使用说明
├── DATABASE_SCHEMA.md                # 表结构详细说明
└── QUICKSTART.md                     # 本文件
```

## 常见问题

### Q1: 如何添加新的类目属性？

```sql
INSERT INTO category_attribute (
  category_type, category_id, attribute_name, 
  attribute_type, attribute_values, 
  is_required, is_searchable, sort_order, status
) VALUES (
  'service', 1, '服务特色', 
  'checkbox', '["上门服务", "夜间服务", "节假日服务"]', 
  0, 1, 4, 'enabled'
);
```

### Q2: 如何禁用某个类目？

```sql
UPDATE service_category 
SET status = 'disabled' 
WHERE id = 6;  -- 禁用"其他"类目
```

### Q3: 如何删除类目及其关联数据？

```sql
-- 外键约束会级联删除关联数据
DELETE FROM service_category WHERE id = 6;
-- 会自动删除：
-- - 该类目下的所有子类目
-- - 关联的准入规则
-- - 关联的属性
-- - 关联的服务模板
```

### Q4: 如何查询某个类目的完整信息？

```sql
SELECT 
  sc.*,
  GROUP_CONCAT(DISTINCT car.rule_name) as rules,
  GROUP_CONCAT(DISTINCT ca.attribute_name) as attributes,
  GROUP_CONCAT(DISTINCT st.template_name) as templates
FROM service_category sc
LEFT JOIN category_access_rule car ON sc.id = car.category_id AND car.category_type = 'service'
LEFT JOIN category_attribute ca ON sc.id = ca.category_id AND ca.category_type = 'service'
LEFT JOIN service_template st ON sc.id = st.category_id
WHERE sc.id = 1
GROUP BY sc.id;
```

## 下一步

1. ✅ 完成数据库迁移
2. ⬜ 开发商家端类目管理功能
3. ⬜ 开发平台端类目审核功能
4. ⬜ 开发前端类目选择组件
5. ⬜ 集成到服务发布流程
6. ⬜ 集成到商品发布流程

## 技术支持

如有问题，请查阅：
- [README.md](./README.md) - 详细使用说明
- [DATABASE_SCHEMA.md](./DATABASE_SCHEMA.md) - 表结构详细说明
- [verify_migrations.sql](./verify_migrations.sql) - 数据验证脚本
