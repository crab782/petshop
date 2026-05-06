-- BI 聚合表 - 每日统计
CREATE TABLE IF NOT EXISTS bi_daily_stats (
    id INT PRIMARY KEY AUTO_INCREMENT,
    stat_date DATE NOT NULL,
    total_users INT DEFAULT 0,
    new_users INT DEFAULT 0,
    total_merchants INT DEFAULT 0,
    new_merchants INT DEFAULT 0,
    total_appointments INT DEFAULT 0,
    completed_appointments INT DEFAULT 0,
    cancelled_appointments INT DEFAULT 0,
    total_product_orders INT DEFAULT 0,
    completed_product_orders INT DEFAULT 0,
    cancelled_product_orders INT DEFAULT 0,
    total_revenue DECIMAL(15,2) DEFAULT 0.00,
    appointment_revenue DECIMAL(15,2) DEFAULT 0.00,
    product_revenue DECIMAL(15,2) DEFAULT 0.00,
    average_rating DECIMAL(3,2) DEFAULT 0.00,
    total_reviews INT DEFAULT 0,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    UNIQUE KEY uk_stat_date (stat_date),
    KEY idx_date_range (stat_date)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='BI 每日统计表';

-- BI 聚合表 - 每月统计
CREATE TABLE IF NOT EXISTS bi_monthly_stats (
    id INT PRIMARY KEY AUTO_INCREMENT,
    stat_year INT NOT NULL,
    stat_month INT NOT NULL,
    total_users INT DEFAULT 0,
    new_users INT DEFAULT 0,
    total_merchants INT DEFAULT 0,
    new_merchants INT DEFAULT 0,
    total_appointments INT DEFAULT 0,
    completed_appointments INT DEFAULT 0,
    cancelled_appointments INT DEFAULT 0,
    total_product_orders INT DEFAULT 0,
    completed_product_orders INT DEFAULT 0,
    cancelled_product_orders INT DEFAULT 0,
    total_revenue DECIMAL(15,2) DEFAULT 0.00,
    appointment_revenue DECIMAL(15,2) DEFAULT 0.00,
    product_revenue DECIMAL(15,2) DEFAULT 0.00,
    average_rating DECIMAL(3,2) DEFAULT 0.00,
    total_reviews INT DEFAULT 0,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    UNIQUE KEY uk_stat_year_month (stat_year, stat_month),
    KEY idx_year_month (stat_year, stat_month)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='BI 每月统计表';

-- BI 聚合表 - 商家每日统计
CREATE TABLE IF NOT EXISTS bi_merchant_daily_stats (
    id INT PRIMARY KEY AUTO_INCREMENT,
    merchant_id INT NOT NULL,
    stat_date DATE NOT NULL,
    total_appointments INT DEFAULT 0,
    completed_appointments INT DEFAULT 0,
    total_revenue DECIMAL(15,2) DEFAULT 0.00,
    total_product_orders INT DEFAULT 0,
    product_revenue DECIMAL(15,2) DEFAULT 0.00,
    total_reviews INT DEFAULT 0,
    average_rating DECIMAL(3,2) DEFAULT 0.00,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    UNIQUE KEY uk_merchant_date (merchant_id, stat_date),
    KEY idx_merchant_date (merchant_id, stat_date),
    KEY idx_stat_date (stat_date)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='BI 商家每日统计表';

-- BI 聚合表 - 服务每日统计
CREATE TABLE IF NOT EXISTS bi_service_daily_stats (
    id INT PRIMARY KEY AUTO_INCREMENT,
    service_id INT NOT NULL,
    merchant_id INT NOT NULL,
    stat_date DATE NOT NULL,
    total_bookings INT DEFAULT 0,
    completed_bookings INT DEFAULT 0,
    total_revenue DECIMAL(15,2) DEFAULT 0.00,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    UNIQUE KEY uk_service_date (service_id, stat_date),
    KEY idx_service_date (service_id, stat_date),
    KEY idx_merchant_date (merchant_id, stat_date),
    KEY idx_stat_date (stat_date)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='BI 服务每日统计表';

-- BI 聚合表 - 商品每日统计
CREATE TABLE IF NOT EXISTS bi_product_daily_stats (
    id INT PRIMARY KEY AUTO_INCREMENT,
    product_id INT NOT NULL,
    merchant_id INT NOT NULL,
    stat_date DATE NOT NULL,
    total_sales INT DEFAULT 0,
    total_revenue DECIMAL(15,2) DEFAULT 0.00,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    UNIQUE KEY uk_product_date (product_id, stat_date),
    KEY idx_product_date (product_id, stat_date),
    KEY idx_merchant_date (merchant_id, stat_date),
    KEY idx_stat_date (stat_date)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='BI 商品每日统计表';

-- BI 聚合表 - 用户行为统计
CREATE TABLE IF NOT EXISTS bi_user_behavior_stats (
    id INT PRIMARY KEY AUTO_INCREMENT,
    stat_date DATE NOT NULL,
    hour INT NOT NULL,
    active_users INT DEFAULT 0,
    new_appointments INT DEFAULT 0,
    new_orders INT DEFAULT 0,
    page_views INT DEFAULT 0,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    UNIQUE KEY uk_date_hour (stat_date, hour),
    KEY idx_date_hour (stat_date, hour)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='BI 用户行为统计表';
