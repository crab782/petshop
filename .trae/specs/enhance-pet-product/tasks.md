# 宠物商品增强功能任务列表

## 任务总览

实现宠物商品与普通商品的分类支持，并为活猫等宠物商品添加详细的宠物信息字段。

## 任务分配

### 任务1: 数据库表结构修改
**负责人**: sub-agent-1
**依赖**: 无
**优先级**: 高

- [ ] 修改 category 表，添加 type 字段
  - [ ] 添加 type VARCHAR(20) DEFAULT 'NORMAL'
  - [ ] 更新现有数据，设置默认分类类型
  - [ ] 创建数据库迁移脚本
  
- [ ] 修改 product 表，添加商品类型和宠物信息字段
  - [ ] 添加 product_type VARCHAR(20) DEFAULT 'NORMAL'
  - [ ] 添加宠物信息字段（18个字段）
    - [ ] pet_breed VARCHAR(100)
    - [ ] pet_gender VARCHAR(10)
    - [ ] pet_birth_date DATE
    - [ ] pet_vaccine_record TEXT
    - [ ] pet_deworming_record TEXT
    - [ ] pet_quarantine_cert VARCHAR(500)
    - [ ] pet_chip_number VARCHAR(50)
    - [ ] pet_parent_info TEXT
    - [ ] pet_delivery_method VARCHAR(50)
    - [ ] pet_is_neutered BOOLEAN
    - [ ] pet_bloodline VARCHAR(50)
    - [ ] pet_appearance TEXT
    - [ ] pet_photos TEXT
    - [ ] pet_video VARCHAR(500)
    - [ ] pet_description TEXT
    - [ ] pet_weight DECIMAL(5,2)
    - [ ] pet_color VARCHAR(50)
    - [ ] pet_pattern VARCHAR(50)
  - [ ] 创建数据库迁移脚本

- [ ] 修改 product_order 表，添加交付方式字段
  - [ ] 添加 delivery_method VARCHAR(50)
  - [ ] 创建数据库迁移脚本

**输出**: 数据库迁移脚本文件 (V1__add_pet_product_fields.sql)

---

### 任务2: 后端实体类修改
**负责人**: sub-agent-2
**依赖**: 任务1完成
**优先级**: 高

- [ ] 修改 Category.java 实体类
  - [ ] 添加 type 字段
  - [ ] 添加 getter/setter 方法
  
- [ ] 修改 Product.java 实体类
  - [ ] 添加 productType 字段
  - [ ] 添加所有宠物信息字段（18个）
  - [ ] 添加所有 getter/setter 方法
  
- [ ] 修改 ProductOrder.java 实体类
  - [ ] 添加 deliveryMethod 字段
  - [ ] 添加 getter/setter 方法

**输出**: 修改后的实体类文件

---

### 任务3: 后端DTO类修改
**负责人**: sub-agent-3
**依赖**: 任务2完成
**优先级**: 高

- [ ] 修改 ProductDTO.java
  - [ ] 添加 productType 字段
  - [ ] 添加所有宠物信息字段
  
- [ ] 修改 CategoryDTO.java
  - [ ] 添加 type 字段

- [ ] 创建或修改相关Request DTO
  - [ ] 确保 CreateOrderRequest 支持 deliveryMethod

**输出**: 修改后的DTO类文件

---

### 任务4: 后端Service层修改
**负责人**: sub-agent-4
**依赖**: 任务2,3完成
**优先级**: 高

- [ ] 修改 ProductService.java
  - [ ] 添加根据分类自动设置product_type的逻辑
  - [ ] 确保宠物信息字段的保存和查询
  
- [ ] 修改 ProductOrderService.java
  - [ ] 添加交付方式验证逻辑
  - [ ] 宠物商品只能使用专用物流或自提
  - [ ] 普通商品只能使用快递或自提

**输出**: 修改后的Service类文件

---

### 任务5: 后端Controller层修改
**负责人**: sub-agent-5
**依赖**: 任务4完成
**优先级**: 高

- [ ] 修改 ProductController.java / MerchantApiController.java
  - [ ] 确保商品创建/更新接口支持所有新字段
  
- [ ] 修改 Order相关Controller
  - [ ] 确保订单创建接口支持delivery_method参数
  - [ ] 添加交付方式可用性查询接口（根据商品类型）

**输出**: 修改后的Controller类文件

---

### 任务6: 商家端前端 - 商品发布页面
**负责人**: sub-agent-6
**依赖**: 任务5完成
**优先级**: 中

