# 活体宠物商品与普通商品差异化处理 Spec

## Why

当前平台的商品体系仅支持通用商品字段（名称、描述、价格、库存等），无法满足"活体宠物"与"宠物周边"两类商品在信息展示、物流配送等方面的差异化需求。商家无法发布活体宠物的详细品种、血统、疫苗等信息，用户购买时也无法选择与活体商品匹配的配送方式（专用物流/自提）。参考淘宝、京东等成熟电商平台的设计，需要构建支持活体宠物商品的全流程体系。

## What Changes

### 后端变更
- **Product 实体**: 新增 `productType` 字段（`live_pet`=活体宠物, `pet_supply`=宠物周边）、`deliveryType` 字段（`express`=快递, `special`=专用物流, `pickup`=自提）、活体宠物专用信息 JSON 字段（品种、性别、出生日期、疫苗记录、驱虫记录、检疫证明、芯片编号、父母信息、是否绝育、血统等级、品相描述、实拍图、短视频、详细介绍、体重、毛色、花纹）
- **Category 实体**: 新增分类维度标识字段 `categoryType`（`live_pet`=活体宠物分类, `pet_supply`=宠物周边分类, `mixed`=通用分类），用于快速区分分类用途
- **Cart 实体**: 无结构变更，但业务逻辑需校验同类商品不能混放（活体宠物与宠物周边需分别下单）
- **ProductOrder 实体**: 新增 `orderType` 字段（`live_pet`=活体宠物订单, `pet_supply`=宠物周边订单）、`deliveryType` 字段（`express`=快递, `special`=专用物流, `pickup`=自提）、`logisticsCompany` 支持活体宠物专用物流公司名称
- **ProductOrderItem 实体**: 新增 `productType` 字段用于标识订单项对应的商品类型
- **API 接口**: 商品 CRUD、购物车、下单接口增加类型相关参数与响应字段
- **校验逻辑**: 所有活体宠物专用字段均为可选（nullable），不执行必填校验

### 前端变更
- **商家端 - 商品编辑页**: 根据商品类型动态展示活体宠物专用字段表单
- **商家端 - 商品列表页**: 增加商品类型筛选与展示
- **用户端 - 商品详情页**: 根据商品类型展示差异化信息（活体宠物展示品种、血统、疫苗等信息）
- **用户端 - 购物车页**: 活体宠物商品与宠物周边商品分组展示，提示不可合并下单
- **用户端 - 下单页**: 根据商品类型动态展示配送选项（活体宠物仅支持专用物流/自提，周边商品支持快递/自提）
- **用户端 - 订单详情/列表**: 根据订单类型展示差异化信息
- **分类管理页**: 支持设置分类维度（活体宠物/宠物周边/通用）

### 数据库变更
- `product` 表新增 `product_type` VARCHAR(20), `delivery_type` VARCHAR(20), `live_pet_info` TEXT
- `category` 表新增 `category_type` VARCHAR(20)
- `product_order` 表新增 `order_type` VARCHAR(20), `delivery_type` VARCHAR(20)
- `product_order_item` 表新增 `product_type` VARCHAR(20)

## Impact

- **Affected specs**: product-order-flow-test, user-store-shopping-experience, merchant-real-api-integration
- **Affected code (后端)**:
  - `src/main/java/com/petshop/entity/Product.java`
  - `src/main/java/com/petshop/entity/Category.java`
  - `src/main/java/com/petshop/entity/ProductOrder.java`
  - `src/main/java/com/petshop/entity/ProductOrderItem.java`
  - `src/main/java/com/petshop/entity/Cart.java`
  - `src/main/java/com/petshop/dto/ProductDTO.java`
  - `src/main/java/com/petshop/dto/CreateOrderRequest.java`
  - `src/main/java/com/petshop/dto/OrderDTO.java`
  - `src/main/java/com/petshop/controller/api/ProductController.java`
  - `src/main/java/com/petshop/controller/api/CartController.java`
  - `src/main/java/com/petshop/controller/api/MerchantController.java`
  - `src/main/java/com/petshop/controller/api/UserApiController.java`
  - `src/main/java/com/petshop/service/ProductService.java`
  - `src/main/java/com/petshop/service/ProductOrderService.java`
  - `src/main/java/com/petshop/service/CartService.java`
  - `src/main/java/com/petshop/mapper/ProductMapper.java`
  - `src/main/java/com/petshop/mapper/CategoryMapper.java`
