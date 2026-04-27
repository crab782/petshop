# 平台级营销引擎数据库表结构说明

## 概述

本文档描述平台级营销引擎的数据库表结构，包括优惠券系统、秒杀活动、拼团活动、直播活动和会员系统。

## 数据库表列表

### 一、优惠券系统

#### 1. coupon_template（优惠券模板表）

**功能说明**：平台级优惠券模板定义，用于创建和管理优惠券模板。

| 字段名 | 类型 | 说明 |
|--------|------|------|
| id | INT UNSIGNED | 主键 ID |
| name | VARCHAR(100) | 优惠券名称 |
| type | VARCHAR(20) | 优惠券类型：cash（现金券）/discount（折扣券）/gift（礼品券）/points（积分券） |
| value | DECIMAL(10,2) | 优惠金额/折扣率 |
| min_purchase | DECIMAL(10,2) | 最低消费金额 |
| max_discount | DECIMAL(10,2) | 最大折扣金额（折扣券适用） |
| total_quantity | INT | 发放总量 |
| issued_quantity | INT | 已发放数量 |
| used_quantity | INT | 已使用数量 |
| per_limit | INT | 每人限领数量 |
| valid_type | VARCHAR(20) | 有效期类型：fixed（固定时间）/days（相对天数） |
| valid_start | DATETIME | 有效期开始时间 |
| valid_end | DATETIME | 有效期结束时间 |
| valid_days | INT | 有效天数（自领取日起） |
| applicable_scope | VARCHAR(20) | 适用范围：all/merchant/product/category |
| applicable_merchant_ids | TEXT | 适用商家 ID 列表（JSON） |
| applicable_product_ids | TEXT | 适用商品 ID 列表（JSON） |
| applicable_category_ids | TEXT | 适用分类 ID 列表（JSON） |
| applicable_service_ids | TEXT | 适用服务 ID 列表（JSON） |
| receive_channel | VARCHAR(50) | 领取渠道：all/app/web/activity |
| activity_id | INT UNSIGNED | 关联活动 ID |
| description | VARCHAR(500) | 使用说明 |
| status | VARCHAR(20) | 状态：enabled/disabled |
| created_by | INT UNSIGNED | 创建人 ID |
| created_at | DATETIME | 创建时间 |
| updated_at | DATETIME | 更新时间 |

**索引**：
- `idx_template_type`：优惠券类型索引
- `idx_template_status`：状态索引
- `idx_template_valid_start`：有效期开始时间索引
- `idx_template_valid_end`：有效期结束时间索引
- `idx_template_applicable_scope`：适用范围索引

---

#### 2. coupon（优惠券表）

**功能说明**：平台发放的优惠券实例，每张优惠券的唯一记录。

| 字段名 | 类型 | 说明 |
|--------|------|------|
| id | INT UNSIGNED | 主键 ID |
| template_id | INT UNSIGNED | 优惠券模板 ID |
| coupon_code | VARCHAR(50) | 优惠券码（唯一） |
| batch_no | VARCHAR(50) | 批次号 |
| user_id | INT UNSIGNED | 领取用户 ID |
| source_type | VARCHAR(50) | 来源类型：receive/activity/gift/system |
| source_id | INT UNSIGNED | 来源 ID |
| status | VARCHAR(20) | 状态：unused/used/expired/frozen |
| valid_start | DATETIME | 有效期开始 |
| valid_end | DATETIME | 有效期结束 |
| used_time | DATETIME | 使用时间 |
| used_order_id | INT UNSIGNED | 使用订单 ID |
| used_order_type | VARCHAR(20) | 订单类型：product/service |
| merchant_id | INT UNSIGNED | 使用商家 ID |
| discount_amount | DECIMAL(10,2) | 实际优惠金额 |
| receive_time | DATETIME | 领取时间 |
| created_at | DATETIME | 创建时间 |
| updated_at | DATETIME | 更新时间 |

