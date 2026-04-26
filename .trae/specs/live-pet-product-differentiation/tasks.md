# 活体宠物商品与普通商品差异化处理 - 任务列表

## 任务总览

本项目需要支持活体宠物商品与普通商品的差异化处理，包括商品分类体系优化、活体商品信息字段扩展、购物车分组、订单类型区分、以及前后端页面的适配。

---

## 第一阶段：数据库与后端实体层

### 任务1: 数据库迁移脚本
**依赖**: 无
**优先级**: 高
**并行**: 可独立执行

- [ ] 创建数据库迁移脚本 `migrations/V2__add_live_pet_product_fields.sql`
  - `product` 表新增字段：`product_type` VARCHAR(20) DEFAULT 'pet_supply', `delivery_type` VARCHAR(20), `live_pet_info` TEXT
  - `category` 表新增字段：`category_type` VARCHAR(20) DEFAULT 'mixed'
  - `product_order` 表新增字段：`order_type` VARCHAR(20), `delivery_type` VARCHAR(20)
  - `product_order_item` 表新增字段：`product_type` VARCHAR(20)
  - 为现有数据设置默认值（product_type='pet_supply', category_type='mixed'）
- [ ] 更新现有数据库表结构兼容

### 任务2: 后端实体类更新
**依赖**: 任务1
**优先级**: 高
**并行**: 与任务3并行

- [ ] 修改 `Product.java` 实体
  - 新增 `productType` 字段
  - 新增 `deliveryType` 字段
  - 新增 `livePetInfo` 字段（Text/JSON）
  - 更新 Lombok @Data 注解兼容性
- [ ] 修改 `Category.java` 实体
  - 新增 `categoryType` 字段
- [ ] 修改 `ProductOrder.java` 实体
  - 新增 `orderType` 字段
  - 新增 `deliveryType` 字段
- [ ] 修改 `ProductOrderItem.java` 实体
  - 新增 `productType` 字段

### 任务3: 后端DTO更新
**依赖**: 任务2
**优先级**: 高
**并行**: 与任务4并行

- [ ] 修改 `ProductDTO.java`
  - 新增 `productType`, `deliveryType`, `livePetInfo` 字段
- [ ] 创建 `LivePetInfoDTO.java`
  - 定义活体宠物专用信息结构
  - 包含：breed, gender, birthDate, vaccineRecord, dewormRecord, quarantineCert, chipNumber, parentInfo, neutered, bloodlineLevel, appearanceDesc, photos, videoUrl, detailDesc, weight, coatColor, pattern
  - **所有字段均为可选（nullable），无 @NotBlank/@NotNull 注解**
- [ ] 修改 `OrderDTO.java`
  - 新增 `orderType`, `deliveryType` 字段
- [ ] 修改 `CreateOrderRequest.java`
  - 新增 `deliveryType` 字段
- [ ] 修改 `CartDTO.java`（如有需要）
  - 新增 `productType` 字段用于前端展示

### 任务4: 后端Mapper更新
**依赖**: 任务2
**优先级**: 中
**并行**: 与任务5并行

- [ ] 更新 `ProductMapper.java` - 确保新字段可查询
- [ ] 更新 `CategoryMapper.java` - 确保 categoryType 可查询
- [ ] 更新 `ProductOrderMapper.java` - 确保新字段可查询
- [ ] 更新 `ProductOrderItemMapper.java` - 确保新字段可查询
- [ ] 更新对应的 XML 映射文件（如有）

---

## 第二阶段：后端业务逻辑层

### 任务5: 商品服务层更新
**依赖**: 任务2, 任务3
**优先级**: 高
**并行**: 与任务6并行

- [ ] 修改 `ProductService.java` 及其实现
  - 创建商品时支持 `productType`, `deliveryType`, `livePetInfo` 字段
  - **活体宠物专用字段全部可选，不执行必填校验**
  - 更新方法支持新字段修改
  - 查询方法返回新字段
  - 按商品类型筛选查询功能