- [ ] 修改商品发布/编辑页面
  - [ ] 根据选择的分类自动显示/隐藏宠物信息表单
  - [ ] 添加宠物信息录入表单（18个字段，全部可选）
    - [ ] 品种、性别、出生日期（基础信息）
    - [ ] 疫苗记录、驱虫记录（健康信息）
    - [ ] 检疫证明、芯片编号（合规信息）
    - [ ] 父母信息、血统等级（血统信息）
    - [ ] 体重、毛色、花纹、品相描述（外观信息）
    - [ ] 实拍图（多图上传）、短视频（单视频）
    - [ ] 详细介绍（富文本）
    - [ ] 交付方式选择
  - [ ] 不强制验证任何宠物信息字段

**输出**: 修改后的商家端商品发布页面

---

### 任务7: 用户端前端 - 商品详情页面
**负责人**: sub-agent-7
**依赖**: 任务5完成
**优先级**: 中

- [ ] 修改商品详情页面
  - [ ] 添加商品类型标签（宠物/普通）
  - [ ] 宠物商品显示"宠物档案"卡片区域
  - [ ] 只展示已填写的宠物信息字段
  - [ ] 实拍图支持轮播展示
  - [ ] 视频支持播放
  - [ ] 宠物信息分组展示（基础信息、健康信息、血统信息等）

**输出**: 修改后的用户端商品详情页面

---

### 任务8: 用户端前端 - 订单确认页面
**负责人**: sub-agent-8
**依赖**: 任务5完成
**优先级**: 中

- [ ] 修改订单确认页面
  - [ ] 根据商品类型动态显示可选交付方式
  - [ ] 宠物商品：显示"专用物流"、"线下自提"选项
  - [ ] 普通商品：显示"快递配送"、"线下自提"选项
  - [ ] 添加交付方式选择器

**输出**: 修改后的用户端订单确认页面

---

### 任务9: 商家端前端 - 分类管理页面
**负责人**: sub-agent-9
**依赖**: 任务5完成
**优先级**: 低

- [ ] 修改分类管理页面
  - [ ] 添加分类类型选择（宠物/普通）
  - [ ] 分类列表显示类型标签

**输出**: 修改后的商家端分类管理页面

---

## 任务依赖关系

```
任务1 (Database) ───> 任务2 (Entity) ───> 任务3 (DTO) ───> 任务4 (Service) ───> 任务5 (Controller)
                                                                              │
                                                                              ├──> 任务6 (Merchant UI)
                                                                              ├──> 任务7 (User UI - Product)
                                                                              ├──> 任务8 (User UI - Order)
                                                                              └──> 任务9 (Merchant UI - Category)
```

## 执行顺序

### 第一阶段 (后端基础)
1. 任务1: 数据库表结构修改
2. 任务2: 后端实体类修改
3. 任务3: 后端DTO类修改
4. 任务4: 后端Service层修改
5. 任务5: 后端Controller层修改

### 第二阶段 (前端实现)
6. 任务6: 商家端商品发布页面
7. 任务7: 用户端商品详情页面
8. 任务8: 用户端订单确认页面
9. 任务9: 商家端分类管理页面（可选）

## 数据库迁移脚本示例

```sql
-- 分类表添加类型字段
ALTER TABLE category ADD COLUMN type VARCHAR(20) DEFAULT 'NORMAL' COMMENT '分类类型: PET-宠物, NORMAL-普通';
UPDATE category SET type = 'NORMAL' WHERE type IS NULL;

-- 商品表添加类型和宠物信息字段
ALTER TABLE product ADD COLUMN product_type VARCHAR(20) DEFAULT 'NORMAL' COMMENT '商品类型: PET-宠物, NORMAL-普通';
ALTER TABLE product ADD COLUMN pet_breed VARCHAR(100) COMMENT '宠物品种';
-- ... 其他宠物字段

-- 订单表添加交付方式字段
ALTER TABLE product_order ADD COLUMN delivery_method VARCHAR(50) COMMENT '交付方式';
```

## 验收检查点

- [ ] 数据库迁移脚本可正常执行
- [ ] 后端实体类与数据库表结构一致
- [ ] DTO类包含所有新字段
- [ ] Service层正确处理宠物信息
- [ ] Controller层接口支持新字段
- [ ] 商家端可以发布宠物商品并录入信息
- [ ] 用户端可以查看宠物商品详情
- [ ] 下单时根据商品类型显示不同交付方式