**索引**：
- `uk_coupon_code`：优惠券码唯一索引
- `idx_coupon_template_id`：模板 ID 索引
- `idx_coupon_user_id`：用户 ID 索引
- `idx_coupon_status`：状态索引
- `idx_coupon_valid_end`：有效期结束时间索引
- `idx_coupon_batch_no`：批次号索引
- `idx_coupon_source`：来源索引

---

#### 3. user_coupon（用户优惠券表）

**功能说明**：用户领取的优惠券记录，用于快速查询用户的优惠券。

| 字段名 | 类型 | 说明 |
|--------|------|------|
| id | INT UNSIGNED | 主键 ID |
| user_id | INT UNSIGNED | 用户 ID |
| coupon_id | INT UNSIGNED | 优惠券 ID |
| template_id | INT UNSIGNED | 优惠券模板 ID |
| status | VARCHAR(20) | 状态：unused/used/expired |
| receive_time | DATETIME | 领取时间 |
| used_time | DATETIME | 使用时间 |
| used_order_id | INT UNSIGNED | 使用订单 ID |
| created_at | DATETIME | 创建时间 |
| updated_at | DATETIME | 更新时间 |

**索引**：
- `uk_user_coupon`：用户优惠券唯一索引
- `idx_user_coupon_user_id`：用户 ID 索引
- `idx_user_coupon_coupon_id`：优惠券 ID 索引
- `idx_user_coupon_template_id`：模板 ID 索引
- `idx_user_coupon_status`：状态索引

---

### 二、秒杀活动系统

#### 4. seckill_activity（秒杀活动表）

**功能说明**：平台级秒杀活动，支持平台和商家两种类型。

| 字段名 | 类型 | 说明 |
|--------|------|------|
| id | INT UNSIGNED | 主键 ID |
| activity_name | VARCHAR(100) | 活动名称 |
| activity_no | VARCHAR(50) | 活动编号（唯一） |
| merchant_id | INT UNSIGNED | 商家 ID（NULL 表示平台活动） |
| product_id | INT UNSIGNED | 商品 ID |
| service_id | INT UNSIGNED | 服务 ID |
| seckill_price | DECIMAL(10,2) | 秒杀价格 |
| original_price | DECIMAL(10,2) | 原价 |
| total_quantity | INT | 秒杀总数量 |
| sold_quantity | INT | 已售数量 |
| limit_per_user | INT | 每人限购数量 |
| seckill_start_time | DATETIME | 秒杀开始时间 |
| seckill_end_time | DATETIME | 秒杀结束时间 |
| activity_start_time | DATETIME | 活动开始时间 |
| activity_end_time | DATETIME | 活动结束时间 |
| status | VARCHAR(20) | 状态：pending/ongoing/ended/cancelled |
| anti_bot_enabled | TINYINT(1) | 是否启用防刷 |
| captcha_required | TINYINT(1) | 是否需要验证码 |
| purchase_limit | INT | 购买限制（分钟内） |
| purchase_limit_count | INT | 购买限制数量 |
| description | TEXT | 活动说明 |
| cover_image | VARCHAR(255) | 封面图片 |
| sort | INT | 排序值 |
| created_by | INT UNSIGNED | 创建人 ID |
| created_at | DATETIME | 创建时间 |
| updated_at | DATETIME | 更新时间 |

**索引**：
- `uk_activity_no`：活动编号唯一索引
- `idx_seckill_merchant_id`：商家 ID 索引
- `idx_seckill_product_id`：商品 ID 索引
- `idx_seckill_service_id`：服务 ID 索引
- `idx_seckill_status`：状态索引
- `idx_seckill_time`：时间索引
- `idx_seckill_sort`：排序索引

---

#### 5. seckill_order（秒杀订单表）

**功能说明**：秒杀订单记录，记录用户的秒杀购买记录。