### 任务6: 购物车服务层更新
**依赖**: 任务2, 任务3
**优先级**: 高
**并行**: 与任务5并行

- [ ] 修改 `CartService.java` 及其实现
  - 添加商品到购物车时获取并存储 `productType`
  - 新增 `getCartByType(userId, productType)` 方法
  - 新增 `validateSameProductType(cartItemIds)` 方法
    - 校验选中商品是否为同一类型
    - 如混合类型返回错误信息
  - 更新购物车列表返回 `productType`

### 任务7: 订单服务层更新
**依赖**: 任务5, 任务6
**优先级**: 高
**并行**: 无

- [ ] 修改 `ProductOrderService.java`
  - 创建订单时根据商品设置 `orderType`
  - 创建订单时校验 `deliveryType` 与商品类型匹配
    - `live_pet` 商品仅允许 `special` 或 `pickup`
    - `pet_supply` 商品允许 `express` 或 `pickup`
  - 订单项中记录 `productType`
  - 更新订单详情返回 `orderType`, `deliveryType`
  - 按订单类型筛选功能

---

## 第三阶段：后端API层

### 任务8: 商品API更新
**依赖**: 任务5
**优先级**: 高
**并行**: 与任务9并行

- [ ] 修改 `ProductController.java`
  - GET `/api/products` 新增 `productType` 筛选参数
  - GET `/api/products/{id}` 返回 `productType`, `deliveryType`, `livePetInfo`
  - GET `/api/products/search` 新增 `productType` 筛选参数
  - GET `/api/products/{id}/reviews` 不变
- [ ] 修改 `MerchantController.java` 商品相关接口
  - GET `/api/merchant/products` 新增 `productType` 筛选
  - POST `/api/merchant/products` 支持 `productType`, `deliveryType`, `livePetInfo`
  - PUT `/api/merchant/products/{id}` 支持新字段更新
  - GET `/api/merchant/products/paged` 新增 `productType` 筛选

### 任务9: 购物车与订单API更新
**依赖**: 任务6, 任务7
**优先级**: 高
**并行**: 与任务8并行

- [ ] 修改 `CartController.java`
  - GET `/api/user/cart` 返回商品类型信息
  - 新增 GET `/api/user/cart/by-type?type={type}` 按类型获取购物车商品
  - POST `/api/user/orders` 新增配送方式校验逻辑
- [ ] 修改 `UserApiController.java` 订单相关接口
  - GET `/api/user/orders` 新增 `orderType` 筛选参数
  - POST `/api/user/orders` 新增 `deliveryType` 请求参数
  - GET `/api/user/orders/{id}` 返回 `orderType`, `deliveryType`
  - 下单时校验配送方式与商品类型匹配

### 任务10: 分类API更新
**依赖**: 任务2
**优先级**: 中
**并行**: 无

- [ ] 修改分类相关接口
  - POST `/api/merchant/categories` 新增 `categoryType` 参数
  - PUT `/api/merchant/categories/{id}` 支持 `categoryType` 更新
  - GET `/api/merchant/categories` 返回 `categoryType`
  - GET `/api/public/services` 等公共接口新增 `categoryType` 筛选

---

## 第四阶段：前端商家端页面

### 任务11: 商家商品列表页更新
**依赖**: 任务8
**优先级**: 高
**并行**: 与任务12并行

- [ ] 修改 `merchant-products/index.vue`
  - 商品表格新增"商品类型"列
  - 新增商品类型筛选下拉框（全部/活体宠物/宠物周边）
  - 商品类型标签颜色区分（活体宠物-橙色，宠物周边-蓝色）

### 任务12: 商家商品编辑页更新
**依赖**: 任务8
**优先级**: 高
**并行**: 与任务11并行

