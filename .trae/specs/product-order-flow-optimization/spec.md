# 商品分类与购物流程优化规格

## Why

当前系统的商品分类体系需要进一步细化，特别是区分"活体宠物商品"（如活猫）与"宠物周边商品"（如猫粮），以便为两类商品提供差异化的业务逻辑和交付方式。这将优化用户体验，确保活体宠物商品交易过程中的信息完整性和物流服务适配性。

## What Changes

- **新增商品分类维度**: 在现有商品分类架构中添加"活体宠物商品"和"宠物周边商品"两大分类
- **优化物流配送规则**: 活体宠物商品仅支持专用物流配送或线下自提，宠物周边商品保持原有快递配送与自提方式
- **扩展活体宠物商品信息字段**: 添加宠物品种、性别、出生日期等18个专用字段
- **更新购物车、订单创建、订单管理模块**: 支持差异化商品类型处理
- **前后端数据交互优化**: 确保商品类型识别和业务规则自动应用
- **建立测试体系**: 编写单元、集成和功能测试确保代码质量

## Impact

- **影响的前端模块**:
  - 商品管理页面 (商品列表、商品编辑、商品详情)
  - 购物车页面
  - 下单确认页面
  - 订单管理页面
  - 收货地址管理页面

- **影响的后端模块**:
  - 商品实体和DTO
  - 订单实体和DTO
  - 购物车相关服务
  - 订单创建和支付服务
  - 分类管理服务

- **数据库变更**:
  - Product表扩展: 添加活体宠物商品字段
  - ProductOrder表扩展: 添加交付方式字段
  - Category表可能需要新增分类维度

## ADDED Requirements

### Requirement 1: 商品分类体系优化

系统应支持清晰区分"活体宠物商品"和"宠物周边商品"两类商品，为每种类型配置相应的业务规则。

#### Scenario: 商品类型识别和差异化处理
- **WHEN** 用户创建或编辑商品
- **THEN** 系统要求选择商品类型（活体宠物商品 / 宠物周边商品）
- **AND** 根据选择的商品类型自动配置配送规则和可用字段

#### Scenario: 活体宠物商品配送选项
- **WHEN** 用户在购物车中选择活体宠物商品
- **THEN** 系统仅展示专用物流配送或线下自提两个交付选项
- **AND** 前端明确展示此限制的提示信息

#### Scenario: 宠物周边商品配送选项
- **WHEN** 用户在购物车中选择宠物周边商品
- **THEN** 系统展示标准快递配送和线下自提两个选项
- **AND** 保持与现有系统兼容

### Requirement 2: 活体宠物商品信息字段扩展

系统为活体宠物商品提供以下可选信息字段，供商家录入和展示。

#### 字段清单:

| 字段名 | Java类型 | 数据库类型 | Go类型 | 描述 |
|--------|----------|-----------|--------|------|
| petBreed | String | VARCHAR(100) | string | 宠物品种 |
| petGender | String | VARCHAR(10) | string | 性别 (male/female) |
| birthDate | LocalDate | DATE | time.Time | 出生日期 |
| vaccinationRecords | String | TEXT | string | 疫苗记录 |
| dewormingRecords | String | TEXT | string | 驱虫记录 |
| quarantineCertificate | String | VARCHAR(255) | string | 检疫证明 |
| chipNumber | String | VARCHAR(50) | string | 芯片编号 |
| parentInfo | String | TEXT | string | 父母信息 |
| deliveryMethod | String | VARCHAR(50) | string | 交付方式 (logistics/pickup) |
| neutered | Boolean | BOOLEAN | bool | 是否绝育 |
| bloodlineGrade | String | VARCHAR(50) | string | 血统等级 |
| appearanceDescription | String | TEXT | string | 品相描述 |
| actualPhotos | String | TEXT (JSON array) | []string | 实拍图URL列表 |
| shortVideoUrl | String | VARCHAR(500) | string | 短视频URL |
| detailedDescription | String | TEXT | string | 详细介绍文本 |
| weight | BigDecimal | DECIMAL(10,2) | float64 | 体重(kg) |
| coatColor | String | VARCHAR(50) | string | 毛色 |
| coatPattern | String | VARCHAR(50) | string | 花纹 |

#### Scenario: 活体宠物商品信息录入
- **WHEN** 商家编辑活体宠物商品
- **THEN** 前端展示上述所有字段的表单
- **AND** 所有字段均为可选，系统不执行必填校验
- **AND** 商家可根据需要录入部分或全部信息