| 字段名 | 类型 | 说明 |
|--------|------|------|
| id | INT UNSIGNED | 主键 ID |
| seckill_id | INT UNSIGNED | 秒杀活动 ID |
| order_no | VARCHAR(50) | 订单编号（唯一） |
| user_id | INT UNSIGNED | 用户 ID |
| merchant_id | INT UNSIGNED | 商家 ID |
| product_id | INT UNSIGNED | 商品 ID |
| service_id | INT UNSIGNED | 服务 ID |
| quantity | INT | 购买数量 |
| seckill_price | DECIMAL(10,2) | 秒杀价格 |
| total_amount | DECIMAL(10,2) | 订单总金额 |
| status | VARCHAR(20) | 状态：pending/paid/completed/cancelled/refunded |
| paid_at | DATETIME | 支付时间 |
| completed_at | DATETIME | 完成时间 |
| cancelled_at | DATETIME | 取消时间 |
| refund_at | DATETIME | 退款时间 |
| ip_address | VARCHAR(50) | IP 地址 |
| user_agent | VARCHAR(255) | 用户代理 |
| created_at | DATETIME | 创建时间 |
| updated_at | DATETIME | 更新时间 |

**索引**：
- `uk_order_no`：订单编号唯一索引
- `idx_seckill_order_seckill_id`：秒杀活动 ID 索引
- `idx_seckill_order_user_id`：用户 ID 索引
- `idx_seckill_order_merchant_id`：商家 ID 索引
- `idx_seckill_order_status`：状态索引
- `idx_seckill_order_created_at`：创建时间索引

---

### 三、拼团活动系统

#### 6. group_buy_activity（拼团活动表）

**功能说明**：平台级拼团活动，支持平台和商家两种类型。

| 字段名 | 类型 | 说明 |
|--------|------|------|
| id | INT UNSIGNED | 主键 ID |
| activity_name | VARCHAR(100) | 活动名称 |
| activity_no | VARCHAR(50) | 活动编号（唯一） |
| merchant_id | INT UNSIGNED | 商家 ID（NULL 表示平台活动） |
| product_id | INT UNSIGNED | 商品 ID |
| service_id | INT UNSIGNED | 服务 ID |
| group_size | INT | 成团人数 |
| group_price | DECIMAL(10,2) | 拼团价格 |
| original_price | DECIMAL(10,2) | 原价 |
| max_groups | INT | 最大成团数 |
| created_groups | INT | 已成团数 |
| max_join_per_user | INT | 每人最多参与次数 |
| virtual_groups | INT | 虚拟成团数（用于冷启动） |
| auto_join | TINYINT(1) | 是否自动拼团 |
| auto_refund | TINYINT(1) | 失败是否自动退款 |
| refund_hours | INT | 失败退款时间（小时） |
| group_valid_hours | INT | 拼团有效时间（小时） |
| share_title | VARCHAR(100) | 分享标题 |
| share_description | VARCHAR(255) | 分享描述 |
| share_image | VARCHAR(255) | 分享图片 URL |
| activity_start_time | DATETIME | 活动开始时间 |
| activity_end_time | DATETIME | 活动结束时间 |
| status | VARCHAR(20) | 状态：pending/ongoing/ended/cancelled |
| description | TEXT | 活动说明 |
| cover_image | VARCHAR(255) | 封面图片 |
| sort | INT | 排序值 |
| created_by | INT UNSIGNED | 创建人 ID |
| created_at | DATETIME | 创建时间 |
| updated_at | DATETIME | 更新时间 |

**索引**：
- `uk_activity_no`：活动编号唯一索引
- `idx_group_buy_merchant_id`：商家 ID 索引
- `idx_group_buy_product_id`：商品 ID 索引
- `idx_group_buy_service_id`：服务 ID 索引
- `idx_group_buy_status`：状态索引
- `idx_group_buy_time`：时间索引
- `idx_group_buy_sort`：排序索引

---

#### 7. group_buy_order（拼团订单表）

**功能说明**：拼团订单记录，记录用户的拼团购买记录。

