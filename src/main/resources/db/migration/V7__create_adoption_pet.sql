-- V7: 领养宠物表，支持领养列表和详情接口
CREATE TABLE IF NOT EXISTS `adoption_pet` (
  `id` INT NOT NULL AUTO_INCREMENT,
  `name` VARCHAR(100) NOT NULL,
  `type` VARCHAR(20) NOT NULL DEFAULT 'other',
  `breed` VARCHAR(100) DEFAULT NULL,
  `age` INT DEFAULT 0,
  `gender` VARCHAR(10) DEFAULT NULL,
  `image` VARCHAR(500) DEFAULT NULL,
  `images` TEXT DEFAULT NULL,
  `description` TEXT DEFAULT NULL,
  `adoption_requirements` TEXT DEFAULT NULL,
  `health_status` VARCHAR(255) DEFAULT NULL,
  `vaccination_status` VARCHAR(255) DEFAULT NULL,
  `sterilized` TINYINT(1) DEFAULT 0,
  `location` VARCHAR(255) DEFAULT NULL,
  `contact_phone` VARCHAR(50) DEFAULT NULL,
  `status` VARCHAR(20) NOT NULL DEFAULT 'available',
  `personality` VARCHAR(255) DEFAULT NULL,
  `special_needs` VARCHAR(500) DEFAULT NULL,
  `story` TEXT DEFAULT NULL,
  `created_at` DATETIME DEFAULT CURRENT_TIMESTAMP,
  `updated_at` DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_adoption_pet_status` (`status`),
  KEY `idx_adoption_pet_type` (`type`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='AdoptionPet';

INSERT INTO `adoption_pet`
(`name`, `type`, `breed`, `age`, `gender`, `image`, `description`, `adoption_requirements`, `health_status`, `vaccination_status`, `sterilized`, `location`, `contact_phone`, `status`, `personality`, `special_needs`, `story`)
VALUES
('旺财', 'dog', '金毛', 3, 'male', NULL, '温顺亲人，喜欢陪伴', '有稳定住所，愿意定期回访', '良好', '已接种', 1, '上海', '13800000001', 'available', '亲人、活泼', '无', '原主人因搬家无法继续饲养'),
('小白', 'cat', '英短', 2, 'female', NULL, '安静乖巧，适合家庭饲养', '封窗饲养，接受室内喂养', '良好', '已接种', 1, '上海', '13800000002', 'available', '安静、粘人', '无', '救助后等待新家庭');
