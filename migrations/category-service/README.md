# 类目与服务目录管理系统数据库迁移

## 概述

本目录包含类目与服务目录管理系统的数据库迁移脚本，用于管理宠物服务平台的服务类目和商品类目体系。

## 文件说明

### 表结构迁移

- **001_create_category_tables.sql** - 创建 7 张核心表：
  1. `service_category` - 服务类目表
  2. `product_category` - 商品类目表
  3. `category_access_rule` - 类目准入规则表
  4. `category_attribute` - 类目属性表
  5. `service_template` - 服务模板表
  6. `service_template_item` - 模板服务项表
  7. `category_operation_log` - 类目操作日志表

### 初始化数据

- **002_init_category_data.sql** - 插入初始化数据：
  - 服务一级类目（6 个）：美容、医疗、训练、寄养、殡葬、其他
  - 商品一级类目（7 个）：食品、药品、活体、智能设备、洗护用品、玩具用品、其他
  - 类目准入规则示例
  - 类目属性示例
  - 服务模板示例
  - 模板服务项示例

## 执行方式

### 方式一：单独执行

```powershell
# 1. 创建表结构
mysql -u root -p < migrations/category-service/001_create_category_tables.sql

# 2. 插入初始化数据（等待表结构创建完成后执行）
mysql -u root -p < migrations/category-service/002_init_category_data.sql
```

### 方式二：使用主脚本

```powershell
# 执行主脚本（会自动按顺序执行所有迁移）
mysql -u root -p < migrations/category-service/run_migrations.sql
```

## 数据库配置

- **数据库**: cg
- **字符集**: utf8mb4
- **排序规则**: utf8mb4_unicode_ci
- **引擎**: InnoDB

## 表结构说明

### 1. service_category - 服务类目表

用于管理宠物服务的一级、二级、三级类目，支持树形结构。

**关键字段**:
- `parent_id`: 父类目 ID（0 表示一级类目）
- `level`: 类目层级（1/2/3）
- `name`: 类目名称
- `icon`: 图标 URL
- `sort_order`: 排序
- `is_leaf`: 是否叶子节点

### 2. product_category - 商品类目表

用于管理宠物商品的一级、二级、三级类目，支持树形结构。

**字段结构同 service_category**

### 3. category_access_rule - 类目准入规则表

定义商家入驻某个类目需要满足的资质要求。

**关键字段**:
- `category_type`: 类目类型（service/product）
- `category_id`: 关联的类目 ID
- `rule_type`: 规则类型（qualification/brand/other）
- `rule_name`: 规则名称
- `required_materials`: 所需材料（JSON 格式）
- `is_mandatory`: 是否必填

### 4. category_attribute - 类目属性表

定义某个类目的商品/服务需要填写的属性字段。

**关键字段**:
- `category_type`: 类目类型
- `category_id`: 关联的类目 ID
- `attribute_name`: 属性名称
- `attribute_type`: 属性类型（text/number/select/checkbox/date）
- `attribute_values`: 可选值（JSON 格式）
- `is_required`: 是否必填
- `is_searchable`: 是否可搜索

### 5. service_template - 服务模板表

定义标准服务的模板，便于商家快速创建服务。

**关键字段**:
- `template_name`: 模板名称
- `category_id`: 关联的服务类目
- `base_price`: 基础价格
- `base_duration`: 基础时长（分钟）
- `template_type`: 模板类型（standard/custom）

### 6. service_template_item - 模板服务项表

服务模板包含的具体服务项。

**关键字段**:
- `template_id`: 关联的模板 ID
- `item_name`: 服务项名称
- `price_adjustment`: 价格调整
- `duration_adjustment`: 时长调整
- `is_optional`: 是否可选

### 7. category_operation_log - 类目操作日志表

记录所有类目相关的操作日志。

**关键字段**:
- `operator_id`: 操作人 ID
- `operator_type`: 操作人类型（admin/merchant）
- `operation_type`: 操作类型（create/update/delete/enable/disable/audit）
- `target_type`: 目标类型
- `target_id`: 目标 ID
- `operation_detail`: 操作详情（JSON）
- `ip_address`: 操作 IP

## 初始化数据详情

### 服务一级类目（6 个）

