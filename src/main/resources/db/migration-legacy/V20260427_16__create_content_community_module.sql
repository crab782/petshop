-- =====================================================
-- 内容与社区系统数据库迁移脚本
-- 创建时间：2026-04-27
-- 描述：创建 7 张内容与社区相关表
-- =====================================================

SET NAMES utf8mb4;
SET CHARACTER SET utf8mb4;

-- 1. knowledge_category (知识库分类表)
CREATE TABLE IF NOT EXISTS knowledge_category (
  id INT PRIMARY KEY AUTO_INCREMENT COMMENT '主键 ID',
  name VARCHAR(100) NOT NULL COMMENT '分类名称',
  parent_id INT DEFAULT NULL COMMENT '父分类 ID',
  icon VARCHAR(255) COMMENT '分类图标',
  description TEXT COMMENT '分类描述',
  sort_order INT DEFAULT 0 COMMENT '排序序号',
  status ENUM('active', 'inactive') DEFAULT 'active' COMMENT '状态',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  INDEX idx_parent_id (parent_id),
  INDEX idx_status (status),
  INDEX idx_sort_order (sort_order),
  FOREIGN KEY (parent_id) REFERENCES knowledge_category(id) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='知识库分类表';

-- 2. pet_knowledge (宠物知识库表)
CREATE TABLE IF NOT EXISTS pet_knowledge (
  id INT PRIMARY KEY AUTO_INCREMENT COMMENT '主键 ID',
  category_id INT NOT NULL COMMENT '分类 ID',
  title VARCHAR(255) NOT NULL COMMENT '知识标题',
  content TEXT NOT NULL COMMENT '知识内容',
  cover_image VARCHAR(255) COMMENT '封面图片',
  author_type ENUM('platform', 'merchant', 'kol', 'user') DEFAULT 'platform' COMMENT '作者类型',
  author_id INT COMMENT '作者 ID',
  author_name VARCHAR(100) COMMENT '作者名称',
  tags JSON COMMENT '标签列表',
  view_count INT DEFAULT 0 COMMENT '浏览次数',
  like_count INT DEFAULT 0 COMMENT '点赞次数',
  collect_count INT DEFAULT 0 COMMENT '收藏次数',
  share_count INT DEFAULT 0 COMMENT '分享次数',
  comment_count INT DEFAULT 0 COMMENT '评论次数',
  status ENUM('draft', 'pending', 'published', 'rejected', 'offline') DEFAULT 'draft' COMMENT '状态',
  publish_at TIMESTAMP NULL COMMENT '发布时间',
  is_top BOOLEAN DEFAULT FALSE COMMENT '是否置顶',
  is_recommend BOOLEAN DEFAULT FALSE COMMENT '是否推荐',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  INDEX idx_category_id (category_id),
  INDEX idx_author_type (author_type),
  INDEX idx_author_id (author_id),
  INDEX idx_status (status),
  INDEX idx_publish_at (publish_at),
  INDEX idx_is_top (is_top),
  INDEX idx_is_recommend (is_recommend),
  INDEX idx_view_count (view_count),
  INDEX idx_like_count (like_count),
  FULLTEXT INDEX ft_title_content (title, content),
  FOREIGN KEY (category_id) REFERENCES knowledge_category(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='宠物知识库表';

-- 3. ugc_content (UGC内容表)
CREATE TABLE IF NOT EXISTS ugc_content (
  id INT PRIMARY KEY AUTO_INCREMENT COMMENT '主键 ID',
  user_id INT NOT NULL COMMENT '用户 ID',
  content_type ENUM('post', 'video', 'image', 'article') NOT NULL COMMENT '内容类型',
  title VARCHAR(255) COMMENT '内容标题',
  content TEXT COMMENT '内容正文',
  media_urls JSON COMMENT '媒体资源 URL 列表',
  cover_image VARCHAR(255) COMMENT '封面图片',
  pet_ids JSON COMMENT '关联宠物 ID 列表',
  tags JSON COMMENT '标签列表',
  topic_id INT COMMENT '话题 ID',
  location VARCHAR(255) COMMENT '发布位置',
  view_count INT DEFAULT 0 COMMENT '浏览次数',
  like_count INT DEFAULT 0 COMMENT '点赞次数',
  comment_count INT DEFAULT 0 COMMENT '评论次数',
  share_count INT DEFAULT 0 COMMENT '分享次数',
  collect_count INT DEFAULT 0 COMMENT '收藏次数',
  status ENUM('draft', 'pending', 'published', 'rejected', 'deleted', 'hidden') DEFAULT 'draft' COMMENT '状态',
  reject_reason TEXT COMMENT '拒绝原因',
  publish_at TIMESTAMP NULL COMMENT '发布时间',
  is_top BOOLEAN DEFAULT FALSE COMMENT '是否置顶',
  is_hot BOOLEAN DEFAULT FALSE COMMENT '是否热门',
  is_recommend BOOLEAN DEFAULT FALSE COMMENT '是否推荐',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  INDEX idx_user_id (user_id),
  INDEX idx_content_type (content_type),
  INDEX idx_topic_id (topic_id),
  INDEX idx_status (status),
  INDEX idx_publish_at (publish_at),
  INDEX idx_is_top (is_top),
  INDEX idx_is_hot (is_hot),
  INDEX idx_is_recommend (is_recommend),
  INDEX idx_view_count (view_count),
  INDEX idx_like_count (like_count),
  INDEX idx_created_at (created_at),
  FULLTEXT INDEX ft_title_content (title, content),
  FOREIGN KEY (user_id) REFERENCES user(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='UGC内容表';

-- 4. ugc_comment (UGC评论表)
CREATE TABLE IF NOT EXISTS ugc_comment (
  id INT PRIMARY KEY AUTO_INCREMENT COMMENT '主键 ID',
  content_id INT NOT NULL COMMENT 'UGC内容 ID',
  user_id INT NOT NULL COMMENT '评论用户 ID',
  parent_id INT DEFAULT NULL COMMENT '父评论 ID（用于回复评论）',
  reply_to_user_id INT COMMENT '回复的用户 ID',
  content TEXT NOT NULL COMMENT '评论内容',
  like_count INT DEFAULT 0 COMMENT '点赞次数',
  status ENUM('normal', 'hidden', 'deleted') DEFAULT 'normal' COMMENT '状态',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  INDEX idx_content_id (content_id),
  INDEX idx_user_id (user_id),
  INDEX idx_parent_id (parent_id),
  INDEX idx_reply_to_user_id (reply_to_user_id),
  INDEX idx_status (status),
  INDEX idx_created_at (created_at),
  FOREIGN KEY (content_id) REFERENCES ugc_content(id) ON DELETE CASCADE,
  FOREIGN KEY (user_id) REFERENCES user(id) ON DELETE CASCADE,
  FOREIGN KEY (parent_id) REFERENCES ugc_comment(id) ON DELETE CASCADE,
  FOREIGN KEY (reply_to_user_id) REFERENCES user(id) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='UGC评论表';

-- 5. ugc_like (UGC点赞表)
CREATE TABLE IF NOT EXISTS ugc_like (
  id INT PRIMARY KEY AUTO_INCREMENT COMMENT '主键 ID',
  user_id INT NOT NULL COMMENT '用户 ID',
  target_type ENUM('content', 'comment', 'knowledge') NOT NULL COMMENT '目标类型',
  target_id INT NOT NULL COMMENT '目标 ID',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  UNIQUE KEY uk_user_target (user_id, target_type, target_id),
  INDEX idx_user_id (user_id),
  INDEX idx_target_type (target_type),
  INDEX idx_target_id (target_id),
  INDEX idx_created_at (created_at),
  FOREIGN KEY (user_id) REFERENCES user(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='UGC点赞表';

-- 6. kol (KOL表)
CREATE TABLE IF NOT EXISTS kol (
  id INT PRIMARY KEY AUTO_INCREMENT COMMENT '主键 ID',
  user_id INT UNIQUE COMMENT '关联用户 ID',
  nickname VARCHAR(100) NOT NULL COMMENT 'KOL昵称',
  avatar VARCHAR(255) COMMENT '头像',
  bio TEXT COMMENT '个人简介',
  specialty VARCHAR(255) COMMENT '专业领域',
  follower_count INT DEFAULT 0 COMMENT '粉丝数',
  following_count INT DEFAULT 0 COMMENT '关注数',
  content_count INT DEFAULT 0 COMMENT '内容数',
  total_like_count INT DEFAULT 0 COMMENT '总点赞数',
  total_view_count INT DEFAULT 0 COMMENT '总浏览数',
  verification_status ENUM('unverified', 'pending', 'verified', 'rejected') DEFAULT 'unverified' COMMENT '认证状态',
  verification_info JSON COMMENT '认证信息',
  verification_at TIMESTAMP NULL COMMENT '认证时间',
  level INT DEFAULT 1 COMMENT 'KOL等级',
  score DECIMAL(10,2) DEFAULT 0.00 COMMENT '影响力评分',
  status ENUM('active', 'inactive', 'banned') DEFAULT 'active' COMMENT '状态',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  INDEX idx_user_id (user_id),
  INDEX idx_nickname (nickname),
  INDEX idx_specialty (specialty),
  INDEX idx_follower_count (follower_count),
  INDEX idx_verification_status (verification_status),
  INDEX idx_level (level),
  INDEX idx_score (score),
  INDEX idx_status (status),
  FOREIGN KEY (user_id) REFERENCES user(id) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='KOL表';

-- 7. kol_cooperation (KOL合作表)
CREATE TABLE IF NOT EXISTS kol_cooperation (
  id INT PRIMARY KEY AUTO_INCREMENT COMMENT '主键 ID',
  kol_id INT NOT NULL COMMENT 'KOL ID',
  merchant_id INT COMMENT '商家 ID',
  cooperation_type ENUM('promotion', 'endorsement', 'content_creation', 'live_stream', 'event') NOT NULL COMMENT '合作类型',
  title VARCHAR(255) NOT NULL COMMENT '合作标题',
  description TEXT COMMENT '合作描述',
  requirements TEXT COMMENT '合作要求',
  budget DECIMAL(12,2) COMMENT '预算金额',
  actual_cost DECIMAL(12,2) COMMENT '实际费用',
  start_date DATE COMMENT '开始日期',
  end_date DATE COMMENT '结束日期',
  status ENUM('pending', 'negotiating', 'confirmed', 'in_progress', 'completed', 'cancelled') DEFAULT 'pending' COMMENT '状态',
  content_urls JSON COMMENT '产出内容 URL 列表',
  performance_data JSON COMMENT '效果数据',
  rating INT COMMENT '评分（1-5星）',
  review TEXT COMMENT '评价内容',
  reviewer_id INT COMMENT '评价人 ID',
  reviewed_at TIMESTAMP NULL COMMENT '评价时间',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  INDEX idx_kol_id (kol_id),
  INDEX idx_merchant_id (merchant_id),
  INDEX idx_cooperation_type (cooperation_type),
  INDEX idx_status (status),
  INDEX idx_start_date (start_date),
  INDEX idx_end_date (end_date),
  INDEX idx_rating (rating),
  INDEX idx_created_at (created_at),
  FOREIGN KEY (kol_id) REFERENCES kol(id) ON DELETE CASCADE,
  FOREIGN KEY (merchant_id) REFERENCES merchant(id) ON DELETE SET NULL,
  FOREIGN KEY (reviewer_id) REFERENCES user(id) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='KOL合作表';

-- =====================================================
-- 插入初始数据
-- =====================================================

-- 知识库分类初始数据
INSERT INTO knowledge_category (name, parent_id, icon, description, sort_order, status) VALUES
('宠物健康', NULL, 'health.png', '宠物健康知识，包括疾病预防、日常护理等', 1, 'active'),
('宠物训练', NULL, 'training.png', '宠物训练技巧和方法', 2, 'active'),
('宠物饮食', NULL, 'food.png', '宠物营养和饮食指南', 3, 'active'),
('宠物美容', NULL, 'grooming.png', '宠物美容护理知识', 4, 'active'),
('宠物心理', NULL, 'psychology.png', '宠物心理和行为学', 5, 'active'),
('新手养宠', NULL, 'beginner.png', '新手养宠入门指南', 6, 'active');

-- 二级分类
INSERT INTO knowledge_category (name, parent_id, icon, description, sort_order, status) VALUES
('疾病预防', 1, NULL, '常见疾病预防和疫苗接种', 1, 'active'),
('日常护理', 1, NULL, '日常健康护理知识', 2, 'active'),
('急救知识', 1, NULL, '宠物急救常识', 3, 'active'),
('基础训练', 2, NULL, '基础服从训练', 1, 'active'),
('行为纠正', 2, NULL, '不良行为纠正方法', 2, 'active'),
('技能训练', 2, NULL, '趣味技能训练', 3, 'active'),
('狗粮选择', 3, NULL, '如何选择合适的狗粮', 1, 'active'),
('猫粮选择', 3, NULL, '如何选择合适的猫粮', 2, 'active'),
('自制宠物餐', 3, NULL, '自制宠物食品指南', 3, 'active'),
('洗护知识', 4, NULL, '宠物洗护技巧', 1, 'active'),
('造型美容', 4, NULL, '宠物造型设计', 2, 'active'),
('行为心理', 5, NULL, '宠物行为心理学', 1, 'active'),
('情绪管理', 5, NULL, '宠物情绪管理', 2, 'active'),
('养狗入门', 6, NULL, '新手养狗指南', 1, 'active'),
('养猫入门', 6, NULL, '新手养猫指南', 2, 'active'),
('其他宠物', 6, NULL, '其他宠物饲养指南', 3, 'active');

-- =====================================================
-- 创建视图
-- =====================================================

-- 热门知识视图
CREATE OR REPLACE VIEW v_hot_knowledge AS
SELECT 
  k.id,
  k.title,
  k.cover_image,
  k.view_count,
  k.like_count,
  k.collect_count,
  k.share_count,
  k.comment_count,
  (k.view_count + k.like_count * 5 + k.collect_count * 10 + k.share_count * 8 + k.comment_count * 3) AS hot_score,
  k.publish_at,
  c.name AS category_name,
  k.author_name,
  k.author_type
FROM pet_knowledge k
LEFT JOIN knowledge_category c ON k.category_id = c.id
WHERE k.status = 'published'
ORDER BY hot_score DESC, k.publish_at DESC;

-- 热门UGC内容视图
CREATE OR REPLACE VIEW v_hot_ugc_content AS
SELECT 
  uc.id,
  uc.content_type,
  uc.title,
  uc.content,
  uc.cover_image,
  uc.media_urls,
  uc.view_count,
  uc.like_count,
  uc.comment_count,
  uc.share_count,
  uc.collect_count,
  (uc.view_count + uc.like_count * 5 + uc.comment_count * 3 + uc.share_count * 8 + uc.collect_count * 10) AS hot_score,
  uc.publish_at,
  u.id AS user_id,
  u.username,
  u.avatar AS user_avatar
FROM ugc_content uc
LEFT JOIN user u ON uc.user_id = u.id
WHERE uc.status = 'published'
ORDER BY hot_score DESC, uc.publish_at DESC;

-- KOL排行榜视图
CREATE OR REPLACE VIEW v_kol_ranking AS
SELECT 
  k.id,
  k.nickname,
  k.avatar,
  k.bio,
  k.specialty,
  k.follower_count,
  k.content_count,
  k.total_like_count,
  k.total_view_count,
  k.level,
  k.score,
  k.verification_status,
  (k.follower_count * 0.3 + k.content_count * 10 + k.total_like_count * 0.1 + k.score * 100) AS influence_score
FROM kol k
WHERE k.status = 'active' AND k.verification_status = 'verified'
ORDER BY influence_score DESC;

-- =====================================================
-- 创建存储过程
-- =====================================================

-- 更新知识库统计字段存储过程
DELIMITER //
CREATE PROCEDURE sp_update_knowledge_stats(IN p_knowledge_id INT)
BEGIN
  UPDATE pet_knowledge 
  SET 
    like_count = (SELECT COUNT(*) FROM ugc_like WHERE target_type = 'knowledge' AND target_id = p_knowledge_id),
    comment_count = (SELECT COUNT(*) FROM ugc_comment WHERE content_id IN (SELECT id FROM ugc_content WHERE id = p_knowledge_id))
  WHERE id = p_knowledge_id;
END //
DELIMITER ;

-- 更新UGC内容统计字段存储过程
DELIMITER //
CREATE PROCEDURE sp_update_ugc_content_stats(IN p_content_id INT)
BEGIN
  UPDATE ugc_content 
  SET 
    like_count = (SELECT COUNT(*) FROM ugc_like WHERE target_type = 'content' AND target_id = p_content_id),
    comment_count = (SELECT COUNT(*) FROM ugc_comment WHERE content_id = p_content_id)
  WHERE id = p_content_id;
END //
DELIMITER ;

-- 更新评论统计字段存储过程
DELIMITER //
CREATE PROCEDURE sp_update_comment_stats(IN p_comment_id INT)
BEGIN
  UPDATE ugc_comment 
  SET like_count = (SELECT COUNT(*) FROM ugc_like WHERE target_type = 'comment' AND target_id = p_comment_id)
  WHERE id = p_comment_id;
END //
DELIMITER ;

-- 更新KOL统计字段存储过程
DELIMITER //
CREATE PROCEDURE sp_update_kol_stats(IN p_kol_id INT)
BEGIN
  UPDATE kol 
  SET 
    content_count = (SELECT COUNT(*) FROM ugc_content WHERE user_id = (SELECT user_id FROM kol WHERE id = p_kol_id) AND status = 'published'),
    total_like_count = (SELECT COALESCE(SUM(like_count), 0) FROM ugc_content WHERE user_id = (SELECT user_id FROM kol WHERE id = p_kol_id) AND status = 'published'),
    total_view_count = (SELECT COALESCE(SUM(view_count), 0) FROM ugc_content WHERE user_id = (SELECT user_id FROM kol WHERE id = p_kol_id) AND status = 'published')
  WHERE id = p_kol_id;
END //
DELIMITER ;

-- =====================================================
-- 创建触发器
-- =====================================================

-- 点赞后更新统计
DELIMITER //
CREATE TRIGGER tr_after_ugc_like_insert
AFTER INSERT ON ugc_like
FOR EACH ROW
BEGIN
  IF NEW.target_type = 'content' THEN
    CALL sp_update_ugc_content_stats(NEW.target_id);
  ELSEIF NEW.target_type = 'comment' THEN
    CALL sp_update_comment_stats(NEW.target_id);
  ELSEIF NEW.target_type = 'knowledge' THEN
    CALL sp_update_knowledge_stats(NEW.target_id);
  END IF;
END //
DELIMITER ;

-- 取消点赞后更新统计
DELIMITER //
CREATE TRIGGER tr_after_ugc_like_delete
AFTER DELETE ON ugc_like
FOR EACH ROW
BEGIN
  IF OLD.target_type = 'content' THEN
    CALL sp_update_ugc_content_stats(OLD.target_id);
  ELSEIF OLD.target_type = 'comment' THEN
    CALL sp_update_comment_stats(OLD.target_id);
  ELSEIF OLD.target_type = 'knowledge' THEN
    CALL sp_update_knowledge_stats(OLD.target_id);
  END IF;
END //
DELIMITER ;

-- 评论后更新统计
DELIMITER //
CREATE TRIGGER tr_after_ugc_comment_insert
AFTER INSERT ON ugc_comment
FOR EACH ROW
BEGIN
  CALL sp_update_ugc_content_stats(NEW.content_id);
END //
DELIMITER ;

-- 删除评论后更新统计
DELIMITER //
CREATE TRIGGER tr_after_ugc_comment_delete
AFTER DELETE ON ugc_comment
FOR EACH ROW
BEGIN
  CALL sp_update_ugc_content_stats(OLD.content_id);
END //
DELIMITER ;

-- =====================================================
-- 完成提示
-- =====================================================
SELECT '========================================' AS '';
SELECT '内容与社区系统数据库迁移完成！' AS '状态';
SELECT '========================================' AS '';
SELECT '已创建表：' AS '提示';
SELECT '1. knowledge_category - 知识库分类表' AS '表名';
SELECT '2. pet_knowledge - 宠物知识库表' AS '表名';
SELECT '3. ugc_content - UGC内容表' AS '表名';
SELECT '4. ugc_comment - UGC评论表' AS '表名';
SELECT '5. ugc_like - UGC点赞表' AS '表名';
SELECT '6. kol - KOL表' AS '表名';
SELECT '7. kol_cooperation - KOL合作表' AS '表名';
SELECT '========================================' AS '';
SELECT '已创建视图：' AS '提示';
SELECT '1. v_hot_knowledge - 热门知识视图' AS '视图名';
SELECT '2. v_hot_ugc_content - 热门UGC内容视图' AS '视图名';
SELECT '3. v_kol_ranking - KOL排行榜视图' AS '视图名';
SELECT '========================================' AS '';
SELECT '已创建存储过程：' AS '提示';
SELECT '1. sp_update_knowledge_stats - 更新知识库统计' AS '存储过程';
SELECT '2. sp_update_ugc_content_stats - 更新UGC内容统计' AS '存储过程';
SELECT '3. sp_update_comment_stats - 更新评论统计' AS '存储过程';
SELECT '4. sp_update_kol_stats - 更新KOL统计' AS '存储过程';
SELECT '========================================' AS '';
