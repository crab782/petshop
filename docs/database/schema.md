# 数据库Schema文档 - Java to Go迁移指南

## 目录

1. [数据库概览](#1-数据库概览)
2. [表结构定义](#2-表结构定义)
3. [实体关系图](#3-实体关系图)
4. [Go类型映射参考](#4-go类型映射参考)

---

## 1. 数据库概览

### 1.1 数据库信息

| 属性 | 值 |
|------|-----|
| 数据库类型 | MySQL |
| 版本 | 8.x |
| 默认字符集 | utf8mb4 |
| 默认排序规则 | utf8mb4_unicode_ci |
| 时区 | +08:00 (Asia/Shanghai) |

### 1.2 命名规范

| 项目 | 规范 | 示例 |
|------|------|------|
| 表名 | 小写下划线，复数形式 | `user`, `product_order` |
| 字段名 | 小写下划线 | `created_at`, `merchant_id` |
| 主键 | 表名_id 或 简写_id | `id` (自增主键) |
| 外键 | 关联表名_id | `user_id`, `merchant_id` |
| 索引名 | idx_表名_字段名 | `idx_user_email` |
| 时间字段 | created_at, updated_at | 统一使用 |

### 1.3 表清单

| 序号 | 表名 | 中文名 | 说明 |
|------|------|--------|------|
| 1 | user | 用户表 | 平台注册用户 |
| 2 | merchant | 商家表 | 入驻商家信息 |
| 3 | admin | 管理员表 | 平台管理员 |
| 4 | service | 服务表 | 商家提供的服务 |
| 5 | product | 商品表 | 商家销售的商品 |
| 6 | category | 分类表 | 商品/服务分类 |
| 7 | appointment | 预约表 | 服务预约订单 |
| 8 | product_order | 商品订单表 | 商品购买订单 |
| 9 | product_order_item | 订单商品明细表 | 订单中的商品项 |
| 10 | review | 评价表 | 用户评价 |
| 11 | pet | 宠物表 | 用户的宠物信息 |
| 12 | address | 地址表 | 用户收货地址 |
| 13 | announcement | 公告表 | 平台公告 |
| 14 | notification | 通知表 | 用户通知消息 |
| 15 | favorite | 收藏表 | 用户收藏记录 |
| 16 | cart | 购物车表 | 用户购物车 |
| 17 | role | 角色表 | 系统角色 |
| 18 | permission | 权限表 | 系统权限 |
| 19 | activity | 活动表 | 营销活动 |
| 20 | scheduled_task | 定时任务表 | 系统定时任务 |
| 21 | operation_log | 操作日志表 | 管理员操作日志 |
| 22 | system_settings | 系统设置表 | 系统配置项 |
| 23 | merchant_settings | 商家设置表 | 商家个性化设置 |
| 24 | system_config | 系统配置表 | 网站基础配置 |
| 25 | search_history | 搜索历史表 | 用户搜索记录 |
| 26 | forum_post | 论坛帖子表 | 社区帖子 |
| 27 | forum_comment | 论坛评论表 | 帖子评论 |

---

## 2. 表结构定义

### 2.1 用户相关表

#### 2.1.1 user (用户表)

**表说明**: 存储平台注册用户的基本信息

**字段定义**:

| 字段名 | Java类型 | MySQL类型 | Go类型 | 约束 | 默认值 | 说明 |
|--------|----------|-----------|--------|------|--------|------|
| id | Integer | INT | uint | PK, AUTO_INCREMENT | - | 主键ID |
| username | String | VARCHAR(50) | string | NOT NULL | - | 用户名 |
| email | String | VARCHAR(100) | string | NOT NULL, UNIQUE | - | 邮箱 |
| password | String | VARCHAR(255) | string | NOT NULL | - | 加密密码 |
| phone | String | VARCHAR(20) | string | NULL | - | 手机号 |
| avatar | String | VARCHAR(255) | string | NULL | - | 头像URL |
| status | String | VARCHAR(20) | string | NOT NULL | 'active' | 状态: active/disabled |
| created_at | LocalDateTime | DATETIME | time.Time | NOT NULL | CURRENT_TIMESTAMP | 创建时间 |
| updated_at | LocalDateTime | DATETIME | time.Time | NOT NULL | CURRENT_TIMESTAMP | 更新时间 |

**索引**:

```sql
PRIMARY KEY (id),
UNIQUE KEY uk_user_email (email),
KEY idx_user_username (username),
KEY idx_user_status (status),
KEY idx_user_created_at (created_at)
```

**Go Struct定义**:

```go
type User struct {
    ID        uint      `gorm:"primaryKey;autoIncrement" json:"id"`
    Username  string    `gorm:"size:50;not null" json:"username"`
    Email     string    `gorm:"size:100;not null;uniqueIndex" json:"email"`
    Password  string    `gorm:"size:255;not null" json:"-"`
    Phone     string    `gorm:"size:20" json:"phone"`
    Avatar    string    `gorm:"size:255" json:"avatar"`
    Status    string    `gorm:"size:20;not null;default:'active'" json:"status"`
    CreatedAt time.Time `gorm:"not null;autoCreateTime" json:"created_at"`
    UpdatedAt time.Time `gorm:"not null;autoUpdateTime" json:"updated_at"`
}

func (User) TableName() string {
    return "user"
}
```

---

#### 2.1.2 merchant (商家表)

**表说明**: 存储入驻商家的信息

**字段定义**:

| 字段名 | Java类型 | MySQL类型 | Go类型 | 约束 | 默认值 | 说明 |
|--------|----------|-----------|--------|------|--------|------|
| id | Integer | INT | uint | PK, AUTO_INCREMENT | - | 主键ID |
| name | String | VARCHAR(100) | string | NOT NULL | - | 商家名称 |
| contact_person | String | VARCHAR(50) | string | NOT NULL | - | 联系人 |
| phone | String | VARCHAR(20) | string | NOT NULL | - | 联系电话 |
| email | String | VARCHAR(100) | string | NOT NULL, UNIQUE | - | 邮箱 |
| password | String | VARCHAR(255) | string | NOT NULL | - | 加密密码 |
| address | String | VARCHAR(255) | string | NOT NULL | - | 地址 |
| logo | String | VARCHAR(255) | string | NULL | - | Logo URL |
| status | String | VARCHAR(20) | string | NOT NULL | 'pending' | 状态: pending/approved/rejected |
| created_at | LocalDateTime | DATETIME | time.Time | NOT NULL | CURRENT_TIMESTAMP | 创建时间 |
| updated_at | LocalDateTime | DATETIME | time.Time | NOT NULL | CURRENT_TIMESTAMP | 更新时间 |

**索引**:

```sql
PRIMARY KEY (id),
UNIQUE KEY uk_merchant_email (email),
KEY idx_merchant_status (status),
KEY idx_merchant_created_at (created_at)
```

**Go Struct定义**:

```go
type Merchant struct {
    ID            uint      `gorm:"primaryKey;autoIncrement" json:"id"`
    Name          string    `gorm:"size:100;not null" json:"name"`
    ContactPerson string    `gorm:"size:50;not null" json:"contact_person"`
    Phone         string    `gorm:"size:20;not null" json:"phone"`
    Email         string    `gorm:"size:100;not null;uniqueIndex" json:"email"`
    Password      string    `gorm:"size:255;not null" json:"-"`
    Address       string    `gorm:"size:255;not null" json:"address"`
    Logo          string    `gorm:"size:255" json:"logo"`
    Status        string    `gorm:"size:20;not null;default:'pending'" json:"status"`
    CreatedAt     time.Time `gorm:"not null;autoCreateTime" json:"created_at"`
    UpdatedAt     time.Time `gorm:"not null;autoUpdateTime" json:"updated_at"`
}

func (Merchant) TableName() string {
    return "merchant"
}
```

---

#### 2.1.3 admin (管理员表)

**表说明**: 存储平台管理员账号

**字段定义**:

| 字段名 | Java类型 | MySQL类型 | Go类型 | 约束 | 默认值 | 说明 |
|--------|----------|-----------|--------|------|--------|------|
| id | Integer | INT | uint | PK, AUTO_INCREMENT | - | 主键ID |
| username | String | VARCHAR(50) | string | NOT NULL, UNIQUE | - | 用户名 |
| password | String | VARCHAR(255) | string | NOT NULL | - | 加密密码 |
| created_at | LocalDateTime | DATETIME | time.Time | NOT NULL | CURRENT_TIMESTAMP | 创建时间 |
| updated_at | LocalDateTime | DATETIME | time.Time | NOT NULL | CURRENT_TIMESTAMP | 更新时间 |

**索引**:

```sql
PRIMARY KEY (id),
UNIQUE KEY uk_admin_username (username)
```

**Go Struct定义**:

```go
type Admin struct {
    ID        uint      `gorm:"primaryKey;autoIncrement" json:"id"`
    Username  string    `gorm:"size:50;not null;uniqueIndex" json:"username"`
    Password  string    `gorm:"size:255;not null" json:"-"`
    CreatedAt time.Time `gorm:"not null;autoCreateTime" json:"created_at"`
    UpdatedAt time.Time `gorm:"not null;autoUpdateTime" json:"updated_at"`
}

func (Admin) TableName() string {
    return "admin"
}
```

---

#### 2.1.4 pet (宠物表)

**表说明**: 存储用户的宠物信息

**字段定义**:

| 字段名 | Java类型 | MySQL类型 | Go类型 | 约束 | 默认值 | 说明 |
|--------|----------|-----------|--------|------|--------|------|
| id | Integer | INT | uint | PK, AUTO_INCREMENT | - | 主键ID |
| user_id | Integer | INT | uint | NOT NULL, FK | - | 用户ID |
| name | String | VARCHAR(50) | string | NOT NULL | - | 宠物名称 |
| type | String | VARCHAR(50) | string | NOT NULL | - | 宠物类型 |
| breed | String | VARCHAR(50) | string | NULL | - | 品种 |
| age | Integer | INT | int | NULL | - | 年龄 |
| gender | String | VARCHAR(10) | string | NULL | - | 性别: male/female |
| avatar | String | VARCHAR(255) | string | NULL | - | 头像URL |
| description | String | TEXT | string | NULL | - | 描述 |
| created_at | LocalDateTime | DATETIME | time.Time | NOT NULL | CURRENT_TIMESTAMP | 创建时间 |
| updated_at | LocalDateTime | DATETIME | time.Time | NOT NULL | CURRENT_TIMESTAMP | 更新时间 |

**索引**:

```sql
PRIMARY KEY (id),
KEY idx_pet_user_id (user_id),
KEY idx_pet_type (type),
CONSTRAINT fk_pet_user FOREIGN KEY (user_id) REFERENCES user(id) ON DELETE CASCADE
```

**Go Struct定义**:

```go
type Pet struct {
    ID          uint      `gorm:"primaryKey;autoIncrement" json:"id"`
    UserID      uint      `gorm:"not null;index" json:"user_id"`
    Name        string    `gorm:"size:50;not null" json:"name"`
    Type        string    `gorm:"size:50;not null" json:"type"`
    Breed       string    `gorm:"size:50" json:"breed"`
    Age         int       `json:"age"`
    Gender      string    `gorm:"size:10" json:"gender"`
    Avatar      string    `gorm:"size:255" json:"avatar"`
    Description string    `gorm:"type:text" json:"description"`
    CreatedAt   time.Time `gorm:"not null;autoCreateTime" json:"created_at"`
    UpdatedAt   time.Time `gorm:"not null;autoUpdateTime" json:"updated_at"`
    
    // 关联
    User User `gorm:"foreignKey:UserID" json:"user,omitempty"`
}

func (Pet) TableName() string {
    return "pet"
}
```

---

#### 2.1.5 address (地址表)

**表说明**: 存储用户的收货地址

**字段定义**:

| 字段名 | Java类型 | MySQL类型 | Go类型 | 约束 | 默认值 | 说明 |
|--------|----------|-----------|--------|------|--------|------|
| id | Integer | INT | uint | PK, AUTO_INCREMENT | - | 主键ID |
| user_id | Integer | INT | uint | NOT NULL, FK | - | 用户ID |
| contact_name | String | VARCHAR(50) | string | NOT NULL | - | 联系人姓名 |
| phone | String | VARCHAR(20) | string | NOT NULL | - | 联系电话 |
| province | String | VARCHAR(50) | string | NOT NULL | - | 省份 |
| city | String | VARCHAR(50) | string | NOT NULL | - | 城市 |
| district | String | VARCHAR(50) | string | NOT NULL | - | 区县 |
| detail_address | String | VARCHAR(255) | string | NOT NULL | - | 详细地址 |
| is_default | Boolean | BOOLEAN | bool | NOT NULL | false | 是否默认地址 |
| created_at | LocalDateTime | DATETIME | time.Time | NOT NULL | CURRENT_TIMESTAMP | 创建时间 |
| updated_at | LocalDateTime | DATETIME | time.Time | NOT NULL | CURRENT_TIMESTAMP | 更新时间 |

**索引**:

```sql
PRIMARY KEY (id),
KEY idx_address_user_id (user_id),
KEY idx_address_is_default (is_default),
CONSTRAINT fk_address_user FOREIGN KEY (user_id) REFERENCES user(id) ON DELETE CASCADE
```

**Go Struct定义**:

```go
type Address struct {
    ID            uint      `gorm:"primaryKey;autoIncrement" json:"id"`
    UserID        uint      `gorm:"not null;index" json:"user_id"`
    ContactName   string    `gorm:"size:50;not null" json:"contact_name"`
    Phone         string    `gorm:"size:20;not null" json:"phone"`
    Province      string    `gorm:"size:50;not null" json:"province"`
    City          string    `gorm:"size:50;not null" json:"city"`
    District      string    `gorm:"size:50;not null" json:"district"`
    DetailAddress string    `gorm:"size:255;not null" json:"detail_address"`
    IsDefault     bool      `gorm:"not null;default:false" json:"is_default"`
    CreatedAt     time.Time `gorm:"not null;autoCreateTime" json:"created_at"`
    UpdatedAt     time.Time `gorm:"not null;autoUpdateTime" json:"updated_at"`
    
    // 关联
    User User `gorm:"foreignKey:UserID" json:"user,omitempty"`
}

func (Address) TableName() string {
    return "address"
}
```

---

### 2.2 商品服务相关表

#### 2.2.1 service (服务表)

**表说明**: 存储商家提供的服务项目

**字段定义**:

| 字段名 | Java类型 | MySQL类型 | Go类型 | 约束 | 默认值 | 说明 |
|--------|----------|-----------|--------|------|--------|------|
| id | Integer | INT | uint | PK, AUTO_INCREMENT | - | 主键ID |
| merchant_id | Integer | INT | uint | NOT NULL, FK | - | 商家ID |
| name | String | VARCHAR(100) | string | NOT NULL | - | 服务名称 |
| description | String | TEXT | string | NULL | - | 服务描述 |
| price | BigDecimal | DECIMAL(10,2) | decimal.Decimal | NOT NULL | - | 价格 |
| duration | Integer | INT | int | NULL | - | 时长(分钟) |
| category | String | VARCHAR(50) | string | NULL | - | 分类 |
| image | String | VARCHAR(255) | string | NULL | - | 服务图片 |
| status | String | VARCHAR(20) | string | NOT NULL | 'enabled' | 状态: enabled/disabled |
| created_at | LocalDateTime | DATETIME | time.Time | NOT NULL | CURRENT_TIMESTAMP | 创建时间 |
| updated_at | LocalDateTime | DATETIME | time.Time | NOT NULL | CURRENT_TIMESTAMP | 更新时间 |

**索引**:

```sql
PRIMARY KEY (id),
KEY idx_service_merchant_id (merchant_id),
KEY idx_service_category (category),
KEY idx_service_status (status),
KEY idx_service_price (price),
CONSTRAINT fk_service_merchant FOREIGN KEY (merchant_id) REFERENCES merchant(id) ON DELETE CASCADE
```

**Go Struct定义**:

```go
import "github.com/shopspring/decimal"

type Service struct {
    ID          uint            `gorm:"primaryKey;autoIncrement" json:"id"`
    MerchantID  uint            `gorm:"not null;index" json:"merchant_id"`
    Name        string          `gorm:"size:100;not null" json:"name"`
    Description string          `gorm:"type:text" json:"description"`
    Price       decimal.Decimal `gorm:"type:decimal(10,2);not null" json:"price"`
    Duration    int             `json:"duration"`
    Category    string          `gorm:"size:50" json:"category"`
    Image       string          `gorm:"size:255" json:"image"`
    Status      string          `gorm:"size:20;not null;default:'enabled'" json:"status"`
    CreatedAt   time.Time       `gorm:"not null;autoCreateTime" json:"created_at"`
    UpdatedAt   time.Time       `gorm:"not null;autoUpdateTime" json:"updated_at"`
    
    // 关联
    Merchant Merchant `gorm:"foreignKey:MerchantID" json:"merchant,omitempty"`
}

func (Service) TableName() string {
    return "service"
}
```

---

#### 2.2.2 product (商品表)

**表说明**: 存储商家销售的商品信息

**字段定义**:

| 字段名 | Java类型 | MySQL类型 | Go类型 | 约束 | 默认值 | 说明 |
|--------|----------|-----------|--------|------|--------|------|
| id | Integer | INT | uint | PK, AUTO_INCREMENT | - | 主键ID |
| merchant_id | Integer | INT | uint | NOT NULL, FK | - | 商家ID |
| name | String | VARCHAR(100) | string | NOT NULL | - | 商品名称 |
| description | String | TEXT | string | NULL | - | 商品描述 |
| price | BigDecimal | DECIMAL(10,2) | decimal.Decimal | NOT NULL | - | 价格 |
| stock | Integer | INT | int | NOT NULL | 0 | 库存 |
| image | String | VARCHAR(255) | string | NULL | - | 商品图片 |
| status | String | VARCHAR(20) | string | NOT NULL | 'enabled' | 状态: enabled/disabled |
| low_stock_threshold | Integer | INT | int | NOT NULL | 10 | 库存预警阈值 |
| category | String | VARCHAR(50) | string | NULL | - | 分类 |
| created_at | LocalDateTime | DATETIME | time.Time | NOT NULL | CURRENT_TIMESTAMP | 创建时间 |
| updated_at | LocalDateTime | DATETIME | time.Time | NOT NULL | CURRENT_TIMESTAMP | 更新时间 |

**索引**:

```sql
PRIMARY KEY (id),
KEY idx_product_merchant_id (merchant_id),
KEY idx_product_category (category),
KEY idx_product_status (status),
KEY idx_product_price (price),
KEY idx_product_stock (stock),
CONSTRAINT fk_product_merchant FOREIGN KEY (merchant_id) REFERENCES merchant(id) ON DELETE CASCADE
```

**Go Struct定义**:

```go
type Product struct {
    ID               uint            `gorm:"primaryKey;autoIncrement" json:"id"`
    MerchantID       uint            `gorm:"not null;index" json:"merchant_id"`
    Name             string          `gorm:"size:100;not null" json:"name"`
    Description      string          `gorm:"type:text" json:"description"`
    Price            decimal.Decimal `gorm:"type:decimal(10,2);not null" json:"price"`
    Stock            int             `gorm:"not null;default:0" json:"stock"`
    Image            string          `gorm:"size:255" json:"image"`
    Status           string          `gorm:"size:20;not null;default:'enabled'" json:"status"`
    LowStockThreshold int            `gorm:"not null;default:10" json:"low_stock_threshold"`
    Category         string          `gorm:"size:50" json:"category"`
    CreatedAt        time.Time       `gorm:"not null;autoCreateTime" json:"created_at"`
    UpdatedAt        time.Time       `gorm:"not null;autoUpdateTime" json:"updated_at"`
    
    // 关联
    Merchant Merchant `gorm:"foreignKey:MerchantID" json:"merchant,omitempty"`
}

func (Product) TableName() string {
    return "product"
}
```

---

#### 2.2.3 category (分类表)

**表说明**: 存储商品/服务的分类信息

**字段定义**:

| 字段名 | Java类型 | MySQL类型 | Go类型 | 约束 | 默认值 | 说明 |
|--------|----------|-----------|--------|------|--------|------|
| id | Integer | INT | uint | PK, AUTO_INCREMENT | - | 主键ID |
| merchant_id | Integer | INT | uint | NOT NULL, FK | - | 商家ID |
| name | String | VARCHAR(100) | string | NOT NULL | - | 分类名称 |
| icon | String | VARCHAR(255) | string | NULL | - | 图标URL |
| description | String | TEXT | string | NULL | - | 描述 |
| sort | Integer | INT | int | NOT NULL | 0 | 排序值 |
| status | String | VARCHAR(20) | string | NOT NULL | 'enabled' | 状态: enabled/disabled |
| product_count | Integer | INT | int | NOT NULL | 0 | 商品数量 |
| created_at | LocalDateTime | DATETIME | time.Time | NOT NULL | CURRENT_TIMESTAMP | 创建时间 |
| updated_at | LocalDateTime | DATETIME | time.Time | NOT NULL | CURRENT_TIMESTAMP | 更新时间 |

**索引**:

```sql
PRIMARY KEY (id),
KEY idx_category_merchant_id (merchant_id),
KEY idx_category_status (status),
KEY idx_category_sort (sort),
CONSTRAINT fk_category_merchant FOREIGN KEY (merchant_id) REFERENCES merchant(id) ON DELETE CASCADE
```

**Go Struct定义**:

```go
type Category struct {
    ID           uint      `gorm:"primaryKey;autoIncrement" json:"id"`
    MerchantID   uint      `gorm:"not null;index" json:"merchant_id"`
    Name         string    `gorm:"size:100;not null" json:"name"`
    Icon         string    `gorm:"size:255" json:"icon"`
    Description  string    `gorm:"type:text" json:"description"`
    Sort         int       `gorm:"not null;default:0" json:"sort"`
    Status       string    `gorm:"size:20;not null;default:'enabled'" json:"status"`
    ProductCount int       `gorm:"not null;default:0" json:"product_count"`
    CreatedAt    time.Time `gorm:"not null;autoCreateTime" json:"created_at"`
    UpdatedAt    time.Time `gorm:"not null;autoUpdateTime" json:"updated_at"`
}

func (Category) TableName() string {
    return "category"
}
```

---

### 2.3 订单相关表

#### 2.3.1 appointment (预约表)

**表说明**: 存储服务预约订单

**字段定义**:

| 字段名 | Java类型 | MySQL类型 | Go类型 | 约束 | 默认值 | 说明 |
|--------|----------|-----------|--------|------|--------|------|
| id | Integer | INT | uint | PK, AUTO_INCREMENT | - | 主键ID |
| user_id | Integer | INT | uint | NOT NULL, FK | - | 用户ID |
| merchant_id | Integer | INT | uint | NOT NULL, FK | - | 商家ID |
| service_id | Integer | INT | uint | NOT NULL, FK | - | 服务ID |
| pet_id | Integer | INT | uint | NULL, FK | - | 宠物ID |
| appointment_time | LocalDateTime | DATETIME | time.Time | NOT NULL | - | 预约时间 |
| status | String | VARCHAR(20) | string | NOT NULL | 'pending' | 状态: pending/confirmed/completed/cancelled |
| total_price | BigDecimal | DECIMAL(10,2) | decimal.Decimal | NOT NULL | - | 总金额 |
| notes | String | TEXT | string | NULL | - | 备注 |
| created_at | LocalDateTime | DATETIME | time.Time | NOT NULL | CURRENT_TIMESTAMP | 创建时间 |
| updated_at | LocalDateTime | DATETIME | time.Time | NOT NULL | CURRENT_TIMESTAMP | 更新时间 |

**索引**:

```sql
PRIMARY KEY (id),
KEY idx_appointment_user_id (user_id),
KEY idx_appointment_merchant_id (merchant_id),
KEY idx_appointment_service_id (service_id),
KEY idx_appointment_pet_id (pet_id),
KEY idx_appointment_status (status),
KEY idx_appointment_time (appointment_time),
KEY idx_appointment_created_at (created_at),
CONSTRAINT fk_appointment_user FOREIGN KEY (user_id) REFERENCES user(id),
CONSTRAINT fk_appointment_merchant FOREIGN KEY (merchant_id) REFERENCES merchant(id),
CONSTRAINT fk_appointment_service FOREIGN KEY (service_id) REFERENCES service(id),
CONSTRAINT fk_appointment_pet FOREIGN KEY (pet_id) REFERENCES pet(id)
```

**Go Struct定义**:

```go
type Appointment struct {
    ID              uint            `gorm:"primaryKey;autoIncrement" json:"id"`
    UserID          uint            `gorm:"not null;index" json:"user_id"`
    MerchantID      uint            `gorm:"not null;index" json:"merchant_id"`
    ServiceID       uint            `gorm:"not null;index" json:"service_id"`
    PetID           *uint           `gorm:"index" json:"pet_id"`
    AppointmentTime time.Time       `gorm:"not null;index" json:"appointment_time"`
    Status          string          `gorm:"size:20;not null;default:'pending'" json:"status"`
    TotalPrice      decimal.Decimal `gorm:"type:decimal(10,2);not null" json:"total_price"`
    Notes           string          `gorm:"type:text" json:"notes"`
    CreatedAt       time.Time       `gorm:"not null;autoCreateTime" json:"created_at"`
    UpdatedAt       time.Time       `gorm:"not null;autoUpdateTime" json:"updated_at"`
    
    // 关联
    User     User     `gorm:"foreignKey:UserID" json:"user,omitempty"`
    Merchant Merchant `gorm:"foreignKey:MerchantID" json:"merchant,omitempty"`
    Service  Service  `gorm:"foreignKey:ServiceID" json:"service,omitempty"`
    Pet      *Pet     `gorm:"foreignKey:PetID" json:"pet,omitempty"`
}

func (Appointment) TableName() string {
    return "appointment"
}
```

---

#### 2.3.2 product_order (商品订单表)

**表说明**: 存储商品购买订单

**字段定义**:

| 字段名 | Java类型 | MySQL类型 | Go类型 | 约束 | 默认值 | 说明 |
|--------|----------|-----------|--------|------|--------|------|
| id | Integer | INT | uint | PK, AUTO_INCREMENT | - | 主键ID |
| order_no | String | VARCHAR(50) | string | NOT NULL, UNIQUE | - | 订单编号 |
| user_id | Integer | INT | uint | NOT NULL, FK | - | 用户ID |
| merchant_id | Integer | INT | uint | NOT NULL, FK | - | 商家ID |
| total_price | BigDecimal | DECIMAL(10,2) | decimal.Decimal | NOT NULL | - | 订单总金额 |
| freight | BigDecimal | DECIMAL(10,2) | decimal.Decimal | NOT NULL | 0.00 | 运费 |
| status | String | VARCHAR(20) | string | NOT NULL | 'pending' | 状态: pending/paid/shipped/completed/cancelled |
| pay_method | String | VARCHAR(20) | string | NULL | - | 支付方式 |
| remark | String | TEXT | string | NULL | - | 订单备注 |
| shipping_address | String | TEXT | string | NULL | - | 收货地址 |
| logistics_company | String | VARCHAR(50) | string | NULL | - | 物流公司 |
| logistics_number | String | VARCHAR(100) | string | NULL | - | 物流单号 |
| transaction_id | String | VARCHAR(100) | string | NULL | - | 交易流水号 |
| paid_at | LocalDateTime | DATETIME | time.Time | NULL | - | 支付时间 |
| shipped_at | LocalDateTime | DATETIME | time.Time | NULL | - | 发货时间 |
| completed_at | LocalDateTime | DATETIME | time.Time | NULL | - | 完成时间 |
| cancelled_at | LocalDateTime | DATETIME | time.Time | NULL | - | 取消时间 |
| created_at | LocalDateTime | DATETIME | time.Time | NOT NULL | CURRENT_TIMESTAMP | 创建时间 |
| updated_at | LocalDateTime | DATETIME | time.Time | NOT NULL | CURRENT_TIMESTAMP | 更新时间 |

**索引**:

```sql
PRIMARY KEY (id),
UNIQUE KEY uk_product_order_order_no (order_no),
KEY idx_product_order_user_id (user_id),
KEY idx_product_order_merchant_id (merchant_id),
KEY idx_product_order_status (status),
KEY idx_product_order_created_at (created_at),
CONSTRAINT fk_product_order_user FOREIGN KEY (user_id) REFERENCES user(id),
CONSTRAINT fk_product_order_merchant FOREIGN KEY (merchant_id) REFERENCES merchant(id)
```

**Go Struct定义**:

```go
type ProductOrder struct {
    ID               uint            `gorm:"primaryKey;autoIncrement" json:"id"`
    OrderNo          string          `gorm:"size:50;not null;uniqueIndex" json:"order_no"`
    UserID           uint            `gorm:"not null;index" json:"user_id"`
    MerchantID       uint            `gorm:"not null;index" json:"merchant_id"`
    TotalPrice       decimal.Decimal `gorm:"type:decimal(10,2);not null" json:"total_price"`
    Freight          decimal.Decimal `gorm:"type:decimal(10,2);not null;default:0" json:"freight"`
    Status           string          `gorm:"size:20;not null;default:'pending'" json:"status"`
    PayMethod        string          `gorm:"size:20" json:"pay_method"`
    Remark           string          `gorm:"type:text" json:"remark"`
    ShippingAddress  string          `gorm:"type:text" json:"shipping_address"`
    LogisticsCompany string          `gorm:"size:50" json:"logistics_company"`
    LogisticsNumber  string          `gorm:"size:100" json:"logistics_number"`
    TransactionID    string          `gorm:"size:100" json:"transaction_id"`
    PaidAt           *time.Time      `json:"paid_at"`
    ShippedAt        *time.Time      `json:"shipped_at"`
    CompletedAt      *time.Time      `json:"completed_at"`
    CancelledAt      *time.Time      `json:"cancelled_at"`
    CreatedAt        time.Time       `gorm:"not null;autoCreateTime" json:"created_at"`
    UpdatedAt        time.Time       `gorm:"not null;autoUpdateTime" json:"updated_at"`
    
    // 关联
    User     User              `gorm:"foreignKey:UserID" json:"user,omitempty"`
    Merchant Merchant          `gorm:"foreignKey:MerchantID" json:"merchant,omitempty"`
    Items    []ProductOrderItem `gorm:"foreignKey:OrderID" json:"items,omitempty"`
}

func (ProductOrder) TableName() string {
    return "product_order"
}
```

---

#### 2.3.3 product_order_item (订单商品明细表)

**表说明**: 存储订单中的商品明细

**字段定义**:

| 字段名 | Java类型 | MySQL类型 | Go类型 | 约束 | 默认值 | 说明 |
|--------|----------|-----------|--------|------|--------|------|
| id | Integer | INT | uint | PK, AUTO_INCREMENT | - | 主键ID |
| order_id | Integer | INT | uint | NOT NULL, FK | - | 订单ID |
| product_id | Integer | INT | uint | NOT NULL, FK | - | 商品ID |
| quantity | Integer | INT | int | NOT NULL | - | 数量 |
| price | BigDecimal | DECIMAL(10,2) | decimal.Decimal | NOT NULL | - | 单价 |

**索引**:

```sql
PRIMARY KEY (id),
KEY idx_product_order_item_order_id (order_id),
KEY idx_product_order_item_product_id (product_id),
CONSTRAINT fk_product_order_item_order FOREIGN KEY (order_id) REFERENCES product_order(id) ON DELETE CASCADE,
CONSTRAINT fk_product_order_item_product FOREIGN KEY (product_id) REFERENCES product(id)
```

**Go Struct定义**:

```go
type ProductOrderItem struct {
    ID        uint            `gorm:"primaryKey;autoIncrement" json:"id"`
    OrderID   uint            `gorm:"not null;index" json:"order_id"`
    ProductID uint            `gorm:"not null;index" json:"product_id"`
    Quantity  int             `gorm:"not null" json:"quantity"`
    Price     decimal.Decimal `gorm:"type:decimal(10,2);not null" json:"price"`
    
    // 关联
    Product Product `gorm:"foreignKey:ProductID" json:"product,omitempty"`
}

func (ProductOrderItem) TableName() string {
    return "product_order_item"
}
```

---

### 2.4 评价收藏相关表

#### 2.4.1 review (评价表)

**表说明**: 存储用户对服务的评价

**字段定义**:

| 字段名 | Java类型 | MySQL类型 | Go类型 | 约束 | 默认值 | 说明 |
|--------|----------|-----------|--------|------|--------|------|
| id | Integer | INT | uint | PK, AUTO_INCREMENT | - | 主键ID |
| user_id | Integer | INT | uint | NOT NULL, FK | - | 用户ID |
| merchant_id | Integer | INT | uint | NOT NULL, FK | - | 商家ID |
| service_id | Integer | INT | uint | NULL, FK | - | 服务ID |
| appointment_id | Integer | INT | uint | NOT NULL, FK | - | 预约ID |
| rating | Integer | INT | int | NOT NULL | - | 评分(1-5) |
| comment | String | TEXT | string | NULL | - | 评价内容 |
| reply_content | String | TEXT | string | NULL | - | 商家回复 |
| reply_time | LocalDateTime | DATETIME | time.Time | NULL | - | 回复时间 |
| status | String | VARCHAR(20) | string | NOT NULL | 'pending' | 状态: pending/approved/rejected |
| created_at | LocalDateTime | DATETIME | time.Time | NOT NULL | CURRENT_TIMESTAMP | 创建时间 |

**索引**:

```sql
PRIMARY KEY (id),
KEY idx_review_user_id (user_id),
KEY idx_review_merchant_id (merchant_id),
KEY idx_review_service_id (service_id),
KEY idx_review_appointment_id (appointment_id),
KEY idx_review_rating (rating),
KEY idx_review_status (status),
KEY idx_review_created_at (created_at),
CONSTRAINT fk_review_user FOREIGN KEY (user_id) REFERENCES user(id),
CONSTRAINT fk_review_merchant FOREIGN KEY (merchant_id) REFERENCES merchant(id),
CONSTRAINT fk_review_service FOREIGN KEY (service_id) REFERENCES service(id),
CONSTRAINT fk_review_appointment FOREIGN KEY (appointment_id) REFERENCES appointment(id)
```

**Go Struct定义**:

```go
type Review struct {
    ID            uint       `gorm:"primaryKey;autoIncrement" json:"id"`
    UserID        uint       `gorm:"not null;index" json:"user_id"`
    MerchantID    uint       `gorm:"not null;index" json:"merchant_id"`
    ServiceID     *uint      `gorm:"index" json:"service_id"`
    AppointmentID uint       `gorm:"not null;index" json:"appointment_id"`
    Rating        int        `gorm:"not null" json:"rating"`
    Comment       string     `gorm:"type:text" json:"comment"`
    ReplyContent  string     `gorm:"type:text" json:"reply_content"`
    ReplyTime     *time.Time `json:"reply_time"`
    Status        string     `gorm:"size:20;not null;default:'pending'" json:"status"`
    CreatedAt     time.Time  `gorm:"not null;autoCreateTime" json:"created_at"`
    
    // 关联
    User        User        `gorm:"foreignKey:UserID" json:"user,omitempty"`
    Merchant    Merchant    `gorm:"foreignKey:MerchantID" json:"merchant,omitempty"`
    Service     *Service    `gorm:"foreignKey:ServiceID" json:"service,omitempty"`
    Appointment Appointment `gorm:"foreignKey:AppointmentID" json:"appointment,omitempty"`
}

func (Review) TableName() string {
    return "review"
}
```

---

#### 2.4.2 favorite (收藏表)

**表说明**: 存储用户的收藏记录

**字段定义**:

| 字段名 | Java类型 | MySQL类型 | Go类型 | 约束 | 默认值 | 说明 |
|--------|----------|-----------|--------|------|--------|------|
| id | Integer | INT | uint | PK, AUTO_INCREMENT | - | 主键ID |
| user_id | Integer | INT | uint | NOT NULL, FK | - | 用户ID |
| merchant_id | Integer | INT | uint | NULL, FK | - | 商家ID |
| service_id | Integer | INT | uint | NULL, FK | - | 服务ID |
| product_id | Integer | INT | uint | NULL, FK | - | 商品ID |
| created_at | LocalDateTime | DATETIME | time.Time | NOT NULL | CURRENT_TIMESTAMP | 创建时间 |

**索引**:

```sql
PRIMARY KEY (id),
KEY idx_favorite_user_id (user_id),
KEY idx_favorite_merchant_id (merchant_id),
KEY idx_favorite_service_id (service_id),
KEY idx_favorite_product_id (product_id),
UNIQUE KEY uk_favorite_user_merchant (user_id, merchant_id),
UNIQUE KEY uk_favorite_user_service (user_id, service_id),
UNIQUE KEY uk_favorite_user_product (user_id, product_id),
CONSTRAINT fk_favorite_user FOREIGN KEY (user_id) REFERENCES user(id) ON DELETE CASCADE,
CONSTRAINT fk_favorite_merchant FOREIGN KEY (merchant_id) REFERENCES merchant(id),
CONSTRAINT fk_favorite_service FOREIGN KEY (service_id) REFERENCES service(id),
CONSTRAINT fk_favorite_product FOREIGN KEY (product_id) REFERENCES product(id)
```

**Go Struct定义**:

```go
type Favorite struct {
    ID         uint      `gorm:"primaryKey;autoIncrement" json:"id"`
    UserID     uint      `gorm:"not null;index" json:"user_id"`
    MerchantID *uint     `gorm:"index" json:"merchant_id"`
    ServiceID  *uint     `gorm:"index" json:"service_id"`
    ProductID  *uint     `gorm:"index" json:"product_id"`
    CreatedAt  time.Time `gorm:"not null;autoCreateTime" json:"created_at"`
}

func (Favorite) TableName() string {
    return "favorite"
}
```

---

#### 2.4.3 cart (购物车表)

**表说明**: 存储用户的购物车商品

**字段定义**:

| 字段名 | Java类型 | MySQL类型 | Go类型 | 约束 | 默认值 | 说明 |
|--------|----------|-----------|--------|------|--------|------|
| id | Integer | INT | uint | PK, AUTO_INCREMENT | - | 主键ID |
| user_id | Integer | INT | uint | NOT NULL, FK | - | 用户ID |
| product_id | Integer | INT | uint | NOT NULL, FK | - | 商品ID |
| quantity | Integer | INT | int | NOT NULL | - | 数量 |
| created_at | LocalDateTime | DATETIME | time.Time | NOT NULL | CURRENT_TIMESTAMP | 创建时间 |
| updated_at | LocalDateTime | DATETIME | time.Time | NOT NULL | CURRENT_TIMESTAMP | 更新时间 |

**索引**:

```sql
PRIMARY KEY (id),
KEY idx_cart_user_id (user_id),
KEY idx_cart_product_id (product_id),
UNIQUE KEY uk_cart_user_product (user_id, product_id),
CONSTRAINT fk_cart_user FOREIGN KEY (user_id) REFERENCES user(id) ON DELETE CASCADE,
CONSTRAINT fk_cart_product FOREIGN KEY (product_id) REFERENCES product(id)
```

**Go Struct定义**:

```go
type Cart struct {
    ID        uint      `gorm:"primaryKey;autoIncrement" json:"id"`
    UserID    uint      `gorm:"not null;index" json:"user_id"`
    ProductID uint      `gorm:"not null;index" json:"product_id"`
    Quantity  int       `gorm:"not null" json:"quantity"`
    CreatedAt time.Time `gorm:"not null;autoCreateTime" json:"created_at"`
    UpdatedAt time.Time `gorm:"not null;autoUpdateTime" json:"updated_at"`
    
    // 关联
    Product Product `gorm:"foreignKey:ProductID" json:"product,omitempty"`
}

func (Cart) TableName() string {
    return "cart"
}
```

---

### 2.5 系统相关表

#### 2.5.1 role (角色表)

**表说明**: 存储系统角色

**字段定义**:

| 字段名 | Java类型 | MySQL类型 | Go类型 | 约束 | 默认值 | 说明 |
|--------|----------|-----------|--------|------|--------|------|
| id | Integer | INT | uint | PK, AUTO_INCREMENT | - | 主键ID |
| name | String | VARCHAR(50) | string | NOT NULL, UNIQUE | - | 角色名称 |
| description | String | TEXT | string | NULL | - | 角色描述 |
| created_at | LocalDateTime | DATETIME | time.Time | NOT NULL | CURRENT_TIMESTAMP | 创建时间 |
| updated_at | LocalDateTime | DATETIME | time.Time | NOT NULL | CURRENT_TIMESTAMP | 更新时间 |

**索引**:

```sql
PRIMARY KEY (id),
UNIQUE KEY uk_role_name (name)
```

**Go Struct定义**:

```go
type Role struct {
    ID          uint         `gorm:"primaryKey;autoIncrement" json:"id"`
    Name        string       `gorm:"size:50;not null;uniqueIndex" json:"name"`
    Description string       `gorm:"type:text" json:"description"`
    CreatedAt   time.Time    `gorm:"not null;autoCreateTime" json:"created_at"`
    UpdatedAt   time.Time    `gorm:"not null;autoUpdateTime" json:"updated_at"`
    
    // 关联
    Permissions []Permission `gorm:"many2many:role_permissions;" json:"permissions,omitempty"`
}

func (Role) TableName() string {
    return "role"
}
```

---

#### 2.5.2 permission (权限表)

**表说明**: 存储系统权限

**字段定义**:

| 字段名 | Java类型 | MySQL类型 | Go类型 | 约束 | 默认值 | 说明 |
|--------|----------|-----------|--------|------|--------|------|
| id | Integer | INT | uint | PK, AUTO_INCREMENT | - | 主键ID |
| name | String | VARCHAR(50) | string | NOT NULL | - | 权限名称 |
| code | String | VARCHAR(50) | string | NOT NULL, UNIQUE | - | 权限代码 |
| description | String | TEXT | string | NULL | - | 权限描述 |
| created_at | LocalDateTime | DATETIME | time.Time | NOT NULL | CURRENT_TIMESTAMP | 创建时间 |

**索引**:

```sql
PRIMARY KEY (id),
UNIQUE KEY uk_permission_code (code),
KEY idx_permission_name (name)
```

**Go Struct定义**:

```go
type Permission struct {
    ID          uint      `gorm:"primaryKey;autoIncrement" json:"id"`
    Name        string    `gorm:"size:50;not null" json:"name"`
    Code        string    `gorm:"size:50;not null;uniqueIndex" json:"code"`
    Description string    `gorm:"type:text" json:"description"`
    CreatedAt   time.Time `gorm:"not null;autoCreateTime" json:"created_at"`
}

func (Permission) TableName() string {
    return "permission"
}
```

---

#### 2.5.3 announcement (公告表)

**表说明**: 存储平台公告

**字段定义**:

| 字段名 | Java类型 | MySQL类型 | Go类型 | 约束 | 默认值 | 说明 |
|--------|----------|-----------|--------|------|--------|------|
| id | Integer | INT | uint | PK, AUTO_INCREMENT | - | 主键ID |
| title | String | VARCHAR(255) | string | NOT NULL | - | 公告标题 |
| content | String | TEXT | string | NOT NULL | - | 公告内容 |
| status | String | VARCHAR(20) | string | NOT NULL | 'draft' | 状态: draft/published |
| created_at | LocalDateTime | DATETIME | time.Time | NOT NULL | CURRENT_TIMESTAMP | 创建时间 |
| updated_at | LocalDateTime | DATETIME | time.Time | NOT NULL | CURRENT_TIMESTAMP | 更新时间 |

**索引**:

```sql
PRIMARY KEY (id),
KEY idx_announcement_status (status),
KEY idx_announcement_created_at (created_at)
```

**Go Struct定义**:

```go
type Announcement struct {
    ID        uint      `gorm:"primaryKey;autoIncrement" json:"id"`
    Title     string    `gorm:"size:255;not null" json:"title"`
    Content   string    `gorm:"type:text;not null" json:"content"`
    Status    string    `gorm:"size:20;not null;default:'draft'" json:"status"`
    CreatedAt time.Time `gorm:"not null;autoCreateTime" json:"created_at"`
    UpdatedAt time.Time `gorm:"not null;autoUpdateTime" json:"updated_at"`
}

func (Announcement) TableName() string {
    return "announcement"
}
```

---

#### 2.5.4 notification (通知表)

**表说明**: 存储用户通知消息

**字段定义**:

| 字段名 | Java类型 | MySQL类型 | Go类型 | 约束 | 默认值 | 说明 |
|--------|----------|-----------|--------|------|--------|------|
| id | Integer | INT | uint | PK, AUTO_INCREMENT | - | 主键ID |
| user_id | Integer | INT | uint | NOT NULL, FK | - | 用户ID |
| type | String | VARCHAR(50) | string | NOT NULL | - | 通知类型 |
| title | String | VARCHAR(255) | string | NOT NULL | - | 通知标题 |
| summary | String | VARCHAR(500) | string | NULL | - | 摘要 |
| content | String | TEXT | string | NULL | - | 内容 |
| is_read | Boolean | BOOLEAN | bool | NOT NULL | false | 是否已读 |
| created_at | LocalDateTime | DATETIME | time.Time | NOT NULL | CURRENT_TIMESTAMP | 创建时间 |

**索引**:

```sql
PRIMARY KEY (id),
KEY idx_notification_user_id (user_id),
KEY idx_notification_type (type),
KEY idx_notification_is_read (is_read),
KEY idx_notification_created_at (created_at),
CONSTRAINT fk_notification_user FOREIGN KEY (user_id) REFERENCES user(id) ON DELETE CASCADE
```

**Go Struct定义**:

```go
type Notification struct {
    ID        uint      `gorm:"primaryKey;autoIncrement" json:"id"`
    UserID    uint      `gorm:"not null;index" json:"user_id"`
    Type      string    `gorm:"size:50;not null" json:"type"`
    Title     string    `gorm:"size:255;not null" json:"title"`
    Summary   string    `gorm:"size:500" json:"summary"`
    Content   string    `gorm:"type:text" json:"content"`
    IsRead    bool      `gorm:"not null;default:false" json:"is_read"`
    CreatedAt time.Time `gorm:"not null;autoCreateTime" json:"created_at"`
}

func (Notification) TableName() string {
    return "notification"
}
```

---

#### 2.5.5 activity (活动表)

**表说明**: 存储营销活动

**字段定义**:

| 字段名 | Java类型 | MySQL类型 | Go类型 | 约束 | 默认值 | 说明 |
|--------|----------|-----------|--------|------|--------|------|
| id | Integer | INT | uint | PK, AUTO_INCREMENT | - | 主键ID |
| name | String | VARCHAR(100) | string | NOT NULL | - | 活动名称 |
| type | String | VARCHAR(50) | string | NOT NULL | - | 活动类型 |
| description | String | TEXT | string | NULL | - | 活动描述 |
| start_time | LocalDateTime | DATETIME | time.Time | NULL | - | 开始时间 |
| end_time | LocalDateTime | DATETIME | time.Time | NULL | - | 结束时间 |
| status | String | VARCHAR(20) | string | NOT NULL | 'enabled' | 状态: enabled/disabled |
| created_at | LocalDateTime | DATETIME | time.Time | NOT NULL | CURRENT_TIMESTAMP | 创建时间 |
| updated_at | LocalDateTime | DATETIME | time.Time | NOT NULL | CURRENT_TIMESTAMP | 更新时间 |

**索引**:

```sql
PRIMARY KEY (id),
KEY idx_activity_type (type),
KEY idx_activity_status (status),
KEY idx_activity_start_time (start_time),
KEY idx_activity_end_time (end_time)
```

**Go Struct定义**:

```go
type Activity struct {
    ID          uint       `gorm:"primaryKey;autoIncrement" json:"id"`
    Name        string     `gorm:"size:100;not null" json:"name"`
    Type        string     `gorm:"size:50;not null" json:"type"`
    Description string     `gorm:"type:text" json:"description"`
    StartTime   *time.Time `json:"start_time"`
    EndTime     *time.Time `json:"end_time"`
    Status      string     `gorm:"size:20;not null;default:'enabled'" json:"status"`
    CreatedAt   time.Time  `gorm:"not null;autoCreateTime" json:"created_at"`
    UpdatedAt   time.Time  `gorm:"not null;autoUpdateTime" json:"updated_at"`
}

func (Activity) TableName() string {
    return "activity"
}
```

---

#### 2.5.6 scheduled_task (定时任务表)

**表说明**: 存储系统定时任务

**字段定义**:

| 字段名 | Java类型 | MySQL类型 | Go类型 | 约束 | 默认值 | 说明 |
|--------|----------|-----------|--------|------|--------|------|
| id | Integer | INT | uint | PK, AUTO_INCREMENT | - | 主键ID |
| name | String | VARCHAR(100) | string | NOT NULL | - | 任务名称 |
| type | String | VARCHAR(50) | string | NOT NULL | - | 任务类型 |
| cron_expression | String | VARCHAR(100) | string | NOT NULL | - | Cron表达式 |
| description | String | TEXT | string | NULL | - | 任务描述 |
| status | String | VARCHAR(20) | string | NOT NULL | 'enabled' | 状态: enabled/disabled |
| last_execute_time | LocalDateTime | DATETIME | time.Time | NULL | - | 上次执行时间 |
| next_execute_time | LocalDateTime | DATETIME | time.Time | NULL | - | 下次执行时间 |
| created_at | LocalDateTime | DATETIME | time.Time | NOT NULL | CURRENT_TIMESTAMP | 创建时间 |
| updated_at | LocalDateTime | DATETIME | time.Time | NOT NULL | CURRENT_TIMESTAMP | 更新时间 |

**索引**:

```sql
PRIMARY KEY (id),
KEY idx_scheduled_task_type (type),
KEY idx_scheduled_task_status (status),
KEY idx_scheduled_task_next_execute_time (next_execute_time)
```

**Go Struct定义**:

```go
type ScheduledTask struct {
    ID                uint       `gorm:"primaryKey;autoIncrement" json:"id"`
    Name              string     `gorm:"size:100;not null" json:"name"`
    Type              string     `gorm:"size:50;not null" json:"type"`
    CronExpression    string     `gorm:"size:100;not null" json:"cron_expression"`
    Description       string     `gorm:"type:text" json:"description"`
    Status            string     `gorm:"size:20;not null;default:'enabled'" json:"status"`
    LastExecuteTime   *time.Time `json:"last_execute_time"`
    NextExecuteTime   *time.Time `json:"next_execute_time"`
    CreatedAt         time.Time  `gorm:"not null;autoCreateTime" json:"created_at"`
    UpdatedAt         time.Time  `gorm:"not null;autoUpdateTime" json:"updated_at"`
}

func (ScheduledTask) TableName() string {
    return "scheduled_task"
}
```

---

#### 2.5.7 operation_log (操作日志表)

**表说明**: 存储管理员操作日志

**字段定义**:

| 字段名 | Java类型 | MySQL类型 | Go类型 | 约束 | 默认值 | 说明 |
|--------|----------|-----------|--------|------|--------|------|
| id | Integer | INT | uint | PK, AUTO_INCREMENT | - | 主键ID |
| admin_id | Integer | INT | uint | NULL, FK | - | 管理员ID |
| admin_name | String | VARCHAR(50) | string | NULL | - | 管理员名称 |
| action | String | VARCHAR(100) | string | NOT NULL | - | 操作动作 |
| target_type | String | VARCHAR(50) | string | NULL | - | 目标类型 |
| target_id | Integer | INT | uint | NULL | - | 目标ID |
| detail | String | TEXT | string | NULL | - | 操作详情 |
| ip_address | String | VARCHAR(50) | string | NULL | - | IP地址 |
| created_at | LocalDateTime | DATETIME | time.Time | NOT NULL | CURRENT_TIMESTAMP | 创建时间 |

**索引**:

```sql
PRIMARY KEY (id),
KEY idx_operation_log_admin_id (admin_id),
KEY idx_operation_log_action (action),
KEY idx_operation_log_target_type (target_type),
KEY idx_operation_log_created_at (created_at),
CONSTRAINT fk_operation_log_admin FOREIGN KEY (admin_id) REFERENCES admin(id)
```

**Go Struct定义**:

```go
type OperationLog struct {
    ID         uint      `gorm:"primaryKey;autoIncrement" json:"id"`
    AdminID    *uint     `gorm:"index" json:"admin_id"`
    AdminName  string    `gorm:"size:50" json:"admin_name"`
    Action     string    `gorm:"size:100;not null" json:"action"`
    TargetType string    `gorm:"size:50" json:"target_type"`
    TargetID   *uint     `json:"target_id"`
    Detail     string    `gorm:"type:text" json:"detail"`
    IPAddress  string    `gorm:"size:50" json:"ip_address"`
    CreatedAt  time.Time `gorm:"not null;autoCreateTime" json:"created_at"`
}

func (OperationLog) TableName() string {
    return "operation_log"
}
```

---

#### 2.5.8 system_settings (系统设置表)

**表说明**: 存储系统配置项

**字段定义**:

| 字段名 | Java类型 | MySQL类型 | Go类型 | 约束 | 默认值 | 说明 |
|--------|----------|-----------|--------|------|--------|------|
| id | Integer | INT | uint | PK, AUTO_INCREMENT | - | 主键ID |
| email_smtp | String | VARCHAR(100) | string | NULL | - | SMTP服务器 |
| email_port | Integer | INT | int | NULL | - | SMTP端口 |
| email_username | String | VARCHAR(100) | string | NULL | - | 邮箱用户名 |
| email_password | String | VARCHAR(255) | string | NULL | - | 邮箱密码 |
| email_from | String | VARCHAR(100) | string | NULL | - | 发件人 |
| sms_provider | String | VARCHAR(50) | string | NULL | - | 短信服务商 |
| sms_api_key | String | VARCHAR(255) | string | NULL | - | 短信API Key |
| sms_api_secret | String | VARCHAR(255) | string | NULL | - | 短信API Secret |
| sms_sign_name | String | VARCHAR(50) | string | NULL | - | 短信签名 |
| wechat_app_id | String | VARCHAR(100) | string | NULL | - | 微信AppID |
| wechat_app_secret | String | VARCHAR(255) | string | NULL | - | 微信AppSecret |
| wechat_mch_id | String | VARCHAR(50) | string | NULL | - | 微信商户号 |
| wechat_pay_key | String | VARCHAR(255) | string | NULL | - | 微信支付Key |
| wechat_pay_cert | String | TEXT | string | NULL | - | 微信支付证书 |
| alipay_app_id | String | VARCHAR(100) | string | NULL | - | 支付宝AppID |
| alipay_private_key | String | TEXT | string | NULL | - | 支付宝私钥 |
| alipay_public_key | String | TEXT | string | NULL | - | 支付宝公钥 |
| alipay_notify_url | String | VARCHAR(255) | string | NULL | - | 支付宝回调URL |
| upload_path | String | VARCHAR(255) | string | NULL | - | 上传路径 |
| max_file_size | Long | BIGINT | int64 | NULL | - | 最大文件大小 |
| allowed_file_types | String | VARCHAR(255) | string | NULL | - | 允许的文件类型 |
| created_at | LocalDateTime | DATETIME | time.Time | NOT NULL | CURRENT_TIMESTAMP | 创建时间 |
| updated_at | LocalDateTime | DATETIME | time.Time | NOT NULL | CURRENT_TIMESTAMP | 更新时间 |

**索引**:

```sql
PRIMARY KEY (id)
```

**Go Struct定义**:

```go
type SystemSettings struct {
    ID               uint      `gorm:"primaryKey;autoIncrement" json:"id"`
    EmailSMTP        string    `gorm:"size:100" json:"email_smtp"`
    EmailPort        int       `json:"email_port"`
    EmailUsername    string    `gorm:"size:100" json:"email_username"`
    EmailPassword    string    `gorm:"size:255" json:"-"`
    EmailFrom        string    `gorm:"size:100" json:"email_from"`
    SMSProvider      string    `gorm:"size:50" json:"sms_provider"`
    SMSAPIKey        string    `gorm:"size:255" json:"-"`
    SMSAPISecret     string    `gorm:"size:255" json:"-"`
    SMSSignName      string    `gorm:"size:50" json:"sms_sign_name"`
    WechatAppID      string    `gorm:"size:100" json:"wechat_app_id"`
    WechatAppSecret  string    `gorm:"size:255" json:"-"`
    WechatMchID      string    `gorm:"size:50" json:"wechat_mch_id"`
    WechatPayKey     string    `gorm:"size:255" json:"-"`
    WechatPayCert    string    `gorm:"type:text" json:"-"`
    AlipayAppID      string    `gorm:"size:100" json:"alipay_app_id"`
    AlipayPrivateKey string    `gorm:"type:text" json:"-"`
    AlipayPublicKey  string    `gorm:"type:text" json:"-"`
    AlipayNotifyURL  string    `gorm:"size:255" json:"alipay_notify_url"`
    UploadPath       string    `gorm:"size:255" json:"upload_path"`
    MaxFileSize      int64     `json:"max_file_size"`
    AllowedFileTypes string    `gorm:"size:255" json:"allowed_file_types"`
    CreatedAt        time.Time `gorm:"not null;autoCreateTime" json:"created_at"`
    UpdatedAt        time.Time `gorm:"not null;autoUpdateTime" json:"updated_at"`
}

func (SystemSettings) TableName() string {
    return "system_settings"
}
```

---

#### 2.5.9 merchant_settings (商家设置表)

**表说明**: 存储商家个性化设置

**字段定义**:

| 字段名 | Java类型 | MySQL类型 | Go类型 | 约束 | 默认值 | 说明 |
|--------|----------|-----------|--------|------|--------|------|
| id | Integer | INT | uint | PK, AUTO_INCREMENT | - | 主键ID |
| merchant_id | Integer | INT | uint | NOT NULL, FK, UNIQUE | - | 商家ID |
| is_open | Boolean | BOOLEAN | bool | NOT NULL | true | 是否营业 |
| appointment_notification | Boolean | BOOLEAN | bool | NOT NULL | true | 预约通知开关 |
| order_notification | Boolean | BOOLEAN | bool | NOT NULL | true | 订单通知开关 |
| review_notification | Boolean | BOOLEAN | bool | NOT NULL | true | 评价通知开关 |
| notification_type | String | VARCHAR(20) | string | NOT NULL | 'email' | 通知类型 |
| created_at | LocalDateTime | DATETIME | time.Time | NOT NULL | CURRENT_TIMESTAMP | 创建时间 |
| updated_at | LocalDateTime | DATETIME | time.Time | NOT NULL | CURRENT_TIMESTAMP | 更新时间 |

**索引**:

```sql
PRIMARY KEY (id),
UNIQUE KEY uk_merchant_settings_merchant_id (merchant_id),
CONSTRAINT fk_merchant_settings_merchant FOREIGN KEY (merchant_id) REFERENCES merchant(id) ON DELETE CASCADE
```

**Go Struct定义**:

```go
type MerchantSettings struct {
    ID                      uint      `gorm:"primaryKey;autoIncrement" json:"id"`
    MerchantID              uint      `gorm:"not null;uniqueIndex" json:"merchant_id"`
    IsOpen                  bool      `gorm:"not null;default:true" json:"is_open"`
    AppointmentNotification bool      `gorm:"not null;default:true" json:"appointment_notification"`
    OrderNotification       bool      `gorm:"not null;default:true" json:"order_notification"`
    ReviewNotification      bool      `gorm:"not null;default:true" json:"review_notification"`
    NotificationType        string    `gorm:"size:20;not null;default:'email'" json:"notification_type"`
    CreatedAt               time.Time `gorm:"not null;autoCreateTime" json:"created_at"`
    UpdatedAt               time.Time `gorm:"not null;autoUpdateTime" json:"updated_at"`
}

func (MerchantSettings) TableName() string {
    return "merchant_settings"
}
```

---

#### 2.5.10 system_config (系统配置表)

**表说明**: 存储网站基础配置

**字段定义**:

| 字段名 | Java类型 | MySQL类型 | Go类型 | 约束 | 默认值 | 说明 |
|--------|----------|-----------|--------|------|--------|------|
| id | Integer | INT | uint | PK, AUTO_INCREMENT | - | 主键ID |
| site_name | String | VARCHAR(100) | string | NULL | - | 网站名称 |
| logo | String | VARCHAR(255) | string | NULL | - | 网站Logo |
| contact_email | String | VARCHAR(100) | string | NULL | - | 联系邮箱 |
| contact_phone | String | VARCHAR(20) | string | NULL | - | 联系电话 |
| icp_number | String | VARCHAR(50) | string | NULL | - | ICP备案号 |
| site_description | String | TEXT | string | NULL | - | 网站描述 |
| site_keywords | String | TEXT | string | NULL | - | 网站关键词 |
| footer_text | String | TEXT | string | NULL | - | 页脚文本 |
| created_at | LocalDateTime | DATETIME | time.Time | NOT NULL | CURRENT_TIMESTAMP | 创建时间 |
| updated_at | LocalDateTime | DATETIME | time.Time | NOT NULL | CURRENT_TIMESTAMP | 更新时间 |

**索引**:

```sql
PRIMARY KEY (id)
```

**Go Struct定义**:

```go
type SystemConfig struct {
    ID              uint      `gorm:"primaryKey;autoIncrement" json:"id"`
    SiteName        string    `gorm:"size:100" json:"site_name"`
    Logo            string    `gorm:"size:255" json:"logo"`
    ContactEmail    string    `gorm:"size:100" json:"contact_email"`
    ContactPhone    string    `gorm:"size:20" json:"contact_phone"`
    ICPNumber       string    `gorm:"size:50" json:"icp_number"`
    SiteDescription string    `gorm:"type:text" json:"site_description"`
    SiteKeywords    string    `gorm:"type:text" json:"site_keywords"`
    FooterText      string    `gorm:"type:text" json:"footer_text"`
    CreatedAt       time.Time `gorm:"not null;autoCreateTime" json:"created_at"`
    UpdatedAt       time.Time `gorm:"not null;autoUpdateTime" json:"updated_at"`
}

func (SystemConfig) TableName() string {
    return "system_config"
}
```

---

#### 2.5.11 search_history (搜索历史表)

**表说明**: 存储用户搜索记录

**字段定义**:

| 字段名 | Java类型 | MySQL类型 | Go类型 | 约束 | 默认值 | 说明 |
|--------|----------|-----------|--------|------|--------|------|
| id | Integer | INT | uint | PK, AUTO_INCREMENT | - | 主键ID |
| user_id | Integer | INT | uint | NOT NULL, FK | - | 用户ID |
| keyword | String | VARCHAR(100) | string | NOT NULL | - | 搜索关键词 |
| created_at | LocalDateTime | DATETIME | time.Time | NOT NULL | CURRENT_TIMESTAMP | 创建时间 |

**索引**:

```sql
PRIMARY KEY (id),
KEY idx_search_history_user_id (user_id),
KEY idx_search_history_keyword (keyword),
KEY idx_search_history_created_at (created_at),
CONSTRAINT fk_search_history_user FOREIGN KEY (user_id) REFERENCES user(id) ON DELETE CASCADE
```

**Go Struct定义**:

```go
type SearchHistory struct {
    ID        uint      `gorm:"primaryKey;autoIncrement" json:"id"`
    UserID    uint      `gorm:"not null;index" json:"user_id"`
    Keyword   string    `gorm:"size:100;not null" json:"keyword"`
    CreatedAt time.Time `gorm:"not null;autoCreateTime" json:"created_at"`
}

func (SearchHistory) TableName() string {
    return "search_history"
}
```

---

### 2.6 论坛相关表

#### 2.6.1 forum_post (论坛帖子表)

**表说明**: 存储社区帖子

**字段定义**:

| 字段名 | Java类型 | MySQL类型 | Go类型 | 约束 | 默认值 | 说明 |
|--------|----------|-----------|--------|------|--------|------|
| id | Integer | INT | uint | PK, AUTO_INCREMENT | - | 主键ID |
| user_id | Integer | INT | uint | NOT NULL, FK | - | 用户ID |
| title | String | VARCHAR(255) | string | NOT NULL | - | 帖子标题 |
| content | String | TEXT | string | NOT NULL | - | 帖子内容 |
| view_count | Integer | INT | int | NOT NULL | 0 | 浏览次数 |
| like_count | Integer | INT | int | NOT NULL | 0 | 点赞次数 |
| created_at | LocalDateTime | DATETIME | time.Time | NOT NULL | CURRENT_TIMESTAMP | 创建时间 |
| updated_at | LocalDateTime | DATETIME | time.Time | NOT NULL | CURRENT_TIMESTAMP | 更新时间 |

**索引**:

```sql
PRIMARY KEY (id),
KEY idx_forum_post_user_id (user_id),
KEY idx_forum_post_created_at (created_at),
CONSTRAINT fk_forum_post_user FOREIGN KEY (user_id) REFERENCES user(id) ON DELETE CASCADE
```

**Go Struct定义**:

```go
type ForumPost struct {
    ID         uint      `gorm:"primaryKey;autoIncrement" json:"id"`
    UserID     uint      `gorm:"not null;index" json:"user_id"`
    Title      string    `gorm:"size:255;not null" json:"title"`
    Content    string    `gorm:"type:text;not null" json:"content"`
    ViewCount  int       `gorm:"not null;default:0" json:"view_count"`
    LikeCount  int       `gorm:"not null;default:0" json:"like_count"`
    CreatedAt  time.Time `gorm:"not null;autoCreateTime" json:"created_at"`
    UpdatedAt  time.Time `gorm:"not null;autoUpdateTime" json:"updated_at"`
    
    // 关联
    User     User            `gorm:"foreignKey:UserID" json:"user,omitempty"`
    Comments []ForumComment  `gorm:"foreignKey:PostID" json:"comments,omitempty"`
}

func (ForumPost) TableName() string {
    return "forum_post"
}
```

---

#### 2.6.2 forum_comment (论坛评论表)

**表说明**: 存储帖子评论

**字段定义**:

| 字段名 | Java类型 | MySQL类型 | Go类型 | 约束 | 默认值 | 说明 |
|--------|----------|-----------|--------|------|--------|------|
| id | Integer | INT | uint | PK, AUTO_INCREMENT | - | 主键ID |
| post_id | Integer | INT | uint | NOT NULL, FK | - | 帖子ID |
| user_id | Integer | INT | uint | NOT NULL, FK | - | 用户ID |
| content | String | TEXT | string | NOT NULL | - | 评论内容 |
| created_at | LocalDateTime | DATETIME | time.Time | NOT NULL | CURRENT_TIMESTAMP | 创建时间 |

**索引**:

```sql
PRIMARY KEY (id),
KEY idx_forum_comment_post_id (post_id),
KEY idx_forum_comment_user_id (user_id),
KEY idx_forum_comment_created_at (created_at),
CONSTRAINT fk_forum_comment_post FOREIGN KEY (post_id) REFERENCES forum_post(id) ON DELETE CASCADE,
CONSTRAINT fk_forum_comment_user FOREIGN KEY (user_id) REFERENCES user(id) ON DELETE CASCADE
```

**Go Struct定义**:

```go
type ForumComment struct {
    ID        uint      `gorm:"primaryKey;autoIncrement" json:"id"`
    PostID    uint      `gorm:"not null;index" json:"post_id"`
    UserID    uint      `gorm:"not null;index" json:"user_id"`
    Content   string    `gorm:"type:text;not null" json:"content"`
    CreatedAt time.Time `gorm:"not null;autoCreateTime" json:"created_at"`
    
    // 关联
    User User `gorm:"foreignKey:UserID" json:"user,omitempty"`
}

func (ForumComment) TableName() string {
    return "forum_comment"
}
```

---

## 3. 实体关系图

### 3.1 关系概览

```mermaid
erDiagram
    USER ||--o{ PET : has
    USER ||--o{ ADDRESS : has
    USER ||--o{ APPOINTMENT : creates
    USER ||--o{ PRODUCT_ORDER : places
    USER ||--o{ REVIEW : writes
    USER ||--o{ FAVORITE : has
    USER ||--o{ CART : has
    USER ||--o{ NOTIFICATION : receives
    USER ||--o{ SEARCH_HISTORY : has
    USER ||--o{ FORUM_POST : creates
    USER ||--o{ FORUM_COMMENT : writes
    
    MERCHANT ||--o{ SERVICE : provides
    MERCHANT ||--o{ PRODUCT : sells
    MERCHANT ||--o{ CATEGORY : has
    MERCHANT ||--o{ APPOINTMENT : receives
    MERCHANT ||--o{ PRODUCT_ORDER : receives
    MERCHANT ||--o{ REVIEW : receives
    MERCHANT ||--o{ MERCHANT_SETTINGS : has
    
    SERVICE ||--o{ APPOINTMENT : booked_in
    SERVICE ||--o{ REVIEW : has
    SERVICE ||--o{ FAVORITE : collected_in
    
    PRODUCT ||--o{ PRODUCT_ORDER_ITEM : included_in
    PRODUCT ||--o{ CART : added_to
    PRODUCT ||--o{ FAVORITE : collected_in
    
    PRODUCT_ORDER ||--o{ PRODUCT_ORDER_ITEM : contains
    
    APPOINTMENT ||--o{ REVIEW : has
    
    PET ||--o{ APPOINTMENT : booked_for
    
    FORUM_POST ||--o{ FORUM_COMMENT : has
    
    ROLE ||--o{ PERMISSION : has
    
    ADMIN ||--o{ OPERATION_LOG : creates
```

### 3.2 详细关系说明

| 主表 | 从表 | 关系类型 | 外键 | 删除规则 |
|------|------|----------|------|----------|
| user | pet | 一对多 | pet.user_id | CASCADE |
| user | address | 一对多 | address.user_id | CASCADE |
| user | appointment | 一对多 | appointment.user_id | - |
| user | product_order | 一对多 | product_order.user_id | - |
| user | review | 一对多 | review.user_id | - |
| user | favorite | 一对多 | favorite.user_id | CASCADE |
| user | cart | 一对多 | cart.user_id | CASCADE |
| user | notification | 一对多 | notification.user_id | CASCADE |
| user | search_history | 一对多 | search_history.user_id | CASCADE |
| user | forum_post | 一对多 | forum_post.user_id | CASCADE |
| user | forum_comment | 一对多 | forum_comment.user_id | CASCADE |
| merchant | service | 一对多 | service.merchant_id | CASCADE |
| merchant | product | 一对多 | product.merchant_id | CASCADE |
| merchant | category | 一对多 | category.merchant_id | CASCADE |
| merchant | appointment | 一对多 | appointment.merchant_id | - |
| merchant | product_order | 一对多 | product_order.merchant_id | - |
| merchant | review | 一对多 | review.merchant_id | - |
| merchant | merchant_settings | 一对一 | merchant_settings.merchant_id | CASCADE |
| service | appointment | 一对多 | appointment.service_id | - |
| service | review | 一对多 | review.service_id | - |
| product | product_order_item | 一对多 | product_order_item.product_id | - |
| product_order | product_order_item | 一对多 | product_order_item.order_id | CASCADE |
| appointment | review | 一对一 | review.appointment_id | - |
| pet | appointment | 一对多 | appointment.pet_id | - |
| forum_post | forum_comment | 一对多 | forum_comment.post_id | CASCADE |
| admin | operation_log | 一对多 | operation_log.admin_id | - |
| role | permission | 多对多 | role_permissions | - |

---

## 4. Go类型映射参考

### 4.1 Java类型到MySQL类型映射

| Java类型 | MySQL类型 | 说明 |
|----------|-----------|------|
| Integer | INT | 整型 |
| Long | BIGINT | 长整型 |
| String | VARCHAR(n) | 字符串 |
| String (长文本) | TEXT | 长文本 |
| BigDecimal | DECIMAL(10,2) | 金额 |
| Boolean | BOOLEAN/TINYINT(1) | 布尔值 |
| LocalDateTime | DATETIME | 日期时间 |
| LocalDate | DATE | 日期 |
| LocalTime | TIME | 时间 |

### 4.2 MySQL类型到Go类型映射

| MySQL类型 | Go类型 | GORM标签 | 说明 |
|-----------|--------|----------|------|
| INT | uint/int | `gorm:"type:int"` | 整型(主键用uint) |
| BIGINT | int64/uint64 | `gorm:"type:bigint"` | 长整型 |
| VARCHAR(n) | string | `gorm:"size:n"` | 字符串 |
| TEXT | string | `gorm:"type:text"` | 长文本 |
| DECIMAL(10,2) | decimal.Decimal | `gorm:"type:decimal(10,2)"` | 金额(需shopspring/decimal) |
| BOOLEAN | bool | `gorm:"type:boolean"` | 布尔值 |
| DATETIME | time.Time | `gorm:"type:datetime"` | 日期时间 |
| DATE | time.Time | `gorm:"type:date"` | 日期 |
| TIME | time.Time | `gorm:"type:time"` | 时间 |
| TIMESTAMP | time.Time | `gorm:"type:timestamp"` | 时间戳 |
| ENUM | string | `gorm:"type:enum('a','b')"` | 枚举 |
| JSON | string/struct | `gorm:"type:json"` | JSON数据 |

### 4.3 GORM标签参考

| 标签 | 说明 | 示例 |
|------|------|------|
| `primaryKey` | 主键 | `gorm:"primaryKey"` |
| `autoIncrement` | 自增 | `gorm:"autoIncrement"` |
| `column:name` | 指定列名 | `gorm:"column:user_name"` |
| `type:type` | 指定类型 | `gorm:"type:varchar(100)"` |
| `size:n` | 字符串长度 | `gorm:"size:255"` |
| `not null` | 非空 | `gorm:"not null"` |
| `default:value` | 默认值 | `gorm:"default:'active'"` |
| `uniqueIndex` | 唯一索引 | `gorm:"uniqueIndex"` |
| `index` | 普通索引 | `gorm:"index"` |
| `index:idx_name` | 指定索引名 | `gorm:"index:idx_email"` |
| `uniqueIndex:idx_name` | 指定唯一索引名 | `gorm:"uniqueIndex:uk_email"` |
| `autoCreateTime` | 自动创建时间 | `gorm:"autoCreateTime"` |
| `autoUpdateTime` | 自动更新时间 | `gorm:"autoUpdateTime"` |
| `->:false` | 只读字段 | `gorm:"->:false"` |
| `<-:false` | 只写字段 | `gorm:"<-:false"` |
| `-` | 忽略字段 | `gorm:"-"` |
| `foreignKey:Field` | 外键 | `gorm:"foreignKey:UserID"` |
| `references:Field` | 引用 | `gorm:"references:ID"` |
| `many2many:table` | 多对多 | `gorm:"many2many:role_permissions"` |
| `constraint:OnDelete` | 删除约束 | `gorm:"constraint:OnDelete:CASCADE"` |
| `embedded` | 嵌入字段 | `gorm:"embedded"` |
| `embeddedPrefix` | 嵌入前缀 | `gorm:"embeddedPrefix:user_"` |

### 4.4 常用GORM模型定义模板

```go
package models

import (
    "time"
    "github.com/shopspring/decimal"
    "gorm.io/gorm"
)

// BaseModel 基础模型
type BaseModel struct {
    ID        uint           `gorm:"primaryKey;autoIncrement" json:"id"`
    CreatedAt time.Time      `gorm:"not null;autoCreateTime" json:"created_at"`
    UpdatedAt time.Time      `gorm:"not null;autoUpdateTime" json:"updated_at"`
    DeletedAt gorm.DeletedAt `gorm:"index" json:"-"` // 软删除
}

// User 用户模型示例
type User struct {
    BaseModel
    Username string `gorm:"size:50;not null;index" json:"username"`
    Email    string `gorm:"size:100;not null;uniqueIndex" json:"email"`
    Password string `gorm:"size:255;not null" json:"-"`
    Phone    string `gorm:"size:20" json:"phone"`
    Avatar   string `gorm:"size:255" json:"avatar"`
    Status   string `gorm:"size:20;not null;default:'active'" json:"status"`
}

// Order 订单模型示例
type Order struct {
    BaseModel
    OrderNo    string          `gorm:"size:50;not null;uniqueIndex" json:"order_no"`
    UserID     uint            `gorm:"not null;index" json:"user_id"`
    TotalPrice decimal.Decimal `gorm:"type:decimal(10,2);not null" json:"total_price"`
    Status     string          `gorm:"size:20;not null;default:'pending'" json:"status"`
    
    // 关联
    User  User  `gorm:"foreignKey:UserID" json:"user,omitempty"`
    Items []Item `gorm:"foreignKey:OrderID" json:"items,omitempty"`
}

// Item 订单项模型示例
type Item struct {
    ID        uint            `gorm:"primaryKey;autoIncrement" json:"id"`
    OrderID   uint            `gorm:"not null;index" json:"order_id"`
    ProductID uint            `gorm:"not null;index" json:"product_id"`
    Quantity  int             `gorm:"not null" json:"quantity"`
    Price     decimal.Decimal `gorm:"type:decimal(10,2);not null" json:"price"`
}
```

### 4.5 数据库连接配置示例

```go
package database

import (
    "fmt"
    "log"
    "os"
    "time"
    
    "gorm.io/driver/mysql"
    "gorm.io/gorm"
    "gorm.io/gorm/logger"
)

// Config 数据库配置
type Config struct {
    Host     string
    Port     int
    Database string
    Username string
    Password string
    Charset  string
}

// NewConnection 创建数据库连接
func NewConnection(cfg Config) (*gorm.DB, error) {
    dsn := fmt.Sprintf("%s:%s@tcp(%s:%d)/%s?charset=%s&parseTime=True&loc=Local",
        cfg.Username,
        cfg.Password,
        cfg.Host,
        cfg.Port,
        cfg.Database,
        cfg.Charset,
    )
    
    // 配置日志
    logLevel := logger.Silent
    if os.Getenv("APP_ENV") == "development" {
        logLevel = logger.Info
    }
    
    db, err := gorm.Open(mysql.Open(dsn), &gorm.Config{
        Logger: logger.Default.LogMode(logLevel),
        NowFunc: func() time.Time {
            return time.Now().Local()
        },
    })
    
    if err != nil {
        return nil, fmt.Errorf("failed to connect database: %w", err)
    }
    
    // 连接池配置
    sqlDB, err := db.DB()
    if err != nil {
        return nil, err
    }
    
    sqlDB.SetMaxIdleConns(10)
    sqlDB.SetMaxOpenConns(100)
    sqlDB.SetConnMaxLifetime(time.Hour)
    
    return db, nil
}

// AutoMigrate 自动迁移表结构
func AutoMigrate(db *gorm.DB, models ...interface{}) error {
    return db.AutoMigrate(models...)
}
```

---

## 附录

### A. 完整建表SQL

```sql
-- 创建数据库
CREATE DATABASE IF NOT EXISTS petshop 
    DEFAULT CHARACTER SET utf8mb4 
    DEFAULT COLLATE utf8mb4_unicode_ci;

USE petshop;

-- 用户表
CREATE TABLE `user` (
    `id` INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    `username` VARCHAR(50) NOT NULL,
    `email` VARCHAR(100) NOT NULL,
    `password` VARCHAR(255) NOT NULL,
    `phone` VARCHAR(20) DEFAULT NULL,
    `avatar` VARCHAR(255) DEFAULT NULL,
    `status` VARCHAR(20) NOT NULL DEFAULT 'active',
    `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    `updated_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    UNIQUE KEY `uk_user_email` (`email`),
    KEY `idx_user_username` (`username`),
    KEY `idx_user_status` (`status`),
    KEY `idx_user_created_at` (`created_at`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 商家表
CREATE TABLE `merchant` (
    `id` INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    `name` VARCHAR(100) NOT NULL,
    `contact_person` VARCHAR(50) NOT NULL,
    `phone` VARCHAR(20) NOT NULL,
    `email` VARCHAR(100) NOT NULL,
    `password` VARCHAR(255) NOT NULL,
    `address` VARCHAR(255) NOT NULL,
    `logo` VARCHAR(255) DEFAULT NULL,
    `status` VARCHAR(20) NOT NULL DEFAULT 'pending',
    `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    `updated_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    UNIQUE KEY `uk_merchant_email` (`email`),
    KEY `idx_merchant_status` (`status`),
    KEY `idx_merchant_created_at` (`created_at`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 其他表的SQL请根据上述字段定义生成...
```

### B. 版本历史

| 版本 | 日期 | 修改内容 |
|------|------|----------|
| 1.0 | 2026-04-25 | 初始版本，包含27个表的完整定义 |

---

*文档生成时间: 2026-04-25*
*适用项目: PetShop 宠物服务平台*
*迁移目标: Java Spring Boot -> Go Gin/GORM*
