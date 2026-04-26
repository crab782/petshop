# 类目与服务目录管理系统 - 数据库表结构说明

## 实体关系图（ER Diagram）

```
┌─────────────────────────┐
│   service_category      │
│   ──────────────────    │
│   PK id                 │
│   FK parent_id          │
│      level              │
│      name               │
│      icon               │
│      description        │
│      sort_order         │
│      status             │
│      is_leaf            │
│      created_at         │
│      updated_at         │
└─────────────────────────┘
           │
           │ 1:N
           ▼
┌─────────────────────────┐       ┌─────────────────────────┐
│   category_access_rule  │       │    category_attribute   │
│   ──────────────────    │       │   ──────────────────    │
│   PK id                 │       │   PK id                 │
│   FK category_id        │       │   FK category_id        │
│      category_type      │       │      category_type      │
│      rule_type          │       │      attribute_name     │
│      rule_name          │       │      attribute_type     │
│      rule_description   │       │      attribute_values   │
│      required_materials │       │      default_value      │
│      is_mandatory       │       │      is_required        │
│      sort_order         │       │      is_searchable      │
│      status             │       │      sort_order         │
│      created_at         │       │      status             │
│      updated_at         │       │      created_at         │
│                         │       │      updated_at         │
└─────────────────────────┘       └─────────────────────────┘

┌─────────────────────────┐
│   service_category      │
│   ──────────────────    │
│   PK id                 │
└─────────────────────────┘
           │
           │ 1:N
           ▼
┌─────────────────────────┐       ┌─────────────────────────┐
│   service_template      │       │  service_template_item  │
│   ──────────────────    │       │   ──────────────────    │
│   PK id                 │       │   PK id                 │
│   FK category_id        │       │   FK template_id        │
│      template_name      │       │      item_name          │
│      description        │       │      item_description   │
│      base_price         │       │      price_adjustment   │
│      base_duration      │       │      duration_adjustment│
│      template_type      │       │      is_optional        │
│      status             │       │      sort_order         │
│      created_at         │       │      status             │
│      updated_at         │       │      created_at         │
│                         │       │      updated_at         │
└─────────────────────────┘       └─────────────────────────┘

┌─────────────────────────┐
│  category_operation_log │
│   ──────────────────    │
│   PK id                 │
│      operator_id        │
│      operator_type      │
│      operation_type     │
│      target_type        │
│      target_id          │
│      operation_detail   │
│      ip_address         │
│      created_at         │
│      updated_at         │
└─────────────────────────┘
```

## 详细表结构

### 1. service_category - 服务类目表

**用途**: 存储宠物服务类目信息，支持三级树形结构

| 字段名 | 类型 | 约束 | 说明 |
|--------|------|------|------|
| id | INT | PK, AUTO_INCREMENT | 类目 ID |
| parent_id | INT | NOT NULL, DEFAULT 0 | 父类目 ID（0 表示一级类目） |
| level | TINYINT | NOT NULL, DEFAULT 1 | 类目层级（1: 一级，2: 二级，3: 三级） |
| name | VARCHAR(100) | NOT NULL | 类目名称 |
| icon | VARCHAR(255) | NULL | 类目图标 URL |
| description | VARCHAR(500) | NULL | 类目描述 |
| sort_order | INT | NOT NULL, DEFAULT 0 | 排序（数值越小越靠前） |
| status | ENUM('enabled', 'disabled') | NOT NULL, DEFAULT 'enabled' | 状态 |
| is_leaf | TINYINT(1) | NOT NULL, DEFAULT 0 | 是否叶子节点（0: 否，1: 是） |
| created_at | TIMESTAMP | NOT NULL, DEFAULT CURRENT_TIMESTAMP | 创建时间 |
| updated_at | TIMESTAMP | NOT NULL, DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP | 更新时间 |

**索引**:
- PRIMARY KEY (id)
- KEY idx_parent_id (parent_id)
- KEY idx_level (level)
- KEY idx_sort_order (sort_order)
- KEY idx_status (status)

**示例数据**:
```sql
INSERT INTO service_category (parent_id, level, name, icon, description, sort_order, status, is_leaf)
VALUES (0, 1, '美容', '/icons/service/grooming.svg', '宠物美容服务', 1, 'enabled', 0);
```

---

### 2. product_category - 商品类目表

**用途**: 存储宠物商品类目信息，支持三级树形结构