- **Affected code (前端)**:
  - `petshop-vue/src/views/merchant/product-edit/index.vue`
  - `petshop-vue/src/views/merchant/merchant-products/index.vue`
  - `petshop-vue/src/views/merchant/categories/index.vue`
  - `petshop-vue/src/views/user/product-detail/index.vue`
  - `petshop-vue/src/views/user/user-cart/index.vue`
  - `petshop-vue/src/views/user/checkout/index.vue`
  - `petshop-vue/src/views/user/user-orders/index.vue`
  - `petshop-vue/src/views/user/order-detail/index.vue`
  - `petshop-vue/src/api/user.ts`
  - `petshop-vue/src/types/` (商品相关类型定义)

- **NOT affected**:
  - 预约服务相关模块（Appointment、Service 等）
  - 认证模块
  - 用户管理模块
  - 商家审核模块
  - 公告模块
  - 系统设置模块

## ADDED Requirements

### Requirement: 商品类型体系

The system SHALL support two product types with distinct characteristics:

1. **Live Pet Product (活体宠物商品)**: 类型为 `live_pet`，代表活体动物如活猫、活狗等
2. **Pet Supply Product (宠物周边商品)**: 类型为 `pet_supply`，代表非活体商品如猫粮、猫砂、玩具等

#### Scenario: 商品创建时指定类型
- **WHEN** 商家创建商品时选择商品类型
- **THEN** 系统根据商品类型展示相应的信息字段

### Requirement: 活体宠物商品信息字段扩展

Live pet products SHALL support the following optional information fields (all nullable, no validation):

| 字段名 | 类型 | 说明 |
|--------|------|------|
| breed | String | 宠物品种（如布偶猫、英短蓝猫） |
| gender | String | 性别（male/female） |
| birthDate | String | 出生日期（YYYY-MM-DD） |
| vaccineRecord | String | 疫苗记录 |
| dewormRecord | String | 驱虫记录 |
| quarantineCert | String | 检疫证明编号 |
| chipNumber | String | 芯片编号 |
| parentInfo | String | 父母信息 |
| neutered | Boolean | 是否绝育 |
| bloodlineLevel | String | 血统等级（宠物级/繁育级/赛级） |
| appearanceDesc | String | 品相描述 |
| photos | String[] | 实拍图 URL 列表 |
| videoUrl | String | 短视频 URL |
| detailDesc | String | 详细介绍文本 |
| weight | String | 体重（如 "2.5kg"） |
| coatColor | String | 毛色 |
| pattern | String | 花纹 |

#### Scenario: 商家发布活体宠物商品
- **WHEN** 商家创建类型为 `live_pet` 的商品
- **THEN** 商家可以填写上述任意字段，也可以留空
- **AND** 系统不校验这些字段是否为空
- **AND** 数据保存到 `live_pet_info` JSON 字段中

#### Scenario: 用户查看活体宠物商品详情
- **WHEN** 用户浏览类型为 `live_pet` 的商品
- **THEN** 页面展示商品的基本信息（名称、价格、库存等）
- **AND** 如存在活体宠物专用字段数据，额外展示品种、性别、疫苗等详细信息
- **AND** 支持查看实拍图和短视频

### Requirement: 配送方式差异化

The system SHALL enforce different delivery method options based on product type:

1. **Live Pet Product (`live_pet`)**: 仅支持 `special`（专用物流）或 `pickup`（线下自提）
2. **Pet Supply Product (`pet_supply`)**: 支持 `express`（快递配送）或 `pickup`（线下自提）

#### Scenario: 活体宠物商品配送选项
- **WHEN** 用户购买活体宠物商品进入下单页
- **THEN** 配送方式仅显示"专用物流"和"线下自提"两个选项
- **AND** 不显示"快递配送"选项

#### Scenario: 宠物周边商品配送选项
- **WHEN** 用户购买宠物周边商品进入下单页
- **THEN** 配送方式显示"快递配送"和"线下自提"两个选项
- **AND** 不显示"专用物流"选项