#### Scenario: 活体宠物商品信息展示
- **WHEN** 用户查看活体宠物商品详情
- **THEN** 系统展示商家已录入的所有信息字段
- **AND** 未录入的字段不在页面显示
- **AND** 实拍图以图片画廊形式展示
- **AND** 短视频可在页面内直接播放

### Requirement 3: 信息管理策略

所有活体宠物商品字段均为可选信息，系统仅提供信息录入与展示功能。

#### Scenario: 商品信息灵活性
- **WHEN** 商家录入活体宠物商品信息
- **THEN** 任何字段都可以为空
- **AND** 系统不会提示必填项错误
- **AND** 商品可正常发布和保存

### Requirement 4: 关联模块同步更新

对购物车、订单创建、订单管理进行适应性修改，支持活体宠物商品差异化处理。

#### Scenario: 购物车差异化处理
- **WHEN** 用户将活体宠物商品加入购物车
- **THEN** 购物车显示商品类型标签
- **AND** 结算时显示该商品专属的配送方式选项
- **AND** 混合购物车（活体+周边）支持分别配置配送方式

#### Scenario: 订单创建差异化处理
- **WHEN** 用户提交包含活体宠物商品的订单
- **THEN** 订单记录商品类型标识
- **AND** 订单包含活体宠物商品信息快照
- **AND** 订单包含配送方式信息
- **AND** 不影响预约服务订单的创建流程

#### Scenario: 订单管理差异化展示
- **WHEN** 商家查看订单详情
- **THEN** 对于活体宠物商品订单，显示活体宠物专属信息
- **AND** 对于普通商品订单，显示标准信息
- **AND** 对于服务预约订单，保持原有展示不变

### Requirement 5: 模块隔离措施

本次优化不得影响预约服务订单相关功能模块。

#### Scenario: 预约服务订单隔离
- **WHEN** 用户创建服务预约订单
- **THEN** 系统行为与优化前完全一致
- **AND** 服务预约订单不包含商品相关字段
- **AND** 服务预约订单流程不受商品类型识别机制影响

### Requirement 6: 前端页面动态展示

前端页面根据商品类型动态展示相应的信息字段与配送选项。

#### Scenario: 商品详情页动态渲染
- **WHEN** 用户打开商品详情页
- **THEN** 系统识别商品类型
- **AND** 活体宠物商品展示活体宠物专属信息区域
- **AND** 宠物周边商品展示标准信息区域

#### Scenario: 结算页面动态配送选项
- **WHEN** 用户进入结算页面
- **THEN** 根据购物车商品类型动态展示配送选项
- **AND** 活体宠物商品显示专用物流或自提
- **AND** 普通商品显示标准快递或自提

### Requirement 7: 后端接口兼容性

后端Java服务提供相应接口支持并确保数据存储结构兼容。

#### Scenario: 商品API兼容性
- **WHEN** 前端调用商品相关API
- **THEN** API返回的响应包含商品类型标识
- **AND** 活体宠物商品响应包含活体宠物专属字段
- **AND** API保持向后兼容，旧前端可正常使用

#### Scenario: 订单API兼容性
- **WHEN** 前端调用订单相关API
- **THEN** API返回的订单包含商品类型和配送方式
- **AND** 订单创建API支持活体宠物商品专属字段
- **AND** API保持向后兼容

## MODIFIED Requirements

### Requirement: 商品实体 (Product)

**原定义**: Product实体包含id, merchantId, name, description, price, stock, image, type, status等基础字段

**修改后**: 新增以下可选字段：
- petType (商品类型: live_pet / pet_supplies)
- petBreed, petGender, birthDate
- vaccinationRecords, dewormingRecords, quarantineCertificate
- chipNumber, parentInfo, deliveryMethod
- neutered, bloodlineGrade, appearanceDescription
- actualPhotos, shortVideoUrl, detailedDescription
- weight, coatColor, coatPattern

### Requirement: 商品订单实体 (ProductOrder)

**原定义**: ProductOrder实体包含id, userId, merchantId, totalPrice, status, shippingAddress等字段

**修改后**: 新增以下字段：
- deliveryMethod (配送方式: logistics / pickup / pet_specific_logistics)
- isLivePetOrder (是否为活体宠物订单)

### Requirement: 购物车实体 (Cart)

**原定义**: Cart实体包含商品基础信息

**修改后**: 新增商品类型标识字段，以便在购物车页面区分展示

## REMOVED Requirements

无删除项。