| 字段名 | 类型 | 约束 | 说明 |
|--------|------|------|------|
| id | INT | PK, AUTO_INCREMENT | 类目 ID |
| parent_id | INT | NOT NULL, DEFAULT 0 | 父类目 ID |
| level | TINYINT | NOT NULL, DEFAULT 1 | 类目层级 |
| name | VARCHAR(100) | NOT NULL | 类目名称 |
| icon | VARCHAR(255) | NULL | 类目图标 URL |
| description | VARCHAR(500) | NULL | 类目描述 |
| sort_order | INT | NOT NULL, DEFAULT 0 | 排序 |
| status | ENUM('enabled', 'disabled') | NOT NULL, DEFAULT 'enabled' | 状态 |
| is_leaf | TINYINT(1) | NOT NULL, DEFAULT 0 | 是否叶子节点 |
| created_at | TIMESTAMP | NOT NULL, DEFAULT CURRENT_TIMESTAMP | 创建时间 |
| updated_at | TIMESTAMP | NOT NULL, DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP | 更新时间 |

**索引**: 同 service_category

---

### 3. category_access_rule - 类目准入规则表

**用途**: 定义商家入驻某个类目需要满足的资质要求

| 字段名 | 类型 | 约束 | 说明 |
|--------|------|------|------|
| id | INT | PK, AUTO_INCREMENT | 规则 ID |
| category_type | ENUM('service', 'product') | NOT NULL | 类目类型 |
| category_id | INT | NOT NULL, FK | 类目 ID |
| rule_type | ENUM('qualification', 'brand', 'other') | NOT NULL | 规则类型 |
| rule_name | VARCHAR(100) | NOT NULL | 规则名称 |
| rule_description | TEXT | NULL | 规则描述 |
| required_materials | TEXT | NULL | 所需材料（JSON 格式） |
| is_mandatory | TINYINT(1) | NOT NULL, DEFAULT 1 | 是否必填 |
| sort_order | INT | NOT NULL, DEFAULT 0 | 排序 |
| status | ENUM('enabled', 'disabled') | NOT NULL, DEFAULT 'enabled' | 状态 |
| created_at | TIMESTAMP | NOT NULL, DEFAULT CURRENT_TIMESTAMP | 创建时间 |
| updated_at | TIMESTAMP | NOT NULL, DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP | 更新时间 |

**索引**:
- PRIMARY KEY (id)
- KEY idx_category_type (category_type)
- KEY idx_category_id (category_id)
- KEY idx_rule_type (rule_type)
- KEY idx_status (status)

**外键**:
- FOREIGN KEY (category_id) REFERENCES service_category(id) ON DELETE CASCADE
- FOREIGN KEY (category_id) REFERENCES product_category(id) ON DELETE CASCADE

**示例数据**:
```sql
INSERT INTO category_access_rule (category_type, category_id, rule_type, rule_name, rule_description, required_materials, is_mandatory, sort_order, status)
VALUES ('service', 2, 'qualification', '动物诊疗许可证', '从事宠物医疗服务必须持有动物诊疗许可证', '["动物诊疗许可证扫描件", "兽医执业资格证书"]', 1, 1, 'enabled');
```

---

### 4. category_attribute - 类目属性表

**用途**: 定义某个类目的商品/服务需要填写的属性字段

| 字段名 | 类型 | 约束 | 说明 |
|--------|------|------|------|
| id | INT | PK, AUTO_INCREMENT | 属性 ID |
| category_type | ENUM('service', 'product') | NOT NULL | 类目类型 |
| category_id | INT | NOT NULL, FK | 类目 ID |
| attribute_name | VARCHAR(100) | NOT NULL | 属性名称 |
| attribute_type | ENUM('text', 'number', 'select', 'checkbox', 'date') | NOT NULL | 属性类型 |
| attribute_values | TEXT | NULL | 属性可选值（JSON 格式） |
| default_value | VARCHAR(255) | NULL | 默认值 |
| is_required | TINYINT(1) | NOT NULL, DEFAULT 0 | 是否必填 |
| is_searchable | TINYINT(1) | NOT NULL, DEFAULT 0 | 是否可搜索 |
| sort_order | INT | NOT NULL, DEFAULT 0 | 排序 |
| status | ENUM('enabled', 'disabled') | NOT NULL, DEFAULT 'enabled' | 状态 |
| created_at | TIMESTAMP | NOT NULL, DEFAULT CURRENT_TIMESTAMP | 创建时间 |
| updated_at | TIMESTAMP | NOT NULL, DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP | 更新时间 |

