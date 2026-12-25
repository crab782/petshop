-- BI 性能优化索引
-- 为常用查询添加索引以提高查询性能

-- 用户表索引
CREATE INDEX IF NOT EXISTS idx_user_created_at ON user(created_at);
CREATE INDEX IF NOT EXISTS idx_user_status ON user(status);
CREATE INDEX IF NOT EXISTS idx_user_email ON user(email);

-- 商家表索引
CREATE INDEX IF NOT EXISTS idx_merchant_status ON merchant(status);
CREATE INDEX IF NOT EXISTS idx_merchant_created_at ON merchant(created_at);

-- 预约表索引
CREATE INDEX IF NOT EXISTS idx_appointment_user_id ON appointment(user_id);
CREATE INDEX IF NOT EXISTS idx_appointment_merchant_id ON appointment(merchant_id);
CREATE INDEX IF NOT EXISTS idx_appointment_service_id ON appointment(service_id);
CREATE INDEX IF NOT EXISTS idx_appointment_status ON appointment(status);
CREATE INDEX IF NOT EXISTS idx_appointment_created_at ON appointment(created_at);
CREATE INDEX IF NOT EXISTS idx_appointment_time ON appointment(appointment_time);
CREATE INDEX IF NOT EXISTS idx_appointment_date_status ON appointment(created_at, status);
CREATE INDEX IF NOT EXISTS idx_appointment_merchant_status ON appointment(merchant_id, status);
CREATE INDEX IF NOT EXISTS idx_appointment_user_status ON appointment(user_id, status);

-- 商品订单表索引
CREATE INDEX IF NOT EXISTS idx_product_order_user_id ON product_order(user_id);
CREATE INDEX IF NOT EXISTS idx_product_order_merchant_id ON product_order(merchant_id);
CREATE INDEX IF NOT EXISTS idx_product_order_status ON product_order(status);
CREATE INDEX IF NOT EXISTS idx_product_order_created_at ON product_order(created_at);
CREATE INDEX IF NOT EXISTS idx_product_order_date_status ON product_order(created_at, status);
CREATE INDEX IF NOT EXISTS idx_product_order_merchant_status ON product_order(merchant_id, status);

-- 商品订单明细表索引
CREATE INDEX IF NOT EXISTS idx_product_order_item_order_id ON product_order_item(order_id);
CREATE INDEX IF NOT EXISTS idx_product_order_item_product_id ON product_order_item(product_id);

-- 商品表索引
CREATE INDEX IF NOT EXISTS idx_product_merchant_id ON product(merchant_id);
CREATE INDEX IF NOT EXISTS idx_product_status ON product(status);
CREATE INDEX IF NOT EXISTS idx_product_created_at ON product(created_at);
CREATE INDEX IF NOT EXISTS idx_product_name ON product(name);

-- 服务表索引
CREATE INDEX IF NOT EXISTS idx_service_merchant_id ON service(merchant_id);
CREATE INDEX IF NOT EXISTS idx_service_status ON service(status);
CREATE INDEX IF NOT EXISTS idx_service_created_at ON service(created_at);

-- 评价表索引
CREATE INDEX IF NOT EXISTS idx_review_user_id ON review(user_id);
CREATE INDEX IF NOT EXISTS idx_review_merchant_id ON review(merchant_id);
CREATE INDEX IF NOT EXISTS idx_review_service_id ON review(service_id);
CREATE INDEX IF NOT EXISTS idx_review_appointment_id ON review(appointment_id);
CREATE INDEX IF NOT EXISTS idx_review_created_at ON review(created_at);
CREATE INDEX IF NOT EXISTS idx_review_rating ON review(rating);
CREATE INDEX IF NOT EXISTS idx_review_date_rating ON review(created_at, rating);

-- 宠物表索引
CREATE INDEX IF NOT EXISTS idx_pet_user_id ON pet(user_id);
CREATE INDEX IF NOT EXISTS idx_pet_type ON pet(type);

-- 收藏表索引
CREATE INDEX IF NOT EXISTS idx_favorite_user_id ON favorite(user_id);
CREATE INDEX IF NOT EXISTS idx_favorite_merchant_id ON favorite(merchant_id);

-- 地址表索引
CREATE INDEX IF NOT EXISTS idx_address_user_id ON address(user_id);

-- BI 聚合表索引（已在建表语句中创建）
-- bi_daily_stats: idx_date_range
-- bi_monthly_stats: idx_year_month
-- bi_merchant_daily_stats: idx_merchant_date, idx_stat_date
-- bi_service_daily_stats: idx_service_date, idx_merchant_date, idx_stat_date
-- bi_product_daily_stats: idx_product_date, idx_merchant_date, idx_stat_date
-- bi_user_behavior_stats: idx_date_hour
