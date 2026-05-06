-- =====================================================
-- 内容社区相关数据库表迁移脚本
-- 版本：V20260427_09
-- 创建时间：2026-04-27
-- 描述：创建知识库文章、UGC内容、KOL协作三张表
-- =====================================================

SET NAMES utf8mb4;
SET CHARACTER SET utf8mb4;

-- =====================================================
-- 1. knowledge_article (知识库文章表)
-- =====================================================
CREATE TABLE IF NOT EXISTS knowledge_article (
  id BIGINT PRIMARY KEY AUTO_INCREMENT COMMENT '主键ID',
  title VARCHAR(255) NOT NULL COMMENT '文章标题',
  category VARCHAR(100) NOT NULL COMMENT '文章分类',
  content TEXT NOT NULL COMMENT '文章内容',
  author_id BIGINT NOT NULL COMMENT '作者ID',
  tags JSON COMMENT '标签列表(JSON数组格式)',
  view_count INT DEFAULT 0 COMMENT '浏览次数',
  like_count INT DEFAULT 0 COMMENT '点赞次数',
  status ENUM('draft', 'pending', 'published', 'rejected', 'offline') DEFAULT 'draft' COMMENT '文章状态',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  INDEX idx_category (category),
  INDEX idx_author_id (author_id),
  INDEX idx_status (status),
  INDEX idx_view_count (view_count),
  INDEX idx_like_count (like_count),
  INDEX idx_created_at (created_at),
  FULLTEXT INDEX ft_title_content (title, content),
  FOREIGN KEY (author_id) REFERENCES user(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='知识库文章表';

-- =====================================================
-- 2. ugc_content (UGC内容表)
-- =====================================================
CREATE TABLE IF NOT EXISTS ugc_content (
  id BIGINT PRIMARY KEY AUTO_INCREMENT COMMENT '主键ID',
  user_id BIGINT NOT NULL COMMENT '用户ID',
  content_type ENUM('post', 'video', 'image', 'article') NOT NULL COMMENT '内容类型',
  title VARCHAR(255) COMMENT '内容标题',
  content TEXT COMMENT '内容正文',
  media_urls JSON COMMENT '媒体资源URL列表(JSON数组格式)',
  like_count INT DEFAULT 0 COMMENT '点赞次数',
  comment_count INT DEFAULT 0 COMMENT '评论次数',
  share_count INT DEFAULT 0 COMMENT '分享次数',
  status ENUM('draft', 'pending', 'published', 'rejected', 'deleted', 'hidden') DEFAULT 'draft' COMMENT '内容状态',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  INDEX idx_user_id (user_id),
  INDEX idx_content_type (content_type),
  INDEX idx_status (status),
  INDEX idx_like_count (like_count),
  INDEX idx_comment_count (comment_count),
  INDEX idx_share_count (share_count),
  INDEX idx_created_at (created_at),
  FULLTEXT INDEX ft_title_content (title, content),
  FOREIGN KEY (user_id) REFERENCES user(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='UGC内容表';

-- =====================================================
-- 3. kol_collaboration (KOL协作表)
-- =====================================================
CREATE TABLE IF NOT EXISTS kol_collaboration (
  id BIGINT PRIMARY KEY AUTO_INCREMENT COMMENT '主键ID',
  kol_name VARCHAR(100) NOT NULL COMMENT 'KOL名称',
  kol_platform VARCHAR(50) NOT NULL COMMENT 'KOL所在平台(如:抖音、小红书、微博等)',
  follower_count INT DEFAULT 0 COMMENT '粉丝数量',
  collaboration_type ENUM('promotion', 'endorsement', 'content_creation', 'live_stream', 'event') NOT NULL COMMENT '协作类型',
  product_id BIGINT COMMENT '关联商品ID',
  commission_rate DECIMAL(5,2) DEFAULT 0.00 COMMENT '佣金比例(百分比)',
  promotion_start TIMESTAMP NULL COMMENT '推广开始时间',
  promotion_end TIMESTAMP NULL COMMENT '推广结束时间',
  status ENUM('pending', 'negotiating', 'confirmed', 'in_progress', 'completed', 'cancelled') DEFAULT 'pending' COMMENT '协作状态',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  INDEX idx_kol_name (kol_name),
  INDEX idx_kol_platform (kol_platform),
  INDEX idx_collaboration_type (collaboration_type),
  INDEX idx_product_id (product_id),
  INDEX idx_status (status),
  INDEX idx_promotion_start (promotion_start),
  INDEX idx_promotion_end (promotion_end),
  INDEX idx_created_at (created_at),
  FOREIGN KEY (product_id) REFERENCES product(id) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='KOL协作表';

-- =====================================================
-- 迁移完成提示
-- =====================================================
SELECT '========================================' AS '';
SELECT '内容社区相关表迁移完成！' AS '状态';
SELECT '========================================' AS '';
SELECT '已创建表：' AS '提示';
SELECT '1. knowledge_article - 知识库文章表' AS '表名';
SELECT '2. ugc_content - UGC内容表' AS '表名';
SELECT '3. kol_collaboration - KOL协作表' AS '表名';
SELECT '========================================' AS '';
