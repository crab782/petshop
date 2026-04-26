# 活体宠物商品与普通商品差异化处理 - 检查清单

## 数据库层检查

- [ ] `product` 表新增 `product_type` VARCHAR(20) DEFAULT 'pet_supply' 字段
- [ ] `product` 表新增 `delivery_type` VARCHAR(20) 字段
- [ ] `product` 表新增 `live_pet_info` TEXT 字段（JSON格式）
- [ ] `category` 表新增 `category_type` VARCHAR(20) DEFAULT 'mixed' 字段
- [ ] `product_order` 表新增 `order_type` VARCHAR(20) 字段
- [ ] `product_order` 表新增 `delivery_type` VARCHAR(20) 字段
- [ ] `product_order_item` 表新增 `product_type` VARCHAR(20) 字段
- [ ] 现有数据设置正确的默认值
- [ ] 数据库迁移脚本可成功执行

## 后端实体层检查

- [ ] `Product.java` 包含 `productType`, `deliveryType`, `livePetInfo` 字段
- [ ] `Category.java` 包含 `categoryType` 字段
- [ ] `ProductOrder.java` 包含 `orderType`, `deliveryType` 字段
- [ ] `ProductOrderItem.java` 包含 `productType` 字段
- [ ] 所有实体字段注解正确（@TableField, @TableId 等）

## 后端DTO层检查

- [ ] `ProductDTO.java` 包含 `productType`, `deliveryType`, `livePetInfo` 字段
- [ ] `LivePetInfoDTO.java` 已创建且包含所有活体宠物专用字段
- [ ] `LivePetInfoDTO` 中所有字段均为可选（无 @NotBlank/@NotNull）
- [ ] `OrderDTO.java` 包含 `orderType`, `deliveryType` 字段
- [ ] `CreateOrderRequest.java` 包含 `deliveryType` 字段

## 后端服务层检查

- [ ] `ProductService` 创建商品支持 `productType`, `deliveryType`, `livePetInfo`
- [ ] `ProductService` 更新商品支持新字段修改
- [ ] `ProductService` 按商品类型筛选功能正常
- [ ] 活体宠物专用字段全部可选，无必填校验
- [ ] `CartService` 获取商品时返回 `productType`
- [ ] `CartService` 支持按类型获取购物车商品
- [ ] `CartService` 校验混合类型商品结算功能
- [ ] `ProductOrderService` 创建订单时设置 `orderType`
- [ ] `ProductOrderService` 校验配送方式与商品类型匹配
- [ ] `ProductOrderService` 订单项记录 `productType`
- [ ] `ProductOrderService` 按订单类型筛选功能

## 后端API层检查

- [ ] 商品列表 API 支持 `productType` 筛选
- [ ] 商品详情 API 返回 `productType`, `deliveryType`, `livePetInfo`
- [ ] 商家创建商品 API 支持活体宠物专用字段
- [ ] 商家更新商品 API 支持活体宠物专用字段
- [ ] 购物车 API 返回商品类型信息
- [ ] 订单创建 API 支持 `deliveryType` 参数
- [ ] 订单创建 API 校验配送方式与商品类型匹配
- [ ] 订单列表 API 支持 `orderType` 筛选
- [ ] 订单详情 API 返回 `orderType`, `deliveryType`
- [ ] 分类 API 支持 `categoryType`

## 前端商家端检查

- [ ] 商品列表页展示商品类型列
- [ ] 商品列表页支持按类型筛选
- [ ] 商品编辑页支持商品类型选择
- [ ] 选择活体宠物类型时展示专用字段表单
- [ ] 选择宠物周边类型时仅展示基础字段
- [ ] 所有活体宠物专用字段均为可选
- [ ] 商品编辑表单提交正确组装 `livePetInfo` JSON
- [ ] 编辑模式正确回显活体宠物数据
- [ ] 分类管理支持设置分类维度

## 前端用户端检查

- [ ] 商品详情页根据 `productType` 展示不同内容
- [ ] 活体宠物商品展示品种、性别、疫苗等详细信息
- [ ] 活体宠物商品支持查看实拍图和短视频
- [ ] 活体宠物商品配送方式仅显示专用物流/自提
- [ ] 宠物周边商品配送方式显示快递/自提
- [ ] 购物车按商品类型分组展示
- [ ] 购物车混合类型商品结算时弹出提示并阻止
- [ ] 购物车仅一种类型商品时正常结算
- [ ] 下单页根据商品类型展示配送选项
- [ ] 活体宠物订单选择自提时展示商家地址
- [ ] 宠物周边订单选择快递时展示收货地址
- [ ] 订单列表展示订单类型标签
- [ ] 订单列表支持按订单类型筛选
- [ ] 活体宠物订单详情展示活体宠物专用信息
- [ ] 宠物周边订单详情展示常规物流信息

## 模块隔离检查

- [ ] 预约服务模块（Appointment）不受影响
- [ ] 服务管理模块（Service）不受影响
- [ ] 认证模块不受影响
- [ ] 用户管理模块不受影响
- [ ] 商家审核模块不受影响
- [ ] 评价模块不受影响（除订单相关评价外）
- [ ] 系统设置模块不受影响

## 数据一致性检查

- [ ] 前端提交的商品类型字段后端可正确接收
- [ ] 后端返回的商品类型字段前端可正确展示
- [ ] 活体宠物 JSON 信息存储与读取一致
- [ ] 购物车商品类型信息与商品实际类型一致
- [ ] 订单类型与订单内商品类型一致

## 边界场景检查

- [ ] 商家不填写任何活体宠物专用字段时商品可正常发布
- [ ] 商家仅填写部分活体宠物专用字段时商品可正常发布
- [ ] 购物车为空时分组展示正常
- [ ] 用户取消活体宠物订单后重新下单流程正常
- [ ] 已存在的旧商品（无 `productType`）默认为 `pet_supply`
- [ ] 已存在的旧订单（无 `orderType`）处理正常

## 编译与运行检查

- [ ] 后端项目编译通过（无错误无警告）
- [ ] 前端项目编译通过（无错误无警告）
- [ ] 后端服务可正常启动
- [ ] 前端开发服务器可正常启动
- [ ] 数据库连接正常
