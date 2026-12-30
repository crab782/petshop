-- V8: 补充商户退出表的审核意见、退出状态与冻结字段（A24 退出管理）
SET NAMES utf8mb4;

ALTER TABLE `merchant_exit` ADD COLUMN `review_comment` TEXT DEFAULT NULL;
ALTER TABLE `merchant_exit` ADD COLUMN `status` VARCHAR(20) DEFAULT 'active';
ALTER TABLE `merchant_exit` ADD COLUMN `qualifications_cancelled` TINYINT(1) DEFAULT 0;
ALTER TABLE `merchant_exit` ADD COLUMN `account_closed` TINYINT(1) DEFAULT 0;
ALTER TABLE `merchant_exit` ADD COLUMN `freeze_reason` VARCHAR(500) DEFAULT NULL;
