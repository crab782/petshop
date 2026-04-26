# 宠物商品增强功能验收检查清单

## 数据库变更检查

### 分类表 (category)
- [ ] 添加 type 字段 (VARCHAR(20), DEFAULT 'NORMAL')
- [ ] 字段注释正确: '分类类型: PET-宠物, NORMAL-普通'
- [ ] 现有数据已设置默认值

### 商品表 (product)
- [ ] 添加 product_type 字段 (VARCHAR(20), DEFAULT 'NORMAL')
- [ ] 添加宠物基础信息字段:
  - [ ] pet_breed VARCHAR(100) - 宠物品种
  - [ ] pet_gender VARCHAR(10) - 性别
  - [ ] pet_birth_date DATE - 出生日期
- [ ] 添加宠物健康信息字段:
  - [ ] pet_vaccine_record TEXT - 疫苗记录(JSON)
  - [ ] pet_deworming_record TEXT - 驱虫记录(JSON)
- [ ] 添加宠物合规信息字段:
  - [ ] pet_quarantine_cert VARCHAR(500) - 检疫证明图片URL
  - [ ] pet_chip_number VARCHAR(50) - 芯片编号
- [ ] 添加宠物血统信息字段:
  - [ ] pet_parent_info TEXT - 父母信息
  - [ ] pet_bloodline VARCHAR(50) - 血统等级
- [ ] 添加宠物交付信息字段:
  - [ ] pet_delivery_method VARCHAR(50) - 交付方式
  - [ ] pet_is_neutered BOOLEAN - 是否绝育
- [ ] 添加宠物外观信息字段:
  - [ ] pet_appearance TEXT - 品相描述
  - [ ] pet_weight DECIMAL(5,2) - 体重
  - [ ] pet_color VARCHAR(50) - 毛色
  - [ ] pet_pattern VARCHAR(50) - 花纹
- [ ] 添加宠物展示信息字段:
  - [ ] pet_photos TEXT - 实拍图URL列表(JSON)
  - [ ] pet_video VARCHAR(500) - 短视频URL
  - [ ] pet_description TEXT - 详细介绍

### 订单表 (product_order)
- [ ] 添加 delivery_method 字段 (VARCHAR(50))

### 数据库迁移
- [ ] 迁移脚本可正常执行
- [ ] 迁移脚本包含回滚逻辑
- [ ] 开发环境已执行迁移

---

## 后端实体类检查

### Category.java
- [ ] 添加 type 字段
- [ ] 添加 getter/setter 方法
- [ ] 字段类型与数据库一致

### Product.java
- [ ] 添加 productType 字段
- [ ] 添加所有18个宠物信息字段
- [ ] 所有字段都有 getter/setter 方法
- [ ] 使用 @TableField 注解映射数据库字段

### ProductOrder.java
- [ ] 添加 deliveryMethod 字段
- [ ] 添加 getter/setter 方法

---

## 后端DTO类检查

### ProductDTO.java
- [ ] 添加 productType 字段
- [ ] 添加所有宠物信息字段
- [ ] 字段命名符合Java命名规范

### CategoryDTO.java
- [ ] 添加 type 字段

### 请求DTO
- [ ] CreateOrderRequest 支持 deliveryMethod
- [ ] CreateProductRequest 支持所有宠物字段

---

## 后端Service层检查

### ProductService.java
- [ ] 根据分类type自动设置product_type
- [ ] 正确处理宠物信息的保存
- [ ] 正确处理宠物信息的查询

### ProductOrderService.java
- [ ] 验证交付方式的合法性
- [ ] 宠物商品只能使用 PET_LOGISTICS 或 PICKUP
- [ ] 普通商品只能使用 EXPRESS 或 PICKUP

---

## 后端Controller层检查

### 商品API
- [ ] POST /api/merchant/products 支持所有新字段
- [ ] PUT /api/merchant/products/{id} 支持所有新字段
- [ ] GET /api/products/{id} 返回所有新字段

### 订单API
- [ ] POST /api/user/orders 支持 delivery_method 参数
- [ ] GET /api/user/orders/{id} 返回 delivery_method
- [ ] 新增 GET /api/products/{id}/delivery-methods 查询可用交付方式