- [ ] 修改 `product-edit/index.vue`
  - 新增商品类型选择（活体宠物/宠物周边）
  - 根据商品类型动态展示表单：
    - 选择"活体宠物"时展示活体宠物专用字段
      - 宠物品种（breed）
      - 性别（gender）
      - 出生日期（birthDate）
      - 疫苗记录（vaccineRecord）
      - 驱虫记录（dewormRecord）
      - 检疫证明（quarantineCert）
      - 芯片编号（chipNumber）
      - 父母信息（parentInfo）
      - 是否绝育（neutered）
      - 血统等级（bloodlineLevel）
      - 品相描述（appearanceDesc）
      - 实拍图（photos）- 多图上传
      - 短视频（videoUrl）
      - 详细介绍（detailDesc）
      - 体重（weight）
      - 毛色（coatColor）
      - 花纹（pattern）
    - 选择"宠物周边"时仅展示基础字段
  - **所有活体宠物专用字段均为可选，无必填校验**
  - 表单提交时正确组装 `livePetInfo` JSON 对象
  - 编辑模式下正确回显已有数据

### 任务13: 商家分类管理页更新
**依赖**: 任务10
**优先级**: 中
**并行**: 无

- [ ] 修改 `categories/index.vue`
  - 分类表格新增"分类维度"列
  - 新增/编辑分类时可选择分类维度（活体宠物/宠物周边/通用）
  - 分类维度标签展示

---

## 第五阶段：前端用户端页面

### 任务14: 商品详情页更新
**依赖**: 任务8
**优先级**: 高
**并行**: 与任务15并行

- [ ] 修改 `product-detail/index.vue`
  - 根据 `productType` 动态展示页面内容
  - **活体宠物商品**:
    - 展示宠物品种、性别、出生日期
    - 展示疫苗记录、驱虫记录、检疫证明
    - 展示芯片编号、父母信息、血统等级
    - 展示实拍图轮播、短视频播放
    - 展示品相描述、体重、毛色、花纹
    - 配送方式仅显示"专用物流"和"线下自提"
  - **宠物周边商品**:
    - 展示常规商品信息
    - 配送方式显示"快递配送"和"线下自提"
  - 购买按钮文案根据配送方式调整

### 任务15: 购物车页面更新
**依赖**: 任务9
**优先级**: 高
**并行**: 与任务14并行

- [ ] 修改 `user-cart/index.vue`
  - 购物车商品按 `productType` 分组展示
  - 每组显示类型标签（活体宠物/宠物周边）
  - 每组独立全选/取消全选
  - 如同时选中两种类型商品点击结算:
    - 弹出提示"活体宠物商品需与普通商品分开下单"
    - 阻止结算
  - 仅选中一种类型商品时:
    - 正常进入结算流程
  - 空购物车状态适配分组展示

### 任务16: 下单确认页更新
**依赖**: 任务9, 任务15
**优先级**: 高
**并行**: 无

- [ ] 修改 `checkout/index.vue`
  - 根据商品类型动态展示配送方式选项
  - **活体宠物商品订单**:
    - 配送方式：专用物流 / 线下自提
    - 选择自提时展示商家自提地址
  - **宠物周边商品订单**:
    - 配送方式：快递配送 / 线下自提
    - 选择快递时展示收货地址选择
    - 选择自提时展示商家自提地址
  - 提交订单时传递 `deliveryType` 参数
  - 页面顶部显示订单类型标识

### 任务17: 订单列表页更新
**依赖**: 任务9
**优先级**: 高
**并行**: 与任务18并行

- [ ] 修改 `user-orders/index.vue`
  - 订单卡片新增订单类型标签（活体宠物/宠物周边）
  - 新增订单类型筛选（全部/活体宠物/宠物周边）
  - 不同订单类型使用不同颜色标签
  - 订单状态展示保持不变

### 任务18: 订单详情页更新
**依赖**: 任务9
**优先级**: 高
**并行**: 与任务17并行

