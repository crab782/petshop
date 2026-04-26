# API 端点汇总表

> **Pet Service Platform - API Endpoints Summary**  
> 本文档汇总所有 API 端点，便于快速查找和参考。

---

## 目录

1. [端点统计概览](#1-端点统计概览)
2. [认证模块 (Auth)](#2-认证模块-auth)
3. [用户模块 (User)](#3-用户模块-user)
4. [商家模块 (Merchant)](#4-商家模块-merchant)
5. [平台模块 (Admin)](#5-平台模块-admin)
6. [公共模块 (Public)](#6-公共模块-public)
7. [搜索模块 (Search)](#7-搜索模块-search)
8. [快速参考](#8-快速参考)

---

## 1. 端点统计概览

### 1.1 总体统计

| 模块 | 端点数 | 需要认证 | 公开访问 |
|------|--------|----------|----------|
| 认证模块 | 12 | 4 | 8 |
| 用户模块 | 62 | 62 | 0 |
| 商家模块 | 52 | 52 | 0 |
| 平台模块 | 64 | 64 | 0 |
| 公共模块 | 20 | 0 | 20 |
| 搜索模块 | 5 | 3 | 2 |
| **总计** | **215** | **185** | **30** |

### 1.2 按 HTTP 方法统计

| 方法 | 数量 | 占比 |
|------|------|------|
| GET | 98 | 45.6% |
| POST | 62 | 28.8% |
| PUT | 38 | 17.7% |
| DELETE | 17 | 7.9% |

### 1.3 模块分布图

```
认证模块 ████████░░ 12 (5.6%)
用户模块 ████████████████████████████████████████████████ 62 (28.8%)
商家模块 ██████████████████████████████████████████████ 52 (24.2%)
平台模块 ████████████████████████████████████████████████████ 64 (29.8%)
公共模块 ██████████████ 20 (9.3%)
搜索模块 ███ 5 (2.3%)
```

---

## 2. 认证模块 (Auth)

**基础路径**: `/api/auth`  
**详细文档**: [auth-api.md](./auth-api.md)

### 2.1 登录相关

| 序号 | 方法 | 端点 | 描述 | 认证 |
|------|------|------|------|------|
| 1 | POST | `/api/auth/login` | 用户登录 | 否 |
| 2 | POST | `/api/auth/merchant/login` | 商家登录 | 否 |
| 3 | POST | `/api/auth/admin/login` | 管理员登录 | 否 |
| 4 | POST | `/api/auth/logout` | 退出登录 | 是 |

### 2.2 注册相关

| 序号 | 方法 | 端点 | 描述 | 认证 |
|------|------|------|------|------|
| 5 | POST | `/api/auth/register` | 用户注册 | 否 |
| 6 | POST | `/api/auth/merchant/register` | 商家注册 | 否 |
| 7 | POST | `/api/auth/admin/register` | 管理员注册 | 否 |

### 2.3 用户信息

| 序号 | 方法 | 端点 | 描述 | 认证 |
|------|------|------|------|------|
| 8 | GET | `/api/auth/userinfo` | 获取当前用户信息 | 是 |
| 9 | PUT | `/api/auth/userinfo` | 更新用户信息 | 是 |

### 2.4 密码管理

| 序号 | 方法 | 端点 | 描述 | 认证 |
|------|------|------|------|------|
| 10 | POST | `/api/auth/sendVerifyCode` | 发送验证码 | 否 |
| 11 | POST | `/api/auth/resetPassword` | 重置密码 | 否 |
| 12 | PUT | `/api/auth/password` | 修改密码 | 是 |

**模块小计**: 12 个端点

---

## 3. 用户模块 (User)

**基础路径**: `/api/user`  
**详细文档**: [user-api.md](./user-api.md)  
**认证要求**: 全部需要 JWT 认证

### 3.1 个人资料

| 序号 | 方法 | 端点 | 描述 |
|------|------|------|------|
| 1 | GET | `/api/user/profile` | 获取个人资料 |
| 2 | PUT | `/api/user/profile` | 更新个人资料 |

### 3.2 首页统计

| 序号 | 方法 | 端点 | 描述 |
|------|------|------|------|
| 3 | GET | `/api/user/home/stats` | 获取首页统计 |
| 4 | GET | `/api/user/home/activities` | 获取最近活动 |

### 3.3 宠物管理

| 序号 | 方法 | 端点 | 描述 |
|------|------|------|------|
| 5 | GET | `/api/user/pets` | 获取宠物列表 |
| 6 | POST | `/api/user/pets` | 添加宠物 |
| 7 | GET | `/api/user/pets/{id}` | 获取宠物详情 |
| 8 | PUT | `/api/user/pets/{id}` | 更新宠物 |
| 9 | DELETE | `/api/user/pets/{id}` | 删除宠物 |

### 3.4 预约管理

| 序号 | 方法 | 端点 | 描述 |
|------|------|------|------|
| 10 | GET | `/api/user/appointments` | 获取预约列表 |
| 11 | POST | `/api/user/appointments` | 创建预约 |
| 12 | GET | `/api/user/appointments/{id}` | 获取预约详情 |
| 13 | PUT | `/api/user/appointments/{id}/cancel` | 取消预约 |
| 14 | GET | `/api/user/appointments/stats` | 预约统计 |

### 3.5 订单管理

| 序号 | 方法 | 端点 | 描述 |
|------|------|------|------|
| 15 | GET | `/api/user/orders` | 获取订单列表 |
| 16 | POST | `/api/user/orders` | 创建订单 |
| 17 | GET | `/api/user/orders/{id}` | 获取订单详情 |
| 18 | POST | `/api/user/orders/preview` | 预览订单 |
| 19 | POST | `/api/user/orders/{id}/pay` | 支付订单 |
| 20 | GET | `/api/user/orders/{id}/pay/status` | 支付状态 |
| 21 | PUT | `/api/user/orders/{id}/cancel` | 取消订单 |
| 22 | POST | `/api/user/orders/{id}/refund` | 申请退款 |
| 23 | PUT | `/api/user/orders/{id}/confirm` | 确认收货 |
| 24 | DELETE | `/api/user/orders/{id}` | 删除订单 |
| 25 | PUT | `/api/user/orders/batch-cancel` | 批量取消 |
| 26 | DELETE | `/api/user/orders/batch-delete` | 批量删除 |

### 3.6 地址管理

| 序号 | 方法 | 端点 | 描述 |
|------|------|------|------|
| 27 | GET | `/api/user/addresses` | 获取地址列表 |
| 28 | POST | `/api/user/addresses` | 添加地址 |
| 29 | PUT | `/api/user/addresses/{id}` | 更新地址 |
| 30 | DELETE | `/api/user/addresses/{id}` | 删除地址 |
| 31 | PUT | `/api/user/addresses/{id}/default` | 设为默认地址 |

### 3.7 评价管理

| 序号 | 方法 | 端点 | 描述 |
|------|------|------|------|
| 32 | GET | `/api/user/reviews` | 获取评价列表 |
| 33 | POST | `/api/user/reviews` | 添加评价 |
| 34 | PUT | `/api/user/reviews/{id}` | 更新评价 |
| 35 | DELETE | `/api/user/reviews/{id}` | 删除评价 |

### 3.8 收藏管理

| 序号 | 方法 | 端点 | 描述 |
|------|------|------|------|
| 36 | GET | `/api/user/favorites` | 获取收藏商家列表 |
| 37 | POST | `/api/user/favorites` | 收藏商家 |
| 38 | DELETE | `/api/user/favorites/{id}` | 取消收藏商家 |
| 39 | GET | `/api/user/favorites/services` | 获取收藏服务列表 |
| 40 | POST | `/api/user/favorites/services` | 收藏服务 |
| 41 | DELETE | `/api/user/favorites/services/{id}` | 取消收藏服务 |
| 42 | POST | `/api/user/favorites/products` | 收藏商品 |
| 43 | DELETE | `/api/user/favorites/products/{id}` | 取消收藏商品 |
| 44 | GET | `/api/user/favorites/products/{id}/check` | 检查商品收藏状态 |

### 3.9 通知管理

| 序号 | 方法 | 端点 | 描述 |
|------|------|------|------|
| 45 | GET | `/api/user/notifications` | 获取通知列表 |
| 46 | PUT | `/api/user/notifications/{id}/read` | 标记已读 |
| 47 | PUT | `/api/user/notifications/read-all` | 全部标记已读 |
| 48 | PUT | `/api/user/notifications/batch-read` | 批量标记已读 |
| 49 | DELETE | `/api/user/notifications/{id}` | 删除通知 |
| 50 | DELETE | `/api/user/notifications/batch` | 批量删除通知 |
| 51 | GET | `/api/user/notifications/unread-count` | 获取未读数量 |

### 3.10 购物车

| 序号 | 方法 | 端点 | 描述 |
|------|------|------|------|
| 52 | GET | `/api/user/cart` | 获取购物车 |
| 53 | POST | `/api/user/cart` | 添加到购物车 |
| 54 | PUT | `/api/user/cart` | 更新购物车 |
| 55 | DELETE | `/api/user/cart/{id}` | 移除购物车项 |
| 56 | DELETE | `/api/user/cart/batch` | 批量移除 |

### 3.11 我的服务

| 序号 | 方法 | 端点 | 描述 |
|------|------|------|------|
| 57 | GET | `/api/user/services` | 获取已购买服务 |

### 3.12 搜索历史

| 序号 | 方法 | 端点 | 描述 |
|------|------|------|------|
| 58 | GET | `/api/user/search-history` | 获取搜索历史 |
| 59 | POST | `/api/user/search-history` | 保存搜索历史 |
| 60 | DELETE | `/api/user/search-history` | 清空搜索历史 |

### 3.13 其他

| 序号 | 方法 | 端点 | 描述 |
|------|------|------|------|
| 61 | GET | `/api/user/services/purchased` | 获取已购买服务列表 |
| 62 | GET | `/api/user/services/{id}` | 获取服务详情 |

**模块小计**: 62 个端点

---

## 4. 商家模块 (Merchant)

**基础路径**: `/api/merchant`  
**详细文档**: [merchant-api.md](./merchant-api.md)  
**认证要求**: 全部需要 JWT 认证 (merchant 角色)

### 4.1 商家资料

| 序号 | 方法 | 端点 | 描述 |
|------|------|------|------|
| 1 | GET | `/api/merchant/profile` | 获取商家资料 |
| 2 | GET | `/api/merchant/info` | 获取商家信息 |
| 3 | PUT | `/api/merchant/profile` | 更新商家资料 |

### 4.2 服务管理

| 序号 | 方法 | 端点 | 描述 |
|------|------|------|------|
| 4 | GET | `/api/merchant/services` | 获取服务列表 |
| 5 | POST | `/api/merchant/services` | 添加服务 |
| 6 | GET | `/api/merchant/services/{id}` | 获取服务详情 |
| 7 | PUT | `/api/merchant/services/{id}` | 更新服务 |
| 8 | DELETE | `/api/merchant/services/{id}` | 删除服务 |
| 9 | PUT | `/api/merchant/services/batch/status` | 批量更新服务状态 |
| 10 | DELETE | `/api/merchant/services/batch` | 批量删除服务 |

### 4.3 商品管理

| 序号 | 方法 | 端点 | 描述 |
|------|------|------|------|
| 11 | GET | `/api/merchant/products` | 获取商品列表 |
| 12 | POST | `/api/merchant/products` | 添加商品 |
| 13 | GET | `/api/merchant/products/{id}` | 获取商品详情 |
| 14 | PUT | `/api/merchant/products/{id}` | 更新商品 |
| 15 | DELETE | `/api/merchant/products/{id}` | 删除商品 |
| 16 | GET | `/api/merchant/products/paged` | 分页获取商品 |
| 17 | PUT | `/api/merchant/products/{id}/status` | 更新商品状态 |
| 18 | PUT | `/api/merchant/products/batch/status` | 批量更新商品状态 |
| 19 | DELETE | `/api/merchant/products/batch` | 批量删除商品 |

### 4.4 预约管理

| 序号 | 方法 | 端点 | 描述 |
|------|------|------|------|
| 20 | GET | `/api/merchant/appointments` | 获取预约列表 |
| 21 | PUT | `/api/merchant/appointments/{id}/status` | 更新预约状态 |
| 22 | GET | `/api/merchant/appointments/recent` | 获取最近预约 |
| 23 | GET | `/api/merchant/appointment-stats` | 获取预约统计 |
| 24 | GET | `/api/merchant/appointment-stats/export` | 导出预约统计 |

### 4.5 订单管理

| 序号 | 方法 | 端点 | 描述 |
|------|------|------|------|
| 25 | GET | `/api/merchant/orders` | 获取订单列表 |
| 26 | PUT | `/api/merchant/orders/{id}/status` | 更新订单状态 |
| 27 | GET | `/api/merchant/product-orders` | 获取商品订单 |
| 28 | PUT | `/api/merchant/product-orders/{id}/status` | 更新商品订单状态 |
| 29 | PUT | `/api/merchant/product-orders/{id}/logistics` | 更新物流信息 |

### 4.6 评价管理

| 序号 | 方法 | 端点 | 描述 |
|------|------|------|------|
| 30 | GET | `/api/merchant/reviews` | 获取评价列表 |
| 31 | GET | `/api/merchant/reviews/statistics` | 获取评价统计 |
| 32 | GET | `/api/merchant/reviews/{id}` | 获取评价详情 |
| 33 | PUT | `/api/merchant/reviews/{id}/reply` | 回复评价 |
| 34 | DELETE | `/api/merchant/reviews/{id}` | 删除评价 |
| 35 | GET | `/api/merchant/reviews/recent` | 获取最近评价 |

### 4.7 分类管理

| 序号 | 方法 | 端点 | 描述 |
|------|------|------|------|
| 36 | GET | `/api/merchant/categories` | 获取分类列表 |
| 37 | POST | `/api/merchant/categories` | 添加分类 |
| 38 | PUT | `/api/merchant/categories/{id}` | 更新分类 |
| 39 | DELETE | `/api/merchant/categories/{id}` | 删除分类 |
| 40 | PUT | `/api/merchant/categories/{id}/status` | 更新分类状态 |
| 41 | PUT | `/api/merchant/categories/batch/status` | 批量更新分类状态 |
| 42 | DELETE | `/api/merchant/categories/batch` | 批量删除分类 |

### 4.8 统计分析

| 序号 | 方法 | 端点 | 描述 |
|------|------|------|------|
| 43 | GET | `/api/merchant/dashboard` | 获取首页统计 |
| 44 | GET | `/api/merchant/revenue-stats` | 获取营收统计 |
| 45 | GET | `/api/merchant/revenue-stats/export` | 导出营收统计 |

### 4.9 店铺设置

| 序号 | 方法 | 端点 | 描述 |
|------|------|------|------|
| 46 | GET | `/api/merchant/settings` | 获取店铺设置 |
| 47 | PUT | `/api/merchant/settings` | 更新店铺设置 |
| 48 | POST | `/api/merchant/settings/toggle-status` | 切换营业状态 |

### 4.10 账号管理

| 序号 | 方法 | 端点 | 描述 |
|------|------|------|------|
| 49 | POST | `/api/merchant/change-password` | 修改密码 |
| 50 | POST | `/api/merchant/bind-phone` | 绑定手机号 |
| 51 | POST | `/api/merchant/bind-email` | 绑定邮箱 |
| 52 | POST | `/api/merchant/send-verify-code` | 发送验证码 |

**模块小计**: 52 个端点

---

## 5. 平台模块 (Admin)

**基础路径**: `/api/admin`  
**详细文档**: [admin-api.md](./admin-api.md)  
**认证要求**: 全部需要 JWT 认证 (admin 角色)

### 5.1 仪表盘

| 序号 | 方法 | 端点 | 描述 |
|------|------|------|------|
| 1 | GET | `/api/admin/dashboard` | 获取仪表盘统计 |
| 2 | GET | `/api/admin/dashboard/pending-merchants` | 获取待审核商家 |

### 5.2 用户管理

| 序号 | 方法 | 端点 | 描述 |
|------|------|------|------|
| 3 | GET | `/api/admin/users` | 获取用户列表 |
| 4 | DELETE | `/api/admin/users/{id}` | 删除用户 |
| 5 | PUT | `/api/admin/users/{id}/status` | 更新用户状态 |
| 6 | PUT | `/api/admin/users/batch/status` | 批量更新用户状态 |
| 7 | DELETE | `/api/admin/users/batch` | 批量删除用户 |
| 8 | GET | `/api/admin/users/recent` | 获取最近注册用户 |

### 5.3 商家管理

| 序号 | 方法 | 端点 | 描述 |
|------|------|------|------|
| 9 | GET | `/api/admin/merchants` | 获取商家列表 |
| 10 | GET | `/api/admin/merchants/{id}` | 获取商家详情 |
| 11 | PUT | `/api/admin/merchants/{id}/status` | 更新商家状态 |
| 12 | DELETE | `/api/admin/merchants/{id}` | 删除商家 |
| 13 | PUT | `/api/admin/merchants/batch/status` | 批量更新商家状态 |
| 14 | DELETE | `/api/admin/merchants/batch` | 批量删除商家 |
| 15 | GET | `/api/admin/merchants/pending` | 获取待审核商家 |
| 16 | PUT | `/api/admin/merchants/{id}/audit` | 审核商家 |

### 5.4 店铺审核

| 序号 | 方法 | 端点 | 描述 |
|------|------|------|------|
| 17 | GET | `/api/admin/shops/pending` | 获取待审核店铺 |
| 18 | PUT | `/api/admin/shops/{id}/audit` | 审核店铺 |

### 5.5 服务管理

| 序号 | 方法 | 端点 | 描述 |
|------|------|------|------|
| 19 | GET | `/api/admin/services` | 获取服务列表 |
| 20 | PUT | `/api/admin/services/{id}/status` | 更新服务状态 |
| 21 | DELETE | `/api/admin/services/{id}` | 删除服务 |
| 22 | PUT | `/api/admin/services/batch/status` | 批量更新服务状态 |
| 23 | DELETE | `/api/admin/services/batch` | 批量删除服务 |

### 5.6 商品管理

| 序号 | 方法 | 端点 | 描述 |
|------|------|------|------|
| 24 | GET | `/api/admin/products` | 获取商品列表 |
| 25 | GET | `/api/admin/products/{id}` | 获取商品详情 |
| 26 | PUT | `/api/admin/products/{id}` | 更新商品 |
| 27 | PUT | `/api/admin/products/{id}/status` | 更新商品状态 |
| 28 | DELETE | `/api/admin/products/{id}` | 删除商品 |
| 29 | PUT | `/api/admin/products/batch/status` | 批量更新商品状态 |
| 30 | DELETE | `/api/admin/products/batch` | 批量删除商品 |

### 5.7 评价管理

| 序号 | 方法 | 端点 | 描述 |
|------|------|------|------|
| 31 | GET | `/api/admin/reviews` | 获取评价列表 |
| 32 | GET | `/api/admin/reviews/pending` | 获取待审核评价 |
| 33 | PUT | `/api/admin/reviews/{id}/audit` | 审核评价 |
| 34 | PUT | `/api/admin/reviews/{id}/approve` | 批准评价 |
| 35 | PUT | `/api/admin/reviews/{id}/violation` | 标记评价违规 |
| 36 | DELETE | `/api/admin/reviews/{id}` | 删除评价 |
| 37 | PUT | `/api/admin/reviews/batch/status` | 批量更新评价状态 |
| 38 | DELETE | `/api/admin/reviews/batch` | 批量删除评价 |

### 5.8 公告管理

| 序号 | 方法 | 端点 | 描述 |
|------|------|------|------|
| 39 | GET | `/api/admin/announcements` | 获取公告列表 |
| 40 | POST | `/api/admin/announcements` | 创建公告 |
| 41 | PUT | `/api/admin/announcements/{id}` | 更新公告 |
| 42 | DELETE | `/api/admin/announcements/{id}` | 删除公告 |
| 43 | PUT | `/api/admin/announcements/{id}/publish` | 发布公告 |
| 44 | PUT | `/api/admin/announcements/{id}/unpublish` | 下架公告 |
| 45 | PUT | `/api/admin/announcements/batch/publish` | 批量发布公告 |
| 46 | PUT | `/api/admin/announcements/batch/unpublish` | 批量下架公告 |
| 47 | DELETE | `/api/admin/announcements/batch` | 批量删除公告 |

### 5.9 系统设置

| 序号 | 方法 | 端点 | 描述 |
|------|------|------|------|
| 48 | GET | `/api/admin/system/config` | 获取系统配置 |
| 49 | PUT | `/api/admin/system/config` | 更新系统配置 |
| 50 | GET | `/api/admin/system/settings` | 获取系统设置 |
| 51 | PUT | `/api/admin/system/settings` | 更新系统设置 |
| 52 | GET | `/api/admin/system/settings/email` | 获取邮件设置 |
| 53 | GET | `/api/admin/system/settings/sms` | 获取短信设置 |
| 54 | GET | `/api/admin/system/settings/payment` | 获取支付设置 |
| 55 | GET | `/api/admin/system/settings/upload` | 获取上传设置 |

### 5.10 活动管理

| 序号 | 方法 | 端点 | 描述 |
|------|------|------|------|
| 56 | GET | `/api/admin/activities` | 获取活动列表 |
| 57 | POST | `/api/admin/activities` | 创建活动 |
| 58 | PUT | `/api/admin/activities/{id}` | 更新活动 |
| 59 | DELETE | `/api/admin/activities/{id}` | 删除活动 |
| 60 | PUT | `/api/admin/activities/{id}/status` | 更新活动状态 |

### 5.11 任务管理

| 序号 | 方法 | 端点 | 描述 |
|------|------|------|------|
| 61 | GET | `/api/admin/tasks` | 获取任务列表 |
| 62 | POST | `/api/admin/tasks` | 创建任务 |
| 63 | PUT | `/api/admin/tasks/{id}` | 更新任务 |
| 64 | DELETE | `/api/admin/tasks/{id}` | 删除任务 |
| 65 | POST | `/api/admin/tasks/{id}/execute` | 执行任务 |

**模块小计**: 65 个端点

---

## 6. 公共模块 (Public)

**基础路径**: `/api/public`, `/api/services`, `/api/products`, `/api/merchants`, `/api/announcements`  
**详细文档**: [public-api.md](./public-api.md)  
**认证要求**: 全部公开访问

### 6.1 服务查询

| 序号 | 方法 | 端点 | 描述 |
|------|------|------|------|
| 1 | GET | `/api/public/services` | 获取所有服务 |
| 2 | GET | `/api/public/services/{id}` | 获取服务详情 |
| 3 | GET | `/api/services` | 获取服务列表 |
| 4 | GET | `/api/services/{id}` | 获取服务详情 |
| 5 | GET | `/api/services/search` | 搜索服务 |
| 6 | GET | `/api/services/recommended` | 获取推荐服务 |

### 6.2 商品查询

| 序号 | 方法 | 端点 | 描述 |
|------|------|------|------|
| 7 | GET | `/api/products` | 获取商品列表 |
| 8 | GET | `/api/products/{id}` | 获取商品详情 |
| 9 | GET | `/api/products/search` | 搜索商品 |
| 10 | GET | `/api/products/{id}/reviews` | 获取商品评价 |

### 6.3 商家查询

| 序号 | 方法 | 端点 | 描述 |
|------|------|------|------|
| 11 | GET | `/api/public/merchants` | 获取所有商家 |
| 12 | GET | `/api/public/merchants/{id}` | 获取商家详情 |
| 13 | GET | `/api/merchants` | 获取商家列表 |
| 14 | GET | `/api/merchants/search` | 搜索商家 |
| 15 | GET | `/api/merchant/{id}` | 获取商家详情 |
| 16 | GET | `/api/merchant/{id}/services` | 获取商家服务 |
| 17 | GET | `/api/merchant/{id}/products` | 获取商家商品 |
| 18 | GET | `/api/merchant/{id}/reviews` | 获取商家评价 |
| 19 | GET | `/api/merchant/{id}/available-slots` | 获取可用预约时段 |

### 6.4 公告查询

| 序号 | 方法 | 端点 | 描述 |
|------|------|------|------|
| 20 | GET | `/api/announcements` | 获取公告列表 |
| 21 | GET | `/api/announcements/{id}` | 获取公告详情 |

**模块小计**: 21 个端点

---

## 7. 搜索模块 (Search)

**基础路径**: `/api/search`, `/api/user/search-history`  
**详细文档**: [search-api.md](./search-api.md)

### 7.1 搜索功能

| 序号 | 方法 | 端点 | 描述 | 认证 |
|------|------|------|------|------|
| 1 | GET | `/api/search/suggestions` | 获取搜索建议 | 否 |
| 2 | GET | `/api/search/hot-keywords` | 获取热门搜索词 | 否 |

### 7.2 搜索历史

| 序号 | 方法 | 端点 | 描述 | 认证 |
|------|------|------|------|------|
| 3 | GET | `/api/user/search-history` | 获取搜索历史 | 是 |
| 4 | POST | `/api/user/search-history` | 保存搜索历史 | 是 |
| 5 | DELETE | `/api/user/search-history` | 清空搜索历史 | 是 |

**模块小计**: 5 个端点

---

## 8. 快速参考

### 8.1 常用端点速查

#### 认证相关

| 操作 | 端点 | 方法 |
|------|------|------|
| 用户登录 | `/api/auth/login` | POST |
| 用户注册 | `/api/auth/register` | POST |
| 获取用户信息 | `/api/auth/userinfo` | GET |

#### 用户核心功能

| 操作 | 端点 | 方法 |
|------|------|------|
| 获取个人资料 | `/api/user/profile` | GET |
| 获取宠物列表 | `/api/user/pets` | GET |
| 创建预约 | `/api/user/appointments` | POST |
| 创建订单 | `/api/user/orders` | POST |
| 获取购物车 | `/api/user/cart` | GET |

#### 商家核心功能

| 操作 | 端点 | 方法 |
|------|------|------|
| 获取商家资料 | `/api/merchant/profile` | GET |
| 获取服务列表 | `/api/merchant/services` | GET |
| 获取商品列表 | `/api/merchant/products` | GET |
| 获取预约列表 | `/api/merchant/appointments` | GET |
| 获取订单列表 | `/api/merchant/orders` | GET |
| 获取仪表盘统计 | `/api/merchant/dashboard` | GET |

#### 平台管理功能

| 操作 | 端点 | 方法 |
|------|------|------|
| 获取仪表盘 | `/api/admin/dashboard` | GET |
| 获取用户列表 | `/api/admin/users` | GET |
| 获取商家列表 | `/api/admin/merchants` | GET |
| 审核商家 | `/api/admin/merchants/{id}/audit` | PUT |
| 发布公告 | `/api/admin/announcements/{id}/publish` | PUT |

#### 公共查询

| 操作 | 端点 | 方法 |
|------|------|------|
| 获取服务列表 | `/api/services` | GET |
| 获取商品列表 | `/api/products` | GET |
| 获取商家列表 | `/api/merchants` | GET |
| 获取公告列表 | `/api/announcements` | GET |

### 8.2 认证端点列表

需要 JWT Token 的端点：

```
# 认证模块 (4个)
POST /api/auth/logout
GET  /api/auth/userinfo
PUT  /api/auth/userinfo
PUT  /api/auth/password

# 用户模块 (62个)
/api/user/*

# 商家模块 (52个)
/api/merchant/*

# 平台模块 (65个)
/api/admin/*

# 搜索历史 (3个)
GET    /api/user/search-history
POST   /api/user/search-history
DELETE /api/user/search-history
```

**总计**: 186 个需要认证的端点

### 8.3 公共端点列表

无需认证的端点：

```
# 认证模块 (8个)
POST /api/auth/login
POST /api/auth/register
POST /api/auth/merchant/login
POST /api/auth/merchant/register
POST /api/auth/admin/login
POST /api/auth/admin/register
POST /api/auth/sendVerifyCode
POST /api/auth/resetPassword

# 公共模块 (21个)
/api/public/*
/api/services/*
/api/products/*
/api/merchants/*
/api/merchant/{id}/*
/api/announcements/*

# 搜索模块 (2个)
GET /api/search/suggestions
GET /api/search/hot-keywords
```

**总计**: 31 个公开端点

### 8.4 批量操作端点

支持批量操作的端点：

| 端点 | 方法 | 描述 |
|------|------|------|
| `/api/user/orders/batch-cancel` | PUT | 批量取消订单 |
| `/api/user/orders/batch-delete` | DELETE | 批量删除订单 |
| `/api/user/notifications/batch-read` | PUT | 批量标记通知已读 |
| `/api/user/notifications/batch` | DELETE | 批量删除通知 |
| `/api/user/cart/batch` | DELETE | 批量移除购物车 |
| `/api/merchant/services/batch/status` | PUT | 批量更新服务状态 |
| `/api/merchant/services/batch` | DELETE | 批量删除服务 |
| `/api/merchant/products/batch/status` | PUT | 批量更新商品状态 |
| `/api/merchant/products/batch` | DELETE | 批量删除商品 |
| `/api/merchant/categories/batch/status` | PUT | 批量更新分类状态 |
| `/api/merchant/categories/batch` | DELETE | 批量删除分类 |
| `/api/admin/users/batch/status` | PUT | 批量更新用户状态 |
| `/api/admin/users/batch` | DELETE | 批量删除用户 |
| `/api/admin/merchants/batch/status` | PUT | 批量更新商家状态 |
| `/api/admin/merchants/batch` | DELETE | 批量删除商家 |
| `/api/admin/services/batch/status` | PUT | 批量更新服务状态 |
| `/api/admin/services/batch` | DELETE | 批量删除服务 |
| `/api/admin/products/batch/status` | PUT | 批量更新商品状态 |
| `/api/admin/products/batch` | DELETE | 批量删除商品 |
| `/api/admin/reviews/batch/status` | PUT | 批量更新评价状态 |
| `/api/admin/reviews/batch` | DELETE | 批量删除评价 |
| `/api/admin/announcements/batch/publish` | PUT | 批量发布公告 |
| `/api/admin/announcements/batch/unpublish` | PUT | 批量下架公告 |
| `/api/admin/announcements/batch` | DELETE | 批量删除公告 |

---

## 版本信息

- **文档版本**: 1.0.0
- **最后更新**: 2026-04-25
- **API 版本**: v1
- **总计端点**: 215 个