---

## 商家端前端检查

### 商品发布/编辑页面
- [ ] 选择分类时自动根据分类type显示/隐藏宠物表单
- [ ] 宠物信息表单包含18个字段:
  - [ ] 品种 (文本输入)
  - [ ] 性别 (下拉选择: 公/母)
  - [ ] 出生日期 (日期选择器)
  - [ ] 疫苗记录 (JSON编辑器或文本域)
  - [ ] 驱虫记录 (JSON编辑器或文本域)
  - [ ] 检疫证明 (图片上传)
  - [ ] 芯片编号 (文本输入)
  - [ ] 父母信息 (文本域)
  - [ ] 交付方式 (下拉选择)
  - [ ] 是否绝育 (开关/复选框)
  - [ ] 血统等级 (文本输入)
  - [ ] 品相描述 (文本域)
  - [ ] 实拍图 (多图上传)
  - [ ] 短视频 (视频上传)
  - [ ] 详细介绍 (富文本编辑器)
  - [ ] 体重 (数字输入)
  - [ ] 毛色 (文本输入)
  - [ ] 花纹 (文本输入)
- [ ] 所有字段均为可选，无强制验证
- [ ] 表单布局合理，分组清晰

### 分类管理页面
- [ ] 添加分类时支持选择类型(PET/NORMAL)
- [ ] 分类列表显示类型标签

---

## 用户端前端检查

### 商品详情页面
- [ ] 显示商品类型标签(宠物/普通)
- [ ] 宠物商品显示"宠物档案"区域
- [ ] 宠物档案分组展示:
  - [ ] 基础信息: 品种、性别、出生日期
  - [ ] 健康信息: 疫苗记录、驱虫记录
  - [ ] 合规信息: 检疫证明、芯片编号
  - [ ] 血统信息: 父母信息、血统等级
  - [ ] 外观信息: 体重、毛色、花纹、品相描述
  - [ ] 详细介绍: 富文本内容
- [ ] 实拍图支持轮播展示
- [ ] 视频支持播放
- [ ] 只展示已填写的字段，隐藏未填写的字段

### 订单确认页面
- [ ] 根据商品类型显示不同交付方式选项
- [ ] 宠物商品显示: 专用物流、线下自提
- [ ] 普通商品显示: 快递配送、线下自提
- [ ] 交付方式选择器样式正确
- [ ] 选择后正确传递到后端

---

## 业务逻辑检查

### 商品发布流程
- [ ] 选择宠物分类时，product_type自动设为PET
- [ ] 选择普通分类时，product_type自动设为NORMAL
- [ ] 宠物信息可以不填写任何字段
- [ ] 已填写的宠物信息正确保存到数据库

### 下单流程
- [ ] 宠物商品下单时只能选专用物流或自提
- [ ] 普通商品下单时只能选快递或自提
- [ ] 选择非法交付方式时后端正确拒绝
- [ ] 订单正确保存交付方式

### 信息展示流程
- [ ] 商品列表正确显示类型标签
- [ ] 商品详情正确展示宠物档案
- [ ] 未填写的字段不显示
- [ ] 图片和视频正常展示

---

## 测试用例检查

### 单元测试
- [ ] ProductService 新增方法有单元测试
- [ ] ProductOrderService 交付方式验证有单元测试

### 集成测试
- [ ] 发布宠物商品流程测试
- [ ] 宠物商品下单流程测试
- [ ] 交付方式验证测试

### 边界测试
- [ ] 宠物商品不填写任何宠物信息
- [ ] 宠物商品填写部分宠物信息
- [ ] 宠物商品填写全部宠物信息
- [ ] 非法交付方式被拒绝

---

## 文档更新检查

- [ ] API文档已更新，包含新字段
- [ ] 数据库文档已更新
- [ ] 前端组件文档已更新（如有）

---

## 最终验收

- [ ] 所有检查项通过
- [ ] 代码审查通过
- [ ] 测试用例全部通过
- [ ] 功能在测试环境验证通过