### Requirement: 分类维度标识

Categories SHALL have a `categoryType` field to distinguish their purpose:

| categoryType | 说明 |
|--------------|------|
| `live_pet` | 活体宠物分类（如"猫咪"、"狗狗"） |
| `pet_supply` | 宠物周边分类（如"猫粮"、"猫砂"、"玩具"） |
| `mixed` | 通用分类（兼容旧数据） |

#### Scenario: 创建分类时指定维度
- **WHEN** 商家创建分类
- **THEN** 商家可选择分类维度（活体宠物/宠物周边/通用）
- **AND** 分类维度信息保存到数据库

### Requirement: 购物车商品分组

Cart SHALL display products grouped by type and prevent mixed checkout:

#### Scenario: 购物车分组展示
- **WHEN** 用户购物车中同时有活体宠物商品和宠物周边商品
- **THEN** 购物车页面将商品按类型分组展示
- **AND** 每组商品可独立全选
- **AND** 结算时提示"活体宠物商品需与普通商品分开下单"

#### Scenario: 仅一种类型商品时正常结算
- **WHEN** 用户仅选中同一类型的商品进行结算
- **THEN** 正常进入下单流程

### Requirement: 订单类型标识

ProductOrder SHALL have `orderType` field to track the type of order:

| orderType | 说明 |
|-----------|------|
| `live_pet` | 活体宠物订单 |
| `pet_supply` | 宠物周边订单 |

#### Scenario: 创建活体宠物订单
- **WHEN** 用户提交仅包含活体宠物商品的订单
- **THEN** 订单的 `orderType` 设为 `live_pet`
- **AND** `deliveryType` 为 `special` 或 `pickup`

#### Scenario: 创建宠物周边订单
- **WHEN** 用户提交仅包含宠物周边商品的订单
- **THEN** 订单的 `orderType` 设为 `pet_supply`
- **AND** `deliveryType` 为 `express` 或 `pickup`

### Requirement: 订单列表与详情差异化展示

Order list and detail pages SHALL display different information based on order type:

#### Scenario: 活体宠物订单详情
- **WHEN** 用户查看类型为 `live_pet` 的订单详情
- **THEN** 页面展示活体宠物专用信息（品种、疫苗、检疫等）
- **AND** 展示选择的配送方式（专用物流/自提）
- **AND** 如选择自提，展示商家自提地址

#### Scenario: 宠物周边订单详情
- **WHEN** 用户查看类型为 `pet_supply` 的订单详情
- **THEN** 页面展示常规订单信息
- **AND** 展示物流单号（如选择快递）

## MODIFIED Requirements

### Requirement: Product 实体

Product entity SHALL be modified to support product type differentiation:

**ADDED fields**:
- `productType`: String, ENUM `live_pet`, `pet_supply`，默认 `pet_supply`
- `deliveryType`: String, ENUM `express`, `special`, `pickup`，表示支持的配送方式
- `livePetInfo`: Text/JSON，存储活体宠物专用信息的 JSON 对象

**MODIFIED fields**:
- 现有字段保持不变

### Requirement: ProductDTO

ProductDTO SHALL include the new type-related fields:

**ADDED fields**:
- `productType`: String
- `deliveryType`: String  
- `livePetInfo`: LivePetInfoDTO (new nested DTO)

### Requirement: CartService

CartService SHALL validate product type mixing during checkout:

**ADDED logic**:
- 校验用户选中结算的商品是否为同一类型
- 如混合类型，返回错误提示

### Requirement: ProductOrderService

ProductOrderService SHALL set order type based on products:

**ADDED logic**:
- 创建订单时根据商品类型设置 `orderType`
- 根据商品类型设置 `deliveryType`
- 校验配送方式与商品类型匹配

### Requirement: 商品编辑页前端

Merchant product edit page SHALL dynamically render form fields based on product type:

**MODIFIED**:
- 添加商品类型选择控件（活体宠物/宠物周边）
- 当选择活体宠物类型时，展示活体宠物专用字段表单
- 当选择宠物周边类型时，仅展示基础字段表单

## REMOVED Requirements

无（本次变更为新增功能，不删除任何现有功能）