| 字段名 | 类型 | 说明 |
|--------|------|------|
| id | INT UNSIGNED | 主键 ID |
| activity_id | INT UNSIGNED | 拼团活动 ID |
| group_no | VARCHAR(50) | 拼团编号 |
| order_no | VARCHAR(50) | 订单编号（唯一） |
| user_id | INT UNSIGNED | 用户 ID |
| merchant_id | INT UNSIGNED | 商家 ID |
| product_id | INT UNSIGNED | 商品 ID |
| service_id | INT UNSIGNED | 服务 ID |
| quantity | INT | 购买数量 |
| group_price | DECIMAL(10,2) | 拼团价格 |
| total_amount | DECIMAL(10,2) | 订单总金额 |
| is_leader | TINYINT(1) | 是否团长 |
| group_status | VARCHAR(20) | 拼团状态：pending/success/failed |
| order_status | VARCHAR(20) | 订单状态：pending/paid/completed/cancelled/refunded |
| group_success_time | DATETIME | 成团成功时间 |
| group_fail_time | DATETIME | 拼团失败时间 |
| refund_time | DATETIME | 退款时间 |
| paid_at | DATETIME | 支付时间 |
| ip_address | VARCHAR(50) | IP 地址 |
| created_at | DATETIME | 创建时间 |
| updated_at | DATETIME | 更新时间 |

**索引**：
- `uk_order_no`：订单编号唯一索引
- `idx_group_order_activity_id`：活动 ID 索引
- `idx_group_order_group_no`：拼团编号索引
- `idx_group_order_user_id`：用户 ID 索引
- `idx_group_order_merchant_id`：商家 ID 索引
- `idx_group_order_group_status`：拼团状态索引
- `idx_group_order_order_status`：订单状态索引
- `idx_group_order_created_at`：创建时间索引

---

#### 8. group_buy_member（拼团成员表）

**功能说明**：拼团成员记录，记录每个拼团的参与成员。

| 字段名 | 类型 | 说明 |
|--------|------|------|
| id | INT UNSIGNED | 主键 ID |
| group_no | VARCHAR(50) | 拼团编号 |
| order_id | INT UNSIGNED | 拼团订单 ID |
| user_id | INT UNSIGNED | 用户 ID |
| is_leader | TINYINT(1) | 是否团长 |
| joined_at | DATETIME | 加入时间 |

**索引**：
- `uk_group_member`：拼团成员唯一索引
- `idx_group_member_group_no`：拼团编号索引
- `idx_group_member_order_id`：订单 ID 索引
- `idx_group_member_user_id`：用户 ID 索引

---

### 四、直播活动系统

#### 9. live_activity（直播活动表）

**功能说明**：平台直播活动，支持平台和商家两种类型。

| 字段名 | 类型 | 说明 |
|--------|------|------|
| id | INT UNSIGNED | 主键 ID |
| activity_name | VARCHAR(100) | 活动名称 |
| activity_no | VARCHAR(50) | 活动编号（唯一） |
| merchant_id | INT UNSIGNED | 商家 ID（NULL 表示平台活动） |
| anchor_id | INT UNSIGNED | 主播 ID |
| anchor_name | VARCHAR(50) | 主播名称 |
| cover_image | VARCHAR(255) | 封面图片 |
| stream_url | VARCHAR(255) | 直播流地址 |
| push_url | VARCHAR(255) | 推流地址 |
| live_start_time | DATETIME | 直播开始时间 |
| live_end_time | DATETIME | 直播结束时间 |
| activity_start_time | DATETIME | 活动开始时间 |
| activity_end_time | DATETIME | 活动结束时间 |
| status | VARCHAR(20) | 状态：pending/live/ended/cancelled |
| viewer_count | INT | 观看人数 |
| like_count | INT | 点赞数 |
| product_ids | TEXT | 关联商品 ID 列表（JSON） |
| service_ids | TEXT | 关联服务 ID 列表（JSON） |
| coupon_ids | TEXT | 关联优惠券 ID 列表（JSON） |
| description | TEXT | 活动说明 |
| share_title | VARCHAR(100) | 分享标题 |
| share_description | VARCHAR(255) | 分享描述 |
| share_image | VARCHAR(255) | 分享图片 URL |
| sort | INT | 排序值 |
| created_by | INT UNSIGNED | 创建人 ID |
| created_at | DATETIME | 创建时间 |
| updated_at | DATETIME | 更新时间 |