- [ ] 修改 `order-detail/index.vue`
  - **活体宠物订单**:
    - 展示活体宠物专用信息（品种、疫苗、检疫等）
    - 展示配送方式（专用物流/自提）
    - 如选择自提，展示自提地址和联系方式
    - 物流信息展示专用物流单号
  - **宠物周边订单**:
    - 展示常规订单信息
    - 展示快递公司、物流单号
    - 展示收货地址
  - 订单状态流转保持不变

---

## 第六阶段：集成测试与验证

### 任务19: 后端接口测试
**依赖**: 任务5, 任务6, 任务7, 任务8, 任务9
**优先级**: 中
**并行**: 无

- [ ] 测试商品创建接口（活体宠物/宠物周边）
- [ ] 测试商品查询接口（按类型筛选）
- [ ] 测试购物车分组查询
- [ ] 测试购物车类型混合校验
- [ ] 测试订单创建（活体宠物/宠物周边）
- [ ] 测试配送方式校验逻辑
- [ ] 测试订单查询（按类型筛选）

### 任务20: 前端页面集成测试
**依赖**: 任务11-18
**优先级**: 中
**并行**: 无

- [ ] 测试商家发布活体宠物商品流程
- [ ] 测试商家发布宠物周边商品流程
- [ ] 测试用户浏览活体宠物商品详情
- [ ] 测试用户浏览宠物周边商品详情
- [ ] 测试购物车分组展示与结算限制
- [ ] 测试活体宠物订单配送方式选择
- [ ] 测试宠物周边订单配送方式选择
- [ ] 测试订单列表与详情差异化展示
- [ ] 验证预约服务模块不受影响

---

## 任务依赖关系图

```
任务1 (DB Migration)
    │
    └──> 任务2 (Entity Update)
             │
             ├──> 任务3 (DTO Update) ────┐
             │                            │
             ├──> 任务4 (Mapper Update)   │
             │                            │
             └──> 任务10 (Category API)   │
                                        │
             任务3 ─────────────────────┤
             任务4 ─────────────────────┤
                                        ├──> 任务5 (Product Service) ──┐
                                        ├──> 任务6 (Cart Service) ─────┤
                                        │                               │
                                        └──> 任务7 (Order Service) <───┤
                                                                       │
                                              任务5 ──────────────────┤
                                              任务6 ──────────────────┤
                                              任务7 ──────────────────┤
                                                                      │
                                              任务8 (Product API) <───┤
                                              任务9 (Cart/Order API) <┤
                                              任务10 ────────────────>┘
                                                                       │
                                              任务8 ──────────────────┤
                                              任务9 ──────────────────┤
                                                                      │
                                    任务11 ───────────────────────────┤
                                    任务12 ───────────────────────────┤
                                    任务13 ───────────────────────────┤
                                    任务14 ───────────────────────────┤
                                    任务15 ───────────────────────────┤
                                    任务16 ───────────────────────────┤
                                    任务17 ───────────────────────────┤
                                    任务18 ───────────────────────────┤
                                                                      │
                                              任务19 (Backend Test)   │
                                              任务20 (Frontend Test)  │
```

## 并行执行策略

### Phase 1: 数据库与实体 (可并行启动)
- 任务1: DB Migration
- 完成后: 任务2, 3, 4, 10 并行

### Phase 2: 业务逻辑 (可并行启动)
- 任务5: ProductService
- 任务6: CartService
- 完成后: 任务7

### Phase 3: API层 (可并行启动)
- 任务8: Product API
- 任务9: Cart/Order API
- 任务10: Category API

### Phase 4: 前端商家端 (可并行启动)
- 任务11: Product List
- 任务12: Product Edit
- 任务13: Category Management

### Phase 5: 前端用户端 (可并行启动)
- 任务14: Product Detail
- 任务15: Cart
- 任务16: Checkout
- 任务17: Order List
- 任务18: Order Detail

### Phase 6: 测试
- 任务19: Backend Test
- 任务20: Frontend Test