**索引**:
- PRIMARY KEY (id)
- KEY idx_category_type (category_type)
- KEY idx_category_id (category_id)
- KEY idx_attribute_type (attribute_type)
- KEY idx_status (status)

**外键**: 同 category_access_rule

**示例数据**:
```sql
INSERT INTO category_attribute (category_type, category_id, attribute_name, attribute_type, attribute_values, default_value, is_required, is_searchable, sort_order, status)
VALUES ('service', 1, '宠物体型', 'select', '["小型犬", "中型犬", "大型犬", "超大型犬", "猫"]', NULL, 1, 1, 1, 'enabled');
```

---

### 5. service_template - 服务模板表

**用途**: 定义标准服务的模板，便于商家快速创建服务

| 字段名 | 类型 | 约束 | 说明 |
|--------|------|------|------|
| id | INT | PK, AUTO_INCREMENT | 模板 ID |
| template_name | VARCHAR(100) | NOT NULL | 模板名称 |
| category_id | INT | NOT NULL, FK | 关联服务类目 ID |
| description | VARCHAR(500) | NULL | 模板描述 |
| base_price | DECIMAL(10,2) | NULL | 基础价格 |
| base_duration | INT | NULL | 基础时长（分钟） |
| template_type | ENUM('standard', 'custom') | NOT NULL, DEFAULT 'standard' | 模板类型 |
| status | ENUM('enabled', 'disabled') | NOT NULL, DEFAULT 'enabled' | 状态 |
| created_at | TIMESTAMP | NOT NULL, DEFAULT CURRENT_TIMESTAMP | 创建时间 |
| updated_at | TIMESTAMP | NOT NULL, DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP | 更新时间 |

**索引**:
- PRIMARY KEY (id)
- KEY idx_category_id (category_id)
- KEY idx_template_type (template_type)
- KEY idx_status (status)

**外键**:
- FOREIGN KEY (category_id) REFERENCES service_category(id) ON DELETE CASCADE

**示例数据**:
```sql
INSERT INTO service_template (template_name, category_id, description, base_price, base_duration, template_type, status)
VALUES ('宠物基础美容套餐', 1, '包含洗澡、吹干、基础修剪', 88.00, 60, 'standard', 'enabled');
```

---

### 6. service_template_item - 模板服务项表

**用途**: 服务模板包含的具体服务项

| 字段名 | 类型 | 约束 | 说明 |
|--------|------|------|------|
| id | INT | PK, AUTO_INCREMENT | 模板服务项 ID |
| template_id | INT | NOT NULL, FK | 模板 ID |
| item_name | VARCHAR(100) | NOT NULL | 服务项名称 |
| item_description | VARCHAR(500) | NULL | 服务项描述 |
| price_adjustment | DECIMAL(10,2) | NOT NULL, DEFAULT 0.00 | 价格调整 |
| duration_adjustment | INT | NOT NULL, DEFAULT 0 | 时长调整（分钟） |
| is_optional | TINYINT(1) | NOT NULL, DEFAULT 0 | 是否可选 |
| sort_order | INT | NOT NULL, DEFAULT 0 | 排序 |
| status | ENUM('enabled', 'disabled') | NOT NULL, DEFAULT 'enabled' | 状态 |
| created_at | TIMESTAMP | NOT NULL, DEFAULT CURRENT_TIMESTAMP | 创建时间 |
| updated_at | TIMESTAMP | NOT NULL, DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP | 更新时间 |

**索引**:
- PRIMARY KEY (id)
- KEY idx_template_id (template_id)
- KEY idx_is_optional (is_optional)
- KEY idx_status (status)

**外键**:
- FOREIGN KEY (template_id) REFERENCES service_template(id) ON DELETE CASCADE

**示例数据**:
```sql
INSERT INTO service_template_item (template_id, item_name, item_description, price_adjustment, duration_adjustment, is_optional, sort_order, status)
VALUES (1, '洗澡', '使用专业宠物香波', 0.00, 0, 0, 1, 'enabled');
```

---

### 7. category_operation_log - 类目操作日志表

**用途**: 记录所有类目相关的操作日志