**索引**：
- `uk_activity_no`：活动编号唯一索引
- `idx_live_merchant_id`：商家 ID 索引
- `idx_live_anchor_id`：主播 ID 索引
- `idx_live_status`：状态索引
- `idx_live_time`：时间索引
- `idx_live_sort`：排序索引

---

#### 10. live_product（直播商品表）

**功能说明**：直播关联商品，记录直播中销售的商品。

| 字段名 | 类型 | 说明 |
|--------|------|------|
| id | INT UNSIGNED | 主键 ID |
| live_id | INT UNSIGNED | 直播活动 ID |
| product_id | INT UNSIGNED | 商品 ID |
| service_id | INT UNSIGNED | 服务 ID |
| live_price | DECIMAL(10,2) | 直播价格 |
| original_price | DECIMAL(10,2) | 原价 |
| stock | INT | 直播库存 |
| sold_quantity | INT | 已售数量 |
| sort | INT | 排序值 |
| status | VARCHAR(20) | 状态：enabled/disabled |
| created_at | DATETIME | 创建时间 |
| updated_at | DATETIME | 更新时间 |

**索引**：
- `idx_live_product_live_id`：直播活动 ID 索引
- `idx_live_product_product_id`：商品 ID 索引
- `idx_live_product_service_id`：服务 ID 索引
- `idx_live_product_sort`：排序索引

---

### 五、会员系统

#### 11. member_level（会员等级表）

**功能说明**：平台会员等级定义，定义不同等级的会员权益。

| 字段名 | 类型 | 说明 |
|--------|------|------|
| id | INT UNSIGNED | 主键 ID |
| level_name | VARCHAR(50) | 等级名称 |
| level_code | VARCHAR(20) | 等级代码：V1/V2/V3/V4/V5（唯一） |
| level_icon | VARCHAR(255) | 等级图标 |
| description | VARCHAR(255) | 等级描述 |
| min_points | INT | 升级所需积分 |
| min_consumption | DECIMAL(10,2) | 升级所需消费金额 |
| discount_rate | DECIMAL(3,2) | 折扣率（0.85=85折） |
| points_rate | DECIMAL(3,2) | 积分倍数（1.5=1.5倍积分） |
| upgrade_reward_points | INT | 升级奖励积分 |
| upgrade_reward_coupon_id | INT UNSIGNED | 升级奖励优惠券 ID |
| birthday_bonus | DECIMAL(10,2) | 生日礼金 |
| birthday_points | INT | 生日积分 |
| monthly_coupon_ids | TEXT | 每月优惠券 ID 列表（JSON） |
| exclusive_services | TEXT | 专属服务（JSON） |
| sort | INT | 排序值 |
| status | VARCHAR(20) | 状态：enabled/disabled |
| created_at | DATETIME | 创建时间 |
| updated_at | DATETIME | 更新时间 |

**索引**：
- `uk_level_code`：等级代码唯一索引
- `idx_member_level_sort`：排序索引
- `idx_member_level_status`：状态索引

---

#### 12. member_benefit（会员权益表）

**功能说明**：会员权益定义，定义会员可享受的权益。

| 字段名 | 类型 | 说明 |
|--------|------|------|
| id | INT UNSIGNED | 主键 ID |
| benefit_name | VARCHAR(100) | 权益名称 |
| benefit_code | VARCHAR(50) | 权益代码（唯一） |
| benefit_type | VARCHAR(50) | 权益类型：discount/coupon/points/service/gift |
| benefit_value | DECIMAL(10,2) | 权益值 |
| benefit_icon | VARCHAR(255) | 权益图标 |
| description | VARCHAR(255) | 权益描述 |
| applicable_levels | TEXT | 适用等级 ID 列表（JSON） |
| usage_limit | INT | 使用次数限制 |
| valid_days | INT | 有效天数 |
| sort | INT | 排序值 |
| status | VARCHAR(20) | 状态：enabled/disabled |
| created_at | DATETIME | 创建时间 |
| updated_at | DATETIME | 更新时间 |

