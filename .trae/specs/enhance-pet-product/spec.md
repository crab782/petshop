# 宠物商品增强功能规格

## 目标

为电商平台添加宠物商品与普通商品的分类支持，并为活猫等宠物商品添加详细的宠物信息字段，以支持宠物交易业务场景。

## 为什么

1. **业务需求**: 平台需要支持活猫等宠物商品的交易，这类商品与普通宠物用品（猫粮、玩具等）在物流方式和信息展示上有显著差异
2. **物流差异**: 宠物商品需要专用物流或线下自提，而普通商品支持快递和自提
3. **信息展示**: 宠物商品需要展示品种、疫苗记录、血统等详细信息，增强买家信任
4. **合规要求**: 宠物交易需要检疫证明、芯片编号等合规信息

## 现有系统分析

### 当前商品模型 (Product.java)
- 基础字段: id, merchant_id, name, description, price, stock, image, status
- 分类字段: category (String类型，仅存储分类名称)
- 缺少: 商品类型区分、宠物详细信息字段

### 当前分类模型 (Category.java)
- 基础字段: id, merchant_id, name, icon, description, sort, status
- 缺少: 分类类型标记（宠物/普通）

### 当前订单模型 (ProductOrder.java)
- 物流字段: logistics_company, logistics_number, shipping_address
- 缺少: 交付方式选择、宠物专用物流标记

## 功能需求

### 1. 商品分类类型

#### 1.1 分类类型定义
- **PET**: 宠物商品（活猫、活狗等活体宠物）
- **NORMAL**: 普通商品（猫粮、玩具、用品等）

#### 1.2 分类表扩展
在 `category` 表中添加 `type` 字段：
- 类型: ENUM('PET', 'NORMAL')
- 默认: 'NORMAL'
- 用途: 区分该分类下的商品类型

### 2. 商品表扩展

#### 2.1 商品类型字段
在 `product` 表中添加 `product_type` 字段：
- 类型: ENUM('PET', 'NORMAL')
- 默认: 'NORMAL'
- 用途: 标记商品类型，决定可选择的物流方式

#### 2.2 宠物信息字段（仅当 product_type='PET' 时使用）

| 字段名 | 类型 | 说明 | 是否必填 |
|--------|------|------|----------|
| pet_breed | VARCHAR(100) | 宠物品种 | 否 |
| pet_gender | VARCHAR(10) | 性别（公/母） | 否 |
| pet_birth_date | DATE | 出生日期 | 否 |
| pet_vaccine_record | TEXT | 疫苗记录（JSON格式） | 否 |
| pet_deworming_record | TEXT | 驱虫记录（JSON格式） | 否 |
| pet_quarantine_cert | VARCHAR(500) | 检疫证明图片URL | 否 |
| pet_chip_number | VARCHAR(50) | 芯片编号 | 否 |
| pet_parent_info | TEXT | 父母信息 | 否 |
| pet_delivery_method | VARCHAR(50) | 交付方式（专用物流/自提） | 否 |
| pet_is_neutered | BOOLEAN | 是否绝育 | 否 |
| pet_bloodline | VARCHAR(50) | 血统等级 | 否 |
| pet_appearance | TEXT | 品相描述 | 否 |
| pet_photos | TEXT | 实拍图URL列表（JSON数组） | 否 |
| pet_video | VARCHAR(500) | 短视频URL | 否 |
| pet_description | TEXT | 详细介绍 | 否 |
| pet_weight | DECIMAL(5,2) | 体重（kg） | 否 |
| pet_color | VARCHAR(50) | 毛色 | 否 |
| pet_pattern | VARCHAR(50) | 花纹 | 否 |

### 3. 订单交付方式

#### 3.1 交付方式字段
在 `product_order` 表中添加 `delivery_method` 字段：
- 类型: VARCHAR(50)
- 可选值:
  - PET_LOGISTICS: 宠物专用物流（仅宠物商品）
  - PICKUP: 线下自提（宠物和普通商品都支持）
  - EXPRESS: 快递配送（仅普通商品）

#### 3.2 交付方式选择规则
- 宠物商品 (product_type='PET'): 支持 PET_LOGISTICS, PICKUP
- 普通商品 (product_type='NORMAL'): 支持 EXPRESS, PICKUP

### 4. 前端展示需求

#### 4.1 商品发布页面
- 根据选择的分类自动设置 product_type
- 当 product_type='PET' 时，显示宠物信息填写表单
- 所有宠物信息字段均为可选，不强制验证