| 字段名 | 类型 | 约束 | 说明 |
|--------|------|------|------|
| id | INT | PK, AUTO_INCREMENT | 日志 ID |
| operator_id | INT | NOT NULL | 操作人 ID |
| operator_type | ENUM('admin', 'merchant') | NOT NULL | 操作人类型 |
| operation_type | ENUM('create', 'update', 'delete', 'enable', 'disable', 'audit') | NOT NULL | 操作类型 |
| target_type | ENUM('service_category', 'product_category', 'access_rule', 'attribute', 'template') | NOT NULL | 目标类型 |
| target_id | INT | NOT NULL | 目标 ID |
| operation_detail | TEXT | NULL | 操作详情（JSON 格式） |
| ip_address | VARCHAR(50) | NULL | 操作 IP 地址 |
| created_at | TIMESTAMP | NOT NULL, DEFAULT CURRENT_TIMESTAMP | 创建时间 |
| updated_at | TIMESTAMP | NOT NULL, DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP | 更新时间 |

**索引**:
- PRIMARY KEY (id)
- KEY idx_operator_id (operator_id)
- KEY idx_operator_type (operator_type)
- KEY idx_operation_type (operation_type)
- KEY idx_target_type (target_type)
- KEY idx_target_id (target_id)
- KEY idx_created_at (created_at)

**示例数据**:
```sql
INSERT INTO category_operation_log (operator_id, operator_type, operation_type, target_type, target_id, operation_detail, ip_address)
VALUES (1, 'admin', 'create', 'service_category', 1, '{"action": "创建服务类目", "name": "美容"}', '192.168.1.100');
```

---

## 数据库配置

### 基本配置
- **存储引擎**: InnoDB
- **字符集**: utf8mb4
- **排序规则**: utf8mb4_unicode_ci
- **外键检查**: 启用

### 表空间
所有表使用默认表空间，建议在生产环境中根据实际需求分配到不同的表空间。

### 字符集说明
- 使用 utf8mb4 支持完整的 Unicode 字符集，包括 emoji 表情
- 排序规则使用 utf8mb4_unicode_ci，提供更好的多语言支持

---

## 扩展性设计

### 1. 树形结构扩展
- 支持无限级类目（通过 parent_id 递归）
- 当前设计支持三级类目，可根据业务需要扩展
- is_leaf 字段标识是否为叶子节点，优化查询性能

### 2. 属性系统扩展
- attribute_type 支持多种属性类型
- attribute_values 使用 JSON 存储可选值，灵活扩展
- is_searchable 字段支持属性搜索优化

### 3. 模板系统扩展
- template_type 区分标准和定制模板
- price_adjustment 和 duration_adjustment 支持灵活定价
- is_optional 支持可选服务项

### 4. 审计日志扩展
- operation_detail 使用 JSON 存储详细变更
- ip_address 记录操作来源
- operator_type 区分平台和商家操作

---

## 性能优化建议

### 1. 索引优化
- 为常用查询字段创建索引（parent_id, level, category_id 等）
- 为状态字段创建索引，支持快速筛选
- 为时间字段创建索引，支持时间范围查询

### 2. 查询优化
- 使用 is_leaf 字段避免不必要的子查询
- 使用 sort_order 字段进行排序，避免文件排序
- 使用 status 字段进行状态过滤，减少无效数据扫描

### 3. 缓存策略
- 类目数据变更频率低，适合缓存
- 建议缓存一级和二级类目
- 属性数据可随类目一起缓存

---

## 数据完整性

### 1. 外键约束
- 准入规则、属性、模板都通过外键关联到类目表
- 使用 ON DELETE CASCADE 确保删除类目时自动删除关联数据

### 2. 检查约束
- 使用 ENUM 类型限制状态值
- 使用 NOT NULL 约束确保必填字段
- 使用 DEFAULT 值确保数据一致性

### 3. 触发器（可选）
- 可添加触发器自动更新 is_leaf 字段
- 可添加触发器记录操作日志

---

## 迁移注意事项

1. **执行顺序**: 先创建表结构，再插入初始化数据
2. **外键处理**: 插入数据前禁用外键检查，插入完成后启用
3. **字符集**: 确保数据库字符集为 utf8mb4
4. **权限**: 确保执行用户有 CREATE TABLE 和 INSERT 权限
5. **备份**: 生产环境执行前务必备份数据
6. **测试**: 在测试环境验证后再执行到生产环境