| ID | 名称 | 描述 |
|----|------|------|
| 1 | 美容 | 宠物美容服务，包括洗澡、修剪、造型设计等 |
| 2 | 医疗 | 宠物医疗服务，包括诊疗、疫苗、体检、手术等 |
| 3 | 训练 | 宠物行为训练，包括基础训练、技能训练、矫正训练等 |
| 4 | 寄养 | 宠物寄养服务，包括日托、长期寄养、VIP 寄养等 |
| 5 | 殡葬 | 宠物殡葬服务，包括火化、安葬、纪念等 |
| 6 | 其他 | 其他宠物服务 |

### 商品一级类目（7 个）

| ID | 名称 | 描述 |
|----|------|------|
| 101 | 食品 | 宠物食品，包括主粮、零食、营养品等 |
| 102 | 药品 | 宠物药品，包括处方药、非处方药、保健品等 |
| 103 | 活体 | 活体宠物，包括猫、狗、小宠等 |
| 104 | 智能设备 | 宠物智能设备，包括喂食器、饮水机、智能猫砂盆等 |
| 105 | 洗护用品 | 宠物洗护用品，包括香波、护毛素、清洁剂等 |
| 106 | 玩具用品 | 宠物玩具用品，包括玩具、窝垫、牵引绳等 |
| 107 | 其他 | 其他宠物商品 |

## 外键约束

- `category_access_rule.category_id` → `service_category.id` 或 `product_category.id`
- `category_attribute.category_id` → `service_category.id` 或 `product_category.id`
- `service_template.category_id` → `service_category.id`
- `service_template_item.template_id` → `service_template.id`

## 索引设计

### 服务类目表索引
- `idx_parent_id`: 父类目 ID 索引（树形查询）
- `idx_level`: 层级索引
- `idx_sort_order`: 排序索引
- `idx_status`: 状态索引

### 商品类目表索引
- 同服务类目表

### 准入规则表索引
- `idx_category_type`: 类目类型索引
- `idx_category_id`: 类目 ID 索引
- `idx_rule_type`: 规则类型索引
- `idx_status`: 状态索引

### 类目属性表索引
- `idx_category_type`: 类目类型索引
- `idx_category_id`: 类目 ID 索引
- `idx_attribute_type`: 属性类型索引
- `idx_status`: 状态索引

### 服务模板表索引
- `idx_category_id`: 类目 ID 索引
- `idx_template_type`: 模板类型索引
- `idx_status`: 状态索引

### 模板服务项表索引
- `idx_template_id`: 模板 ID 索引
- `idx_is_optional`: 是否可选索引
- `idx_status`: 状态索引

### 操作日志表索引
- `idx_operator_id`: 操作人 ID 索引
- `idx_operator_type`: 操作人类型索引
- `idx_operation_type`: 操作类型索引
- `idx_target_type`: 目标类型索引
- `idx_target_id`: 目标 ID 索引
- `idx_created_at`: 创建时间索引

## 扩展说明

### 添加二级类目

```sql
-- 在美容类目下添加二级类目
INSERT INTO service_category (parent_id, level, name, icon, description, sort_order, status, is_leaf)
VALUES (1, 2, '洗澡', '/icons/service/bath.svg', '宠物洗澡服务', 1, 'enabled', 1);

INSERT INTO service_category (parent_id, level, name, icon, description, sort_order, status, is_leaf)
VALUES (1, 2, '修剪', '/icons/service/haircut.svg', '宠物毛发修剪', 2, 'enabled', 1);
```

### 添加类目属性

```sql
-- 为洗澡服务添加属性
INSERT INTO category_attribute (category_type, category_id, attribute_name, attribute_type, attribute_values, is_required, is_searchable, sort_order, status)
VALUES ('service', 1, '水温', 'select', '["常温", "温水", "热水"]', 0, 0, 1, 'enabled');
```

## 注意事项

1. 执行迁移前请备份数据库
2. 确保 MySQL 版本 >= 8.0
3. 确保数据库字符集为 utf8mb4
4. 外键约束在插入数据前需要禁用，插入完成后启用
5. 生产环境执行前请在测试环境验证

## 相关文件

- 主迁移脚本：`run_migrations.sql`
- 表结构：`001_create_category_tables.sql`
- 初始化数据：`002_init_category_data.sql`