#### 4.2 商品详情页面
- 宠物商品显示"宠物档案"区域
- 以卡片形式展示已填写的宠物信息
- 实拍图支持轮播展示
- 视频支持播放

#### 4.3 订单确认页面
- 根据商品类型显示可选的交付方式
- 宠物商品显示专用物流选项

## 数据库变更

### 4.1 分类表 (category)
```sql
ALTER TABLE category ADD COLUMN type VARCHAR(20) DEFAULT 'NORMAL' COMMENT '分类类型: PET-宠物, NORMAL-普通';
```

### 4.2 商品表 (product)
```sql
ALTER TABLE product ADD COLUMN product_type VARCHAR(20) DEFAULT 'NORMAL' COMMENT '商品类型: PET-宠物, NORMAL-普通';
ALTER TABLE product ADD COLUMN pet_breed VARCHAR(100) COMMENT '宠物品种';
ALTER TABLE product ADD COLUMN pet_gender VARCHAR(10) COMMENT '宠物性别';
ALTER TABLE product ADD COLUMN pet_birth_date DATE COMMENT '宠物出生日期';
ALTER TABLE product ADD COLUMN pet_vaccine_record TEXT COMMENT '疫苗记录JSON';
ALTER TABLE product ADD COLUMN pet_deworming_record TEXT COMMENT '驱虫记录JSON';
ALTER TABLE product ADD COLUMN pet_quarantine_cert VARCHAR(500) COMMENT '检疫证明图片URL';
ALTER TABLE product ADD COLUMN pet_chip_number VARCHAR(50) COMMENT '芯片编号';
ALTER TABLE product ADD COLUMN pet_parent_info TEXT COMMENT '父母信息';
ALTER TABLE product ADD COLUMN pet_delivery_method VARCHAR(50) COMMENT '交付方式';
ALTER TABLE product ADD COLUMN pet_is_neutered BOOLEAN DEFAULT FALSE COMMENT '是否绝育';
ALTER TABLE product ADD COLUMN pet_bloodline VARCHAR(50) COMMENT '血统等级';
ALTER TABLE product ADD COLUMN pet_appearance TEXT COMMENT '品相描述';
ALTER TABLE product ADD COLUMN pet_photos TEXT COMMENT '实拍图URL列表JSON';
ALTER TABLE product ADD COLUMN pet_video VARCHAR(500) COMMENT '短视频URL';
ALTER TABLE product ADD COLUMN pet_description TEXT COMMENT '详细介绍';
ALTER TABLE product ADD COLUMN pet_weight DECIMAL(5,2) COMMENT '体重kg';
ALTER TABLE product ADD COLUMN pet_color VARCHAR(50) COMMENT '毛色';
ALTER TABLE product ADD COLUMN pet_pattern VARCHAR(50) COMMENT '花纹';
```

### 4.3 订单表 (product_order)
```sql
ALTER TABLE product_order ADD COLUMN delivery_method VARCHAR(50) COMMENT '交付方式';
```

## API变更

### 5.1 商品相关API
- POST /api/merchant/products - 添加商品接口扩展宠物字段
- PUT /api/merchant/products/{id} - 更新商品接口扩展宠物字段
- GET /api/products/{id} - 商品详情接口返回宠物字段

### 5.2 订单相关API
- POST /api/user/orders - 创建订单时支持选择delivery_method
- GET /api/user/orders/{id} - 订单详情返回delivery_method

## 业务规则

### 6.1 商品发布
1. 商家选择分类时，系统自动根据分类type设置product_type
2. 当product_type='PET'时，显示宠物信息表单（全部可选）
3. 不强制要求填写任何宠物信息字段

### 6.2 下单流程
1. 用户选择商品后进入订单确认页
2. 系统根据商品product_type显示可选交付方式
3. 宠物商品：专用物流、自提
4. 普通商品：快递、自提

### 6.3 信息展示
1. 商品列表页显示商品类型标签（宠物/普通）
2. 商品详情页宠物商品显示"宠物档案"卡片
3. 只展示已填写的宠物信息字段

## 验收标准

- [ ] 分类表支持type字段（PET/NORMAL）
- [ ] 商品表支持所有宠物信息字段
- [ ] 订单表支持delivery_method字段
- [ ] 商品发布页面支持宠物信息录入
- [ ] 商品详情页面支持宠物信息展示
- [ ] 订单确认页面根据商品类型显示不同交付方式
- [ ] 所有宠物信息字段均为可选，不强制验证