**索引**：
- `uk_benefit_code`：权益代码唯一索引
- `idx_member_benefit_type`：权益类型索引
- `idx_member_benefit_sort`：排序索引
- `idx_member_benefit_status`：状态索引

---

#### 13. user_member（用户会员表）

**功能说明**：用户会员信息，记录用户的会员状态和积分。

| 字段名 | 类型 | 说明 |
|--------|------|------|
| id | INT UNSIGNED | 主键 ID |
| user_id | INT UNSIGNED | 用户 ID（唯一） |
| level_id | INT UNSIGNED | 会员等级 ID |
| member_no | VARCHAR(50) | 会员编号（唯一） |
| points | INT | 当前积分 |
| total_points | INT | 累计积分 |
| used_points | INT | 已使用积分 |
| expiring_points | INT | 即将过期积分 |
| balance | DECIMAL(10,2) | 账户余额 |
| total_consumption | DECIMAL(10,2) | 累计消费金额 |
| consumption_count | INT | 消费次数 |
| last_consumption_time | DATETIME | 最后消费时间 |
| growth_value | INT | 成长值 |
| upgrade_time | DATETIME | 升级时间 |
| expiry_date | DATE | 会员到期日期 |
| status | VARCHAR(20) | 状态：active/frozen/expired |
| created_at | DATETIME | 创建时间 |
| updated_at | DATETIME | 更新时间 |

**索引**：
- `uk_user_member_user_id`：用户 ID 唯一索引
- `uk_user_member_no`：会员编号唯一索引
- `idx_user_member_level_id`：等级 ID 索引
- `idx_user_member_points`：积分索引
- `idx_user_member_status`：状态索引
- `idx_user_member_expiry_date`：到期日期索引

---

#### 14. member_points_log（会员积分流水表）

**功能说明**：会员积分变动记录，记录积分的获得和使用。

| 字段名 | 类型 | 说明 |
|--------|------|------|
| id | INT UNSIGNED | 主键 ID |
| user_member_id | INT UNSIGNED | 用户会员 ID |
| change_type | VARCHAR(50) | 变动类型：earn/use/adjust/expire/refund |
| change_amount | INT | 变动积分（正数增加，负数减少） |
| balance_before | INT | 变动前积分 |
| balance_after | INT | 变动后积分 |
| source_type | VARCHAR(50) | 来源类型：consumption/activity/refund/manual/signin |
| source_id | INT UNSIGNED | 来源 ID |
| description | VARCHAR(255) | 变动说明 |
| operator_id | INT UNSIGNED | 操作人 ID |
| created_at | DATETIME | 创建时间 |

**索引**：
- `idx_points_log_user_member_id`：用户会员 ID 索引
- `idx_points_log_change_type`：变动类型索引
- `idx_points_log_source`：来源索引
- `idx_points_log_created_at`：创建时间索引

---

#### 15. member_benefit_record（会员权益记录表）

**功能说明**：会员权益使用记录，记录会员权益的使用情况。

| 字段名 | 类型 | 说明 |
|--------|------|------|
| id | INT UNSIGNED | 主键 ID |
| user_member_id | INT UNSIGNED | 用户会员 ID |
| benefit_id | INT UNSIGNED | 权益 ID |
| benefit_name | VARCHAR(100) | 权益名称 |
| benefit_type | VARCHAR(50) | 权益类型 |
| benefit_value | DECIMAL(10,2) | 权益值 |
| use_time | DATETIME | 使用时间 |
| order_id | INT UNSIGNED | 关联订单 ID |
| status | VARCHAR(20) | 状态：used/cancelled |
| created_at | DATETIME | 创建时间 |

**索引**：
- `idx_benefit_record_user_member_id`：用户会员 ID 索引
- `idx_benefit_record_benefit_id`：权益 ID 索引
- `idx_benefit_record_use_time`：使用时间索引

---

## 数据关系图

```
┌─────────────────┐
│ coupon_template │──────┐
└─────────────────┘      │
                         │
                         ▼
┌─────────────────┐      ┌─────────────┐
│     coupon      │◄─────┤ user_coupon │
└─────────────────┘      └─────────────┘
         │
         │
         ▼
┌─────────────────┐
│     user        │
└─────────────────┘
         │
         │
         ├──────────────────────┐
         │                      │
         ▼                      ▼
┌─────────────────┐    ┌─────────────────┐
│  user_member    │    │ seckill_order   │
└─────────────────┘    └─────────────────┘
         │                      │
         │                      │
         ├──────────┐           ▼
         │          │    ┌─────────────────┐
         ▼          ▼    │seckill_activity │
┌─────────────────┐     └─────────────────┘
│member_points_log│
└─────────────────┘
         │
         ▼
┌─────────────────┐
│  member_level   │
└─────────────────┘
         │
         │
         ▼
┌─────────────────┐
│ member_benefit  │
└─────────────────┘
         │
         │
         ▼
┌─────────────────────┐
│member_benefit_record│
└─────────────────────┘

┌──────────────────────┐
│  group_buy_activity  │
└──────────────────────┘
         │
         │
         ▼
┌──────────────────────┐     ┌────────────────────┐
│   group_buy_order    │────►│  group_buy_member  │
└──────────────────────┘     └────────────────────┘

┌──────────────────────┐
│   live_activity      │
└──────────────────────┘
         │
         │
         ▼
┌──────────────────────┐
│    live_product      │
└──────────────────────┘
```

## 初始化数据

### 会员等级初始化

| 等级名称 | 等级代码 | 升级所需积分 | 升级所需消费 | 折扣率 | 积分倍数 |
|---------|---------|------------|------------|-------|---------|
| 普通会员 | V1 | 0 | ¥0 | 1.00 | 1.00 |
| 银卡会员 | V2 | 1,000 | ¥500 | 0.95 | 1.20 |
| 金卡会员 | V3 | 5,000 | ¥2,000 | 0.90 | 1.50 |
| 白金会员 | V4 | 15,000 | ¥5,000 | 0.85 | 2.00 |
| 钻石会员 | V5 | 30,000 | ¥10,000 | 0.80 | 2.50 |

### 会员权益初始化

| 权益名称 | 权益代码 | 权益类型 | 适用等级 |
|---------|---------|---------|---------|
| 会员折扣 | MEMBER_DISCOUNT | discount | V1-V5 |
| 积分加速 | POINTS_BOOST | points | V2-V5 |
| 生日礼金 | BIRTHDAY_BONUS | gift | V2-V5 |
| 专属客服 | EXCLUSIVE_SERVICE | service | V3-V5 |
| 免费洗护 | FREE_GROOMING | service | V4-V5 |
| 优先预约 | PRIORITY_BOOKING | service | V3-V5 |
| 会员专享券 | MEMBER_COUPON | coupon | V2-V5 |
| 积分兑换 | POINTS_EXCHANGE | points | V1-V5 |

## 使用说明

### 执行迁移脚本

```powershell
# 在 MySQL 客户端中执行
mysql -u root -p cg < e:\g\petshop\migrations\V20260427__create_marketing_engine_tables.sql
```

### 验证迁移结果

迁移脚本执行完成后，会显示各表的记录数统计。

## 注意事项

1. **外键约束**：所有表都设置了适当的外键约束，确保数据完整性
2. **索引优化**：为常用查询字段添加了索引，提高查询性能
3. **字符集**：使用 `utf8mb4` 字符集，支持 emoji 和特殊字符
4. **时间字段**：所有表都包含 `created_at` 和 `updated_at` 字段
5. **状态管理**：使用 VARCHAR 类型存储状态，便于扩展
6. **JSON 字段**：使用 TEXT 类型存储 JSON 数据，适用于 MySQL 5.7 以下版本

## 后续优化建议

1. **分区表**：对于订单类大表，建议按时间进行分区
2. **读写分离**：建议对查询频繁的表进行读写分离
3. **缓存策略**：建议对会员等级、权益等配置表使用缓存
4. **定时任务**：建议添加定时任务处理过期优惠券、过期积分等
