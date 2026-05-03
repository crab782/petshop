-- MySQL dump 10.13  Distrib 8.0.43, for Win64 (x86_64)
--
-- Host: localhost    Database: cg
-- ------------------------------------------------------
-- Server version	8.0.43

/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!50503 SET NAMES utf8mb4 */;
/*!40103 SET @OLD_TIME_ZONE=@@TIME_ZONE */;
/*!40103 SET TIME_ZONE='+00:00' */;
/*!40014 SET @OLD_UNIQUE_CHECKS=@@UNIQUE_CHECKS, UNIQUE_CHECKS=0 */;
/*!40014 SET @OLD_FOREIGN_KEY_CHECKS=@@FOREIGN_KEY_CHECKS, FOREIGN_KEY_CHECKS=0 */;
/*!40101 SET @OLD_SQL_MODE=@@SQL_MODE, SQL_MODE='NO_AUTO_VALUE_ON_ZERO' */;
/*!40111 SET @OLD_SQL_NOTES=@@SQL_NOTES, SQL_NOTES=0 */;

--
-- Current Database: `cg`
--

CREATE DATABASE /*!32312 IF NOT EXISTS*/ `cg` /*!40100 DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci */ /*!80016 DEFAULT ENCRYPTION='N' */;

USE `cg`;

--
-- Table structure for table `activity`
--

DROP TABLE IF EXISTS `activity`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `activity` (
  `id` int NOT NULL AUTO_INCREMENT,
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  `description` text CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci,
  `end_time` timestamp NULL DEFAULT NULL,
  `name` varchar(100) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `start_time` timestamp NULL DEFAULT NULL,
  `status` varchar(20) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `type` varchar(50) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  `organizer` varchar(100) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT NULL COMMENT '娲诲姩缁勭粐鑰',
  `location` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT NULL COMMENT '娲诲姩鍦扮偣',
  `max_participants` int DEFAULT '0' COMMENT '鏈?ぇ鍙備笌浜烘暟',
  `current_participants` int DEFAULT '0' COMMENT '褰撳墠鍙備笌浜烘暟',
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `activity`
--

LOCK TABLES `activity` WRITE;
/*!40000 ALTER TABLE `activity` DISABLE KEYS */;
/*!40000 ALTER TABLE `activity` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `address`
--

DROP TABLE IF EXISTS `address`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `address` (
  `id` int NOT NULL AUTO_INCREMENT,
  `city` varchar(50) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `contact_name` varchar(50) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  `detail_address` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `district` varchar(50) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `is_default` bit(1) NOT NULL,
  `phone` varchar(20) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `province` varchar(50) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `updated_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  `user_id` int NOT NULL,
  PRIMARY KEY (`id`),
  KEY `FKda8tuywtf0gb6sedwk7la1pgi` (`user_id`),
  CONSTRAINT `FKda8tuywtf0gb6sedwk7la1pgi` FOREIGN KEY (`user_id`) REFERENCES `user` (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `address`
--

LOCK TABLES `address` WRITE;
/*!40000 ALTER TABLE `address` DISABLE KEYS */;
/*!40000 ALTER TABLE `address` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `admin`
--

DROP TABLE IF EXISTS `admin`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `admin` (
  `id` int NOT NULL AUTO_INCREMENT,
  `username` varchar(50) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `password` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `username` (`username`)
) ENGINE=InnoDB AUTO_INCREMENT=8 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `admin`
--

LOCK TABLES `admin` WRITE;
/*!40000 ALTER TABLE `admin` DISABLE KEYS */;
INSERT INTO `admin` VALUES (2,'superadmin','$2a$10$N.zmdr9k7uOCQb376NoUnuTJ8iAt6Z5EHsM8lE9lBOsl7iAt6Z5EH','2024-01-01 00:00:00','2024-01-01 00:00:00'),(3,'operator','$2a$10$N.zmdr9k7uOCQb376NoUnuTJ8iAt6Z5EHsM8lE9lBOsl7iAt6Z5EH','2024-01-01 00:00:00','2024-01-01 00:00:00'),(6,'admin','$2a$10$XIhTckH2R7h1ty/yq7hNAus/f/maHTq1Pp2wWwuomghLJix6kLBYe','2026-04-22 15:35:51','2026-04-22 15:35:51'),(7,'17012340001管理员','$2a$10$8YsMevtNKjmCV/ipA8hcI.C6CMDqETCq1McjcFuSnuydDfpFR.OLm','2026-04-23 15:14:40','2026-04-23 15:14:40');
/*!40000 ALTER TABLE `admin` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `announcement`
--

DROP TABLE IF EXISTS `announcement`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `announcement` (
  `id` int NOT NULL AUTO_INCREMENT,
  `title` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `content` text CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  `status` varchar(20) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=11 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `announcement`
--

LOCK TABLES `announcement` WRITE;
/*!40000 ALTER TABLE `announcement` DISABLE KEYS */;
INSERT INTO `announcement` VALUES (1,'平台上线公告','尊敬的用户，我们的宠物服务平台正式上线了！感谢您的支持与信任，我们将竭诚为您提供优质的宠物服务。','2024-01-01 03:00:00','2024-01-01 03:00:00',NULL),(2,'春节营业时间调整通知','春节期间（2024年2月10日-2月17日），部分商家营业时间有所调整，请提前预约。','2024-01-20 03:00:00','2024-01-20 03:00:00',NULL),(3,'新功能上线：在线预约系统升级','我们的在线预约系统已完成升级，新增了智能推荐、快速预约等功能，欢迎体验！','2024-02-01 03:00:00','2024-02-01 03:00:00',NULL),(4,'宠物健康知识讲座预告','我们将于2024年3月举办宠物健康知识讲座，邀请知名宠物医生分享养宠经验，敬请关注！','2024-02-15 03:00:00','2024-02-15 03:00:00',NULL),(5,'会员积分活动开启','即日起至2024年3月31日，注册会员可享受双倍积分优惠，积分可兑换精美礼品！','2024-02-20 03:00:00','2024-02-20 03:00:00',NULL),(6,'平台服务协议更新通知','我们更新了平台服务协议，请仔细阅读相关条款，继续使用即表示同意新协议。','2024-03-01 03:00:00','2024-03-01 03:00:00',NULL),(7,'春季宠物护理小贴士','春季是宠物换毛期，请注意给宠物梳毛、补充营养，定期进行健康检查。','2024-03-10 03:00:00','2024-03-10 03:00:00',NULL),(8,'商家入驻优惠政策','新商家入驻可享受首月免佣金优惠，名额有限，先到先得！','2024-03-15 03:00:00','2024-03-15 03:00:00',NULL),(9,'宠物摄影大赛即将开始','我们将于4月举办宠物摄影大赛，欢迎上传您家萌宠的精彩瞬间，赢取丰厚奖品！','2024-03-20 03:00:00','2024-03-20 03:00:00',NULL),(10,'系统维护通知','系统将于2024年3月25日凌晨2:00-6:00进行维护升级，届时服务将暂停，请提前安排。','2024-03-22 03:00:00','2024-03-22 03:00:00',NULL);
/*!40000 ALTER TABLE `announcement` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `appointment`
--

DROP TABLE IF EXISTS `appointment`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `appointment` (
  `id` int NOT NULL AUTO_INCREMENT,
  `user_id` int NOT NULL,
  `merchant_id` int NOT NULL,
  `service_id` int NOT NULL,
  `pet_id` int NOT NULL,
  `appointment_time` datetime NOT NULL,
  `status` enum('pending','confirmed','completed','cancelled') CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT 'pending',
  `total_price` decimal(10,2) DEFAULT NULL,
  `notes` text CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci,
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  `order_no` varchar(50) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT NULL COMMENT '棰勭害鍗曞彿',
  PRIMARY KEY (`id`),
  UNIQUE KEY `order_no` (`order_no`),
  KEY `pet_id` (`pet_id`),
  KEY `idx_appointment_merchant_id` (`merchant_id`),
  KEY `idx_appointment_user_id` (`user_id`),
  KEY `idx_appointment_service_id` (`service_id`),
  KEY `idx_appointment_status` (`status`),
  KEY `idx_appointment_appointment_time` (`appointment_time`),
  KEY `idx_appointment_order_no` (`order_no`),
  CONSTRAINT `appointment_ibfk_1` FOREIGN KEY (`user_id`) REFERENCES `user` (`id`),
  CONSTRAINT `appointment_ibfk_2` FOREIGN KEY (`merchant_id`) REFERENCES `merchant` (`id`),
  CONSTRAINT `appointment_ibfk_3` FOREIGN KEY (`service_id`) REFERENCES `service` (`id`),
  CONSTRAINT `appointment_ibfk_4` FOREIGN KEY (`pet_id`) REFERENCES `pet` (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=4008 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `appointment`
--

LOCK TABLES `appointment` WRITE;
/*!40000 ALTER TABLE `appointment` DISABLE KEYS */;
INSERT INTO `appointment` VALUES (1,1,1,1,1,'2024-02-01 10:00:00','completed',88.00,'希望能洗得干净一点','2024-01-25 01:00:00','2024-02-01 04:00:00',NULL),(2,1,1,2,1,'2024-02-05 14:00:00','completed',168.00,'剪个可爱的造型','2024-01-26 01:00:00','2024-02-05 08:00:00',NULL),(3,2,2,4,3,'2024-02-03 09:00:00','completed',298.00,'全面体检','2024-01-27 01:00:00','2024-02-03 03:00:00',NULL),(4,2,2,5,3,'2024-02-10 10:00:00','completed',128.00,'打疫苗','2024-01-28 01:00:00','2024-02-10 03:00:00',NULL),(5,3,3,7,5,'2024-02-08 14:00:00','completed',388.00,'训练坐下和握手','2024-01-29 01:00:00','2024-02-08 08:00:00',NULL),(6,3,4,9,6,'2024-02-12 15:00:00','completed',268.00,'做一次SPA','2024-01-30 01:00:00','2024-02-12 09:00:00',NULL),(7,4,5,12,7,'2024-02-15 10:00:00','completed',588.00,'拍一组艺术照','2024-01-31 01:00:00','2024-02-15 05:00:00',NULL),(8,5,6,14,9,'2024-02-18 09:00:00','completed',68.00,'接送服务','2024-02-01 01:00:00','2024-02-18 02:00:00',NULL),(9,6,8,17,11,'2024-02-20 14:00:00','completed',168.00,'按摩放松','2024-02-02 01:00:00','2024-02-20 08:00:00',NULL),(10,7,10,19,13,'2024-02-22 10:00:00','completed',128.00,'游泳锻炼','2024-02-03 01:00:00','2024-02-22 03:00:00',NULL),(11,8,1,1,15,'2024-02-25 11:00:00','confirmed',88.00,'洗澡服务','2024-02-04 01:00:00','2024-02-04 01:00:00',NULL),(12,9,2,4,17,'2024-02-26 09:00:00','confirmed',298.00,'体检服务','2024-02-05 01:00:00','2024-02-05 01:00:00',NULL),(13,10,3,7,19,'2024-02-27 14:00:00','confirmed',388.00,'训练服务','2024-02-06 01:00:00','2024-02-06 01:00:00',NULL),(14,11,4,9,21,'2024-02-28 15:00:00','confirmed',268.00,'SPA服务','2024-02-07 01:00:00','2024-02-07 01:00:00',NULL),(15,12,5,12,23,'2024-02-29 10:00:00','confirmed',588.00,'摄影服务','2024-02-08 01:00:00','2024-02-08 01:00:00',NULL),(16,13,6,14,25,'2024-03-01 09:00:00','pending',68.00,'接送服务','2024-02-09 01:00:00','2024-02-09 01:00:00',NULL),(17,14,8,17,26,'2024-03-02 14:00:00','pending',168.00,'按摩服务','2024-02-10 01:00:00','2024-02-10 01:00:00',NULL),(18,15,10,19,27,'2024-03-03 10:00:00','pending',128.00,'游泳服务','2024-02-11 01:00:00','2024-02-11 01:00:00',NULL),(19,16,1,2,28,'2024-03-04 11:00:00','pending',168.00,'美容服务','2024-02-12 01:00:00','2024-02-12 01:00:00',NULL),(20,17,2,5,29,'2024-03-05 09:00:00','pending',128.00,'疫苗服务','2024-02-13 01:00:00','2024-02-13 01:00:00',NULL),(21,18,3,8,30,'2024-03-06 14:00:00','pending',488.00,'行为矫正','2024-02-14 01:00:00','2024-02-14 01:00:00',NULL),(22,19,4,10,1,'2024-03-07 15:00:00','pending',38.00,'指甲修剪','2024-02-15 01:00:00','2024-02-15 01:00:00',NULL),(23,20,5,13,2,'2024-03-08 10:00:00','pending',288.00,'婚介服务','2024-02-16 01:00:00','2024-02-16 01:00:00',NULL),(24,1,6,15,3,'2024-03-09 09:00:00','pending',188.00,'上门服务','2024-02-17 01:00:00','2024-02-17 01:00:00',NULL),(25,2,8,18,4,'2024-03-10 14:00:00','pending',198.00,'牙齿清洁','2024-02-18 01:00:00','2024-02-18 01:00:00',NULL),(26,3,10,20,5,'2024-03-11 10:00:00','pending',168.00,'瑜伽课程','2024-02-19 01:00:00','2024-02-19 01:00:00',NULL),(27,4,1,3,7,'2024-02-01 18:00:00','cancelled',128.00,'寄养服务','2024-01-20 01:00:00','2024-01-30 02:00:00',NULL),(28,5,2,6,9,'2024-02-05 09:00:00','cancelled',98.00,'驱虫服务','2024-01-21 01:00:00','2024-02-01 02:00:00',NULL),(29,6,3,7,11,'2024-02-10 14:00:00','cancelled',388.00,'训练服务','2024-01-22 01:00:00','2024-02-08 02:00:00',NULL),(30,7,4,11,13,'2024-02-15 09:00:00','cancelled',58.00,'耳道清洁','2024-01-23 01:00:00','2024-02-10 02:00:00',NULL),(31,8,5,12,15,'2024-02-20 10:00:00','cancelled',588.00,'摄影服务','2024-01-24 01:00:00','2024-02-15 02:00:00',NULL),(32,9,6,16,17,'2024-03-12 09:00:00','pending',98.00,'日托服务','2024-02-20 01:00:00','2024-02-20 01:00:00',NULL),(33,10,8,21,19,'2024-03-13 11:00:00','pending',228.00,'造型服务','2024-02-21 01:00:00','2024-02-21 01:00:00',NULL),(34,11,10,22,21,'2024-03-14 09:00:00','pending',888.00,'绝育手术','2024-02-22 01:00:00','2024-02-22 01:00:00',NULL),(35,12,1,23,23,'2024-03-15 14:00:00','pending',0.00,'保险咨询','2024-02-23 01:00:00','2024-02-23 01:00:00',NULL),(36,13,2,24,25,'2024-03-16 15:00:00','pending',98.00,'营养咨询','2024-02-24 01:00:00','2024-02-24 01:00:00',NULL),(37,14,3,25,26,'2024-03-17 10:00:00','pending',688.00,'生日派对','2024-02-25 01:00:00','2024-02-25 01:00:00',NULL),(38,15,4,26,27,'2024-03-18 09:00:00','pending',1288.00,'殡葬服务','2024-02-26 01:00:00','2024-02-26 01:00:00',NULL),(39,16,8,27,28,'2024-03-19 14:00:00','pending',188.00,'心理咨询','2024-02-27 01:00:00','2024-02-27 01:00:00',NULL),(40,17,10,28,29,'2024-03-20 10:00:00','pending',288.00,'服装定制','2024-02-28 01:00:00','2024-02-28 01:00:00',NULL),(2001,2001,2001,2001,2001,'2024-01-25 14:00:00','pending',88.00,'需要给狗狗剪指甲','2026-04-22 14:31:59','2026-04-22 14:31:59',NULL),(2002,2001,2002,2002,2002,'2024-01-20 10:30:00','confirmed',150.00,'年度体检','2026-04-22 14:31:59','2026-04-22 14:31:59',NULL),(2003,2001,2003,2003,2001,'2024-01-15 09:00:00','completed',50.00,'寄养3天','2026-04-22 14:31:59','2026-04-22 14:31:59',NULL),(2004,2001,2001,2001,2002,'2024-01-10 15:00:00','cancelled',88.00,'临时有事取消','2026-04-22 14:31:59','2026-04-22 14:31:59',NULL),(3001,3001,3001,3001,3001,'2024-01-25 14:00:00','pending',88.00,'需要给狗狗剪指甲','2026-04-22 14:34:03','2026-04-22 14:34:03',NULL),(3002,3001,3002,3002,3002,'2024-01-20 10:30:00','confirmed',150.00,'年度体检','2026-04-22 14:34:03','2026-04-22 14:34:03',NULL),(3003,3001,3003,3003,3001,'2024-01-15 09:00:00','completed',50.00,'寄养3天','2026-04-22 14:34:03','2026-04-22 14:34:03',NULL),(3004,3001,3001,3001,3002,'2024-01-10 15:00:00','cancelled',88.00,'临时有事取消','2026-04-22 14:34:03','2026-04-22 14:34:03',NULL),(4001,4001,4001,4001,4001,'2024-01-25 14:00:00','pending',88.00,'需要给狗狗剪指甲','2026-04-22 14:36:04','2026-04-22 14:36:04',NULL),(4002,4001,4002,4002,4002,'2024-01-20 10:30:00','confirmed',150.00,'年度体检','2026-04-22 14:36:04','2026-04-22 14:36:04',NULL),(4003,4001,4003,4003,4001,'2024-01-15 09:00:00','completed',50.00,'寄养3天','2026-04-22 14:36:04','2026-04-22 14:36:04',NULL),(4004,4001,4001,4001,4002,'2024-01-10 15:00:00','cancelled',88.00,'临时有事取消','2026-04-22 14:36:04','2026-04-22 14:36:04',NULL),(4005,1,4006,4004,1,'2026-04-20 10:00:00','completed',50.00,NULL,'2026-04-22 15:59:14','2026-04-22 15:59:14',NULL),(4006,2,4006,4005,3,'2026-04-21 14:00:00','completed',80.00,NULL,'2026-04-22 15:59:14','2026-04-22 15:59:14',NULL),(4007,3,4006,4006,5,'2026-04-22 09:00:00','completed',100.00,NULL,'2026-04-22 15:59:14','2026-04-22 15:59:14',NULL);
/*!40000 ALTER TABLE `appointment` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `cart`
--

DROP TABLE IF EXISTS `cart`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `cart` (
  `id` int NOT NULL AUTO_INCREMENT,
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  `quantity` int NOT NULL,
  `updated_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  `product_id` int NOT NULL,
  `user_id` int NOT NULL,
  PRIMARY KEY (`id`),
  KEY `FK3d704slv66tw6x5hmbm6p2x3u` (`product_id`),
  KEY `FKl70asp4l4w0jmbm1tqyofho4o` (`user_id`),
  CONSTRAINT `FK3d704slv66tw6x5hmbm6p2x3u` FOREIGN KEY (`product_id`) REFERENCES `product` (`id`),
  CONSTRAINT `FKl70asp4l4w0jmbm1tqyofho4o` FOREIGN KEY (`user_id`) REFERENCES `user` (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `cart`
--

LOCK TABLES `cart` WRITE;
/*!40000 ALTER TABLE `cart` DISABLE KEYS */;
/*!40000 ALTER TABLE `cart` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `category`
--

DROP TABLE IF EXISTS `category`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `category` (
  `id` int NOT NULL AUTO_INCREMENT,
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  `description` text CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci,
  `icon` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `merchant_id` int NOT NULL,
  `name` varchar(100) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `product_count` int NOT NULL,
  `sort` int NOT NULL,
  `status` enum('enabled','disabled') CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT 'enabled',
  `updated_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `category`
--

LOCK TABLES `category` WRITE;
/*!40000 ALTER TABLE `category` DISABLE KEYS */;
/*!40000 ALTER TABLE `category` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `category_access_rule`
--

DROP TABLE IF EXISTS `category_access_rule`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `category_access_rule` (
  `id` int NOT NULL AUTO_INCREMENT COMMENT '规则 ID',
  `category_type` enum('service','product') COLLATE utf8mb4_unicode_ci NOT NULL COMMENT '类目类型（service: 服务，product: 商品）',
  `category_id` int NOT NULL COMMENT '类目 ID',
  `rule_type` enum('qualification','brand','other') COLLATE utf8mb4_unicode_ci NOT NULL COMMENT '规则类型（qualification: 资质，brand: 品牌，other: 其他）',
  `rule_name` varchar(100) COLLATE utf8mb4_unicode_ci NOT NULL COMMENT '规则名称',
  `rule_description` text COLLATE utf8mb4_unicode_ci COMMENT '规则描述',
  `required_materials` text COLLATE utf8mb4_unicode_ci COMMENT '所需材料（JSON 格式）',
  `is_mandatory` tinyint(1) NOT NULL DEFAULT '1' COMMENT '是否必填（0: 否，1: 是）',
  `sort_order` int NOT NULL DEFAULT '0' COMMENT '排序',
  `status` enum('enabled','disabled') COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'enabled' COMMENT '状态',
  `created_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `updated_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  PRIMARY KEY (`id`),
  KEY `idx_category_type` (`category_type`),
  KEY `idx_category_id` (`category_id`),
  KEY `idx_rule_type` (`rule_type`),
  KEY `idx_status` (`status`),
  CONSTRAINT `fk_access_rule_product_category` FOREIGN KEY (`category_id`) REFERENCES `product_category` (`id`) ON DELETE CASCADE,
  CONSTRAINT `fk_access_rule_service_category` FOREIGN KEY (`category_id`) REFERENCES `service_category` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=9 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='类目准入规则表';
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `category_access_rule`
--

LOCK TABLES `category_access_rule` WRITE;
/*!40000 ALTER TABLE `category_access_rule` DISABLE KEYS */;
INSERT INTO `category_access_rule` VALUES (1,'service',2,'qualification','动物诊疗许可证','从事宠物医疗服务必须持有动物诊疗许可证','[\"动物诊疗许可证扫描件\", \"兽医执业资格证书\"]',1,1,'enabled','2026-04-26 15:21:00','2026-04-26 15:21:00'),(2,'service',2,'qualification','兽医执业资格','提供服务的人员必须持有兽医执业资格证书','[\"兽医执业资格证书扫描件\"]',1,2,'enabled','2026-04-26 15:21:00','2026-04-26 15:21:00'),(3,'service',5,'qualification','动物无害化处理资质','从事宠物殡葬服务需要无害化处理资质','[\"动物无害化处理资质证明\", \"环保证明\"]',1,1,'enabled','2026-04-26 15:21:00','2026-04-26 15:21:00'),(4,'service',4,'qualification','寄养场所证明','提供寄养服务需要有固定场所','[\"场所照片\", \"营业执照\"]',1,1,'enabled','2026-04-26 15:21:00','2026-04-26 15:21:00'),(5,'product',102,'qualification','药品经营许可证','销售宠物药品必须持有药品经营许可证','[\"药品经营许可证扫描件\", \"GSP 认证证书\"]',1,1,'enabled','2026-04-26 15:21:00','2026-04-26 15:21:00'),(6,'product',102,'qualification','兽药产品批准文号','销售的药品必须有兽药产品批准文号','[\"兽药产品批准文号批件\"]',1,2,'enabled','2026-04-26 15:21:00','2026-04-26 15:21:00'),(7,'product',103,'qualification','动物检疫合格证明','销售活体宠物必须提供检疫合格证明','[\"动物检疫合格证明\", \"免疫证明\"]',1,1,'enabled','2026-04-26 15:21:00','2026-04-26 15:21:00'),(8,'product',103,'brand','品种认证','纯种宠物需提供品种认证','[\"血统证书\", \"芯片证明\"]',0,2,'enabled','2026-04-26 15:21:00','2026-04-26 15:21:00');
/*!40000 ALTER TABLE `category_access_rule` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `category_attribute`
--

DROP TABLE IF EXISTS `category_attribute`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `category_attribute` (
  `id` int NOT NULL AUTO_INCREMENT COMMENT '属性 ID',
  `category_type` enum('service','product') COLLATE utf8mb4_unicode_ci NOT NULL COMMENT '类目类型（service: 服务，product: 商品）',
  `category_id` int NOT NULL COMMENT '类目 ID',
  `attribute_name` varchar(100) COLLATE utf8mb4_unicode_ci NOT NULL COMMENT '属性名称',
  `attribute_type` enum('text','number','select','checkbox','date') COLLATE utf8mb4_unicode_ci NOT NULL COMMENT '属性类型',
  `attribute_values` text COLLATE utf8mb4_unicode_ci COMMENT '属性可选值（JSON 格式，用于 select/checkbox）',
  `default_value` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL COMMENT '默认值',
  `is_required` tinyint(1) NOT NULL DEFAULT '0' COMMENT '是否必填（0: 否，1: 是）',
  `is_searchable` tinyint(1) NOT NULL DEFAULT '0' COMMENT '是否可搜索（0: 否，1: 是）',
  `sort_order` int NOT NULL DEFAULT '0' COMMENT '排序',
  `status` enum('enabled','disabled') COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'enabled' COMMENT '状态',
  `created_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `updated_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  PRIMARY KEY (`id`),
  KEY `idx_category_type` (`category_type`),
  KEY `idx_category_id` (`category_id`),
  KEY `idx_attribute_type` (`attribute_type`),
  KEY `idx_status` (`status`),
  CONSTRAINT `fk_attribute_product_category` FOREIGN KEY (`category_id`) REFERENCES `product_category` (`id`) ON DELETE CASCADE,
  CONSTRAINT `fk_attribute_service_category` FOREIGN KEY (`category_id`) REFERENCES `service_category` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=17 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='类目属性表';
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `category_attribute`
--

LOCK TABLES `category_attribute` WRITE;
/*!40000 ALTER TABLE `category_attribute` DISABLE KEYS */;
INSERT INTO `category_attribute` VALUES (1,'service',1,'宠物体型','select','[\"小型犬\", \"中型犬\", \"大型犬\", \"超大型犬\", \"猫\"]',NULL,1,1,1,'enabled','2026-04-26 15:21:00','2026-04-26 15:21:00'),(2,'service',1,'毛发长度','select','[\"短毛\", \"中毛\", \"长毛\"]',NULL,0,0,2,'enabled','2026-04-26 15:21:00','2026-04-26 15:21:00'),(3,'service',1,'服务包含','checkbox','[\"洗澡\", \"剪毛\", \"修甲\", \"洁耳\", \"挤肛门腺\"]',NULL,0,0,3,'enabled','2026-04-26 15:21:00','2026-04-26 15:21:00'),(4,'service',2,'科室类型','select','[\"全科\", \"内科\", \"外科\", \"皮肤科\", \"眼科\", \"骨科\"]',NULL,1,1,1,'enabled','2026-04-26 15:21:00','2026-04-26 15:21:00'),(5,'service',2,'医师级别','select','[\"助理医师\", \"执业医师\", \"主治医师\", \"专家\"]',NULL,0,1,2,'enabled','2026-04-26 15:21:00','2026-04-26 15:21:00'),(6,'service',3,'训练类型','select','[\"基础训练\", \"技能训练\", \"行为矫正\", \"护卫训练\"]',NULL,1,1,1,'enabled','2026-04-26 15:21:00','2026-04-26 15:21:00'),(7,'service',3,'训练周期','select','[\"7 天\", \"15 天\", \"30 天\", \"60 天\", \"90 天\"]',NULL,0,0,2,'enabled','2026-04-26 15:21:00','2026-04-26 15:21:00'),(8,'service',4,'寄养环境','select','[\"普通间\", \"标准间\", \"VIP 间\", \"豪华间\"]',NULL,1,1,1,'enabled','2026-04-26 15:21:00','2026-04-26 15:21:00'),(9,'service',4,'是否提供监控','checkbox','[\"24 小时监控\", \"定时视频\"]',NULL,0,0,2,'enabled','2026-04-26 15:21:00','2026-04-26 15:21:00'),(10,'product',101,'适用阶段','select','[\"幼年期\", \"成年期\", \"老年期\", \"全阶段\"]',NULL,1,1,1,'enabled','2026-04-26 15:21:00','2026-04-26 15:21:00'),(11,'product',101,'适用宠物','select','[\"狗\", \"猫\", \"小宠\", \"通用\"]',NULL,1,1,2,'enabled','2026-04-26 15:21:00','2026-04-26 15:21:00'),(12,'product',101,'配方类型','select','[\"天然粮\", \"商品粮\", \"处方粮\", \"无谷粮\"]',NULL,0,1,3,'enabled','2026-04-26 15:21:00','2026-04-26 15:21:00'),(13,'product',102,'药品类型','select','[\"处方药\", \"非处方药\", \"保健品\", \"外用药\"]',NULL,1,1,1,'enabled','2026-04-26 15:21:00','2026-04-26 15:21:00'),(14,'product',102,'适用症状','checkbox','[\"感冒发烧\", \"消化不良\", \"皮肤病\", \"寄生虫\", \"外伤\"]',NULL,0,1,2,'enabled','2026-04-26 15:21:00','2026-04-26 15:21:00'),(15,'product',104,'设备类型','select','[\"自动喂食器\", \"自动饮水机\", \"智能猫砂盆\", \"智能玩具\", \"监控设备\"]',NULL,1,1,1,'enabled','2026-04-26 15:21:00','2026-04-26 15:21:00'),(16,'product',104,'连接方式','select','[\"WiFi\", \"蓝牙\", \"Zigbee\", \"有线\"]',NULL,0,0,2,'enabled','2026-04-26 15:21:00','2026-04-26 15:21:00');
/*!40000 ALTER TABLE `category_attribute` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `category_operation_log`
--

DROP TABLE IF EXISTS `category_operation_log`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `category_operation_log` (
  `id` int NOT NULL AUTO_INCREMENT COMMENT '日志 ID',
  `operator_id` int NOT NULL COMMENT '操作人 ID',
  `operator_type` enum('admin','merchant') COLLATE utf8mb4_unicode_ci NOT NULL COMMENT '操作人类型（admin: 平台管理员，merchant: 商家）',
  `operation_type` enum('create','update','delete','enable','disable','audit') COLLATE utf8mb4_unicode_ci NOT NULL COMMENT '操作类型',
  `target_type` enum('service_category','product_category','access_rule','attribute','template') COLLATE utf8mb4_unicode_ci NOT NULL COMMENT '目标类型',
  `target_id` int NOT NULL COMMENT '目标 ID',
  `operation_detail` text COLLATE utf8mb4_unicode_ci COMMENT '操作详情（JSON 格式，记录变更内容）',
  `ip_address` varchar(50) COLLATE utf8mb4_unicode_ci DEFAULT NULL COMMENT '操作 IP 地址',
  `created_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `updated_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  PRIMARY KEY (`id`),
  KEY `idx_operator_id` (`operator_id`),
  KEY `idx_operator_type` (`operator_type`),
  KEY `idx_operation_type` (`operation_type`),
  KEY `idx_target_type` (`target_type`),
  KEY `idx_target_id` (`target_id`),
  KEY `idx_created_at` (`created_at`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='类目操作日志表';
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `category_operation_log`
--

LOCK TABLES `category_operation_log` WRITE;
/*!40000 ALTER TABLE `category_operation_log` DISABLE KEYS */;
/*!40000 ALTER TABLE `category_operation_log` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `collection_record`
--

DROP TABLE IF EXISTS `collection_record`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `collection_record` (
  `id` int NOT NULL AUTO_INCREMENT COMMENT '涓婚敭 ID',
  `loan_type` varchar(50) NOT NULL COMMENT '璐锋?绫诲瀷锛歩nstallment-鍒嗘湡锛宮erchant_loan-鍟嗘埛璐锋?',
  `loan_id` int NOT NULL COMMENT '璐锋? ID',
  `user_id` int DEFAULT NULL COMMENT '鐢ㄦ埛 ID',
  `merchant_id` int DEFAULT NULL COMMENT '鍟嗗? ID',
  `overdue_amount` decimal(12,2) NOT NULL COMMENT '閫炬湡閲戦?',
  `overdue_days` int NOT NULL COMMENT '閫炬湡澶╂暟',
  `collection_method` varchar(50) DEFAULT NULL COMMENT '鍌?敹鏂瑰紡锛歴ms-鐭?俊锛宲hone-鐢佃瘽锛宭etter-淇″嚱锛宭egal-娉曞緥',
  `collection_status` enum('pending','contacted','promised','paid','failed') DEFAULT 'pending' COMMENT '鍌?敹鐘舵?',
  `collector_id` int DEFAULT NULL COMMENT '鍌?敹鍛?ID',
  `collection_note` text COMMENT '鍌?敹璁板綍',
  `promised_payment_date` date DEFAULT NULL COMMENT '鎵胯?杩樻?鏃ユ湡',
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP COMMENT '鍒涘缓鏃堕棿',
  `updated_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '鏇存柊鏃堕棿',
  PRIMARY KEY (`id`),
  KEY `idx_loan_type` (`loan_type`),
  KEY `idx_loan_id` (`loan_id`),
  KEY `idx_user_id` (`user_id`),
  KEY `idx_merchant_id` (`merchant_id`),
  KEY `idx_collection_status` (`collection_status`),
  KEY `idx_overdue_days` (`overdue_days`),
  CONSTRAINT `collection_record_ibfk_1` FOREIGN KEY (`user_id`) REFERENCES `user` (`id`),
  CONSTRAINT `collection_record_ibfk_2` FOREIGN KEY (`merchant_id`) REFERENCES `merchant` (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci COMMENT='鍌?敹璁板綍琛';
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `collection_record`
--

LOCK TABLES `collection_record` WRITE;
/*!40000 ALTER TABLE `collection_record` DISABLE KEYS */;
/*!40000 ALTER TABLE `collection_record` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `credit_assessment`
--

DROP TABLE IF EXISTS `credit_assessment`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `credit_assessment` (
  `id` int NOT NULL AUTO_INCREMENT COMMENT '涓婚敭 ID',
  `user_id` int DEFAULT NULL COMMENT '鐢ㄦ埛 ID',
  `merchant_id` int DEFAULT NULL COMMENT '鍟嗗? ID',
  `credit_score` int NOT NULL COMMENT '淇＄敤璇勫垎锛?00-900锛',
  `credit_level` varchar(10) DEFAULT NULL COMMENT '淇＄敤绛夌骇锛圓AA,AA,A,BBB,BB,B,CCC,CC,C,D锛',
  `assessment_data` json DEFAULT NULL COMMENT '璇勪及鏁版嵁',
  `risk_level` enum('low','medium','high','very_high') DEFAULT 'low' COMMENT '椋庨櫓绛夌骇',
  `assessed_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP COMMENT '璇勪及鏃堕棿',
  `valid_until` date DEFAULT NULL COMMENT '鏈夋晥鏈熻嚦',
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP COMMENT '鍒涘缓鏃堕棿',
  `updated_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '鏇存柊鏃堕棿',
  PRIMARY KEY (`id`),
  KEY `idx_user_id` (`user_id`),
  KEY `idx_merchant_id` (`merchant_id`),
  KEY `idx_credit_score` (`credit_score`),
  KEY `idx_risk_level` (`risk_level`),
  CONSTRAINT `credit_assessment_ibfk_1` FOREIGN KEY (`user_id`) REFERENCES `user` (`id`),
  CONSTRAINT `credit_assessment_ibfk_2` FOREIGN KEY (`merchant_id`) REFERENCES `merchant` (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci COMMENT='淇＄敤璇勪及琛';
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `credit_assessment`
--

LOCK TABLES `credit_assessment` WRITE;
/*!40000 ALTER TABLE `credit_assessment` DISABLE KEYS */;
/*!40000 ALTER TABLE `credit_assessment` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `crm_customer`
--

DROP TABLE IF EXISTS `crm_customer`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `crm_customer` (
  `id` int unsigned NOT NULL AUTO_INCREMENT COMMENT '涓婚敭 ID',
  `user_id` int unsigned DEFAULT NULL COMMENT '鍏宠仈鐢ㄦ埛 ID',
  `name` varchar(100) COLLATE utf8mb4_unicode_ci NOT NULL COMMENT '瀹㈡埛鍚嶇О',
  `phone` varchar(20) COLLATE utf8mb4_unicode_ci DEFAULT NULL COMMENT '鑱旂郴鐢佃瘽',
  `email` varchar(100) COLLATE utf8mb4_unicode_ci DEFAULT NULL COMMENT '閭??',
  `gender` varchar(10) COLLATE utf8mb4_unicode_ci DEFAULT NULL COMMENT '鎬у埆锛歮ale/female/unknown',
  `birthday` date DEFAULT NULL COMMENT '鐢熸棩',
  `address` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL COMMENT '鍦板潃',
  `source` varchar(50) COLLATE utf8mb4_unicode_ci DEFAULT NULL COMMENT '瀹㈡埛鏉ユ簮锛歸eb/app/referral/walk-in',
  `level_id` int unsigned DEFAULT NULL COMMENT '浼氬憳绛夌骇 ID',
  `total_consumption` decimal(10,2) DEFAULT '0.00' COMMENT '绱??娑堣垂閲戦?',
  `last_visit_time` datetime DEFAULT NULL COMMENT '鏈?悗鍒板簵鏃堕棿',
  `remark` text COLLATE utf8mb4_unicode_ci COMMENT '澶囨敞',
  `status` varchar(20) COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'active' COMMENT '鐘舵?锛歛ctive/potential/lost',
  `created_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '鍒涘缓鏃堕棿',
  `updated_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '鏇存柊鏃堕棿',
  PRIMARY KEY (`id`),
  KEY `idx_customer_user_id` (`user_id`),
  KEY `idx_customer_name` (`name`),
  KEY `idx_customer_phone` (`phone`),
  KEY `idx_customer_email` (`email`),
  KEY `idx_customer_level_id` (`level_id`),
  KEY `idx_customer_status` (`status`),
  KEY `idx_customer_created_at` (`created_at`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='瀹㈡埛琛';
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `crm_customer`
--

LOCK TABLES `crm_customer` WRITE;
/*!40000 ALTER TABLE `crm_customer` DISABLE KEYS */;
/*!40000 ALTER TABLE `crm_customer` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `crm_customer_service_agent`
--

DROP TABLE IF EXISTS `crm_customer_service_agent`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `crm_customer_service_agent` (
  `id` int unsigned NOT NULL AUTO_INCREMENT COMMENT '主键 ID',
  `agent_name` varchar(100) COLLATE utf8mb4_unicode_ci NOT NULL COMMENT '客服姓名',
  `agent_code` varchar(50) COLLATE utf8mb4_unicode_ci NOT NULL COMMENT '客服工号',
  `total_tickets` int unsigned DEFAULT '0' COMMENT '总工单数',
  `resolved_tickets` int unsigned DEFAULT '0' COMMENT '已解决工单数',
  `avg_response_time` int unsigned DEFAULT '0' COMMENT '平均响应时间 (秒)',
  `satisfaction_rate` decimal(5,2) DEFAULT '0.00' COMMENT '满意度',
  `status` varchar(20) COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'active' COMMENT '状态',
  `created_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `updated_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_agent_code` (`agent_code`),
  KEY `idx_agent_status` (`status`)
) ENGINE=InnoDB AUTO_INCREMENT=7 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='客服表';
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `crm_customer_service_agent`
--

LOCK TABLES `crm_customer_service_agent` WRITE;
/*!40000 ALTER TABLE `crm_customer_service_agent` DISABLE KEYS */;
INSERT INTO `crm_customer_service_agent` VALUES (1,'客服小王','CS001',150,145,120,98.50,'active','2026-04-26 20:49:48','2026-04-26 20:49:48'),(2,'客服小李','CS002',180,175,90,99.20,'active','2026-04-26 20:49:48','2026-04-26 20:49:48'),(3,'客服小张','CS003',120,115,150,97.80,'active','2026-04-26 20:49:48','2026-04-26 20:49:48'),(4,'客服小赵','CS004',200,190,100,98.90,'active','2026-04-26 20:49:48','2026-04-26 20:49:48'),(5,'客服小刘','CS005',90,85,180,96.50,'active','2026-04-26 20:49:48','2026-04-26 20:49:48');
/*!40000 ALTER TABLE `crm_customer_service_agent` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `crm_customer_service_satisfaction`
--

DROP TABLE IF EXISTS `crm_customer_service_satisfaction`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `crm_customer_service_satisfaction` (
  `id` int unsigned NOT NULL AUTO_INCREMENT COMMENT '主键 ID',
  `ticket_id` int unsigned NOT NULL COMMENT '工单 ID',
  `agent_id` int unsigned DEFAULT NULL COMMENT '客服 ID',
  `satisfaction_score` tinyint unsigned NOT NULL COMMENT '满意度评分 1-5',
  `feedback` text COLLATE utf8mb4_unicode_ci COMMENT '反馈内容',
  `created_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  PRIMARY KEY (`id`),
  KEY `idx_satisfaction_ticket_id` (`ticket_id`),
  KEY `idx_satisfaction_agent_id` (`agent_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='客服满意度表';
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `crm_customer_service_satisfaction`
--

LOCK TABLES `crm_customer_service_satisfaction` WRITE;
/*!40000 ALTER TABLE `crm_customer_service_satisfaction` DISABLE KEYS */;
/*!40000 ALTER TABLE `crm_customer_service_satisfaction` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `crm_customer_service_script`
--

DROP TABLE IF EXISTS `crm_customer_service_script`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `crm_customer_service_script` (
  `id` int unsigned NOT NULL AUTO_INCREMENT COMMENT '主键 ID',
  `script_category` varchar(50) COLLATE utf8mb4_unicode_ci DEFAULT NULL COMMENT '话术分类',
  `script_title` varchar(200) COLLATE utf8mb4_unicode_ci NOT NULL COMMENT '话术标题',
  `script_content` text COLLATE utf8mb4_unicode_ci COMMENT '话术内容',
  `usage_count` int unsigned DEFAULT '0' COMMENT '使用次数',
  `status` varchar(20) COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'active' COMMENT '状态',
  `created_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `updated_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  PRIMARY KEY (`id`),
  KEY `idx_script_category` (`script_category`),
  KEY `idx_script_status` (`status`)
) ENGINE=InnoDB AUTO_INCREMENT=13 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='客服话术表';
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `crm_customer_service_script`
--

LOCK TABLES `crm_customer_service_script` WRITE;
/*!40000 ALTER TABLE `crm_customer_service_script` DISABLE KEYS */;
INSERT INTO `crm_customer_service_script` VALUES (1,'开场白','标准问候语','您好，欢迎咨询！请问有什么可以帮您？',0,'active','2026-04-26 20:49:48','2026-04-26 20:49:48'),(2,'问题处理','质量问题处理','非常抱歉给您带来不便，我们会立即为您处理...',0,'active','2026-04-26 20:49:48','2026-04-26 20:49:48'),(3,'退款流程','退款说明','退款将在 1-3 个工作日内原路返回...',0,'active','2026-04-26 20:49:48','2026-04-26 20:49:48'),(4,'会员权益','会员介绍','我们的会员享有专属折扣、积分翻倍等权益...',0,'active','2026-04-26 20:49:48','2026-04-26 20:49:48'),(5,'投诉处理','投诉安抚','非常理解您的心情，我们一定给您满意的答复...',0,'active','2026-04-26 20:49:48','2026-04-26 20:49:48'),(6,'结束语','标准结束语','感谢您的咨询，祝您生活愉快！',0,'active','2026-04-26 20:49:48','2026-04-26 20:49:48'),(7,'开场白','标准问候语','您好，欢迎咨询！请问有什么可以帮您？',0,'active','2026-04-26 20:50:06','2026-04-26 20:50:06'),(8,'问题处理','质量问题处理','非常抱歉给您带来不便，我们会立即为您处理...',0,'active','2026-04-26 20:50:06','2026-04-26 20:50:06'),(9,'退款流程','退款说明','退款将在 1-3 个工作日内原路返回...',0,'active','2026-04-26 20:50:06','2026-04-26 20:50:06'),(10,'会员权益','会员介绍','我们的会员享有专属折扣、积分翻倍等权益...',0,'active','2026-04-26 20:50:06','2026-04-26 20:50:06'),(11,'投诉处理','投诉安抚','非常理解您的心情，我们一定给您满意的答复...',0,'active','2026-04-26 20:50:06','2026-04-26 20:50:06'),(12,'结束语','标准结束语','感谢您的咨询，祝您生活愉快！',0,'active','2026-04-26 20:50:06','2026-04-26 20:50:06');
/*!40000 ALTER TABLE `crm_customer_service_script` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `crm_customer_service_ticket`
--

DROP TABLE IF EXISTS `crm_customer_service_ticket`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `crm_customer_service_ticket` (
  `id` int unsigned NOT NULL AUTO_INCREMENT COMMENT '主键 ID',
  `user_id` int unsigned DEFAULT NULL COMMENT '用户 ID',
  `ticket_type` varchar(50) COLLATE utf8mb4_unicode_ci DEFAULT NULL COMMENT '工单类型',
  `ticket_content` text COLLATE utf8mb4_unicode_ci COMMENT '工单内容',
  `ticket_status` varchar(20) COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'pending' COMMENT '工单状态',
  `assigned_agent_id` int unsigned DEFAULT NULL COMMENT '分配客服 ID',
  `response_time` datetime DEFAULT NULL COMMENT '响应时间',
  `resolution_time` datetime DEFAULT NULL COMMENT '解决时间',
  `satisfaction_score` tinyint unsigned DEFAULT NULL COMMENT '满意度评分',
  `priority` varchar(20) COLLATE utf8mb4_unicode_ci DEFAULT 'normal' COMMENT '优先级',
  `created_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `updated_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  PRIMARY KEY (`id`),
  KEY `idx_ticket_user_id` (`user_id`),
  KEY `idx_ticket_status` (`ticket_status`),
  KEY `idx_ticket_agent_id` (`assigned_agent_id`),
  KEY `idx_ticket_priority` (`priority`)
) ENGINE=InnoDB AUTO_INCREMENT=21 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='客服工单表';
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `crm_customer_service_ticket`
--

LOCK TABLES `crm_customer_service_ticket` WRITE;
/*!40000 ALTER TABLE `crm_customer_service_ticket` DISABLE KEYS */;
INSERT INTO `crm_customer_service_ticket` VALUES (1,1,'consult','咨询产品使用方法','resolved',1,NULL,NULL,NULL,'normal','2026-04-26 20:49:48','2026-04-26 20:49:48'),(2,2,'complaint','商品质量问题投诉','processing',2,NULL,NULL,NULL,'high','2026-04-26 20:49:48','2026-04-26 20:49:48'),(3,3,'suggest','建议增加新功能','resolved',3,NULL,NULL,NULL,'low','2026-04-26 20:49:48','2026-04-26 20:49:48'),(4,4,'refund','申请退款','pending',NULL,NULL,NULL,NULL,'high','2026-04-26 20:49:48','2026-04-26 20:49:48'),(5,5,'consult','咨询服务流程','resolved',1,NULL,NULL,NULL,'normal','2026-04-26 20:49:48','2026-04-26 20:49:48'),(6,6,'complaint','物流太慢投诉','pending',NULL,NULL,NULL,NULL,'urgent','2026-04-26 20:49:48','2026-04-26 20:49:48'),(7,7,'consult','咨询会员权益','resolved',2,NULL,NULL,NULL,'normal','2026-04-26 20:49:48','2026-04-26 20:49:48'),(8,8,'suggest','建议改进包装','closed',3,NULL,NULL,NULL,'low','2026-04-26 20:49:48','2026-04-26 20:49:48'),(9,9,'refund','商品损坏退款','resolved',4,NULL,NULL,NULL,'high','2026-04-26 20:49:48','2026-04-26 20:49:48'),(10,10,'consult','新用户咨询','pending',NULL,NULL,NULL,NULL,'normal','2026-04-26 20:49:48','2026-04-26 20:49:48'),(11,1,'consult','咨询产品使用方法','resolved',1,NULL,NULL,NULL,'normal','2026-04-26 20:50:06','2026-04-26 20:50:06'),(12,2,'complaint','商品质量问题投诉','processing',2,NULL,NULL,NULL,'high','2026-04-26 20:50:06','2026-04-26 20:50:06'),(13,3,'suggest','建议增加新功能','resolved',3,NULL,NULL,NULL,'low','2026-04-26 20:50:06','2026-04-26 20:50:06'),(14,4,'refund','申请退款','pending',NULL,NULL,NULL,NULL,'high','2026-04-26 20:50:06','2026-04-26 20:50:06'),(15,5,'consult','咨询服务流程','resolved',1,NULL,NULL,NULL,'normal','2026-04-26 20:50:06','2026-04-26 20:50:06'),(16,6,'complaint','物流太慢投诉','pending',NULL,NULL,NULL,NULL,'urgent','2026-04-26 20:50:06','2026-04-26 20:50:06'),(17,7,'consult','咨询会员权益','resolved',2,NULL,NULL,NULL,'normal','2026-04-26 20:50:06','2026-04-26 20:50:06'),(18,8,'suggest','建议改进包装','closed',3,NULL,NULL,NULL,'low','2026-04-26 20:50:06','2026-04-26 20:50:06'),(19,9,'refund','商品损坏退款','resolved',4,NULL,NULL,NULL,'high','2026-04-26 20:50:06','2026-04-26 20:50:06'),(20,10,'consult','新用户咨询','pending',NULL,NULL,NULL,NULL,'normal','2026-04-26 20:50:06','2026-04-26 20:50:06');
/*!40000 ALTER TABLE `crm_customer_service_ticket` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `crm_customer_tag`
--

DROP TABLE IF EXISTS `crm_customer_tag`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `crm_customer_tag` (
  `id` int unsigned NOT NULL AUTO_INCREMENT COMMENT '涓婚敭 ID',
  `name` varchar(50) COLLATE utf8mb4_unicode_ci NOT NULL COMMENT '鏍囩?鍚嶇О',
  `category` varchar(50) COLLATE utf8mb4_unicode_ci DEFAULT NULL COMMENT '鏍囩?鍒嗙被',
  `description` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL COMMENT '鏍囩?鎻忚堪',
  `created_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '鍒涘缓鏃堕棿',
  PRIMARY KEY (`id`),
  KEY `idx_tag_name` (`name`),
  KEY `idx_tag_category` (`category`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='瀹㈡埛鏍囩?琛';
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `crm_customer_tag`
--

LOCK TABLES `crm_customer_tag` WRITE;
/*!40000 ALTER TABLE `crm_customer_tag` DISABLE KEYS */;
/*!40000 ALTER TABLE `crm_customer_tag` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `crm_customer_tag_rel`
--

DROP TABLE IF EXISTS `crm_customer_tag_rel`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `crm_customer_tag_rel` (
  `id` int unsigned NOT NULL AUTO_INCREMENT COMMENT '涓婚敭 ID',
  `customer_id` int unsigned NOT NULL COMMENT '瀹㈡埛 ID',
  `tag_id` int unsigned NOT NULL COMMENT '鏍囩? ID',
  `created_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '鍒涘缓鏃堕棿',
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_customer_tag` (`customer_id`,`tag_id`),
  KEY `idx_customer_tag_customer_id` (`customer_id`),
  KEY `idx_customer_tag_tag_id` (`tag_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='瀹㈡埛鏍囩?鍏宠仈琛';
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `crm_customer_tag_rel`
--

LOCK TABLES `crm_customer_tag_rel` WRITE;
/*!40000 ALTER TABLE `crm_customer_tag_rel` DISABLE KEYS */;
/*!40000 ALTER TABLE `crm_customer_tag_rel` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `crm_follow_up`
--

DROP TABLE IF EXISTS `crm_follow_up`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `crm_follow_up` (
  `id` int unsigned NOT NULL AUTO_INCREMENT COMMENT '涓婚敭 ID',
  `customer_id` int unsigned NOT NULL COMMENT '瀹㈡埛 ID',
  `follow_up_time` datetime NOT NULL COMMENT '璺熻繘鏃堕棿',
  `follow_up_type` varchar(50) COLLATE utf8mb4_unicode_ci DEFAULT NULL COMMENT '璺熻繘鏂瑰紡锛歱hone/wechat/email/visit',
  `follow_up_content` text COLLATE utf8mb4_unicode_ci COMMENT '璺熻繘鍐呭?',
  `next_follow_up_time` datetime DEFAULT NULL COMMENT '涓嬫?璺熻繘鏃堕棿',
  `created_by` int unsigned DEFAULT NULL COMMENT '鍒涘缓浜?ID',
  `created_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '鍒涘缓鏃堕棿',
  PRIMARY KEY (`id`),
  KEY `idx_follow_up_customer_id` (`customer_id`),
  KEY `idx_follow_up_time` (`follow_up_time`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='瀹㈡埛璺熻繘璁板綍琛';
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `crm_follow_up`
--

LOCK TABLES `crm_follow_up` WRITE;
/*!40000 ALTER TABLE `crm_follow_up` DISABLE KEYS */;
/*!40000 ALTER TABLE `crm_follow_up` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `crm_marketing_campaign`
--

DROP TABLE IF EXISTS `crm_marketing_campaign`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `crm_marketing_campaign` (
  `id` int unsigned NOT NULL AUTO_INCREMENT COMMENT '主键 ID',
  `campaign_name` varchar(200) COLLATE utf8mb4_unicode_ci NOT NULL COMMENT '活动名称',
  `campaign_type` varchar(50) COLLATE utf8mb4_unicode_ci DEFAULT NULL COMMENT '活动类型',
  `description` varchar(500) COLLATE utf8mb4_unicode_ci DEFAULT NULL COMMENT '活动描述',
  `start_time` datetime DEFAULT NULL COMMENT '开始时间',
  `end_time` datetime DEFAULT NULL COMMENT '结束时间',
  `budget` decimal(10,2) DEFAULT '0.00' COMMENT '预算',
  `rules` json DEFAULT NULL COMMENT '活动规则',
  `target_audience` varchar(100) COLLATE utf8mb4_unicode_ci DEFAULT NULL COMMENT '目标受众',
  `status` varchar(20) COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'draft' COMMENT '状态',
  `created_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `updated_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  PRIMARY KEY (`id`),
  KEY `idx_campaign_type` (`campaign_type`),
  KEY `idx_campaign_status` (`status`),
  KEY `idx_campaign_time` (`start_time`,`end_time`)
) ENGINE=InnoDB AUTO_INCREMENT=9 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='营销活动表';
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `crm_marketing_campaign`
--

LOCK TABLES `crm_marketing_campaign` WRITE;
/*!40000 ALTER TABLE `crm_marketing_campaign` DISABLE KEYS */;
INSERT INTO `crm_marketing_campaign` VALUES (1,'春季促销','discount',NULL,'2026-03-27 20:49:48','2026-05-26 20:49:48',50000.00,NULL,NULL,'active','2026-04-26 20:49:48','2026-04-26 20:49:48'),(2,'新用户专享','new_user',NULL,'2026-02-25 20:49:48','2026-06-25 20:49:48',20000.00,NULL,NULL,'active','2026-04-26 20:49:48','2026-04-26 20:49:48'),(3,'会员日特惠','member_day',NULL,'2026-04-11 20:49:48','2026-05-11 20:49:48',30000.00,NULL,NULL,'active','2026-04-26 20:49:48','2026-04-26 20:49:48'),(4,'双 11 大促','festival',NULL,'2026-11-01 00:00:00','2026-11-11 00:00:00',100000.00,NULL,NULL,'draft','2026-04-26 20:49:48','2026-04-26 20:49:48'),(5,'春季促销','discount',NULL,'2026-03-27 20:50:06','2026-05-26 20:50:06',50000.00,NULL,NULL,'active','2026-04-26 20:50:06','2026-04-26 20:50:06'),(6,'新用户专享','new_user',NULL,'2026-02-25 20:50:06','2026-06-25 20:50:06',20000.00,NULL,NULL,'active','2026-04-26 20:50:06','2026-04-26 20:50:06'),(7,'会员日特惠','member_day',NULL,'2026-04-11 20:50:06','2026-05-11 20:50:06',30000.00,NULL,NULL,'active','2026-04-26 20:50:06','2026-04-26 20:50:06'),(8,'双 11 大促','festival',NULL,'2026-11-01 00:00:00','2026-11-11 00:00:00',100000.00,NULL,NULL,'draft','2026-04-26 20:50:06','2026-04-26 20:50:06');
/*!40000 ALTER TABLE `crm_marketing_campaign` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `crm_marketing_coupon`
--

DROP TABLE IF EXISTS `crm_marketing_coupon`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `crm_marketing_coupon` (
  `id` int unsigned NOT NULL AUTO_INCREMENT COMMENT '主键 ID',
  `campaign_id` int unsigned DEFAULT NULL COMMENT '关联活动 ID',
  `coupon_name` varchar(100) COLLATE utf8mb4_unicode_ci NOT NULL COMMENT '优惠券名称',
  `coupon_type` varchar(50) COLLATE utf8mb4_unicode_ci DEFAULT NULL COMMENT '优惠券类型',
  `discount_value` decimal(10,2) DEFAULT '0.00' COMMENT '优惠金额/折扣',
  `min_purchase` decimal(10,2) DEFAULT '0.00' COMMENT '最低消费',
  `total_count` int unsigned DEFAULT '0' COMMENT '发放总数',
  `issued_count` int unsigned DEFAULT '0' COMMENT '已发放数量',
  `used_count` int unsigned DEFAULT '0' COMMENT '已使用数量',
  `start_time` datetime DEFAULT NULL COMMENT '开始时间',
  `end_time` datetime DEFAULT NULL COMMENT '结束时间',
  `status` varchar(20) COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'active' COMMENT '状态',
  `created_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `updated_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  PRIMARY KEY (`id`),
  KEY `idx_coupon_campaign_id` (`campaign_id`),
  KEY `idx_coupon_type` (`coupon_type`),
  KEY `idx_coupon_status` (`status`),
  KEY `idx_coupon_time` (`start_time`,`end_time`)
) ENGINE=InnoDB AUTO_INCREMENT=8 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='优惠券表';
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `crm_marketing_coupon`
--

LOCK TABLES `crm_marketing_coupon` WRITE;
/*!40000 ALTER TABLE `crm_marketing_coupon` DISABLE KEYS */;
INSERT INTO `crm_marketing_coupon` VALUES (1,NULL,'满 100 减 20','discount',20.00,100.00,1000,850,600,NULL,NULL,'active','2026-04-26 20:49:48','2026-04-26 20:49:48'),(2,NULL,'满 200 减 50','discount',50.00,200.00,500,420,300,NULL,NULL,'active','2026-04-26 20:49:48','2026-04-26 20:49:48'),(3,NULL,'8.5 折优惠券','percentage',0.85,150.00,300,250,180,NULL,NULL,'active','2026-04-26 20:49:48','2026-04-26 20:49:48'),(4,NULL,'新用户 50 元','new_user',50.00,200.00,200,180,120,NULL,NULL,'active','2026-04-26 20:49:48','2026-04-26 20:49:48'),(5,NULL,'满 100 减 20','discount',20.00,100.00,1000,850,600,NULL,NULL,'active','2026-04-26 20:50:06','2026-04-26 20:50:06'),(6,NULL,'满 200 减 50','discount',50.00,200.00,500,420,300,NULL,NULL,'active','2026-04-26 20:50:06','2026-04-26 20:50:06'),(7,NULL,'新用户 50 元','new_user',50.00,200.00,200,180,120,NULL,NULL,'active','2026-04-26 20:50:06','2026-04-26 20:50:06');
/*!40000 ALTER TABLE `crm_marketing_coupon` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `crm_marketing_coupon_instance`
--

DROP TABLE IF EXISTS `crm_marketing_coupon_instance`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `crm_marketing_coupon_instance` (
  `id` int unsigned NOT NULL AUTO_INCREMENT COMMENT '主键 ID',
  `coupon_id` int unsigned NOT NULL COMMENT '优惠券 ID',
  `user_id` int unsigned NOT NULL COMMENT '用户 ID',
  `status` varchar(20) COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'unused' COMMENT '状态',
  `used_time` datetime DEFAULT NULL COMMENT '使用时间',
  `order_id` int unsigned DEFAULT NULL COMMENT '使用订单 ID',
  `valid_from` datetime DEFAULT NULL COMMENT '有效期开始',
  `valid_to` datetime DEFAULT NULL COMMENT '有效期结束',
  `created_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  PRIMARY KEY (`id`),
  KEY `idx_instance_coupon_id` (`coupon_id`),
  KEY `idx_instance_user_id` (`user_id`),
  KEY `idx_instance_status` (`status`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='优惠券实例表';
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `crm_marketing_coupon_instance`
--

LOCK TABLES `crm_marketing_coupon_instance` WRITE;
/*!40000 ALTER TABLE `crm_marketing_coupon_instance` DISABLE KEYS */;
/*!40000 ALTER TABLE `crm_marketing_coupon_instance` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `crm_marketing_statistics`
--

DROP TABLE IF EXISTS `crm_marketing_statistics`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `crm_marketing_statistics` (
  `id` int unsigned NOT NULL AUTO_INCREMENT COMMENT '主键 ID',
  `campaign_id` int unsigned NOT NULL COMMENT '活动 ID',
  `stat_date` date NOT NULL COMMENT '统计日期',
  `participation_count` int unsigned DEFAULT '0' COMMENT '参与人数',
  `conversion_rate` decimal(5,4) DEFAULT '0.0000' COMMENT '转化率',
  `roi` decimal(5,2) DEFAULT '0.00' COMMENT '投资回报率',
  `order_count` int unsigned DEFAULT '0' COMMENT '订单数',
  `total_amount` decimal(10,2) DEFAULT '0.00' COMMENT '总金额',
  `created_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  PRIMARY KEY (`id`),
  KEY `idx_stat_campaign_id` (`campaign_id`),
  KEY `idx_stat_date` (`stat_date`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='营销统计表';
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `crm_marketing_statistics`
--

LOCK TABLES `crm_marketing_statistics` WRITE;
/*!40000 ALTER TABLE `crm_marketing_statistics` DISABLE KEYS */;
/*!40000 ALTER TABLE `crm_marketing_statistics` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `crm_member_benefit`
--

DROP TABLE IF EXISTS `crm_member_benefit`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `crm_member_benefit` (
  `id` int unsigned NOT NULL AUTO_INCREMENT COMMENT '主键 ID',
  `level_id` int unsigned NOT NULL COMMENT '会员等级 ID',
  `benefit_type` varchar(50) COLLATE utf8mb4_unicode_ci DEFAULT NULL COMMENT '权益类型：discount/points/service/gift',
  `benefit_name` varchar(100) COLLATE utf8mb4_unicode_ci NOT NULL COMMENT '权益名称',
  `benefit_value` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL COMMENT '权益值',
  `description` varchar(500) COLLATE utf8mb4_unicode_ci DEFAULT NULL COMMENT '权益描述',
  `sort_order` int unsigned DEFAULT '0' COMMENT '排序',
  `status` varchar(20) COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'active' COMMENT '状态：active/inactive',
  `created_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `updated_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  PRIMARY KEY (`id`),
  KEY `idx_benefit_level_id` (`level_id`),
  KEY `idx_benefit_type` (`benefit_type`),
  KEY `idx_benefit_status` (`status`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='会员权益表';
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `crm_member_benefit`
--

LOCK TABLES `crm_member_benefit` WRITE;
/*!40000 ALTER TABLE `crm_member_benefit` DISABLE KEYS */;
/*!40000 ALTER TABLE `crm_member_benefit` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `crm_member_level`
--

DROP TABLE IF EXISTS `crm_member_level`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `crm_member_level` (
  `id` int unsigned NOT NULL AUTO_INCREMENT COMMENT '主键 ID',
  `level_name` varchar(50) COLLATE utf8mb4_unicode_ci NOT NULL COMMENT '等级名称',
  `level_code` varchar(20) COLLATE utf8mb4_unicode_ci NOT NULL COMMENT '等级代码：V1/V2/V3/V4/V5',
  `benefits` json DEFAULT NULL COMMENT '权益配置',
  `upgrade_condition` decimal(10,2) DEFAULT '0.00' COMMENT '升级条件（消费金额）',
  `discount_rate` decimal(3,2) DEFAULT '1.00' COMMENT '折扣率',
  `status` varchar(20) COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'active' COMMENT '状态：active/inactive',
  `created_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `updated_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_level_code` (`level_code`),
  KEY `idx_level_status` (`status`)
) ENGINE=InnoDB AUTO_INCREMENT=12 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='会员等级表';
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `crm_member_level`
--

LOCK TABLES `crm_member_level` WRITE;
/*!40000 ALTER TABLE `crm_member_level` DISABLE KEYS */;
INSERT INTO `crm_member_level` VALUES (1,'普通会员','V1','{\"discount\": \"无折扣\", \"points_multiplier\": 1.0}',0.00,1.00,'active','2026-04-26 20:48:54','2026-04-26 20:48:54'),(2,'白银会员','V2','{\"discount\": \"95 折\", \"points_multiplier\": 1.2}',1000.00,0.95,'active','2026-04-26 20:48:54','2026-04-26 20:48:54'),(3,'黄金会员','V3','{\"discount\": \"9 折\", \"points_multiplier\": 1.5}',5000.00,0.90,'active','2026-04-26 20:48:54','2026-04-26 20:48:54'),(4,'铂金会员','V4','{\"discount\": \"85 折\", \"points_multiplier\": 1.8}',10000.00,0.85,'active','2026-04-26 20:48:54','2026-04-26 20:48:54'),(5,'钻石会员','V5','{\"discount\": \"8 折\", \"points_multiplier\": 2.0}',20000.00,0.80,'active','2026-04-26 20:48:54','2026-04-26 20:48:54');
/*!40000 ALTER TABLE `crm_member_level` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `crm_member_points`
--

DROP TABLE IF EXISTS `crm_member_points`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `crm_member_points` (
  `id` int unsigned NOT NULL AUTO_INCREMENT COMMENT '主键 ID',
  `user_id` int unsigned NOT NULL COMMENT '用户 ID',
  `total_points` int unsigned DEFAULT '0' COMMENT '总积分',
  `available_points` int unsigned DEFAULT '0' COMMENT '可用积分',
  `used_points` int unsigned DEFAULT '0' COMMENT '已用积分',
  `frozen_points` int unsigned DEFAULT '0' COMMENT '冻结积分',
  `last_change_time` datetime DEFAULT NULL COMMENT '最后变更时间',
  `created_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `updated_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_points_user_id` (`user_id`),
  KEY `idx_points_total` (`total_points`)
) ENGINE=InnoDB AUTO_INCREMENT=12 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='会员积分表';
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `crm_member_points`
--

LOCK TABLES `crm_member_points` WRITE;
/*!40000 ALTER TABLE `crm_member_points` DISABLE KEYS */;
INSERT INTO `crm_member_points` VALUES (1,1,3500,3000,500,0,NULL,'2026-04-26 20:49:48','2026-04-26 20:49:48'),(2,2,5200,4800,400,0,NULL,'2026-04-26 20:49:48','2026-04-26 20:49:48'),(3,3,1800,1500,300,0,NULL,'2026-04-26 20:49:48','2026-04-26 20:49:48'),(4,4,600,600,0,0,NULL,'2026-04-26 20:49:48','2026-04-26 20:49:48'),(5,5,1200,1000,200,0,NULL,'2026-04-26 20:49:48','2026-04-26 20:49:48'),(6,6,200,200,0,0,NULL,'2026-04-26 20:49:48','2026-04-26 20:49:48'),(7,7,100,100,0,0,NULL,'2026-04-26 20:49:48','2026-04-26 20:49:48'),(8,8,8500,7500,1000,0,NULL,'2026-04-26 20:49:48','2026-04-26 20:49:48'),(9,9,10200,9000,1200,0,NULL,'2026-04-26 20:49:48','2026-04-26 20:49:48'),(10,10,50,50,0,0,NULL,'2026-04-26 20:49:48','2026-04-26 20:49:48');
/*!40000 ALTER TABLE `crm_member_points` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `crm_member_points_log`
--

DROP TABLE IF EXISTS `crm_member_points_log`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `crm_member_points_log` (
  `id` int unsigned NOT NULL AUTO_INCREMENT COMMENT '主键 ID',
  `user_id` int unsigned NOT NULL COMMENT '用户 ID',
  `points_change` int NOT NULL COMMENT '积分变化',
  `balance_after` int unsigned DEFAULT NULL COMMENT '变化后余额',
  `change_type` varchar(50) COLLATE utf8mb4_unicode_ci DEFAULT NULL COMMENT '变化类型',
  `change_reason` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL COMMENT '变化原因',
  `reference_id` int unsigned DEFAULT NULL COMMENT '关联业务 ID',
  `created_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  PRIMARY KEY (`id`),
  KEY `idx_points_log_user_id` (`user_id`),
  KEY `idx_points_log_type` (`change_type`),
  KEY `idx_points_log_created_at` (`created_at`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='会员积分流水表';
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `crm_member_points_log`
--

LOCK TABLES `crm_member_points_log` WRITE;
/*!40000 ALTER TABLE `crm_member_points_log` DISABLE KEYS */;
/*!40000 ALTER TABLE `crm_member_points_log` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `crm_member_statistics`
--

DROP TABLE IF EXISTS `crm_member_statistics`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `crm_member_statistics` (
  `id` int unsigned NOT NULL AUTO_INCREMENT COMMENT '主键 ID',
  `stat_date` date NOT NULL COMMENT '统计日期',
  `total_members` int unsigned DEFAULT '0' COMMENT '总会员数',
  `active_members` int unsigned DEFAULT '0' COMMENT '活跃会员数',
  `new_members` int unsigned DEFAULT '0' COMMENT '新增会员数',
  `renewal_members` int unsigned DEFAULT '0' COMMENT '续费会员数',
  `level_distribution` json DEFAULT NULL COMMENT '等级分布',
  `total_consumption` decimal(10,2) DEFAULT '0.00' COMMENT '总消费金额',
  `avg_consumption` decimal(10,2) DEFAULT '0.00' COMMENT '平均消费金额',
  `total_points_earned` int unsigned DEFAULT '0' COMMENT '总获得积分',
  `total_points_used` int unsigned DEFAULT '0' COMMENT '总使用积分',
  `created_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_stat_date` (`stat_date`),
  KEY `idx_stat_created_at` (`created_at`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='会员统计表';
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `crm_member_statistics`
--

LOCK TABLES `crm_member_statistics` WRITE;
/*!40000 ALTER TABLE `crm_member_statistics` DISABLE KEYS */;
/*!40000 ALTER TABLE `crm_member_statistics` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `crm_reputation_incentive`
--

DROP TABLE IF EXISTS `crm_reputation_incentive`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `crm_reputation_incentive` (
  `id` int unsigned NOT NULL AUTO_INCREMENT COMMENT '主键 ID',
  `incentive_type` varchar(50) COLLATE utf8mb4_unicode_ci DEFAULT NULL COMMENT '激励类型',
  `incentive_name` varchar(100) COLLATE utf8mb4_unicode_ci NOT NULL COMMENT '激励名称',
  `incentive_rule` json DEFAULT NULL COMMENT '激励规则',
  `reward_type` varchar(50) COLLATE utf8mb4_unicode_ci DEFAULT NULL COMMENT '奖励类型',
  `reward_value` varchar(100) COLLATE utf8mb4_unicode_ci DEFAULT NULL COMMENT '奖励值',
  `total_count` int unsigned DEFAULT '0' COMMENT '总次数',
  `used_count` int unsigned DEFAULT '0' COMMENT '已使用次数',
  `status` varchar(20) COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'active' COMMENT '状态',
  `created_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `updated_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  PRIMARY KEY (`id`),
  KEY `idx_incentive_type` (`incentive_type`),
  KEY `idx_incentive_status` (`status`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='好评激励表';
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `crm_reputation_incentive`
--

LOCK TABLES `crm_reputation_incentive` WRITE;
/*!40000 ALTER TABLE `crm_reputation_incentive` DISABLE KEYS */;
/*!40000 ALTER TABLE `crm_reputation_incentive` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `crm_reputation_review`
--

DROP TABLE IF EXISTS `crm_reputation_review`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `crm_reputation_review` (
  `id` int unsigned NOT NULL AUTO_INCREMENT COMMENT '主键 ID',
  `user_id` int unsigned DEFAULT NULL COMMENT '用户 ID',
  `review_type` varchar(50) COLLATE utf8mb4_unicode_ci DEFAULT NULL COMMENT '评价类型',
  `review_target_id` int unsigned DEFAULT NULL COMMENT '评价目标 ID',
  `review_content` text COLLATE utf8mb4_unicode_ci COMMENT '评价内容',
  `review_rating` tinyint unsigned DEFAULT '5' COMMENT '评分 1-5',
  `is_verified` tinyint(1) DEFAULT '0' COMMENT '是否审核通过',
  `is_incentivized` tinyint(1) DEFAULT '0' COMMENT '是否已激励',
  `created_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `updated_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  PRIMARY KEY (`id`),
  KEY `idx_review_user_id` (`user_id`),
  KEY `idx_review_type` (`review_type`),
  KEY `idx_review_rating` (`review_rating`),
  KEY `idx_review_verified` (`is_verified`)
) ENGINE=InnoDB AUTO_INCREMENT=21 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='口碑评价表';
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `crm_reputation_review`
--

LOCK TABLES `crm_reputation_review` WRITE;
/*!40000 ALTER TABLE `crm_reputation_review` DISABLE KEYS */;
INSERT INTO `crm_reputation_review` VALUES (1,1,'service',NULL,'服务非常好，很满意！',5,1,0,'2026-04-26 20:49:48','2026-04-26 20:49:48'),(2,2,'product',NULL,'商品质量不错',5,1,0,'2026-04-26 20:49:48','2026-04-26 20:49:48'),(3,3,'service',NULL,'整体还可以',4,1,0,'2026-04-26 20:49:48','2026-04-26 20:49:48'),(4,4,'product',NULL,'商品一般般',3,1,0,'2026-04-26 20:49:48','2026-04-26 20:49:48'),(5,5,'service',NULL,'服务态度不好',2,0,0,'2026-04-26 20:49:48','2026-04-26 20:49:48'),(6,6,'product',NULL,'商品有损坏',1,0,0,'2026-04-26 20:49:48','2026-04-26 20:49:48'),(7,7,'service',NULL,'非常好的体验',5,1,0,'2026-04-26 20:49:48','2026-04-26 20:49:48'),(8,8,'product',NULL,'超级满意',5,1,0,'2026-04-26 20:49:48','2026-04-26 20:49:48'),(9,9,'service',NULL,'专业靠谱',5,1,0,'2026-04-26 20:49:48','2026-04-26 20:49:48'),(10,10,'product',NULL,'第一次购买，还行',4,1,0,'2026-04-26 20:49:48','2026-04-26 20:49:48'),(11,1,'service',NULL,'服务非常好，很满意！',5,1,0,'2026-04-26 20:50:06','2026-04-26 20:50:06'),(12,2,'product',NULL,'商品质量不错',5,1,0,'2026-04-26 20:50:06','2026-04-26 20:50:06'),(13,3,'service',NULL,'整体还可以',4,1,0,'2026-04-26 20:50:06','2026-04-26 20:50:06'),(14,4,'product',NULL,'商品一般般',3,1,0,'2026-04-26 20:50:06','2026-04-26 20:50:06'),(15,5,'service',NULL,'服务态度不好',2,0,0,'2026-04-26 20:50:06','2026-04-26 20:50:06'),(16,6,'product',NULL,'商品有损坏',1,0,0,'2026-04-26 20:50:06','2026-04-26 20:50:06'),(17,7,'service',NULL,'非常好的体验',5,1,0,'2026-04-26 20:50:06','2026-04-26 20:50:06'),(18,8,'product',NULL,'超级满意',5,1,0,'2026-04-26 20:50:06','2026-04-26 20:50:06'),(19,9,'service',NULL,'专业靠谱',5,1,0,'2026-04-26 20:50:06','2026-04-26 20:50:06'),(20,10,'product',NULL,'第一次购买，还行',4,1,0,'2026-04-26 20:50:06','2026-04-26 20:50:06');
/*!40000 ALTER TABLE `crm_reputation_review` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `crm_reputation_statistics`
--

DROP TABLE IF EXISTS `crm_reputation_statistics`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `crm_reputation_statistics` (
  `id` int unsigned NOT NULL AUTO_INCREMENT COMMENT '主键 ID',
  `target_type` varchar(50) COLLATE utf8mb4_unicode_ci NOT NULL COMMENT '目标类型',
  `target_id` int unsigned NOT NULL COMMENT '目标 ID',
  `positive_count` int unsigned DEFAULT '0' COMMENT '好评数',
  `negative_count` int unsigned DEFAULT '0' COMMENT '差评数',
  `neutral_count` int unsigned DEFAULT '0' COMMENT '中评数',
  `avg_rating` decimal(3,2) DEFAULT '0.00' COMMENT '平均评分',
  `trend_data` json DEFAULT NULL COMMENT '趋势数据',
  `created_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `updated_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  PRIMARY KEY (`id`),
  KEY `idx_stat_target` (`target_type`,`target_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='口碑统计表';
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `crm_reputation_statistics`
--

LOCK TABLES `crm_reputation_statistics` WRITE;
/*!40000 ALTER TABLE `crm_reputation_statistics` DISABLE KEYS */;
/*!40000 ALTER TABLE `crm_reputation_statistics` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `crm_user_behavior`
--

DROP TABLE IF EXISTS `crm_user_behavior`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `crm_user_behavior` (
  `id` int NOT NULL AUTO_INCREMENT COMMENT '涓婚敭 ID',
  `user_id` int NOT NULL COMMENT '鐢ㄦ埛 ID',
  `behavior_type` varchar(50) NOT NULL COMMENT '琛屼负绫诲瀷',
  `behavior_content` text COMMENT '琛屼负鍐呭?',
  `target_type` varchar(50) DEFAULT NULL COMMENT '鐩?爣绫诲瀷',
  `target_id` int DEFAULT NULL COMMENT '鐩?爣 ID',
  `duration` int DEFAULT NULL COMMENT '鎸佺画鏃堕棿 (绉?',
  `device_type` varchar(50) DEFAULT NULL COMMENT '璁惧?绫诲瀷',
  `ip_address` varchar(50) DEFAULT NULL COMMENT 'IP 鍦板潃',
  `created_at` datetime DEFAULT CURRENT_TIMESTAMP COMMENT '鍒涘缓鏃堕棿',
  PRIMARY KEY (`id`),
  KEY `idx_user_id` (`user_id`),
  KEY `idx_behavior_type` (`behavior_type`),
  KEY `idx_created_at` (`created_at`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci COMMENT='CRM 鐢ㄦ埛琛屼负琛';
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `crm_user_behavior`
--

LOCK TABLES `crm_user_behavior` WRITE;
/*!40000 ALTER TABLE `crm_user_behavior` DISABLE KEYS */;
/*!40000 ALTER TABLE `crm_user_behavior` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `crm_user_profile`
--

DROP TABLE IF EXISTS `crm_user_profile`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `crm_user_profile` (
  `id` int NOT NULL AUTO_INCREMENT COMMENT '涓婚敭 ID',
  `user_id` int NOT NULL COMMENT '鐢ㄦ埛 ID',
  `nickname` varchar(100) DEFAULT NULL COMMENT '鏄电О',
  `gender` varchar(10) DEFAULT NULL COMMENT '鎬у埆',
  `birthday` datetime DEFAULT NULL COMMENT '鐢熸棩',
  `avatar` varchar(255) DEFAULT NULL COMMENT '澶村儚',
  `phone` varchar(20) DEFAULT NULL COMMENT '鎵嬫満鍙',
  `email` varchar(100) DEFAULT NULL COMMENT '閭??',
  `total_consumption` decimal(10,2) DEFAULT '0.00' COMMENT '鎬绘秷璐归噾棰',
  `order_count` int DEFAULT '0' COMMENT '璁㈠崟鏁伴噺',
  `last_order_time` datetime DEFAULT NULL COMMENT '鏈?悗涓嬪崟鏃堕棿',
  `member_level` varchar(50) DEFAULT NULL COMMENT '浼氬憳绛夌骇',
  `points` int DEFAULT '0' COMMENT '绉?垎',
  `risk_level` varchar(20) DEFAULT 'low' COMMENT '椋庨櫓绛夌骇 (low/medium/high)',
  `churn_risk` varchar(20) DEFAULT 'low' COMMENT '娴佸け椋庨櫓 (low/medium/high)',
  `created_at` datetime DEFAULT CURRENT_TIMESTAMP COMMENT '鍒涘缓鏃堕棿',
  `updated_at` datetime DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '鏇存柊鏃堕棿',
  PRIMARY KEY (`id`),
  KEY `idx_user_id` (`user_id`),
  KEY `idx_risk_level` (`risk_level`),
  KEY `idx_churn_risk` (`churn_risk`)
) ENGINE=InnoDB AUTO_INCREMENT=33 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci COMMENT='CRM 鐢ㄦ埛妗ｆ?琛';
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `crm_user_profile`
--

LOCK TABLES `crm_user_profile` WRITE;
/*!40000 ALTER TABLE `crm_user_profile` DISABLE KEYS */;
INSERT INTO `crm_user_profile` VALUES (1,1,'张三','male','1990-05-15 00:00:00','/avatar/1.jpg','13800138001','zhangsan@example.com',15000.00,25,'2026-04-21 20:47:29','黄金会员',3500,'low','low','2026-04-26 20:47:29','2026-04-26 20:47:29'),(2,2,'李四','female','1992-08-20 00:00:00','/avatar/2.jpg','13800138002','lisi@example.com',8000.00,15,'2026-04-23 20:47:29','白银会员',1800,'low','low','2026-04-26 20:47:29','2026-04-26 20:47:29'),(3,3,'王五','male','1988-12-10 00:00:00','/avatar/3.jpg','13800138003','wangwu@example.com',25000.00,40,'2026-04-25 20:47:29','铂金会员',8000,'low','low','2026-04-26 20:47:29','2026-04-26 20:47:29'),(4,4,'赵六','female','1995-03-25 00:00:00','/avatar/4.jpg','13800138004','zhaoliu@example.com',3000.00,8,'2026-04-11 20:47:29','普通会员',500,'medium','medium','2026-04-26 20:47:29','2026-04-26 20:47:29'),(5,5,'钱七','male','1991-07-18 00:00:00','/avatar/5.jpg','13800138005','qianqi@example.com',5000.00,10,'2026-04-06 20:47:29','白银会员',1200,'medium','medium','2026-04-26 20:47:29','2026-04-26 20:47:29'),(6,6,'孙八','female','1993-11-05 00:00:00','/avatar/6.jpg','13800138006','sunba@example.com',1000.00,3,'2026-02-25 20:47:29','普通会员',150,'high','high','2026-04-26 20:47:29','2026-04-26 20:47:29'),(7,7,'周九','male','1989-06-30 00:00:00','/avatar/7.jpg','13800138007','zhoujiu@example.com',500.00,1,'2026-01-26 20:47:29','普通会员',50,'high','high','2026-04-26 20:47:29','2026-04-26 20:47:29'),(8,8,'吴十','female','1987-02-14 00:00:00','/avatar/8.jpg','13800138008','wushi@example.com',35000.00,60,'2026-04-24 20:47:29','钻石会员',15000,'low','low','2026-04-26 20:47:29','2026-04-26 20:47:29'),(9,9,'郑十一','male','1994-09-08 00:00:00','/avatar/9.jpg','13800138009','zhengshiyi@example.com',28000.00,45,'2026-04-19 20:47:29','钻石会员',12000,'low','low','2026-04-26 20:47:29','2026-04-26 20:47:29'),(10,10,'小美','female','1998-04-12 00:00:00','/avatar/10.jpg','13800138010','xiaomei@example.com',200.00,1,'2026-04-25 20:47:29','普通会员',100,'low','low','2026-04-26 20:47:29','2026-04-26 20:47:29'),(11,11,'老王','male','1985-10-20 00:00:00','/avatar/11.jpg','13800138011','laowang@example.com',12000.00,20,'2025-12-27 20:47:29','黄金会员',4000,'medium','high','2026-04-26 20:47:29','2026-04-26 20:47:29'),(12,12,'刘女士','female','1992-01-15 00:00:00','/avatar/12.jpg','13800138012','liunvshi@example.com',6000.00,12,'2026-04-16 20:47:29','白银会员',2000,'high','medium','2026-04-26 20:47:29','2026-04-26 20:47:29'),(13,1,'张三','male',NULL,NULL,'13800138001','zhangsan@example.com',15000.00,25,NULL,'黄金会员',3500,'low','low','2026-04-26 20:49:48','2026-04-26 20:49:48'),(14,2,'李四','female',NULL,NULL,'13800138002','lisi@example.com',22000.00,38,NULL,'铂金会员',5200,'low','low','2026-04-26 20:49:48','2026-04-26 20:49:48'),(15,3,'王五','male',NULL,NULL,'13800138003','wangwu@example.com',8000.00,15,NULL,'白银会员',1800,'low','medium','2026-04-26 20:49:48','2026-04-26 20:49:48'),(16,4,'赵六','female',NULL,NULL,'13800138004','zhaoliu@example.com',3000.00,5,NULL,'普通会员',600,'medium','high','2026-04-26 20:49:48','2026-04-26 20:49:48'),(17,5,'钱七','male',NULL,NULL,'13800138005','qianqi@example.com',5500.00,8,NULL,'白银会员',1200,'medium','high','2026-04-26 20:49:48','2026-04-26 20:49:48'),(18,6,'孙八','female',NULL,NULL,'13800138006','sunba@example.com',1200.00,2,NULL,'普通会员',200,'high','high','2026-04-26 20:49:48','2026-04-26 20:49:48'),(19,7,'周九','male',NULL,NULL,'13800138007','zhoujiu@example.com',800.00,1,NULL,'普通会员',100,'high','high','2026-04-26 20:49:48','2026-04-26 20:49:48'),(20,8,'吴十','female',NULL,NULL,'13800138008','wushi@example.com',35000.00,52,NULL,'钻石会员',8500,'low','low','2026-04-26 20:49:48','2026-04-26 20:49:48'),(21,9,'郑十一','male',NULL,NULL,'13800138009','zhengshi@example.com',42000.00,65,NULL,'钻石会员',10200,'low','low','2026-04-26 20:49:48','2026-04-26 20:49:48'),(22,10,'王十二','female',NULL,NULL,'13800138010','wangshi@example.com',200.00,1,NULL,'普通会员',50,'low','medium','2026-04-26 20:49:48','2026-04-26 20:49:48'),(23,1,'张三','male',NULL,NULL,'13800138001','zhangsan@example.com',15000.00,25,NULL,'黄金会员',3500,'low','low','2026-04-26 20:50:06','2026-04-26 20:50:06'),(24,2,'李四','female',NULL,NULL,'13800138002','lisi@example.com',22000.00,38,NULL,'铂金会员',5200,'low','low','2026-04-26 20:50:06','2026-04-26 20:50:06'),(25,3,'王五','male',NULL,NULL,'13800138003','wangwu@example.com',8000.00,15,NULL,'白银会员',1800,'low','medium','2026-04-26 20:50:06','2026-04-26 20:50:06'),(26,4,'赵六','female',NULL,NULL,'13800138004','zhaoliu@example.com',3000.00,5,NULL,'普通会员',600,'medium','high','2026-04-26 20:50:06','2026-04-26 20:50:06'),(27,5,'钱七','male',NULL,NULL,'13800138005','qianqi@example.com',5500.00,8,NULL,'白银会员',1200,'medium','high','2026-04-26 20:50:06','2026-04-26 20:50:06'),(28,6,'孙八','female',NULL,NULL,'13800138006','sunba@example.com',1200.00,2,NULL,'普通会员',200,'high','high','2026-04-26 20:50:06','2026-04-26 20:50:06'),(29,7,'周九','male',NULL,NULL,'13800138007','zhoujiu@example.com',800.00,1,NULL,'普通会员',100,'high','high','2026-04-26 20:50:06','2026-04-26 20:50:06'),(30,8,'吴十','female',NULL,NULL,'13800138008','wushi@example.com',35000.00,52,NULL,'钻石会员',8500,'low','low','2026-04-26 20:50:06','2026-04-26 20:50:06'),(31,9,'郑十一','male',NULL,NULL,'13800138009','zhengshi@example.com',42000.00,65,NULL,'钻石会员',10200,'low','low','2026-04-26 20:50:06','2026-04-26 20:50:06'),(32,10,'王十二','female',NULL,NULL,'13800138010','wangshi@example.com',200.00,1,NULL,'普通会员',50,'low','medium','2026-04-26 20:50:06','2026-04-26 20:50:06');
/*!40000 ALTER TABLE `crm_user_profile` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `crm_user_risk`
--

DROP TABLE IF EXISTS `crm_user_risk`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `crm_user_risk` (
  `id` int NOT NULL AUTO_INCREMENT COMMENT '涓婚敭 ID',
  `user_id` int NOT NULL COMMENT '鐢ㄦ埛 ID',
  `risk_type` varchar(50) DEFAULT NULL COMMENT '椋庨櫓绫诲瀷',
  `risk_level` varchar(20) DEFAULT 'low' COMMENT '椋庨櫓绛夌骇 (low/medium/high)',
  `risk_description` text COMMENT '椋庨櫓鎻忚堪',
  `violation_type` varchar(50) DEFAULT NULL COMMENT '杩濊?绫诲瀷',
  `violation_count` int DEFAULT '0' COMMENT '杩濊?娆℃暟',
  `last_violation_time` datetime DEFAULT NULL COMMENT '鏈?悗杩濊?鏃堕棿',
  `churn_probability` decimal(5,4) DEFAULT NULL COMMENT '娴佸け姒傜巼',
  `churn_reason` varchar(255) DEFAULT NULL COMMENT '娴佸け鍘熷洜',
  `warning_level` varchar(20) DEFAULT 'normal' COMMENT '棰勮?绛夌骇 (normal/warning/critical)',
  `status` varchar(20) DEFAULT 'active' COMMENT '鐘舵?',
  `remark` text COMMENT '澶囨敞',
  `created_at` datetime DEFAULT CURRENT_TIMESTAMP COMMENT '鍒涘缓鏃堕棿',
  `updated_at` datetime DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '鏇存柊鏃堕棿',
  PRIMARY KEY (`id`),
  KEY `idx_user_id` (`user_id`),
  KEY `idx_risk_level` (`risk_level`),
  KEY `idx_warning_level` (`warning_level`),
  KEY `idx_status` (`status`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci COMMENT='CRM 鐢ㄦ埛椋庨櫓琛';
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `crm_user_risk`
--

LOCK TABLES `crm_user_risk` WRITE;
/*!40000 ALTER TABLE `crm_user_risk` DISABLE KEYS */;
/*!40000 ALTER TABLE `crm_user_risk` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `crm_user_tag`
--

DROP TABLE IF EXISTS `crm_user_tag`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `crm_user_tag` (
  `id` int NOT NULL AUTO_INCREMENT COMMENT '涓婚敭 ID',
  `user_id` int NOT NULL COMMENT '鐢ㄦ埛 ID',
  `tag_name` varchar(100) NOT NULL COMMENT '鏍囩?鍚嶇О',
  `tag_type` varchar(50) DEFAULT NULL COMMENT '鏍囩?绫诲瀷',
  `tag_value` varchar(255) DEFAULT NULL COMMENT '鏍囩?鍊',
  `description` varchar(255) DEFAULT NULL COMMENT '鎻忚堪',
  `created_at` datetime DEFAULT CURRENT_TIMESTAMP COMMENT '鍒涘缓鏃堕棿',
  `updated_at` datetime DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '鏇存柊鏃堕棿',
  PRIMARY KEY (`id`),
  KEY `idx_user_id` (`user_id`),
  KEY `idx_tag_type` (`tag_type`),
  KEY `idx_tag_name` (`tag_name`)
) ENGINE=InnoDB AUTO_INCREMENT=9 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci COMMENT='CRM 鐢ㄦ埛鏍囩?琛';
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `crm_user_tag`
--

LOCK TABLES `crm_user_tag` WRITE;
/*!40000 ALTER TABLE `crm_user_tag` DISABLE KEYS */;
INSERT INTO `crm_user_tag` VALUES (1,0,'高价值客户',NULL,NULL,NULL,'2026-04-26 20:50:20','2026-04-26 20:50:20'),(2,0,'活跃用户',NULL,NULL,NULL,'2026-04-26 20:50:20','2026-04-26 20:50:20'),(3,0,'流失风险',NULL,NULL,NULL,'2026-04-26 20:50:20','2026-04-26 20:50:20'),(4,0,'价格敏感',NULL,NULL,NULL,'2026-04-26 20:50:20','2026-04-26 20:50:20'),(5,0,'品质追求',NULL,NULL,NULL,'2026-04-26 20:50:20','2026-04-26 20:50:20'),(6,0,'新用户',NULL,NULL,NULL,'2026-04-26 20:50:20','2026-04-26 20:50:20'),(7,0,'老客户',NULL,NULL,NULL,'2026-04-26 20:50:20','2026-04-26 20:50:20'),(8,0,'投诉用户',NULL,NULL,NULL,'2026-04-26 20:50:20','2026-04-26 20:50:20');
/*!40000 ALTER TABLE `crm_user_tag` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `favorite`
--

DROP TABLE IF EXISTS `favorite`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `favorite` (
  `id` int NOT NULL AUTO_INCREMENT,
  `user_id` int NOT NULL,
  `merchant_id` int NOT NULL,
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  `product_id` int DEFAULT NULL,
  `service_id` int DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `user_id` (`user_id`),
  KEY `merchant_id` (`merchant_id`),
  KEY `FKbg4txsew6x3gl6r9swcq190hg` (`product_id`),
  KEY `FK523w88i2ia25cqq2hahcs66yk` (`service_id`),
  CONSTRAINT `favorite_ibfk_1` FOREIGN KEY (`user_id`) REFERENCES `user` (`id`),
  CONSTRAINT `favorite_ibfk_2` FOREIGN KEY (`merchant_id`) REFERENCES `merchant` (`id`),
  CONSTRAINT `FK523w88i2ia25cqq2hahcs66yk` FOREIGN KEY (`service_id`) REFERENCES `service` (`id`),
  CONSTRAINT `FKbg4txsew6x3gl6r9swcq190hg` FOREIGN KEY (`product_id`) REFERENCES `product` (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=4005 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `favorite`
--

LOCK TABLES `favorite` WRITE;
/*!40000 ALTER TABLE `favorite` DISABLE KEYS */;
INSERT INTO `favorite` VALUES (1,1,1,'2024-02-01 02:00:00',NULL,NULL),(2,1,2,'2024-02-02 02:00:00',NULL,NULL),(3,2,3,'2024-02-03 02:00:00',NULL,NULL),(4,2,4,'2024-02-04 02:00:00',NULL,NULL),(5,3,5,'2024-02-05 02:00:00',NULL,NULL),(6,3,6,'2024-02-06 02:00:00',NULL,NULL),(7,4,8,'2024-02-07 02:00:00',NULL,NULL),(8,4,10,'2024-02-08 02:00:00',NULL,NULL),(9,5,1,'2024-02-09 02:00:00',NULL,NULL),(10,5,2,'2024-02-10 02:00:00',NULL,NULL),(11,6,3,'2024-02-11 02:00:00',NULL,NULL),(12,6,4,'2024-02-12 02:00:00',NULL,NULL),(13,7,5,'2024-02-13 02:00:00',NULL,NULL),(14,7,6,'2024-02-14 02:00:00',NULL,NULL),(15,8,8,'2024-02-15 02:00:00',NULL,NULL),(16,8,10,'2024-02-16 02:00:00',NULL,NULL),(17,9,1,'2024-02-17 02:00:00',NULL,NULL),(18,9,2,'2024-02-18 02:00:00',NULL,NULL),(19,10,3,'2024-02-19 02:00:00',NULL,NULL),(20,10,4,'2024-02-20 02:00:00',NULL,NULL),(2001,2001,2001,'2026-04-22 14:31:59',NULL,NULL),(2002,2001,2002,'2026-04-22 14:31:59',NULL,NULL),(2003,2001,2003,'2026-04-22 14:31:59',NULL,NULL),(2004,2001,2004,'2026-04-22 14:31:59',NULL,NULL),(4001,4001,4001,'2026-04-22 14:36:04',NULL,NULL),(4002,4001,4002,'2026-04-22 14:36:04',NULL,NULL),(4003,4001,4003,'2026-04-22 14:36:04',NULL,NULL),(4004,4001,4004,'2026-04-22 14:36:04',NULL,NULL);
/*!40000 ALTER TABLE `favorite` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `forum_comment`
--

DROP TABLE IF EXISTS `forum_comment`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `forum_comment` (
  `id` int NOT NULL AUTO_INCREMENT,
  `post_id` int NOT NULL,
  `user_id` int NOT NULL,
  `content` text CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `post_id` (`post_id`),
  KEY `user_id` (`user_id`),
  CONSTRAINT `forum_comment_ibfk_1` FOREIGN KEY (`post_id`) REFERENCES `forum_post` (`id`),
  CONSTRAINT `forum_comment_ibfk_2` FOREIGN KEY (`user_id`) REFERENCES `user` (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=41 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `forum_comment`
--

LOCK TABLES `forum_comment` WRITE;
/*!40000 ALTER TABLE `forum_comment` DISABLE KEYS */;
INSERT INTO `forum_comment` VALUES (1,1,2,'写得真好！我也是新手，学到了很多。','2024-02-01 07:00:00'),(2,1,3,'英短蓝猫真的很可爱，我也想养一只！','2024-02-01 08:00:00'),(3,2,1,'金毛真的很聪明，训练起来应该不难。','2024-02-02 07:00:00'),(4,2,4,'请问训练大概花了多长时间？','2024-02-02 08:00:00'),(5,3,5,'柯基真的太可爱了，特别是那个小短腿！','2024-02-03 07:00:00'),(6,3,6,'柯基的腰真的要注意保护，容易得腰椎病。','2024-02-03 08:00:00'),(7,4,7,'我也遇到同样的问题，期待大家的解答！','2024-02-04 07:00:00'),(8,4,8,'可以试试给猫咪梳毛，每天梳一梳会好很多。','2024-02-04 08:00:00'),(9,5,9,'这个时间表太有用了，收藏了！','2024-02-05 07:00:00'),(10,5,10,'请问幼猫第一针疫苗应该什么时候打？','2024-02-05 08:00:00'),(11,6,11,'选择猫粮真的太难了，品牌太多了。','2024-02-06 07:00:00'),(12,6,12,'建议选择无谷猫粮，对猫咪健康更好。','2024-02-06 08:00:00'),(13,7,13,'拉布拉多真的很温顺，很适合家庭养。','2024-02-07 07:00:00'),(14,7,14,'训练拉布拉多需要很大的耐心。','2024-02-07 08:00:00'),(15,8,15,'哈士奇拆家是出了名的，我家也是！','2024-02-08 07:00:00'),(16,8,16,'可以多带它出去运动，消耗精力。','2024-02-08 08:00:00'),(17,9,17,'绝育确实有利有弊，要慎重考虑。','2024-02-09 07:00:00'),(18,9,18,'我家猫咪绝育后性格变得更温顺了。','2024-02-09 08:00:00'),(19,10,19,'猫狗双全真的很幸福！','2024-02-10 07:00:00'),(20,10,20,'让它们从小一起长大，会更容易相处。','2024-02-10 08:00:00'),(21,11,1,'边牧真的超级聪明，学东西特别快！','2024-02-11 07:00:00'),(22,11,2,'边牧需要大量的运动，不然会很焦躁。','2024-02-11 08:00:00'),(23,12,3,'雪纳瑞的造型真的很多样，很可爱！','2024-02-12 07:00:00'),(24,12,4,'请问美容大概需要多少钱？','2024-02-12 08:00:00'),(25,13,5,'柴犬的微笑真的太治愈了！','2024-02-13 07:00:00'),(26,13,6,'柴犬有时候也很倔强，不好训练。','2024-02-13 08:00:00'),(27,14,7,'贵宾犬的毛色护理确实很重要。','2024-02-14 07:00:00'),(28,14,8,'可以用一些美毛产品，效果不错。','2024-02-14 08:00:00'),(29,15,9,'加菲猫真的很可爱，但是要注意眼部护理。','2024-02-15 07:00:00'),(30,15,10,'加菲猫容易有呼吸道问题，要注意。','2024-02-15 08:00:00'),(31,16,11,'选择玩具真的要看宠物的喜好。','2024-02-16 07:00:00'),(32,16,12,'我家猫咪最喜欢逗猫棒，百玩不厌。','2024-02-16 08:00:00'),(33,17,13,'带宠物旅行真的要准备很多东西。','2024-02-17 07:00:00'),(34,17,14,'航空箱是必备的，要提前准备。','2024-02-17 08:00:00'),(35,18,15,'折耳猫的健康问题确实要重视。','2024-02-18 07:00:00'),(36,18,16,'建议定期带折耳猫去做检查。','2024-02-18 08:00:00'),(37,19,17,'培养良好习惯真的很重要！','2024-02-19 07:00:00'),(38,19,18,'从小培养比长大后再训练容易得多。','2024-02-19 08:00:00'),(39,20,19,'宠物摄影真的很有趣！','2024-02-20 07:00:00'),(40,20,20,'请问用什么相机拍的效果比较好？','2024-02-20 08:00:00');
/*!40000 ALTER TABLE `forum_comment` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `forum_post`
--

DROP TABLE IF EXISTS `forum_post`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `forum_post` (
  `id` int NOT NULL AUTO_INCREMENT,
  `user_id` int NOT NULL,
  `title` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `content` text CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `view_count` int DEFAULT '0',
  `like_count` int DEFAULT '0',
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `user_id` (`user_id`),
  CONSTRAINT `forum_post_ibfk_1` FOREIGN KEY (`user_id`) REFERENCES `user` (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=21 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `forum_post`
--

LOCK TABLES `forum_post` WRITE;
/*!40000 ALTER TABLE `forum_post` DISABLE KEYS */;
INSERT INTO `forum_post` VALUES (1,1,'新手养猫指南：如何照顾你的第一只猫','大家好，我是一名新手铲屎官，最近刚养了一只英短蓝猫。想和大家分享一下我的养猫经验，希望对其他新手有所帮助。首先，要准备好猫粮、猫砂、猫窝等基本用品...',1256,89,'2024-02-01 06:00:00','2024-02-01 06:00:00'),(2,2,'金毛犬的训练心得分享','我家豆豆是一只3岁的金毛，经过一年的训练，现在已经学会了坐下、握手、趴下、等待等基本指令。今天想和大家分享一下我的训练心得...',986,67,'2024-02-02 06:00:00','2024-02-02 06:00:00'),(3,3,'柯基犬的日常护理注意事项','养柯基的朋友都知道，柯基虽然可爱，但是护理起来也有不少注意事项。今天想和大家聊聊柯基的日常护理，包括饮食、运动、毛发护理等方面...',756,45,'2024-02-03 06:00:00','2024-02-03 06:00:00'),(4,4,'猫咪掉毛严重怎么办？','最近我家咪咪掉毛特别严重，家里到处都是猫毛，真的很头疼。有没有什么好的方法可以减少猫咪掉毛呢？求大家支招！',1589,102,'2024-02-04 06:00:00','2024-02-04 06:00:00'),(5,5,'宠物疫苗接种时间表','很多新手铲屎官可能不知道宠物应该在什么时候接种疫苗。今天我整理了一份详细的疫苗接种时间表，希望对大家有所帮助...',2345,156,'2024-02-05 06:00:00','2024-02-05 06:00:00'),(6,6,'如何选择适合自己宠物的猫粮/狗粮','市面上的宠物粮品牌太多了，让人眼花缭乱。今天想和大家聊聊如何选择适合自己宠物的猫粮/狗粮，主要从营养成分、品牌信誉、价格等方面考虑...',1890,134,'2024-02-06 06:00:00','2024-02-06 06:00:00'),(7,7,'拉布拉多犬的性格特点与训练技巧','拉布拉多是非常聪明的犬种，性格温顺，很适合家庭饲养。今天想和大家分享一下拉布拉多的性格特点以及训练技巧...',1123,78,'2024-02-07 06:00:00','2024-02-07 06:00:00'),(8,8,'哈士奇拆家怎么办？','我家毛毛是一只2岁的哈士奇，最近开始疯狂拆家，沙发、鞋子、电线都被咬坏了。有没有什么好的方法可以阻止它拆家？求支招！',2156,189,'2024-02-08 06:00:00','2024-02-08 06:00:00'),(9,9,'宠物绝育的利与弊','关于宠物绝育，一直有很多争议。今天想和大家客观地讨论一下宠物绝育的利与弊，帮助大家做出更好的决定...',1678,145,'2024-02-09 06:00:00','2024-02-09 06:00:00'),(10,10,'如何让猫咪和狗狗和平相处','很多家庭同时养了猫和狗，但是让它们和平相处并不容易。今天想和大家分享一些让猫咪和狗狗和平相处的小技巧...',1345,98,'2024-02-10 06:00:00','2024-02-10 06:00:00'),(11,11,'边境牧羊犬的智商到底有多高？','边牧是公认的最聪明的犬种之一。今天想和大家聊聊边牧的智商到底有多高，以及如何发挥它们的聪明才智...',987,67,'2024-02-11 06:00:00','2024-02-11 06:00:00'),(12,12,'雪纳瑞的美容造型分享','雪纳瑞的造型真的很多样化，今天想和大家分享一些雪纳瑞的美容造型，包括标准造型、泰迪造型、婴儿造型等...',876,56,'2024-02-12 06:00:00','2024-02-12 06:00:00'),(13,13,'柴犬的微笑为什么那么治愈？','柴犬的微笑真的太治愈了！今天想和大家聊聊柴犬为什么会有这样的表情，以及如何让柴犬保持开心...',1567,123,'2024-02-13 06:00:00','2024-02-13 06:00:00'),(14,14,'贵宾犬的毛色护理技巧','贵宾犬的毛色很容易褪色或者变黄，今天想和大家分享一些贵宾犬毛色护理的技巧，让你的贵宾保持漂亮的毛色...',765,45,'2024-02-14 06:00:00','2024-02-14 06:00:00'),(15,15,'加菲猫的饲养注意事项','加菲猫因为脸部扁平，有一些特殊的饲养注意事项。今天想和大家分享一下加菲猫的饲养经验...',654,34,'2024-02-15 06:00:00','2024-02-15 06:00:00'),(16,16,'如何给宠物选择合适的玩具','市面上的宠物玩具太多了，如何选择合适的玩具呢？今天想和大家聊聊如何根据宠物的性格和喜好选择玩具...',543,23,'2024-02-16 06:00:00','2024-02-16 06:00:00'),(17,17,'宠物旅行必备物品清单','想带宠物出去旅行，但是不知道要准备什么？今天我整理了一份宠物旅行必备物品清单，希望对大家有所帮助...',432,12,'2024-02-17 06:00:00','2024-02-17 06:00:00'),(18,18,'折耳猫的健康问题及护理','折耳猫虽然可爱，但是有一些遗传性的健康问题。今天想和大家聊聊折耳猫的健康问题以及日常护理...',321,11,'2024-02-18 06:00:00','2024-02-18 06:00:00'),(19,19,'如何培养宠物的良好习惯','良好的习惯要从小培养，今天想和大家分享一些培养宠物良好习惯的方法，包括定点排便、不乱叫、不咬人等...',2345,167,'2024-02-19 06:00:00','2024-02-19 06:00:00'),(20,20,'宠物摄影技巧分享','想给宠物拍出好看的照片吗？今天想和大家分享一些宠物摄影的技巧，包括光线、角度、构图等方面...',1876,134,'2024-02-20 06:00:00','2024-02-20 06:00:00');
/*!40000 ALTER TABLE `forum_post` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `installment_order`
--

DROP TABLE IF EXISTS `installment_order`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `installment_order` (
  `id` int NOT NULL AUTO_INCREMENT COMMENT '涓婚敭 ID',
  `order_no` varchar(50) NOT NULL COMMENT '鍒嗘湡璁㈠崟鍙',
  `user_id` int NOT NULL COMMENT '鐢ㄦ埛 ID',
  `product_order_id` int DEFAULT NULL COMMENT '鍟嗗搧璁㈠崟 ID',
  `appointment_id` int DEFAULT NULL COMMENT '棰勭害璁㈠崟 ID',
  `plan_id` int NOT NULL COMMENT '鍒嗘湡鏂规? ID',
  `total_amount` decimal(10,2) NOT NULL COMMENT '璁㈠崟鎬婚噾棰',
  `down_payment` decimal(10,2) DEFAULT '0.00' COMMENT '棣栦粯閲戦?',
  `loan_amount` decimal(10,2) NOT NULL COMMENT '璐锋?閲戦?',
  `periods` int NOT NULL COMMENT '鍒嗘湡鏈熸暟',
  `interest_rate` decimal(5,4) NOT NULL COMMENT '璐圭巼',
  `total_interest` decimal(10,2) NOT NULL COMMENT '鎬诲埄鎭',
  `total_repayment` decimal(10,2) NOT NULL COMMENT '鎬昏繕娆鹃?',
  `monthly_payment` decimal(10,2) NOT NULL COMMENT '姣忔湡杩樻?棰',
  `first_payment_date` date NOT NULL COMMENT '棣栨湡杩樻?鏃',
  `status` enum('pending','active','completed','overdue','defaulted') DEFAULT 'pending' COMMENT '鐘舵?',
  `provider_order_no` varchar(100) DEFAULT NULL COMMENT '绗?笁鏂规満鏋勮?鍗曞彿',
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP COMMENT '鍒涘缓鏃堕棿',
  `updated_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '鏇存柊鏃堕棿',
  PRIMARY KEY (`id`),
  UNIQUE KEY `order_no` (`order_no`),
  KEY `idx_user_id` (`user_id`),
  KEY `idx_plan_id` (`plan_id`),
  KEY `idx_order_no` (`order_no`),
  KEY `idx_status` (`status`),
  KEY `idx_product_order_id` (`product_order_id`),
  KEY `idx_appointment_id` (`appointment_id`),
  CONSTRAINT `installment_order_ibfk_1` FOREIGN KEY (`user_id`) REFERENCES `user` (`id`),
  CONSTRAINT `installment_order_ibfk_2` FOREIGN KEY (`plan_id`) REFERENCES `installment_plan` (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci COMMENT='鍒嗘湡璁㈠崟琛';
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `installment_order`
--

LOCK TABLES `installment_order` WRITE;
/*!40000 ALTER TABLE `installment_order` DISABLE KEYS */;
/*!40000 ALTER TABLE `installment_order` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `installment_plan`
--

DROP TABLE IF EXISTS `installment_plan`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `installment_plan` (
  `id` int NOT NULL AUTO_INCREMENT COMMENT '涓婚敭 ID',
  `name` varchar(50) NOT NULL COMMENT '鏂规?鍚嶇О',
  `provider` varchar(100) NOT NULL COMMENT '鎻愪緵鏂癸細huabei-鑺卞憲锛宑redit_card-淇＄敤鍗',
  `min_amount` decimal(10,2) NOT NULL COMMENT '鏈?綆閲戦?',
  `max_amount` decimal(10,2) NOT NULL COMMENT '鏈?珮閲戦?',
  `periods` json NOT NULL COMMENT '鍙??鏈熸暟锛歔3,6,12]',
  `interest_rates` json NOT NULL COMMENT '鍚勬湡鏁拌垂鐜囷細{"3":0.05,"6":0.08,"12":0.12}',
  `status` enum('active','inactive') DEFAULT 'active' COMMENT '鐘舵?',
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP COMMENT '鍒涘缓鏃堕棿',
  `updated_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '鏇存柊鏃堕棿',
  PRIMARY KEY (`id`),
  KEY `idx_provider` (`provider`),
  KEY `idx_status` (`status`)
) ENGINE=InnoDB AUTO_INCREMENT=3 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci COMMENT='鍒嗘湡鏂规?琛';
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `installment_plan`
--

LOCK TABLES `installment_plan` WRITE;
/*!40000 ALTER TABLE `installment_plan` DISABLE KEYS */;
INSERT INTO `installment_plan` VALUES (1,'花呗分期','huabei',500.00,50000.00,'[3, 6, 12]','{\"3\": 0.05, \"6\": 0.08, \"12\": 0.12}','active','2026-04-26 15:23:34','2026-04-26 15:23:34'),(2,'信用卡分期','credit_card',1000.00,100000.00,'[3, 6, 12, 24]','{\"3\": 0.045, \"6\": 0.075, \"12\": 0.11, \"24\": 0.18}','active','2026-04-26 15:23:34','2026-04-26 15:23:34');
/*!40000 ALTER TABLE `installment_plan` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `installment_repayment`
--

DROP TABLE IF EXISTS `installment_repayment`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `installment_repayment` (
  `id` int NOT NULL AUTO_INCREMENT COMMENT '涓婚敭 ID',
  `order_id` int NOT NULL COMMENT '鍒嗘湡璁㈠崟 ID',
  `repayment_no` int NOT NULL COMMENT '杩樻?鏈熸暟',
  `repayment_amount` decimal(10,2) NOT NULL COMMENT '搴旇繕閲戦?',
  `principal` decimal(10,2) NOT NULL COMMENT '鏈?噾',
  `interest` decimal(10,2) NOT NULL COMMENT '鍒╂伅',
  `due_date` date NOT NULL COMMENT '搴旇繕鏃ユ湡',
  `paid_amount` decimal(10,2) DEFAULT '0.00' COMMENT '宸茶繕閲戦?',
  `paid_date` date DEFAULT NULL COMMENT '瀹炶繕鏃ユ湡',
  `status` enum('pending','paid','overdue','partially_paid') DEFAULT 'pending' COMMENT '鐘舵?',
  `overdue_days` int DEFAULT '0' COMMENT '閫炬湡澶╂暟',
  `overdue_fee` decimal(10,2) DEFAULT '0.00' COMMENT '閫炬湡璐圭敤',
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP COMMENT '鍒涘缓鏃堕棿',
  `updated_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '鏇存柊鏃堕棿',
  PRIMARY KEY (`id`),
  KEY `idx_order_id` (`order_id`),
  KEY `idx_repayment_no` (`repayment_no`),
  KEY `idx_status` (`status`),
  KEY `idx_due_date` (`due_date`),
  CONSTRAINT `installment_repayment_ibfk_1` FOREIGN KEY (`order_id`) REFERENCES `installment_order` (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci COMMENT='鍒嗘湡杩樻?璁板綍琛';
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `installment_repayment`
--

LOCK TABLES `installment_repayment` WRITE;
/*!40000 ALTER TABLE `installment_repayment` DISABLE KEYS */;
/*!40000 ALTER TABLE `installment_repayment` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `insurance_claim`
--

DROP TABLE IF EXISTS `insurance_claim`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `insurance_claim` (
  `id` int NOT NULL AUTO_INCREMENT COMMENT '涓婚敭 ID',
  `claim_number` varchar(50) NOT NULL COMMENT '鐞嗚禂缂栧彿',
  `policy_id` int NOT NULL COMMENT '淇濆崟 ID',
  `user_id` int NOT NULL COMMENT '鐢ㄦ埛 ID',
  `claim_amount` decimal(10,2) NOT NULL COMMENT '鐢宠?璧斾粯閲戦?',
  `approved_amount` decimal(10,2) DEFAULT NULL COMMENT '鎵瑰噯璧斾粯閲戦?',
  `reason` text NOT NULL COMMENT '鐞嗚禂鍘熷洜',
  `description` text COMMENT '璇︾粏鎻忚堪',
  `evidence_images` json DEFAULT NULL COMMENT '璇佹嵁鍥剧墖',
  `medical_records` json DEFAULT NULL COMMENT '鍖荤枟璁板綍',
  `status` enum('submitted','under_review','approved','rejected','paid') DEFAULT 'submitted' COMMENT '鐘舵?',
  `submitted_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP COMMENT '鎻愪氦鏃堕棿',
  `reviewed_at` timestamp NULL DEFAULT NULL COMMENT '瀹℃牳鏃堕棿',
  `reviewer_id` int DEFAULT NULL COMMENT '瀹℃牳浜?ID',
  `review_comment` text COMMENT '瀹℃牳鎰忚?',
  `paid_at` timestamp NULL DEFAULT NULL COMMENT '璧斾粯鏃堕棿',
  `insurance_company_claim_no` varchar(100) DEFAULT NULL COMMENT '淇濋櫓鍏?徃鐞嗚禂鍙',
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP COMMENT '鍒涘缓鏃堕棿',
  `updated_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '鏇存柊鏃堕棿',
  PRIMARY KEY (`id`),
  UNIQUE KEY `claim_number` (`claim_number`),
  KEY `idx_policy_id` (`policy_id`),
  KEY `idx_user_id` (`user_id`),
  KEY `idx_status` (`status`),
  KEY `idx_claim_number` (`claim_number`),
  KEY `idx_submitted_at` (`submitted_at`),
  CONSTRAINT `insurance_claim_ibfk_1` FOREIGN KEY (`policy_id`) REFERENCES `insurance_policy` (`id`),
  CONSTRAINT `insurance_claim_ibfk_2` FOREIGN KEY (`user_id`) REFERENCES `user` (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci COMMENT='淇濋櫓鐞嗚禂琛';
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `insurance_claim`
--

LOCK TABLES `insurance_claim` WRITE;
/*!40000 ALTER TABLE `insurance_claim` DISABLE KEYS */;
/*!40000 ALTER TABLE `insurance_claim` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `insurance_policy`
--

DROP TABLE IF EXISTS `insurance_policy`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `insurance_policy` (
  `id` int NOT NULL AUTO_INCREMENT COMMENT '涓婚敭 ID',
  `policy_number` varchar(50) NOT NULL COMMENT '淇濆崟鍙',
  `user_id` int NOT NULL COMMENT '鐢ㄦ埛 ID',
  `pet_id` int DEFAULT NULL COMMENT '瀹犵墿 ID',
  `product_id` int NOT NULL COMMENT '淇濋櫓浜у搧 ID',
  `merchant_id` int DEFAULT NULL COMMENT '鍟嗗? ID锛堟椿浣撹川淇濋櫓锛',
  `order_id` int DEFAULT NULL COMMENT '鍏宠仈璁㈠崟 ID',
  `coverage_amount` decimal(10,2) NOT NULL COMMENT '淇濋?',
  `premium` decimal(10,2) NOT NULL COMMENT '淇濊垂',
  `start_date` date NOT NULL COMMENT '鐢熸晥鏃ユ湡',
  `end_date` date NOT NULL COMMENT '鍒版湡鏃ユ湡',
  `status` enum('pending','active','expired','cancelled','claimed') DEFAULT 'pending' COMMENT '鐘舵?',
  `insurance_company_order_no` varchar(100) DEFAULT NULL COMMENT '淇濋櫓鍏?徃璁㈠崟鍙',
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP COMMENT '鍒涘缓鏃堕棿',
  `updated_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '鏇存柊鏃堕棿',
  PRIMARY KEY (`id`),
  UNIQUE KEY `policy_number` (`policy_number`),
  KEY `idx_user_id` (`user_id`),
  KEY `idx_pet_id` (`pet_id`),
  KEY `idx_product_id` (`product_id`),
  KEY `idx_merchant_id` (`merchant_id`),
  KEY `idx_status` (`status`),
  KEY `idx_policy_number` (`policy_number`),
  KEY `idx_start_date` (`start_date`),
  KEY `idx_end_date` (`end_date`),
  CONSTRAINT `insurance_policy_ibfk_1` FOREIGN KEY (`user_id`) REFERENCES `user` (`id`),
  CONSTRAINT `insurance_policy_ibfk_2` FOREIGN KEY (`pet_id`) REFERENCES `pet` (`id`),
  CONSTRAINT `insurance_policy_ibfk_3` FOREIGN KEY (`product_id`) REFERENCES `insurance_product` (`id`),
  CONSTRAINT `insurance_policy_ibfk_4` FOREIGN KEY (`merchant_id`) REFERENCES `merchant` (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci COMMENT='淇濋櫓淇濆崟琛';
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `insurance_policy`
--

LOCK TABLES `insurance_policy` WRITE;
/*!40000 ALTER TABLE `insurance_policy` DISABLE KEYS */;
/*!40000 ALTER TABLE `insurance_policy` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `insurance_product`
--

DROP TABLE IF EXISTS `insurance_product`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `insurance_product` (
  `id` int NOT NULL AUTO_INCREMENT COMMENT '涓婚敭 ID',
  `name` varchar(100) NOT NULL COMMENT '淇濋櫓浜у搧鍚嶇О',
  `type` varchar(50) NOT NULL COMMENT '淇濋櫓绫诲瀷锛歱et_medical-瀹犵墿鍖荤枟锛宭ive_quality-娲讳綋璐',
  `insurance_company` varchar(100) NOT NULL COMMENT '淇濋櫓鍏?徃鍚嶇О',
  `coverage_amount` decimal(10,2) NOT NULL COMMENT '淇濋?',
  `premium_rate` decimal(5,4) NOT NULL COMMENT '璐圭巼',
  `min_premium` decimal(10,2) NOT NULL COMMENT '鏈?綆淇濊垂',
  `coverage_period` int NOT NULL COMMENT '淇濋殰鏈熼檺锛堝ぉ锛',
  `waiting_period` int DEFAULT '0' COMMENT '绛夊緟鏈燂紙澶╋級',
  `description` text COMMENT '浜у搧鎻忚堪',
  `terms` text COMMENT '淇濋櫓鏉℃?',
  `status` enum('active','inactive') DEFAULT 'active' COMMENT '鐘舵?',
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP COMMENT '鍒涘缓鏃堕棿',
  `updated_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '鏇存柊鏃堕棿',
  PRIMARY KEY (`id`),
  KEY `idx_type` (`type`),
  KEY `idx_status` (`status`),
  KEY `idx_insurance_company` (`insurance_company`)
) ENGINE=InnoDB AUTO_INCREMENT=4 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci COMMENT='淇濋櫓浜у搧琛';
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `insurance_product`
--

LOCK TABLES `insurance_product` WRITE;
/*!40000 ALTER TABLE `insurance_product` DISABLE KEYS */;
INSERT INTO `insurance_product` VALUES (1,'宠物医疗保险 - 基础版','pet_medical','平安保险',10000.00,0.0300,300.00,365,30,'为宠物提供基础医疗保障，覆盖门诊和住院费用','详见保险条款','active','2026-04-26 15:23:34','2026-04-26 15:23:34'),(2,'宠物医疗保险 - 升级版','pet_medical','平安保险',30000.00,0.0500,500.00,365,30,'为宠物提供全面医疗保障，包含手术和特殊治疗','详见保险条款','active','2026-04-26 15:23:34','2026-04-26 15:23:34'),(3,'活体质健康保障','live_quality','人保财险',5000.00,0.0200,100.00,7,0,'为活体宠物交易提供 7 天健康保障','详见保险条款','active','2026-04-26 15:23:34','2026-04-26 15:23:34');
/*!40000 ALTER TABLE `insurance_product` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `merchant`
--

DROP TABLE IF EXISTS `merchant`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `merchant` (
  `id` int NOT NULL AUTO_INCREMENT,
  `name` varchar(100) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `contact_person` varchar(50) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `phone` varchar(20) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `email` varchar(100) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `password` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `address` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `logo` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `status` enum('pending','approved','rejected') CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT 'pending',
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  `rating` decimal(3,2) DEFAULT '0.00' COMMENT '鍟嗗?璇勫垎',
  `rejection_reason` text CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci COMMENT '瀹℃牳鎷掔粷鍘熷洜',
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_phone` (`phone`),
  KEY `idx_merchant_status` (`status`),
  KEY `idx_merchant_rating` (`rating`)
) ENGINE=InnoDB AUTO_INCREMENT=4008 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `merchant`
--

LOCK TABLES `merchant` WRITE;
/*!40000 ALTER TABLE `merchant` DISABLE KEYS */;
INSERT INTO `merchant` VALUES (1,'萌宠乐园','张经理','13900139001','merchant1@pet.com','$2a$10$N.zmdr9k7uOCQb376NoUnuTJ8iAt6Z5EHsM8lE9lBOsl7iAt6Z5EH','北京市朝阳区建国路88号','https://picsum.photos/seed/merchant1/200/200','approved','2024-01-01 02:00:00','2024-01-01 02:00:00',0.00,NULL),(2,'爱宠之家','李经理','13900139002','merchant2@pet.com','$2a$10$N.zmdr9k7uOCQb376NoUnuTJ8iAt6Z5EHsM8lE9lBOsl7iAt6Z5EH','上海市浦东新区陆家嘴环路100号','https://picsum.photos/seed/merchant2/200/200','approved','2024-01-02 02:00:00','2024-01-02 02:00:00',0.00,NULL),(3,'宠物天堂','王经理','13900139003','merchant3@pet.com','$2a$10$N.zmdr9k7uOCQb376NoUnuTJ8iAt6Z5EHsM8lE9lBOsl7iAt6Z5EH','广州市天河区天河路385号','https://picsum.photos/seed/merchant3/200/200','approved','2024-01-03 02:00:00','2024-01-03 02:00:00',0.00,NULL),(4,'毛孩子宠物店','赵经理','13900139004','merchant4@pet.com','$2a$10$N.zmdr9k7uOCQb376NoUnuTJ8iAt6Z5EHsM8lE9lBOsl7iAt6Z5EH','深圳市南山区科技园南路18号','https://picsum.photos/seed/merchant4/200/200','approved','2024-01-04 02:00:00','2024-01-04 02:00:00',0.00,NULL),(5,'快乐宠物坊','孙经理','13900139005','merchant5@pet.com','$2a$10$N.zmdr9k7uOCQb376NoUnuTJ8iAt6Z5EHsM8lE9lBOsl7iAt6Z5EH','杭州市西湖区文三路398号','https://picsum.photos/seed/merchant5/200/200','approved','2024-01-05 02:00:00','2024-01-05 02:00:00',0.00,NULL),(6,'宠物世界','周经理','13900139006','merchant6@pet.com','$2a$10$N.zmdr9k7uOCQb376NoUnuTJ8iAt6Z5EHsM8lE9lBOsl7iAt6Z5EH','成都市锦江区春熙路88号','https://picsum.photos/seed/merchant6/200/200','approved','2024-01-06 02:00:00','2024-01-06 02:00:00',0.00,NULL),(7,'萌宠驿站','吴经理','13900139007','merchant7@pet.com','$2a$10$N.zmdr9k7uOCQb376NoUnuTJ8iAt6Z5EHsM8lE9lBOsl7iAt6Z5EH','武汉市江汉区解放大道688号','https://picsum.photos/seed/merchant7/200/200','pending','2024-01-07 02:00:00','2024-01-07 02:00:00',0.00,NULL),(8,'宠物乐园','郑经理','13900139008','merchant8@pet.com','$2a$10$N.zmdr9k7uOCQb376NoUnuTJ8iAt6Z5EHsM8lE9lBOsl7iAt6Z5EH','南京市鼓楼区中山路18号','https://picsum.photos/seed/merchant8/200/200','approved','2024-01-08 02:00:00','2024-01-08 02:00:00',0.00,NULL),(9,'爱宠生活馆','刘经理','13900139009','merchant9@pet.com','$2a$10$N.zmdr9k7uOCQb376NoUnuTJ8iAt6Z5EHsM8lE9lBOsl7iAt6Z5EH','西安市雁塔区小寨东路128号','https://picsum.photos/seed/merchant9/200/200','rejected','2024-01-09 02:00:00','2024-01-09 02:00:00',0.00,NULL),(10,'宠物小镇','陈经理','13900139010','merchant10@pet.com','$2a$10$N.zmdr9k7uOCQb376NoUnuTJ8iAt6Z5EHsM8lE9lBOsl7iAt6Z5EH','重庆市渝中区解放碑步行街88号','https://picsum.photos/seed/merchant10/200/200','approved','2024-01-10 02:00:00','2024-01-10 02:00:00',0.00,NULL),(101,'爱心宠物美容会所','张经理','13888888881','grooming1@example.com','$2a$10$eS5vZq7s8j5f6g7h8i9j0k','北京市朝阳区建国路88号',NULL,'approved','2026-04-22 14:29:10','2026-04-22 14:29:10',0.00,NULL),(102,'宠物健康医院','李医生','13888888882','hospital1@example.com','$2a$10$eS5vZq7s8j5f6g7h8i9j0k','北京市海淀区中关村大街1号',NULL,'approved','2026-04-22 14:29:10','2026-04-22 14:29:10',0.00,NULL),(103,'快乐宠物寄养中心','王主管','13888888883','boarding1@example.com','$2a$10$eS5vZq7s8j5f6g7h8i9j0k','北京市丰台区丰台路100号',NULL,'approved','2026-04-22 14:29:10','2026-04-22 14:29:10',0.00,NULL),(104,'宠物用品专卖店','赵老板','13888888884','store1@example.com','$2a$10$eS5vZq7s8j5f6g7h8i9j0k','北京市西城区西单大街120号',NULL,'approved','2026-04-22 14:29:10','2026-04-22 14:29:10',0.00,NULL),(2001,'爱心宠物美容会所','张经理','13999999991','grooming2@example.com','$2a$10$eS5vZq7s8j5f6g7h8i9j0k','北京市朝阳区建国路88号',NULL,'approved','2026-04-22 14:31:59','2026-04-22 14:31:59',0.00,NULL),(2002,'宠物健康医院','李医生','13999999992','hospital2@example.com','$2a$10$eS5vZq7s8j5f6g7h8i9j0k','北京市海淀区中关村大街1号',NULL,'approved','2026-04-22 14:31:59','2026-04-22 14:31:59',0.00,NULL),(2003,'快乐宠物寄养中心','王主管','13999999993','boarding2@example.com','$2a$10$eS5vZq7s8j5f6g7h8i9j0k','北京市丰台区丰台路100号',NULL,'approved','2026-04-22 14:31:59','2026-04-22 14:31:59',0.00,NULL),(2004,'宠物用品专卖店','赵老板','13999999994','store2@example.com','$2a$10$eS5vZq7s8j5f6g7h8i9j0k','北京市西城区西单大街120号',NULL,'approved','2026-04-22 14:31:59','2026-04-22 14:31:59',0.00,NULL),(3001,'爱心宠物美容会所','张经理','13777777771','grooming3@example.com','$2a$10$eS5vZq7s8j5f6g7h8i9j0k','北京市朝阳区建国路88号',NULL,'approved','2026-04-22 14:34:03','2026-04-22 14:34:03',0.00,NULL),(3002,'宠物健康医院','李医生','13777777772','hospital3@example.com','$2a$10$eS5vZq7s8j5f6g7h8i9j0k','北京市海淀区中关村大街1号',NULL,'approved','2026-04-22 14:34:03','2026-04-22 14:34:03',0.00,NULL),(3003,'快乐宠物寄养中心','王主管','13777777773','boarding3@example.com','$2a$10$eS5vZq7s8j5f6g7h8i9j0k','北京市丰台区丰台路100号',NULL,'approved','2026-04-22 14:34:03','2026-04-22 14:34:03',0.00,NULL),(3004,'宠物用品专卖店','赵老板','13777777774','store3@example.com','$2a$10$eS5vZq7s8j5f6g7h8i9j0k','北京市西城区西单大街120号',NULL,'approved','2026-04-22 14:34:03','2026-04-22 14:34:03',0.00,NULL),(4001,'爱心宠物美容会所','张经理','13666666661','grooming4@example.com','$2a$10$eS5vZq7s8j5f6g7h8i9j0k','北京市朝阳区建国路88号',NULL,'approved','2026-04-22 14:36:04','2026-04-22 14:36:04',0.00,NULL),(4002,'宠物健康医院','李医生','13666666662','hospital4@example.com','$2a$10$eS5vZq7s8j5f6g7h8i9j0k','北京市海淀区中关村大街1号',NULL,'approved','2026-04-22 14:36:04','2026-04-22 14:36:04',0.00,NULL),(4003,'快乐宠物寄养中心','王主管','13666666663','boarding4@example.com','$2a$10$eS5vZq7s8j5f6g7h8i9j0k','北京市丰台区丰台路100号',NULL,'approved','2026-04-22 14:36:04','2026-04-22 14:36:04',0.00,NULL),(4004,'宠物用品专卖店','赵老板','13666666664','store4@example.com','$2a$10$eS5vZq7s8j5f6g7h8i9j0k','北京市西城区西单大街120号',NULL,'approved','2026-04-22 14:36:04','2026-04-22 14:36:04',0.00,NULL),(4005,'测试商家8','测试联系人','13999999998','','$2a$10$xLan.YkHKFXn5y2JDZpRI.cv/6KCdVX5B8tgpd7J91GSO2f0aD0c.','测试地址','','approved','2026-04-22 14:47:45','2026-04-22 14:47:57',0.00,NULL),(4006,'商家13912340001','','13912340001','','$2a$10$M.sQPD8k6TM2GINd2FtaQeIS1mHOBXsniuE/qtn6AZpo2XZYnSy2y','商家13912340001的地址','','approved','2026-04-22 15:21:50','2026-04-22 15:26:24',0.00,NULL),(4007,'测试商家','测试联系人','13900139000','merchant@example.com','$2a$10$3q2DaUxij2Hdd2Z4Uzu.t.m709kxNFRLZbyAAxj2DGiGi8UznFz2C','测试地址123号','','approved','2026-04-23 17:49:36','2026-04-23 17:50:06',0.00,NULL);
/*!40000 ALTER TABLE `merchant` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `merchant_loan`
--

DROP TABLE IF EXISTS `merchant_loan`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `merchant_loan` (
  `id` int NOT NULL AUTO_INCREMENT COMMENT '涓婚敭 ID',
  `loan_no` varchar(50) NOT NULL COMMENT '璐锋?缂栧彿',
  `application_id` int NOT NULL COMMENT '鐢宠? ID',
  `merchant_id` int NOT NULL COMMENT '鍟嗗? ID',
  `loan_amount` decimal(12,2) NOT NULL COMMENT '璐锋?閲戦?',
  `period` int NOT NULL COMMENT '鏈熸暟',
  `interest_rate` decimal(5,4) NOT NULL COMMENT '鍒╃巼',
  `total_repayment` decimal(12,2) NOT NULL COMMENT '鎬昏繕娆鹃?',
  `monthly_payment` decimal(12,2) NOT NULL COMMENT '姣忔湀杩樻?',
  `first_payment_date` date NOT NULL COMMENT '棣栨湡杩樻?鏃',
  `status` enum('active','completed','overdue','defaulted') DEFAULT 'active' COMMENT '鐘舵?',
  `disbursed_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP COMMENT '鏀炬?鏃堕棿',
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP COMMENT '鍒涘缓鏃堕棿',
  `updated_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '鏇存柊鏃堕棿',
  PRIMARY KEY (`id`),
  UNIQUE KEY `loan_no` (`loan_no`),
  KEY `idx_loan_no` (`loan_no`),
  KEY `idx_application_id` (`application_id`),
  KEY `idx_merchant_id` (`merchant_id`),
  KEY `idx_status` (`status`),
  CONSTRAINT `merchant_loan_ibfk_1` FOREIGN KEY (`application_id`) REFERENCES `merchant_loan_application` (`id`),
  CONSTRAINT `merchant_loan_ibfk_2` FOREIGN KEY (`merchant_id`) REFERENCES `merchant` (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci COMMENT='鍟嗘埛璐锋?琛';
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `merchant_loan`
--

LOCK TABLES `merchant_loan` WRITE;
/*!40000 ALTER TABLE `merchant_loan` DISABLE KEYS */;
/*!40000 ALTER TABLE `merchant_loan` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `merchant_loan_application`
--

DROP TABLE IF EXISTS `merchant_loan_application`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `merchant_loan_application` (
  `id` int NOT NULL AUTO_INCREMENT COMMENT '涓婚敭 ID',
  `application_no` varchar(50) NOT NULL COMMENT '鐢宠?缂栧彿',
  `merchant_id` int NOT NULL COMMENT '鍟嗗? ID',
  `product_id` int NOT NULL COMMENT '璐锋?浜у搧 ID',
  `apply_amount` decimal(12,2) NOT NULL COMMENT '鐢宠?閲戦?',
  `apply_period` int NOT NULL COMMENT '鐢宠?鏈熸暟',
  `annual_revenue` decimal(12,2) DEFAULT NULL COMMENT '骞磋惀涓氶?',
  `monthly_avg_revenue` decimal(12,2) DEFAULT NULL COMMENT '鏈堝潎钀ヤ笟棰',
  `credit_score` int DEFAULT NULL COMMENT '淇＄敤璇勫垎',
  `approved_amount` decimal(12,2) DEFAULT NULL COMMENT '鎵瑰噯閲戦?',
  `approved_period` int DEFAULT NULL COMMENT '鎵瑰噯鏈熸暟',
  `interest_rate` decimal(5,4) DEFAULT NULL COMMENT '鍒╃巼',
  `status` enum('submitted','under_review','approved','rejected','disbursed') DEFAULT 'submitted' COMMENT '鐘舵?',
  `submitted_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP COMMENT '鎻愪氦鏃堕棿',
  `reviewed_at` timestamp NULL DEFAULT NULL COMMENT '瀹℃牳鏃堕棿',
  `reviewer_id` int DEFAULT NULL COMMENT '瀹℃牳浜?ID',
  `review_comment` text COMMENT '瀹℃牳鎰忚?',
  `disbursed_at` timestamp NULL DEFAULT NULL COMMENT '鏀炬?鏃堕棿',
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP COMMENT '鍒涘缓鏃堕棿',
  `updated_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '鏇存柊鏃堕棿',
  PRIMARY KEY (`id`),
  UNIQUE KEY `application_no` (`application_no`),
  KEY `idx_merchant_id` (`merchant_id`),
  KEY `idx_product_id` (`product_id`),
  KEY `idx_application_no` (`application_no`),
  KEY `idx_status` (`status`),
  KEY `idx_submitted_at` (`submitted_at`),
  CONSTRAINT `merchant_loan_application_ibfk_1` FOREIGN KEY (`merchant_id`) REFERENCES `merchant` (`id`),
  CONSTRAINT `merchant_loan_application_ibfk_2` FOREIGN KEY (`product_id`) REFERENCES `merchant_loan_product` (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci COMMENT='鍟嗘埛璐锋?鐢宠?琛';
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `merchant_loan_application`
--

LOCK TABLES `merchant_loan_application` WRITE;
/*!40000 ALTER TABLE `merchant_loan_application` DISABLE KEYS */;
/*!40000 ALTER TABLE `merchant_loan_application` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `merchant_loan_product`
--

DROP TABLE IF EXISTS `merchant_loan_product`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `merchant_loan_product` (
  `id` int NOT NULL AUTO_INCREMENT COMMENT '涓婚敭 ID',
  `name` varchar(100) NOT NULL COMMENT '浜у搧鍚嶇О',
  `min_amount` decimal(12,2) NOT NULL COMMENT '鏈?綆棰濆害',
  `max_amount` decimal(12,2) NOT NULL COMMENT '鏈?珮棰濆害',
  `min_period` int NOT NULL COMMENT '鏈?綆鏈熸暟',
  `max_period` int NOT NULL COMMENT '鏈?珮鏈熸暟',
  `min_interest_rate` decimal(5,4) NOT NULL COMMENT '鏈?綆鍒╃巼',
  `max_interest_rate` decimal(5,4) NOT NULL COMMENT '鏈?珮鍒╃巼',
  `requirement` text COMMENT '鐢宠?鏉′欢',
  `status` enum('active','inactive') DEFAULT 'active' COMMENT '鐘舵?',
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP COMMENT '鍒涘缓鏃堕棿',
  `updated_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '鏇存柊鏃堕棿',
  PRIMARY KEY (`id`),
  KEY `idx_status` (`status`)
) ENGINE=InnoDB AUTO_INCREMENT=4 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci COMMENT='鍟嗘埛璐锋?浜у搧琛';
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `merchant_loan_product`
--

LOCK TABLES `merchant_loan_product` WRITE;
/*!40000 ALTER TABLE `merchant_loan_product` DISABLE KEYS */;
INSERT INTO `merchant_loan_product` VALUES (1,'商户流水贷 - 基础版',5000.00,50000.00,3,12,0.0080,0.0150,'月均流水 1 万以上，经营满 6 个月','active','2026-04-26 15:23:34','2026-04-26 15:23:34'),(2,'商户流水贷 - 进阶版',50000.00,200000.00,6,24,0.0070,0.0120,'月均流水 5 万以上，经营满 1 年','active','2026-04-26 15:23:34','2026-04-26 15:23:34'),(3,'商户流水贷 - 尊享版',200000.00,500000.00,12,36,0.0060,0.0100,'月均流水 10 万以上，经营满 2 年','active','2026-04-26 15:23:34','2026-04-26 15:23:34');
/*!40000 ALTER TABLE `merchant_loan_product` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `merchant_loan_repayment`
--

DROP TABLE IF EXISTS `merchant_loan_repayment`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `merchant_loan_repayment` (
  `id` int NOT NULL AUTO_INCREMENT COMMENT '涓婚敭 ID',
  `loan_id` int NOT NULL COMMENT '璐锋? ID',
  `repayment_no` int NOT NULL COMMENT '杩樻?鏈熸暟',
  `repayment_amount` decimal(12,2) NOT NULL COMMENT '搴旇繕閲戦?',
  `principal` decimal(12,2) NOT NULL COMMENT '鏈?噾',
  `interest` decimal(12,2) NOT NULL COMMENT '鍒╂伅',
  `due_date` date NOT NULL COMMENT '搴旇繕鏃ユ湡',
  `paid_amount` decimal(12,2) DEFAULT '0.00' COMMENT '宸茶繕閲戦?',
  `paid_date` date DEFAULT NULL COMMENT '瀹炶繕鏃ユ湡',
  `status` enum('pending','paid','overdue','partially_paid') DEFAULT 'pending' COMMENT '鐘舵?',
  `overdue_days` int DEFAULT '0' COMMENT '閫炬湡澶╂暟',
  `overdue_fee` decimal(12,2) DEFAULT '0.00' COMMENT '閫炬湡璐圭敤',
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP COMMENT '鍒涘缓鏃堕棿',
  `updated_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '鏇存柊鏃堕棿',
  PRIMARY KEY (`id`),
  KEY `idx_loan_id` (`loan_id`),
  KEY `idx_repayment_no` (`repayment_no`),
  KEY `idx_status` (`status`),
  KEY `idx_due_date` (`due_date`),
  CONSTRAINT `merchant_loan_repayment_ibfk_1` FOREIGN KEY (`loan_id`) REFERENCES `merchant_loan` (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci COMMENT='鍟嗘埛璐锋?杩樻?璁板綍琛';
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `merchant_loan_repayment`
--

LOCK TABLES `merchant_loan_repayment` WRITE;
/*!40000 ALTER TABLE `merchant_loan_repayment` DISABLE KEYS */;
/*!40000 ALTER TABLE `merchant_loan_repayment` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `merchant_settings`
--

DROP TABLE IF EXISTS `merchant_settings`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `merchant_settings` (
  `id` int NOT NULL AUTO_INCREMENT,
  `appointment_notification` bit(1) NOT NULL,
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  `is_open` bit(1) NOT NULL,
  `notification_type` varchar(20) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `order_notification` bit(1) NOT NULL,
  `review_notification` bit(1) NOT NULL,
  `updated_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  `merchant_id` int NOT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `UK_3ixetpfe9t8y15y1o411rm2al` (`merchant_id`),
  CONSTRAINT `FKtii8sr13yjdy0k100rig8ymb1` FOREIGN KEY (`merchant_id`) REFERENCES `merchant` (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=2 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `merchant_settings`
--

LOCK TABLES `merchant_settings` WRITE;
/*!40000 ALTER TABLE `merchant_settings` DISABLE KEYS */;
INSERT INTO `merchant_settings` VALUES (1,_binary '','2026-04-22 16:43:34',_binary '','email',_binary '',_binary '','2026-04-22 16:43:34',4006);
/*!40000 ALTER TABLE `merchant_settings` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `notification`
--

DROP TABLE IF EXISTS `notification`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `notification` (
  `id` int NOT NULL AUTO_INCREMENT,
  `content` text CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci,
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  `is_read` bit(1) NOT NULL,
  `summary` varchar(500) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `title` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `type` varchar(20) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `user_id` int NOT NULL,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `notification`
--

LOCK TABLES `notification` WRITE;
/*!40000 ALTER TABLE `notification` DISABLE KEYS */;
/*!40000 ALTER TABLE `notification` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `oa_approval`
--

DROP TABLE IF EXISTS `oa_approval`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `oa_approval` (
  `id` int NOT NULL AUTO_INCREMENT COMMENT '主键 ID',
  `merchant_id` int NOT NULL COMMENT '商家 ID',
  `name` varchar(200) NOT NULL COMMENT '审批名称',
  `type` varchar(50) NOT NULL COMMENT '审批类型：leave-请假，reimburse-报销，purchase-采购，order-订单，permission-权限',
  `status` varchar(50) DEFAULT 'pending' COMMENT '状态：pending-待审批，approving-审批中，approved-已通过，rejected-已拒绝，withdrawn-已撤回',
  `current_node` int DEFAULT '1' COMMENT '当前审批节点',
  `applicant_id` int NOT NULL COMMENT '申请人 ID',
  `approver_ids` text COMMENT '审批人 ID 列表（JSON 数组）',
  `content` text COMMENT '审批内容',
  `attachment` varchar(500) DEFAULT NULL COMMENT '附件路径',
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `updated_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  PRIMARY KEY (`id`),
  KEY `idx_merchant_id` (`merchant_id`),
  KEY `idx_applicant_id` (`applicant_id`),
  KEY `idx_status` (`status`),
  KEY `idx_type` (`type`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci COMMENT='审批流程表';
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `oa_approval`
--

LOCK TABLES `oa_approval` WRITE;
/*!40000 ALTER TABLE `oa_approval` DISABLE KEYS */;
/*!40000 ALTER TABLE `oa_approval` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `oa_approval_instance`
--

DROP TABLE IF EXISTS `oa_approval_instance`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `oa_approval_instance` (
  `id` int NOT NULL AUTO_INCREMENT COMMENT '审批实例 ID',
  `instance_no` varchar(50) COLLATE utf8mb4_unicode_ci NOT NULL COMMENT '实例编号（格式：AP202604260001）',
  `process_id` int NOT NULL COMMENT '审批流程 ID',
  `process_name` varchar(100) COLLATE utf8mb4_unicode_ci DEFAULT NULL COMMENT '流程名称（冗余字段，方便查询）',
  `process_code` varchar(50) COLLATE utf8mb4_unicode_ci DEFAULT NULL COMMENT '流程编码（冗余字段）',
  `title` varchar(200) COLLATE utf8mb4_unicode_ci NOT NULL COMMENT '审批标题',
  `content` text COLLATE utf8mb4_unicode_ci COMMENT '审批内容详情',
  `applicant_id` int NOT NULL COMMENT '申请人 ID（admin_id）',
  `applicant_name` varchar(50) COLLATE utf8mb4_unicode_ci NOT NULL COMMENT '申请人姓名',
  `applicant_department` varchar(100) COLLATE utf8mb4_unicode_ci DEFAULT NULL COMMENT '申请人部门',
  `applicant_position` varchar(100) COLLATE utf8mb4_unicode_ci DEFAULT NULL COMMENT '申请人职位',
  `current_node_id` int DEFAULT NULL COMMENT '当前审批节点 ID',
  `current_node_name` varchar(100) COLLATE utf8mb4_unicode_ci DEFAULT NULL COMMENT '当前审批节点名称',
  `current_approver_ids` text COLLATE utf8mb4_unicode_ci COMMENT '当前审批人 ID 集合（JSON 数组）',
  `status` enum('pending','approving','approved','rejected','revoked','cancelled') COLLATE utf8mb4_unicode_ci DEFAULT 'pending' COMMENT '审批状态',
  `priority` enum('low','normal','urgent','very_urgent') COLLATE utf8mb4_unicode_ci DEFAULT 'normal' COMMENT '优先级',
  `attachments` text COLLATE utf8mb4_unicode_ci COMMENT '附件列表（JSON 数组，存储文件 URL）',
  `form_data` text COLLATE utf8mb4_unicode_ci COMMENT '表单数据（JSON 格式，存储动态表单字段）',
  `expected_amount` decimal(10,2) DEFAULT '0.00' COMMENT '预期金额（用于报销、采购等涉及金额的审批）',
  `actual_amount` decimal(10,2) DEFAULT '0.00' COMMENT '实际金额',
  `start_time` datetime DEFAULT NULL COMMENT '审批开始时间',
  `end_time` datetime DEFAULT NULL COMMENT '审批结束时间',
  `timeout_at` datetime DEFAULT NULL COMMENT '预计超时时间',
  `is_timeout` tinyint(1) DEFAULT '0' COMMENT '是否已超时',
  `ip_address` varchar(50) COLLATE utf8mb4_unicode_ci DEFAULT NULL COMMENT '提交 IP 地址',
  `remark` varchar(500) COLLATE utf8mb4_unicode_ci DEFAULT NULL COMMENT '备注',
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `updated_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_instance_no` (`instance_no`),
  KEY `idx_process_id` (`process_id`),
  KEY `idx_applicant_id` (`applicant_id`),
  KEY `idx_status` (`status`),
  KEY `idx_priority` (`priority`),
  KEY `idx_created_at` (`created_at`),
  CONSTRAINT `fk_oa_instance_process` FOREIGN KEY (`process_id`) REFERENCES `oa_approval_process` (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='审批实例表';
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `oa_approval_instance`
--

LOCK TABLES `oa_approval_instance` WRITE;
/*!40000 ALTER TABLE `oa_approval_instance` DISABLE KEYS */;
/*!40000 ALTER TABLE `oa_approval_instance` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `oa_approval_node`
--

DROP TABLE IF EXISTS `oa_approval_node`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `oa_approval_node` (
  `id` int NOT NULL AUTO_INCREMENT COMMENT '审批节点 ID',
  `process_id` int NOT NULL COMMENT '所属审批流程 ID',
  `node_name` varchar(100) COLLATE utf8mb4_unicode_ci NOT NULL COMMENT '节点名称（如：部门经理审批、财务审批、总经理审批）',
  `node_type` enum('approver','cc','start') COLLATE utf8mb4_unicode_ci DEFAULT 'approver' COMMENT '节点类型（approver-审批人，cc-抄送人，start-发起人）',
  `node_order` int NOT NULL DEFAULT '1' COMMENT '节点顺序（从 1 开始，数字越小越靠前）',
  `approval_level` int DEFAULT '1' COMMENT '审批级别（1-一级审批，2-二级审批，以此类推）',
  `approver_type` enum('specified_person','specified_role','department_head','admin') COLLATE utf8mb4_unicode_ci DEFAULT 'specified_person' COMMENT '审批人类型',
  `approver_ids` text COLLATE utf8mb4_unicode_ci COMMENT '审批人 ID 集合（JSON 数组，如：[1,2,3]）',
  `role_ids` text COLLATE utf8mb4_unicode_ci COMMENT '角色 ID 集合（JSON 数组，当 approver_type=specified_role 时使用）',
  `department_ids` text COLLATE utf8mb4_unicode_ci COMMENT '部门 ID 集合（JSON 数组）',
  `need_all_agree` tinyint(1) DEFAULT '1' COMMENT '多人审批时是否需要全部同意（1-需要，0-一人同意即可）',
  `auto_pass_condition` varchar(50) COLLATE utf8mb4_unicode_ci DEFAULT 'all_agree' COMMENT '自动通过条件（all_agree-全部同意，one_agree-一人同意，majority-多数人同意）',
  `timeout_hours` int DEFAULT NULL COMMENT '节点超时时间（小时），覆盖流程级设置',
  `reminder_hours` int DEFAULT '24' COMMENT '提醒间隔时间（小时）',
  `conditions` text COLLATE utf8mb4_unicode_ci COMMENT '节点触发条件（JSON 格式，用于条件分支）',
  `status` enum('enabled','disabled') COLLATE utf8mb4_unicode_ci DEFAULT 'enabled' COMMENT '状态',
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `updated_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  PRIMARY KEY (`id`),
  KEY `idx_process_id` (`process_id`),
  KEY `idx_node_order` (`node_order`),
  KEY `idx_status` (`status`),
  CONSTRAINT `fk_oa_node_process` FOREIGN KEY (`process_id`) REFERENCES `oa_approval_process` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='审批节点表';
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `oa_approval_node`
--

LOCK TABLES `oa_approval_node` WRITE;
/*!40000 ALTER TABLE `oa_approval_node` DISABLE KEYS */;
/*!40000 ALTER TABLE `oa_approval_node` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `oa_approval_process`
--

DROP TABLE IF EXISTS `oa_approval_process`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `oa_approval_process` (
  `id` int NOT NULL AUTO_INCREMENT COMMENT '审批流程 ID',
  `process_name` varchar(100) COLLATE utf8mb4_unicode_ci NOT NULL COMMENT '流程名称（如：请假审批、报销审批、采购审批）',
  `process_code` varchar(50) COLLATE utf8mb4_unicode_ci NOT NULL COMMENT '流程编码（唯一标识，如：LEAVE_APPROVAL）',
  `process_type` varchar(50) COLLATE utf8mb4_unicode_ci NOT NULL COMMENT '流程类型（leave-请假，expense-报销，purchase-采购，overtime-加班，travel-出差，other-其他）',
  `description` varchar(500) COLLATE utf8mb4_unicode_ci DEFAULT NULL COMMENT '流程描述',
  `icon` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL COMMENT '流程图标 URL',
  `status` enum('enabled','disabled') COLLATE utf8mb4_unicode_ci DEFAULT 'enabled' COMMENT '状态（enabled-启用，disabled-禁用）',
  `approval_mode` enum('serial','parallel','hybrid') COLLATE utf8mb4_unicode_ci DEFAULT 'serial' COMMENT '审批方式（serial-串行，parallel-并行，hybrid-混合）',
  `timeout_hours` int DEFAULT '72' COMMENT '审批超时时间（小时），超过自动通过/驳回',
  `timeout_action` enum('auto_pass','auto_reject','remind') COLLATE utf8mb4_unicode_ci DEFAULT 'remind' COMMENT '超时处理动作',
  `allow_revoke` tinyint(1) DEFAULT '1' COMMENT '是否允许撤回（1-允许，0-不允许）',
  `allow_delegate` tinyint(1) DEFAULT '1' COMMENT '是否允许委托审批（1-允许，0-不允许）',
  `visible_scope` enum('all','specified_departments') COLLATE utf8mb4_unicode_ci DEFAULT 'all' COMMENT '可见范围（all-全部，specified_departments-指定部门）',
  `create_admin_id` int NOT NULL COMMENT '创建人 ID',
  `create_admin_name` varchar(50) COLLATE utf8mb4_unicode_ci DEFAULT NULL COMMENT '创建人姓名',
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `updated_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_process_code` (`process_code`),
  KEY `idx_process_type` (`process_type`),
  KEY `idx_status` (`status`),
  KEY `idx_create_admin` (`create_admin_id`)
) ENGINE=InnoDB AUTO_INCREMENT=9 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='审批流程定义表';
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `oa_approval_process`
--

LOCK TABLES `oa_approval_process` WRITE;
/*!40000 ALTER TABLE `oa_approval_process` DISABLE KEYS */;
INSERT INTO `oa_approval_process` VALUES (1,'请假审批','LEAVE_APPROVAL','leave','员工请假审批流程',NULL,'enabled','serial',48,'remind',1,1,'all',1,'系统管理员','2026-04-26 12:52:57','2026-04-26 12:52:57'),(2,'报销审批','EXPENSE_APPROVAL','expense','费用报销审批流程',NULL,'enabled','serial',72,'remind',1,0,'all',1,'系统管理员','2026-04-26 12:52:57','2026-04-26 12:52:57'),(3,'采购审批','PURCHASE_APPROVAL','purchase','采购申请审批流程',NULL,'enabled','serial',72,'remind',1,0,'all',1,'系统管理员','2026-04-26 12:52:57','2026-04-26 12:52:57'),(4,'加班审批','OVERTIME_APPROVAL','overtime','员工加班审批流程',NULL,'enabled','serial',24,'auto_pass',1,1,'all',1,'系统管理员','2026-04-26 12:52:57','2026-04-26 12:52:57'),(5,'出差审批','TRAVEL_APPROVAL','travel','员工出差审批流程',NULL,'enabled','serial',48,'remind',1,1,'all',1,'系统管理员','2026-04-26 12:52:57','2026-04-26 12:52:57'),(6,'用印审批','SEAL_APPROVAL','other','公章使用审批流程',NULL,'enabled','serial',24,'remind',0,0,'all',1,'系统管理员','2026-04-26 12:52:57','2026-04-26 12:52:57'),(7,'合同审批','CONTRACT_APPROVAL','other','合同审批流程',NULL,'enabled','serial',120,'remind',1,0,'all',1,'系统管理员','2026-04-26 12:52:57','2026-04-26 12:52:57'),(8,'付款审批','PAYMENT_APPROVAL','other','付款申请审批流程',NULL,'enabled','serial',72,'remind',0,0,'all',1,'系统管理员','2026-04-26 12:52:57','2026-04-26 12:52:57');
/*!40000 ALTER TABLE `oa_approval_process` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `oa_approval_record`
--

DROP TABLE IF EXISTS `oa_approval_record`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `oa_approval_record` (
  `id` int NOT NULL AUTO_INCREMENT COMMENT '审批记录 ID',
  `instance_id` int NOT NULL COMMENT '审批实例 ID',
  `node_id` int NOT NULL COMMENT '审批节点 ID',
  `node_name` varchar(100) COLLATE utf8mb4_unicode_ci DEFAULT NULL COMMENT '节点名称',
  `node_order` int DEFAULT NULL COMMENT '节点顺序',
  `approver_id` int NOT NULL COMMENT '审批人 ID（admin_id）',
  `approver_name` varchar(50) COLLATE utf8mb4_unicode_ci NOT NULL COMMENT '审批人姓名',
  `action` enum('approve','reject','delegate','transfer','cc','revoke') COLLATE utf8mb4_unicode_ci NOT NULL COMMENT '审批动作',
  `opinion` varchar(1000) COLLATE utf8mb4_unicode_ci DEFAULT NULL COMMENT '审批意见',
  `reject_reason` varchar(500) COLLATE utf8mb4_unicode_ci DEFAULT NULL COMMENT '驳回原因',
  `delegate_to` int DEFAULT NULL COMMENT '委托给谁（当 action=delegate 时）',
  `transfer_to` int DEFAULT NULL COMMENT '转交给谁（当 action=transfer 时）',
  `attachments` text COLLATE utf8mb4_unicode_ci COMMENT '审批附件（JSON 数组）',
  `ip_address` varchar(50) COLLATE utf8mb4_unicode_ci DEFAULT NULL COMMENT '操作 IP 地址',
  `approval_time` datetime NOT NULL COMMENT '审批时间',
  `is_timeout` tinyint(1) DEFAULT '0' COMMENT '是否超时审批',
  `sort_order` int DEFAULT '0' COMMENT '排序顺序（用于同节点多人审批）',
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  PRIMARY KEY (`id`),
  KEY `idx_instance_id` (`instance_id`),
  KEY `idx_node_id` (`node_id`),
  KEY `idx_approver_id` (`approver_id`),
  KEY `idx_action` (`action`),
  KEY `idx_approval_time` (`approval_time`),
  CONSTRAINT `fk_oa_record_instance` FOREIGN KEY (`instance_id`) REFERENCES `oa_approval_instance` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='审批记录表';
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `oa_approval_record`
--

LOCK TABLES `oa_approval_record` WRITE;
/*!40000 ALTER TABLE `oa_approval_record` DISABLE KEYS */;
/*!40000 ALTER TABLE `oa_approval_record` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `oa_document`
--

DROP TABLE IF EXISTS `oa_document`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `oa_document` (
  `id` int NOT NULL AUTO_INCREMENT COMMENT '公文 ID',
  `doc_number` varchar(50) COLLATE utf8mb4_unicode_ci NOT NULL COMMENT '公文编号（如：[2026] 第 001 号）',
  `doc_type` varchar(50) COLLATE utf8mb4_unicode_ci NOT NULL COMMENT '公文类型（notice-通知，announcement-公告，decision-决定，report-报告，memo-备忘录，letter-函，meeting_note-会议纪要）',
  `title` varchar(200) COLLATE utf8mb4_unicode_ci NOT NULL COMMENT '公文标题',
  `subject` varchar(500) COLLATE utf8mb4_unicode_ci DEFAULT NULL COMMENT '公文主题/摘要',
  `content` longtext COLLATE utf8mb4_unicode_ci NOT NULL COMMENT '公文内容（支持 HTML 格式）',
  `keyword` varchar(200) COLLATE utf8mb4_unicode_ci DEFAULT NULL COMMENT '关键字（多个用逗号分隔）',
  `security_level` enum('public','internal','confidential','top_secret') COLLATE utf8mb4_unicode_ci DEFAULT 'internal' COMMENT '密级（public-公开，internal-内部，confidential-机密，top_secret-绝密）',
  `urgency_level` enum('normal','urgent','very_urgent') COLLATE utf8mb4_unicode_ci DEFAULT 'normal' COMMENT '紧急程度',
  `sender_department` varchar(100) COLLATE utf8mb4_unicode_ci DEFAULT NULL COMMENT '发文部门',
  `sender_id` int NOT NULL COMMENT '发文人 ID',
  `sender_name` varchar(50) COLLATE utf8mb4_unicode_ci NOT NULL COMMENT '发文人姓名',
  `recipient_scope` enum('all','specified_departments','specified_persons') COLLATE utf8mb4_unicode_ci DEFAULT 'all' COMMENT '接收范围',
  `recipient_department_ids` text COLLATE utf8mb4_unicode_ci COMMENT '接收部门 ID 集合（JSON 数组）',
  `recipient_person_ids` text COLLATE utf8mb4_unicode_ci COMMENT '接收人 ID 集合（JSON 数组）',
  `cc_department_ids` text COLLATE utf8mb4_unicode_ci COMMENT '抄送部门 ID 集合（JSON 数组）',
  `cc_person_ids` text COLLATE utf8mb4_unicode_ci COMMENT '抄送人 ID 集合（JSON 数组）',
  `status` enum('draft','pending_approval','approved','published','withdrawn') COLLATE utf8mb4_unicode_ci DEFAULT 'draft' COMMENT '公文状态',
  `publish_time` datetime DEFAULT NULL COMMENT '发布时间',
  `effective_date` date DEFAULT NULL COMMENT '生效日期',
  `expiry_date` date DEFAULT NULL COMMENT '失效日期',
  `attachments` text COLLATE utf8mb4_unicode_ci COMMENT '附件列表（JSON 数组）',
  `template_id` int DEFAULT NULL COMMENT '使用的公文模板 ID',
  `view_count` int DEFAULT '0' COMMENT '阅读次数',
  `read_required` tinyint(1) DEFAULT '1' COMMENT '是否需要阅读确认（1-需要，0-不需要）',
  `read_rate` decimal(5,2) DEFAULT '0.00' COMMENT '阅读率（百分比）',
  `allow_comment` tinyint(1) DEFAULT '0' COMMENT '是否允许评论（1-允许，0-不允许）',
  `allow_download` tinyint(1) DEFAULT '1' COMMENT '是否允许下载（1-允许，0-不允许）',
  `allow_print` tinyint(1) DEFAULT '1' COMMENT '是否允许打印（1-允许，0-不允许）',
  `watermark` tinyint(1) DEFAULT '1' COMMENT '是否添加水印（1-是，0-否）',
  `ip_address` varchar(50) COLLATE utf8mb4_unicode_ci DEFAULT NULL COMMENT '创建 IP 地址',
  `remark` varchar(500) COLLATE utf8mb4_unicode_ci DEFAULT NULL COMMENT '备注',
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `updated_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_doc_number` (`doc_number`),
  KEY `idx_doc_type` (`doc_type`),
  KEY `idx_security_level` (`security_level`),
  KEY `idx_status` (`status`),
  KEY `idx_sender_id` (`sender_id`),
  KEY `idx_publish_time` (`publish_time`),
  KEY `idx_effective_date` (`effective_date`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='公文表';
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `oa_document`
--

LOCK TABLES `oa_document` WRITE;
/*!40000 ALTER TABLE `oa_document` DISABLE KEYS */;
/*!40000 ALTER TABLE `oa_document` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `oa_document_read`
--

DROP TABLE IF EXISTS `oa_document_read`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `oa_document_read` (
  `id` int NOT NULL AUTO_INCREMENT COMMENT '阅读记录 ID',
  `document_id` int NOT NULL COMMENT '公文 ID',
  `reader_id` int NOT NULL COMMENT '阅读人 ID（admin_id）',
  `reader_name` varchar(50) COLLATE utf8mb4_unicode_ci NOT NULL COMMENT '阅读人姓名',
  `reader_department` varchar(100) COLLATE utf8mb4_unicode_ci DEFAULT NULL COMMENT '阅读人部门',
  `read_status` enum('unread','read','confirmed') COLLATE utf8mb4_unicode_ci DEFAULT 'unread' COMMENT '阅读状态（unread-未读，read-已读，confirmed-已确认）',
  `read_time` datetime DEFAULT NULL COMMENT '阅读时间',
  `confirm_time` datetime DEFAULT NULL COMMENT '确认时间',
  `read_duration` int DEFAULT NULL COMMENT '阅读时长（秒）',
  `ip_address` varchar(50) COLLATE utf8mb4_unicode_ci DEFAULT NULL COMMENT '阅读 IP 地址',
  `device_info` varchar(200) COLLATE utf8mb4_unicode_ci DEFAULT NULL COMMENT '设备信息',
  `comment` varchar(500) COLLATE utf8mb4_unicode_ci DEFAULT NULL COMMENT '评论/反馈',
  `is_deleted` tinyint(1) DEFAULT '0' COMMENT '是否已删除（软删除）',
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `updated_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_doc_reader` (`document_id`,`reader_id`),
  KEY `idx_document_id` (`document_id`),
  KEY `idx_reader_id` (`reader_id`),
  KEY `idx_read_status` (`read_status`),
  KEY `idx_read_time` (`read_time`),
  CONSTRAINT `fk_oa_doc_read_document` FOREIGN KEY (`document_id`) REFERENCES `oa_document` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='公文阅读记录表';
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `oa_document_read`
--

LOCK TABLES `oa_document_read` WRITE;
/*!40000 ALTER TABLE `oa_document_read` DISABLE KEYS */;
/*!40000 ALTER TABLE `oa_document_read` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `oa_material`
--

DROP TABLE IF EXISTS `oa_material`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `oa_material` (
  `id` int NOT NULL AUTO_INCREMENT COMMENT '资料 ID',
  `material_no` varchar(50) COLLATE utf8mb4_unicode_ci NOT NULL COMMENT '资料编号（格式：ML20260426001）',
  `title` varchar(200) COLLATE utf8mb4_unicode_ci NOT NULL COMMENT '资料标题',
  `category_id` int NOT NULL COMMENT '资料分类 ID',
  `category_name` varchar(100) COLLATE utf8mb4_unicode_ci DEFAULT NULL COMMENT '分类名称（冗余字段）',
  `material_type` varchar(50) COLLATE utf8mb4_unicode_ci NOT NULL COMMENT '资料类型（document-文档，video-视频，audio-音频，image-图片，archive-压缩包，other-其他）',
  `file_type` varchar(50) COLLATE utf8mb4_unicode_ci DEFAULT NULL COMMENT '文件类型（pdf, doc, docx, xls, xlsx, ppt, pptx, mp4, mp3, jpg, png, zip, rar 等）',
  `file_size` bigint DEFAULT '0' COMMENT '文件大小（字节）',
  `file_url` varchar(500) COLLATE utf8mb4_unicode_ci NOT NULL COMMENT '文件存储 URL',
  `cover_image` varchar(500) COLLATE utf8mb4_unicode_ci DEFAULT NULL COMMENT '封面图片 URL',
  `description` text COLLATE utf8mb4_unicode_ci COMMENT '资料描述/摘要',
  `keyword` varchar(200) COLLATE utf8mb4_unicode_ci DEFAULT NULL COMMENT '关键字（多个用逗号分隔）',
  `author` varchar(100) COLLATE utf8mb4_unicode_ci DEFAULT NULL COMMENT '作者/上传者',
  `uploader_id` int NOT NULL COMMENT '上传者 ID',
  `uploader_name` varchar(50) COLLATE utf8mb4_unicode_ci NOT NULL COMMENT '上传者姓名',
  `uploader_department` varchar(100) COLLATE utf8mb4_unicode_ci DEFAULT NULL COMMENT '上传者部门',
  `source` varchar(200) COLLATE utf8mb4_unicode_ci DEFAULT NULL COMMENT '来源',
  `version` varchar(50) COLLATE utf8mb4_unicode_ci DEFAULT '1.0' COMMENT '版本号',
  `parent_material_id` int DEFAULT NULL COMMENT '父资料 ID（用于资料版本管理）',
  `security_level` enum('public','internal','confidential','top_secret') COLLATE utf8mb4_unicode_ci DEFAULT 'internal' COMMENT '密级',
  `download_permission` enum('all','specified_departments','specified_persons') COLLATE utf8mb4_unicode_ci DEFAULT 'all' COMMENT '下载权限',
  `allowed_department_ids` text COLLATE utf8mb4_unicode_ci COMMENT '允许下载的部门 ID 集合（JSON 数组）',
  `allowed_person_ids` text COLLATE utf8mb4_unicode_ci COMMENT '允许下载的人员 ID 集合（JSON 数组）',
  `allow_download` tinyint(1) DEFAULT '1' COMMENT '是否允许下载（1-允许，0-不允许）',
  `allow_print` tinyint(1) DEFAULT '1' COMMENT '是否允许打印（1-允许，0-不允许）',
  `allow_share` tinyint(1) DEFAULT '0' COMMENT '是否允许分享（1-允许，0-不允许）',
  `watermark` tinyint(1) DEFAULT '1' COMMENT '是否添加水印（1-是，0-否）',
  `expiry_date` date DEFAULT NULL COMMENT '失效日期',
  `status` enum('draft','published','archived','deleted') COLLATE utf8mb4_unicode_ci DEFAULT 'draft' COMMENT '资料状态',
  `publish_time` datetime DEFAULT NULL COMMENT '发布时间',
  `download_count` int DEFAULT '0' COMMENT '下载次数',
  `view_count` int DEFAULT '0' COMMENT '浏览次数',
  `collect_count` int DEFAULT '0' COMMENT '收藏次数',
  `avg_rating` decimal(3,2) DEFAULT '0.00' COMMENT '平均评分',
  `is_featured` tinyint(1) DEFAULT '0' COMMENT '是否推荐（1-是，0-否）',
  `is_top` tinyint(1) DEFAULT '0' COMMENT '是否置顶（1-是，0-否）',
  `sort_order` int DEFAULT '0' COMMENT '排序顺序',
  `tags` varchar(200) COLLATE utf8mb4_unicode_ci DEFAULT NULL COMMENT '标签（多个用逗号分隔）',
  `ip_address` varchar(50) COLLATE utf8mb4_unicode_ci DEFAULT NULL COMMENT '上传 IP 地址',
  `remark` varchar(500) COLLATE utf8mb4_unicode_ci DEFAULT NULL COMMENT '备注',
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `updated_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_material_no` (`material_no`),
  KEY `idx_category_id` (`category_id`),
  KEY `idx_material_type` (`material_type`),
  KEY `idx_file_type` (`file_type`),
  KEY `idx_uploader_id` (`uploader_id`),
  KEY `idx_security_level` (`security_level`),
  KEY `idx_status` (`status`),
  KEY `idx_publish_time` (`publish_time`),
  KEY `idx_download_count` (`download_count`),
  KEY `idx_view_count` (`view_count`),
  KEY `idx_sort_order` (`sort_order`),
  KEY `idx_is_featured` (`is_featured`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='资料表';
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `oa_material`
--

LOCK TABLES `oa_material` WRITE;
/*!40000 ALTER TABLE `oa_material` DISABLE KEYS */;
/*!40000 ALTER TABLE `oa_material` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `oa_material_category`
--

DROP TABLE IF EXISTS `oa_material_category`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `oa_material_category` (
  `id` int NOT NULL AUTO_INCREMENT COMMENT '分类 ID',
  `category_name` varchar(100) COLLATE utf8mb4_unicode_ci NOT NULL COMMENT '分类名称',
  `parent_id` int DEFAULT '0' COMMENT '父分类 ID（0 表示顶级分类）',
  `category_path` varchar(500) COLLATE utf8mb4_unicode_ci DEFAULT NULL COMMENT '分类路径（如：1/5/12/）',
  `level` int DEFAULT '1' COMMENT '分类层级（从 1 开始）',
  `category_code` varchar(50) COLLATE utf8mb4_unicode_ci DEFAULT NULL COMMENT '分类编码',
  `icon` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL COMMENT '分类图标',
  `description` varchar(500) COLLATE utf8mb4_unicode_ci DEFAULT NULL COMMENT '分类描述',
  `sort_order` int DEFAULT '0' COMMENT '排序顺序',
  `material_count` int DEFAULT '0' COMMENT '资料数量统计',
  `status` enum('enabled','disabled') COLLATE utf8mb4_unicode_ci DEFAULT 'enabled' COMMENT '状态',
  `allow_upload` tinyint(1) DEFAULT '1' COMMENT '是否允许上传资料（1-允许，0-不允许）',
  `allowed_roles` text COLLATE utf8mb4_unicode_ci COMMENT '允许上传的角色 ID 集合（JSON 数组）',
  `allowed_departments` text COLLATE utf8mb4_unicode_ci COMMENT '允许上传的部门 ID 集合（JSON 数组）',
  `default_security_level` enum('public','internal','confidential','top_secret') COLLATE utf8mb4_unicode_ci DEFAULT 'internal' COMMENT '默认密级',
  `creator_id` int DEFAULT NULL COMMENT '创建人 ID',
  `creator_name` varchar(50) COLLATE utf8mb4_unicode_ci DEFAULT NULL COMMENT '创建人姓名',
  `ip_address` varchar(50) COLLATE utf8mb4_unicode_ci DEFAULT NULL COMMENT '创建 IP 地址',
  `remark` varchar(500) COLLATE utf8mb4_unicode_ci DEFAULT NULL COMMENT '备注',
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `updated_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  PRIMARY KEY (`id`),
  KEY `idx_parent_id` (`parent_id`),
  KEY `idx_category_path` (`category_path`),
  KEY `idx_level` (`level`),
  KEY `idx_category_code` (`category_code`),
  KEY `idx_status` (`status`),
  KEY `idx_sort_order` (`sort_order`)
) ENGINE=InnoDB AUTO_INCREMENT=13 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='资料分类表';
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `oa_material_category`
--

LOCK TABLES `oa_material_category` WRITE;
/*!40000 ALTER TABLE `oa_material_category` DISABLE KEYS */;
INSERT INTO `oa_material_category` VALUES (1,'公司制度',0,'/1/',1,'CAT-POLICY',NULL,'公司各项规章制度',1,0,'enabled',1,NULL,NULL,'internal',NULL,NULL,NULL,NULL,'2026-04-26 12:52:57','2026-04-26 12:52:57'),(2,'人事制度',1,'/1/2/',2,'CAT-HR',NULL,'人事相关制度',1,0,'enabled',1,NULL,NULL,'internal',NULL,NULL,NULL,NULL,'2026-04-26 12:52:57','2026-04-26 12:52:57'),(3,'财务制度',1,'/1/3/',2,'CAT-FINANCE',NULL,'财务相关制度',2,0,'enabled',1,NULL,NULL,'internal',NULL,NULL,NULL,NULL,'2026-04-26 12:52:57','2026-04-26 12:52:57'),(4,'行政制度',1,'/1/4/',2,'CAT-ADMIN',NULL,'行政相关制度',3,0,'enabled',1,NULL,NULL,'internal',NULL,NULL,NULL,NULL,'2026-04-26 12:52:57','2026-04-26 12:52:57'),(5,'培训资料',0,'/5/',1,'CAT-TRAINING',NULL,'员工培训资料',2,0,'enabled',1,NULL,NULL,'internal',NULL,NULL,NULL,NULL,'2026-04-26 12:52:57','2026-04-26 12:52:57'),(6,'入职培训',5,'/5/6/',2,'CAT-ONBOARDING',NULL,'新员工入职培训资料',1,0,'enabled',1,NULL,NULL,'internal',NULL,NULL,NULL,NULL,'2026-04-26 12:52:57','2026-04-26 12:52:57'),(7,'技能培训',5,'/5/7/',2,'CAT-SKILL',NULL,'专业技能培训资料',2,0,'enabled',1,NULL,NULL,'internal',NULL,NULL,NULL,NULL,'2026-04-26 12:52:57','2026-04-26 12:52:57'),(8,'管理培训',5,'/5/8/',2,'CAT-MANAGEMENT',NULL,'管理能力培训资料',3,0,'enabled',1,NULL,NULL,'internal',NULL,NULL,NULL,NULL,'2026-04-26 12:52:57','2026-04-26 12:52:57'),(9,'业务文档',0,'/9/',1,'CAT-BUSINESS',NULL,'业务相关文档',3,0,'enabled',1,NULL,NULL,'internal',NULL,NULL,NULL,NULL,'2026-04-26 12:52:57','2026-04-26 12:52:57'),(10,'产品文档',9,'/9/10/',2,'CAT-PRODUCT',NULL,'产品相关文档',1,0,'enabled',1,NULL,NULL,'internal',NULL,NULL,NULL,NULL,'2026-04-26 12:52:57','2026-04-26 12:52:57'),(11,'技术文档',9,'/9/11/',2,'CAT-TECH',NULL,'技术相关文档',2,0,'enabled',1,NULL,NULL,'internal',NULL,NULL,NULL,NULL,'2026-04-26 12:52:57','2026-04-26 12:52:57'),(12,'市场文档',9,'/9/12/',2,'CAT-MARKETING',NULL,'市场相关文档',3,0,'enabled',1,NULL,NULL,'internal',NULL,NULL,NULL,NULL,'2026-04-26 12:52:57','2026-04-26 12:52:57');
/*!40000 ALTER TABLE `oa_material_category` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `oa_meeting`
--

DROP TABLE IF EXISTS `oa_meeting`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `oa_meeting` (
  `id` int NOT NULL AUTO_INCREMENT COMMENT '会议 ID',
  `meeting_no` varchar(50) COLLATE utf8mb4_unicode_ci NOT NULL COMMENT '会议编号（格式：MT20260426001）',
  `meeting_title` varchar(200) COLLATE utf8mb4_unicode_ci NOT NULL COMMENT '会议标题',
  `meeting_type` varchar(50) COLLATE utf8mb4_unicode_ci NOT NULL COMMENT '会议类型（regular-例会，temporary-临时会议，training-培训，seminar-研讨会，video-视频会议，other-其他）',
  `meeting_theme` varchar(500) COLLATE utf8mb4_unicode_ci DEFAULT NULL COMMENT '会议主题',
  `content` text COLLATE utf8mb4_unicode_ci COMMENT '会议内容详情',
  `organizer_id` int NOT NULL COMMENT '组织者 ID',
  `organizer_name` varchar(50) COLLATE utf8mb4_unicode_ci NOT NULL COMMENT '组织者姓名',
  `organizer_department` varchar(100) COLLATE utf8mb4_unicode_ci DEFAULT NULL COMMENT '组织者部门',
  `meeting_room_id` int DEFAULT NULL COMMENT '会议室 ID',
  `meeting_room_name` varchar(100) COLLATE utf8mb4_unicode_ci DEFAULT NULL COMMENT '会议室名称（冗余字段）',
  `start_time` datetime NOT NULL COMMENT '会议开始时间',
  `end_time` datetime NOT NULL COMMENT '会议结束时间',
  `timezone` varchar(50) COLLATE utf8mb4_unicode_ci DEFAULT 'Asia/Shanghai' COMMENT '时区',
  `is_recurring` tinyint(1) DEFAULT '0' COMMENT '是否周期性会议（1-是，0-否）',
  `recurring_rule` varchar(100) COLLATE utf8mb4_unicode_ci DEFAULT NULL COMMENT '周期规则（daily-每天，weekly-每周，monthly-每月）',
  `recurring_end_date` date DEFAULT NULL COMMENT '周期结束日期',
  `max_participants` int DEFAULT NULL COMMENT '最大参会人数',
  `participant_ids` text COLLATE utf8mb4_unicode_ci COMMENT '参会人员 ID 集合（JSON 数组）',
  `participant_departments` text COLLATE utf8mb4_unicode_ci COMMENT '参会部门 ID 集合（JSON 数组）',
  `required_attendees` text COLLATE utf8mb4_unicode_ci COMMENT '必须参会人员 ID 集合（JSON 数组）',
  `optional_attendees` text COLLATE utf8mb4_unicode_ci COMMENT '可选参会人员 ID 集合（JSON 数组）',
  `cc_ids` text COLLATE utf8mb4_unicode_ci COMMENT '抄送人 ID 集合（JSON 数组）',
  `meeting_mode` enum('offline','online','hybrid') COLLATE utf8mb4_unicode_ci DEFAULT 'offline' COMMENT '会议形式（offline-线下，online-线上，hybrid-混合）',
  `meeting_link` varchar(500) COLLATE utf8mb4_unicode_ci DEFAULT NULL COMMENT '线上会议链接',
  `meeting_password` varchar(50) COLLATE utf8mb4_unicode_ci DEFAULT NULL COMMENT '会议密码',
  `agenda` text COLLATE utf8mb4_unicode_ci COMMENT '会议议程（JSON 数组）',
  `materials` text COLLATE utf8mb4_unicode_ci COMMENT '会议资料（JSON 数组，文件 URL）',
  `equipment_requirements` varchar(500) COLLATE utf8mb4_unicode_ci DEFAULT NULL COMMENT '设备需求（投影仪、音响、视频会议系统等）',
  `catering_requirements` varchar(500) COLLATE utf8mb4_unicode_ci DEFAULT NULL COMMENT '餐饮需求',
  `budget` decimal(10,2) DEFAULT '0.00' COMMENT '会议预算',
  `actual_cost` decimal(10,2) DEFAULT '0.00' COMMENT '实际花费',
  `status` enum('draft','scheduled','ongoing','completed','cancelled','postponed') COLLATE utf8mb4_unicode_ci DEFAULT 'draft' COMMENT '会议状态',
  `reminder_time` int DEFAULT '30' COMMENT '提前提醒时间（分钟）',
  `allow_invite_outside` tinyint(1) DEFAULT '0' COMMENT '是否允许邀请外部人员（1-允许，0-不允许）',
  `need_signin` tinyint(1) DEFAULT '1' COMMENT '是否需要签到（1-需要，0-不需要）',
  `signin_method` enum('qr_code','face','manual') COLLATE utf8mb4_unicode_ci DEFAULT 'manual' COMMENT '签到方式',
  `meeting_minutes` text COLLATE utf8mb4_unicode_ci COMMENT '会议纪要',
  `meeting_summary` varchar(1000) COLLATE utf8mb4_unicode_ci DEFAULT NULL COMMENT '会议总结',
  `follow_up_tasks` text COLLATE utf8mb4_unicode_ci COMMENT '后续任务（JSON 数组）',
  `recording_url` varchar(500) COLLATE utf8mb4_unicode_ci DEFAULT NULL COMMENT '会议录像 URL',
  `creator_id` int NOT NULL COMMENT '创建人 ID',
  `ip_address` varchar(50) COLLATE utf8mb4_unicode_ci DEFAULT NULL COMMENT '创建 IP 地址',
  `remark` varchar(500) COLLATE utf8mb4_unicode_ci DEFAULT NULL COMMENT '备注',
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `updated_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_meeting_no` (`meeting_no`),
  KEY `idx_meeting_type` (`meeting_type`),
  KEY `idx_meeting_room_id` (`meeting_room_id`),
  KEY `idx_start_time` (`start_time`),
  KEY `idx_end_time` (`end_time`),
  KEY `idx_organizer_id` (`organizer_id`),
  KEY `idx_status` (`status`),
  KEY `idx_is_recurring` (`is_recurring`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='会议表';
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `oa_meeting`
--

LOCK TABLES `oa_meeting` WRITE;
/*!40000 ALTER TABLE `oa_meeting` DISABLE KEYS */;
/*!40000 ALTER TABLE `oa_meeting` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `oa_meeting_room`
--

DROP TABLE IF EXISTS `oa_meeting_room`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `oa_meeting_room` (
  `id` int NOT NULL AUTO_INCREMENT COMMENT '会议室 ID',
  `room_name` varchar(100) COLLATE utf8mb4_unicode_ci NOT NULL COMMENT '会议室名称',
  `room_code` varchar(50) COLLATE utf8mb4_unicode_ci NOT NULL COMMENT '会议室编码（唯一标识）',
  `room_type` varchar(50) COLLATE utf8mb4_unicode_ci DEFAULT 'meeting' COMMENT '会议室类型（meeting-会议室，training-培训室，video-视频会议室，board-董事会会议室，multi-function-多功能厅）',
  `floor` varchar(50) COLLATE utf8mb4_unicode_ci DEFAULT NULL COMMENT '所在楼层',
  `building` varchar(100) COLLATE utf8mb4_unicode_ci DEFAULT NULL COMMENT '所在楼宇',
  `capacity` int DEFAULT '10' COMMENT '容纳人数',
  `area` decimal(8,2) DEFAULT NULL COMMENT '面积（平方米）',
  `description` varchar(500) COLLATE utf8mb4_unicode_ci DEFAULT NULL COMMENT '会议室描述',
  `facilities` text COLLATE utf8mb4_unicode_ci COMMENT '设施设备（JSON 数组，如：["投影仪", "音响", "白板", "视频会议系统"]）',
  `support_video` tinyint(1) DEFAULT '0' COMMENT '是否支持视频会议（1-支持，0-不支持）',
  `support_recording` tinyint(1) DEFAULT '0' COMMENT '是否支持录像（1-支持，0-不支持）',
  `support_catering` tinyint(1) DEFAULT '0' COMMENT '是否提供餐饮（1-提供，0-不提供）',
  `photo` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL COMMENT '会议室照片 URL',
  `status` enum('available','occupied','maintenance','disabled') COLLATE utf8mb4_unicode_ci DEFAULT 'available' COMMENT '状态（available-可用，occupied-使用中，maintenance-维护中，disabled-禁用）',
  `bookable` tinyint(1) DEFAULT '1' COMMENT '是否可预订（1-可预订，0-不可预订）',
  `min_book_duration` int DEFAULT '30' COMMENT '最小时长（分钟）',
  `max_book_duration` int DEFAULT '480' COMMENT '最大时长（分钟）',
  `advance_book_days` int DEFAULT '30' COMMENT '可提前预订天数',
  `bookable_hours` varchar(200) COLLATE utf8mb4_unicode_ci DEFAULT NULL COMMENT '可预订时间段（JSON 格式，如：{"monday":{"start":"09:00","end":"18:00"}}）',
  `responsible_person` varchar(50) COLLATE utf8mb4_unicode_ci DEFAULT NULL COMMENT '负责人',
  `contact_phone` varchar(20) COLLATE utf8mb4_unicode_ci DEFAULT NULL COMMENT '联系电话',
  `usage_count` int DEFAULT '0' COMMENT '使用次数统计',
  `avg_rating` decimal(3,2) DEFAULT '0.00' COMMENT '平均评分',
  `sort_order` int DEFAULT '0' COMMENT '排序顺序',
  `ip_address` varchar(50) COLLATE utf8mb4_unicode_ci DEFAULT NULL COMMENT '创建 IP 地址',
  `remark` varchar(500) COLLATE utf8mb4_unicode_ci DEFAULT NULL COMMENT '备注',
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `updated_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_room_code` (`room_code`),
  KEY `idx_room_type` (`room_type`),
  KEY `idx_status` (`status`),
  KEY `idx_bookable` (`bookable`),
  KEY `idx_sort_order` (`sort_order`)
) ENGINE=InnoDB AUTO_INCREMENT=6 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='会议室表';
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `oa_meeting_room`
--

LOCK TABLES `oa_meeting_room` WRITE;
/*!40000 ALTER TABLE `oa_meeting_room` DISABLE KEYS */;
INSERT INTO `oa_meeting_room` VALUES (1,'第一会议室','ROOM-001','meeting','1 楼','总部大楼',10,NULL,NULL,'[\"投影仪\", \"白板\", \"音响\"]',0,0,0,NULL,'available',1,30,480,30,NULL,NULL,NULL,0,0.00,1,NULL,NULL,'2026-04-26 12:52:57','2026-04-26 12:52:57'),(2,'第二会议室','ROOM-002','meeting','1 楼','总部大楼',15,NULL,NULL,'[\"投影仪\", \"白板\", \"视频会议系统\"]',1,0,0,NULL,'available',1,30,480,30,NULL,NULL,NULL,0,0.00,2,NULL,NULL,'2026-04-26 12:52:57','2026-04-26 12:52:57'),(3,'培训室','ROOM-003','training','2 楼','总部大楼',50,NULL,NULL,'[\"投影仪\", \"音响\", \"麦克风\", \"录像设备\"]',1,0,0,NULL,'available',1,60,480,30,NULL,NULL,NULL,0,0.00,3,NULL,NULL,'2026-04-26 12:52:57','2026-04-26 12:52:57'),(4,'视频会议室','ROOM-004','video','3 楼','总部大楼',20,NULL,NULL,'[\"视频会议系统\", \"投影仪\", \"音响\", \"录像设备\"]',1,0,0,NULL,'available',1,30,480,30,NULL,NULL,NULL,0,0.00,4,NULL,NULL,'2026-04-26 12:52:57','2026-04-26 12:52:57'),(5,'董事会会议室','ROOM-005','board','4 楼','总部大楼',30,NULL,NULL,'[\"投影仪\", \"音响\", \"视频会议系统\", \"高档桌椅\"]',1,0,0,NULL,'available',1,60,480,30,NULL,NULL,NULL,0,0.00,5,NULL,NULL,'2026-04-26 12:52:57','2026-04-26 12:52:57');
/*!40000 ALTER TABLE `oa_meeting_room` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `oa_reminder`
--

DROP TABLE IF EXISTS `oa_reminder`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `oa_reminder` (
  `id` int NOT NULL AUTO_INCREMENT COMMENT '主键 ID',
  `merchant_id` int NOT NULL COMMENT '商家 ID',
  `user_id` int NOT NULL COMMENT '用户 ID',
  `type` varchar(50) NOT NULL COMMENT '类型：approval-审批，meeting-会议，task-任务，document-公文',
  `target_id` int DEFAULT NULL COMMENT '目标 ID（审批 ID/会议 ID/任务 ID/公文 ID）',
  `title` varchar(200) NOT NULL COMMENT '提醒标题',
  `content` text COMMENT '提醒内容',
  `is_read` tinyint(1) DEFAULT '0' COMMENT '是否已读：0-未读，1-已读',
  `read_at` timestamp NULL DEFAULT NULL COMMENT '阅读时间',
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  PRIMARY KEY (`id`),
  KEY `idx_merchant_id` (`merchant_id`),
  KEY `idx_user_id` (`user_id`),
  KEY `idx_type` (`type`),
  KEY `idx_is_read` (`is_read`),
  CONSTRAINT `oa_reminder_ibfk_1` FOREIGN KEY (`merchant_id`) REFERENCES `merchant` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci COMMENT='提醒表';
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `oa_reminder`
--

LOCK TABLES `oa_reminder` WRITE;
/*!40000 ALTER TABLE `oa_reminder` DISABLE KEYS */;
/*!40000 ALTER TABLE `oa_reminder` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `oa_task`
--

DROP TABLE IF EXISTS `oa_task`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `oa_task` (
  `id` int NOT NULL AUTO_INCREMENT COMMENT '任务 ID',
  `task_no` varchar(50) COLLATE utf8mb4_unicode_ci NOT NULL COMMENT '任务编号（格式：TK20260426001）',
  `task_name` varchar(200) COLLATE utf8mb4_unicode_ci NOT NULL COMMENT '任务名称',
  `task_type` varchar(50) COLLATE utf8mb4_unicode_ci DEFAULT 'general' COMMENT '任务类型（general-一般任务，urgent-紧急任务，project-项目任务，meeting-会议任务，approval-审批任务，other-其他）',
  `task_priority` enum('low','normal','high','urgent') COLLATE utf8mb4_unicode_ci DEFAULT 'normal' COMMENT '任务优先级',
  `task_description` text COLLATE utf8mb4_unicode_ci COMMENT '任务描述',
  `parent_task_id` int DEFAULT NULL COMMENT '父任务 ID（用于任务分解）',
  `project_id` int DEFAULT NULL COMMENT '关联项目 ID',
  `source_type` varchar(50) COLLATE utf8mb4_unicode_ci DEFAULT 'manual' COMMENT '任务来源（manual-手动创建，meeting-会议生成，approval-审批生成，system-系统生成）',
  `source_id` int DEFAULT NULL COMMENT '来源 ID（如会议 ID、审批 ID 等）',
  `creator_id` int NOT NULL COMMENT '创建人 ID',
  `creator_name` varchar(50) COLLATE utf8mb4_unicode_ci NOT NULL COMMENT '创建人姓名',
  `owner_id` int NOT NULL COMMENT '任务负责人 ID',
  `owner_name` varchar(50) COLLATE utf8mb4_unicode_ci NOT NULL COMMENT '任务负责人姓名',
  `owner_department` varchar(100) COLLATE utf8mb4_unicode_ci DEFAULT NULL COMMENT '任务负责人部门',
  `participant_ids` text COLLATE utf8mb4_unicode_ci COMMENT '参与人 ID 集合（JSON 数组）',
  `cc_ids` text COLLATE utf8mb4_unicode_ci COMMENT '抄送人 ID 集合（JSON 数组）',
  `supervisor_id` int DEFAULT NULL COMMENT '任务监督人 ID',
  `supervisor_name` varchar(50) COLLATE utf8mb4_unicode_ci DEFAULT NULL COMMENT '任务监督人姓名',
  `start_date` date DEFAULT NULL COMMENT '计划开始日期',
  `end_date` date DEFAULT NULL COMMENT '计划结束日期',
  `actual_start_date` date DEFAULT NULL COMMENT '实际开始日期',
  `actual_end_date` date DEFAULT NULL COMMENT '实际结束日期',
  `estimated_hours` decimal(8,2) DEFAULT NULL COMMENT '预估工时',
  `actual_hours` decimal(8,2) DEFAULT NULL COMMENT '实际工时',
  `progress` int DEFAULT '0' COMMENT '进度百分比（0-100）',
  `status` enum('not_started','in_progress','paused','completed','cancelled','overdue') COLLATE utf8mb4_unicode_ci DEFAULT 'not_started' COMMENT '任务状态',
  `completion_criteria` varchar(500) COLLATE utf8mb4_unicode_ci DEFAULT NULL COMMENT '完成标准',
  `deliverables` text COLLATE utf8mb4_unicode_ci COMMENT '交付物（JSON 数组）',
  `attachments` text COLLATE utf8mb4_unicode_ci COMMENT '附件列表（JSON 数组）',
  `tags` varchar(200) COLLATE utf8mb4_unicode_ci DEFAULT NULL COMMENT '标签（多个用逗号分隔）',
  `reminder_settings` text COLLATE utf8mb4_unicode_ci COMMENT '提醒设置（JSON 格式）',
  `is_recurring` tinyint(1) DEFAULT '0' COMMENT '是否周期性任务',
  `recurring_rule` varchar(100) COLLATE utf8mb4_unicode_ci DEFAULT NULL COMMENT '周期规则',
  `parent_task_name` varchar(200) COLLATE utf8mb4_unicode_ci DEFAULT NULL COMMENT '父任务名称（冗余字段）',
  `dependency_task_ids` text COLLATE utf8mb4_unicode_ci COMMENT '前置任务 ID 集合（JSON 数组）',
  `blocked_reason` varchar(500) COLLATE utf8mb4_unicode_ci DEFAULT NULL COMMENT '阻塞原因',
  `overdue_days` int DEFAULT '0' COMMENT '逾期天数',
  `completion_rate` decimal(5,2) DEFAULT '0.00' COMMENT '完成率',
  `quality_score` int DEFAULT NULL COMMENT '质量评分（1-5 分）',
  `creator_comments` varchar(1000) COLLATE utf8mb4_unicode_ci DEFAULT NULL COMMENT '创建人备注',
  `owner_comments` varchar(1000) COLLATE utf8mb4_unicode_ci DEFAULT NULL COMMENT '负责人备注',
  `supervisor_comments` varchar(1000) COLLATE utf8mb4_unicode_ci DEFAULT NULL COMMENT '监督人备注',
  `ip_address` varchar(50) COLLATE utf8mb4_unicode_ci DEFAULT NULL COMMENT '创建 IP 地址',
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `updated_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_task_no` (`task_no`),
  KEY `idx_task_type` (`task_type`),
  KEY `idx_task_priority` (`task_priority`),
  KEY `idx_parent_task_id` (`parent_task_id`),
  KEY `idx_owner_id` (`owner_id`),
  KEY `idx_creator_id` (`creator_id`),
  KEY `idx_status` (`status`),
  KEY `idx_start_date` (`start_date`),
  KEY `idx_end_date` (`end_date`),
  KEY `idx_progress` (`progress`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='任务表';
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `oa_task`
--

LOCK TABLES `oa_task` WRITE;
/*!40000 ALTER TABLE `oa_task` DISABLE KEYS */;
/*!40000 ALTER TABLE `oa_task` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `oa_task_log`
--

DROP TABLE IF EXISTS `oa_task_log`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `oa_task_log` (
  `id` int NOT NULL AUTO_INCREMENT COMMENT '任务日志 ID',
  `task_id` int NOT NULL COMMENT '任务 ID',
  `log_type` varchar(50) COLLATE utf8mb4_unicode_ci NOT NULL COMMENT '日志类型（create-创建，assign-分配，progress-进度更新，status-状态变更，comment-评论，attachment-附件，complete-完成，cancel-取消，other-其他）',
  `operator_id` int NOT NULL COMMENT '操作人 ID',
  `operator_name` varchar(50) COLLATE utf8mb4_unicode_ci NOT NULL COMMENT '操作人姓名',
  `operator_department` varchar(100) COLLATE utf8mb4_unicode_ci DEFAULT NULL COMMENT '操作人部门',
  `old_value` text COLLATE utf8mb4_unicode_ci COMMENT '旧值（JSON 格式，记录变更前的值）',
  `new_value` text COLLATE utf8mb4_unicode_ci COMMENT '新值（JSON 格式，记录变更后的值）',
  `content` text COLLATE utf8mb4_unicode_ci COMMENT '日志内容',
  `comment` varchar(1000) COLLATE utf8mb4_unicode_ci DEFAULT NULL COMMENT '评论/备注',
  `attachments` text COLLATE utf8mb4_unicode_ci COMMENT '附件（JSON 数组）',
  `time_spent` decimal(8,2) DEFAULT NULL COMMENT '花费时间（小时）',
  `progress_before` int DEFAULT NULL COMMENT '变更前进度',
  `progress_after` int DEFAULT NULL COMMENT '变更后进度',
  `ip_address` varchar(50) COLLATE utf8mb4_unicode_ci DEFAULT NULL COMMENT '操作 IP 地址',
  `device_info` varchar(200) COLLATE utf8mb4_unicode_ci DEFAULT NULL COMMENT '设备信息',
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  PRIMARY KEY (`id`),
  KEY `idx_task_id` (`task_id`),
  KEY `idx_log_type` (`log_type`),
  KEY `idx_operator_id` (`operator_id`),
  KEY `idx_created_at` (`created_at`),
  CONSTRAINT `fk_oa_task_log_task` FOREIGN KEY (`task_id`) REFERENCES `oa_task` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='任务日志表';
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `oa_task_log`
--

LOCK TABLES `oa_task_log` WRITE;
/*!40000 ALTER TABLE `oa_task_log` DISABLE KEYS */;
/*!40000 ALTER TABLE `oa_task_log` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `operation_log`
--

DROP TABLE IF EXISTS `operation_log`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `operation_log` (
  `id` int NOT NULL AUTO_INCREMENT,
  `action` varchar(100) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `admin_id` int DEFAULT NULL,
  `admin_name` varchar(50) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  `detail` text CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci,
  `ip_address` varchar(50) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `target_id` int DEFAULT NULL,
  `target_type` varchar(50) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `operation_log`
--

LOCK TABLES `operation_log` WRITE;
/*!40000 ALTER TABLE `operation_log` DISABLE KEYS */;
/*!40000 ALTER TABLE `operation_log` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `permission`
--

DROP TABLE IF EXISTS `permission`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `permission` (
  `id` int NOT NULL AUTO_INCREMENT,
  `code` varchar(100) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  `description` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `name` varchar(100) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `UK_a7ujv987la0i7a0o91ueevchc` (`code`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `permission`
--

LOCK TABLES `permission` WRITE;
/*!40000 ALTER TABLE `permission` DISABLE KEYS */;
/*!40000 ALTER TABLE `permission` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `pet`
--

DROP TABLE IF EXISTS `pet`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `pet` (
  `id` int NOT NULL AUTO_INCREMENT,
  `user_id` int NOT NULL,
  `name` varchar(50) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `type` varchar(50) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `breed` varchar(50) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `age` int DEFAULT NULL,
  `gender` enum('male','female') CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `avatar` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `description` text CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci,
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `user_id` (`user_id`),
  CONSTRAINT `pet_ibfk_1` FOREIGN KEY (`user_id`) REFERENCES `user` (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=4004 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `pet`
--

LOCK TABLES `pet` WRITE;
/*!40000 ALTER TABLE `pet` DISABLE KEYS */;
INSERT INTO `pet` VALUES (1,1,'小白','狗','萨摩耶',2,'male','https://picsum.photos/seed/pet1/150/150','活泼可爱的小萨摩耶，喜欢玩耍','2024-01-02 02:00:00','2024-01-02 02:00:00'),(2,1,'小黑','猫','英短',1,'female','https://picsum.photos/seed/pet2/150/150','温顺的英短蓝猫，喜欢睡觉','2024-01-03 02:00:00','2024-01-03 02:00:00'),(3,2,'豆豆','狗','金毛',3,'male','https://picsum.photos/seed/pet3/150/150','聪明的金毛寻回犬，非常听话','2024-01-04 02:00:00','2024-01-04 02:00:00'),(4,2,'咪咪','猫','布偶猫',2,'female','https://picsum.photos/seed/pet4/150/150','漂亮的布偶猫，性格温顺','2024-01-05 02:00:00','2024-01-05 02:00:00'),(5,3,'旺财','狗','柯基',2,'male','https://picsum.photos/seed/pet5/150/150','短腿柯基，走路摇摇晃晃','2024-01-06 02:00:00','2024-01-06 02:00:00'),(6,3,'橘子','猫','橘猫',3,'male','https://picsum.photos/seed/pet6/150/150','胖胖的橘猫，特别爱吃','2024-01-07 02:00:00','2024-01-07 02:00:00'),(7,4,'球球','狗','泰迪',1,'female','https://picsum.photos/seed/pet7/150/150','棕色泰迪，毛发卷卷的','2024-01-08 02:00:00','2024-01-08 02:00:00'),(8,4,'花花','猫','三花猫',2,'female','https://picsum.photos/seed/pet8/150/150','三花猫妈妈，很会照顾人','2024-01-09 02:00:00','2024-01-09 02:00:00'),(9,5,'大黄','狗','中华田园犬',4,'male','https://picsum.photos/seed/pet9/150/150','忠诚的中华田园犬','2024-01-10 02:00:00','2024-01-10 02:00:00'),(10,5,'雪球','猫','波斯猫',1,'male','https://picsum.photos/seed/pet10/150/150','白色的波斯猫，眼睛是蓝色的','2024-01-11 02:00:00','2024-01-11 02:00:00'),(11,6,'小宝','狗','比熊',2,'female','https://picsum.photos/seed/pet11/150/150','白色比熊，像棉花糖一样','2024-01-12 02:00:00','2024-01-12 02:00:00'),(12,6,'小美','猫','美短',1,'female','https://picsum.photos/seed/pet12/150/150','银色虎斑美短，非常活泼','2024-01-13 02:00:00','2024-01-13 02:00:00'),(13,7,'阿福','狗','拉布拉多',3,'male','https://picsum.photos/seed/pet13/150/150','黑色的拉布拉多，很聪明','2024-01-14 02:00:00','2024-01-14 02:00:00'),(14,7,'小橘','猫','橘猫',2,'male','https://picsum.photos/seed/pet14/150/150','另一只橘猫，也很胖','2024-01-15 02:00:00','2024-01-15 02:00:00'),(15,8,'毛毛','狗','哈士奇',2,'male','https://picsum.photos/seed/pet15/150/150','二哈，经常拆家','2024-01-16 02:00:00','2024-01-16 02:00:00'),(16,8,'小灰','猫','英短',3,'male','https://picsum.photos/seed/pet16/150/150','灰色英短，很安静','2024-01-17 02:00:00','2024-01-17 02:00:00'),(17,9,'豆包','狗','法斗',1,'male','https://picsum.photos/seed/pet17/150/150','可爱的法斗，喜欢打呼噜','2024-01-18 02:00:00','2024-01-18 02:00:00'),(18,9,'小雪','猫','暹罗猫',2,'female','https://picsum.photos/seed/pet18/150/150','重点色暹罗，很粘人','2024-01-19 02:00:00','2024-01-19 02:00:00'),(19,10,'旺旺','狗','博美',2,'female','https://picsum.photos/seed/pet19/150/150','小巧的博美，叫声很响','2024-01-20 02:00:00','2024-01-20 02:00:00'),(20,10,'小黑','猫','黑猫',1,'male','https://picsum.photos/seed/pet20/150/150','神秘的黑猫，眼睛是绿色的','2024-01-21 02:00:00','2024-01-21 02:00:00'),(21,11,'乐乐','狗','边境牧羊犬',2,'male','https://picsum.photos/seed/pet21/150/150','聪明的边牧，会接飞盘','2024-01-22 02:00:00','2024-01-22 02:00:00'),(22,11,'小蓝','猫','英短蓝猫',1,'male','https://picsum.photos/seed/pet22/150/150','蓝色英短，圆脸很可爱','2024-01-23 02:00:00','2024-01-23 02:00:00'),(23,12,'多多','狗','雪纳瑞',3,'male','https://picsum.photos/seed/pet23/150/150','灰色的雪纳瑞，胡子很长','2024-01-24 02:00:00','2024-01-24 02:00:00'),(24,12,'小花','猫','狸花猫',2,'female','https://picsum.photos/seed/pet24/150/150','狸花猫，花纹很漂亮','2024-01-25 02:00:00','2024-01-25 02:00:00'),(25,13,'皮皮','狗','柴犬',1,'male','https://picsum.photos/seed/pet25/150/150','柴犬，笑起来很治愈','2024-01-26 02:00:00','2024-01-26 02:00:00'),(26,14,'小黄','狗','金毛',2,'male','https://picsum.photos/seed/pet26/150/150','另一只金毛，也很聪明','2024-01-27 02:00:00','2024-01-27 02:00:00'),(27,15,'妞妞','狗','贵宾犬',3,'female','https://picsum.photos/seed/pet27/150/150','粉色贵宾，很爱美','2024-01-28 02:00:00','2024-01-28 02:00:00'),(28,16,'小胖','猫','加菲猫',2,'male','https://picsum.photos/seed/pet28/150/150','加菲猫，脸扁扁的','2024-01-29 02:00:00','2024-01-29 02:00:00'),(29,17,'欢欢','狗','萨摩耶',1,'female','https://picsum.photos/seed/pet29/150/150','另一只萨摩耶，也很白','2024-01-30 02:00:00','2024-01-30 02:00:00'),(30,18,'小乖','猫','折耳猫',2,'female','https://picsum.photos/seed/pet30/150/150','苏格兰折耳猫，耳朵耷拉着','2024-01-31 02:00:00','2024-01-31 02:00:00'),(2001,2001,'小白','狗','萨摩耶',3,'male',NULL,'活泼可爱的萨摩耶','2026-04-22 14:31:59','2026-04-22 14:31:59'),(2002,2001,'小黑','猫','英短',2,'female',NULL,'温顺的英短黑猫','2026-04-22 14:31:59','2026-04-22 14:31:59'),(3001,3001,'小白','狗','萨摩耶',3,'male',NULL,'活泼可爱的萨摩耶','2026-04-22 14:34:03','2026-04-22 14:34:03'),(3002,3001,'小黑','猫','英短',2,'female',NULL,'温顺的英短黑猫','2026-04-22 14:34:03','2026-04-22 14:34:03'),(4001,4001,'小白','狗','萨摩耶',3,'male',NULL,'活泼可爱的萨摩耶','2026-04-22 14:36:04','2026-04-22 14:36:04'),(4002,4001,'小黑','猫','英短',2,'female',NULL,'温顺的英短黑猫','2026-04-22 14:36:04','2026-04-22 14:36:04'),(4003,4004,'小黄','dog','金毛',2,'male',NULL,'一只可爱的金毛犬',NULL,NULL);
/*!40000 ALTER TABLE `pet` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `product`
--

DROP TABLE IF EXISTS `product`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `product` (
  `id` int NOT NULL AUTO_INCREMENT,
  `merchant_id` int NOT NULL,
  `name` varchar(100) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `description` text CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci,
  `price` decimal(10,2) NOT NULL,
  `stock` int NOT NULL,
  `image` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  `category` varchar(50) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `low_stock_threshold` int DEFAULT NULL,
  `status` enum('enabled','disabled') CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT 'enabled',
  `rating` decimal(3,2) DEFAULT '0.00' COMMENT '鍟嗗搧璇勫垎',
  `sales_volume` int DEFAULT '0' COMMENT '閿?噺',
  PRIMARY KEY (`id`),
  KEY `idx_product_merchant_id` (`merchant_id`),
  KEY `idx_product_status` (`status`),
  KEY `idx_product_rating` (`rating`),
  KEY `idx_product_sales_volume` (`sales_volume`),
  CONSTRAINT `product_ibfk_1` FOREIGN KEY (`merchant_id`) REFERENCES `merchant` (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=4004 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `product`
--

LOCK TABLES `product` WRITE;
/*!40000 ALTER TABLE `product` DISABLE KEYS */;
INSERT INTO `product` VALUES (1,1,'皇家宠物猫 2kg','法国皇家室内成宠物猫，营养均衡',128.00,100,'https://picsum.photos/seed/product1/300/300','2024-01-02 04:00:00','2026-04-22 15:05:44',NULL,NULL,'enabled',0.00,0),(2,1,'皇家宠物狗 2kg','法国皇家小型犬成犬粮',138.00,150,'https://picsum.photos/seed/product2/300/300','2024-01-02 04:00:00','2026-04-22 15:05:44',NULL,NULL,'enabled',0.00,0),(3,1,'渴望宠物猫 1.8kg','加拿大渴望六种鱼宠物猫',268.00,80,'https://picsum.photos/seed/product3/300/300','2024-01-02 04:00:00','2026-04-22 15:05:44',NULL,NULL,'enabled',0.00,0),(4,1,'渴望宠物狗 2kg','加拿大渴望原味宠物狗',288.00,60,'https://picsum.photos/seed/product4/300/300','2024-01-02 04:00:00','2026-04-22 15:05:44',NULL,NULL,'enabled',0.00,0),(5,1,'冠能宠物猫 1.5kg','冠能室内宠物猫，呵护泌尿健康',168.00,120,'https://picsum.photos/seed/product5/300/300','2024-01-02 04:00:00','2026-04-22 15:05:44',NULL,NULL,'enabled',0.00,0),(6,2,'宠物自动喂食器','智能定时喂食器，5L大容量',298.00,50,'https://picsum.photos/seed/product6/300/300','2024-01-03 04:00:00','2024-01-03 04:00:00',NULL,NULL,'enabled',0.00,0),(7,2,'宠物饮水机','静音循环过滤饮水机',188.00,80,'https://picsum.photos/seed/product7/300/300','2024-01-03 04:00:00','2024-01-03 04:00:00',NULL,NULL,'enabled',0.00,0),(8,2,'猫砂盆','全封闭猫砂盆，防臭防溅',168.00,60,'https://picsum.photos/seed/product8/300/300','2024-01-03 04:00:00','2024-01-03 04:00:00',NULL,NULL,'enabled',0.00,0),(9,2,'猫爬架','多层猫爬架，带猫窝',388.00,30,'https://picsum.photos/seed/product9/300/300','2024-01-03 04:00:00','2024-01-03 04:00:00',NULL,NULL,'enabled',0.00,0),(10,2,'狗笼','可折叠狗笼，适合中小型犬',258.00,40,'https://picsum.photos/seed/product10/300/300','2024-01-03 04:00:00','2024-01-03 04:00:00',NULL,NULL,'enabled',0.00,0),(11,3,'宠物牵引绳','可伸缩牵引绳，5米',58.00,200,'https://picsum.photos/seed/product11/300/300','2024-01-04 04:00:00','2024-01-04 04:00:00',NULL,NULL,'enabled',0.00,0),(12,3,'宠物项圈','真皮项圈，舒适耐用',38.00,300,'https://picsum.photos/seed/product12/300/300','2024-01-04 04:00:00','2024-01-04 04:00:00',NULL,NULL,'enabled',0.00,0),(13,3,'宠物衣服','冬季保暖衣服，多款可选',68.00,150,'https://picsum.photos/seed/product13/300/300','2024-01-04 04:00:00','2024-01-04 04:00:00',NULL,NULL,'enabled',0.00,0),(14,3,'宠物鞋子','防滑宠物鞋，4只装',48.00,180,'https://picsum.photos/seed/product14/300/300','2024-01-04 04:00:00','2024-01-04 04:00:00',NULL,NULL,'enabled',0.00,0),(15,3,'宠物帽子','可爱造型帽，拍照神器',28.00,250,'https://picsum.photos/seed/product15/300/300','2024-01-04 04:00:00','2024-01-04 04:00:00',NULL,NULL,'enabled',0.00,0),(16,4,'宠物洗毛液','温和无刺激洗毛液，500ml',68.00,100,'https://picsum.photos/seed/product16/300/300','2024-01-05 04:00:00','2024-01-05 04:00:00',NULL,NULL,'enabled',0.00,0),(17,4,'宠物护毛素','滋润护毛素，让毛发柔顺',58.00,100,'https://picsum.photos/seed/product17/300/300','2024-01-05 04:00:00','2024-01-05 04:00:00',NULL,NULL,'enabled',0.00,0),(18,4,'宠物耳液','清洁耳液，预防耳螨',48.00,120,'https://picsum.photos/seed/product18/300/300','2024-01-05 04:00:00','2024-01-05 04:00:00',NULL,NULL,'enabled',0.00,0),(19,4,'宠物眼药水','温和眼药水，清洁眼部',38.00,150,'https://picsum.photos/seed/product19/300/300','2024-01-05 04:00:00','2024-01-05 04:00:00',NULL,NULL,'enabled',0.00,0),(20,4,'宠物牙膏套装','宠物牙膏+牙刷套装',58.00,100,'https://picsum.photos/seed/product20/300/300','2024-01-05 04:00:00','2024-01-05 04:00:00',NULL,NULL,'enabled',0.00,0),(21,5,'猫玩具球','发光猫玩具球，3个装',18.00,500,'https://picsum.photos/seed/product21/300/300','2024-01-06 04:00:00','2024-01-06 04:00:00',NULL,NULL,'enabled',0.00,0),(22,5,'逗猫棒','羽毛逗猫棒，猫咪最爱',15.00,600,'https://picsum.photos/seed/product22/300/300','2024-01-06 04:00:00','2024-01-06 04:00:00',NULL,NULL,'enabled',0.00,0),(23,5,'狗咬胶','天然牛皮狗咬胶，磨牙洁齿',38.00,300,'https://picsum.photos/seed/product23/300/300','2024-01-06 04:00:00','2024-01-06 04:00:00',NULL,NULL,'enabled',0.00,0),(24,5,'飞盘','耐用飞盘，户外玩耍必备',25.00,400,'https://picsum.photos/seed/product24/300/300','2024-01-06 04:00:00','2024-01-06 04:00:00',NULL,NULL,'enabled',0.00,0),(25,5,'宠物毛绒玩具','可爱毛绒玩具，多种款式',35.00,250,'https://picsum.photos/seed/product25/300/300','2024-01-06 04:00:00','2024-01-06 04:00:00',NULL,NULL,'enabled',0.00,0),(26,6,'宠物尿垫','吸水尿垫，50片装',58.00,200,'https://picsum.photos/seed/product26/300/300','2024-01-07 04:00:00','2024-01-07 04:00:00',NULL,NULL,'enabled',0.00,0),(27,6,'猫砂','豆腐猫砂，6L装',68.00,150,'https://picsum.photos/seed/product27/300/300','2024-01-07 04:00:00','2024-01-07 04:00:00',NULL,NULL,'enabled',0.00,0),(28,6,'宠物湿巾','清洁湿巾，80片装',28.00,300,'https://picsum.photos/seed/product28/300/300','2024-01-07 04:00:00','2024-01-07 04:00:00',NULL,NULL,'enabled',0.00,0),(29,6,'宠物拾便袋','可降解拾便袋，15卷装',38.00,250,'https://picsum.photos/seed/product29/300/300','2024-01-07 04:00:00','2024-01-07 04:00:00',NULL,NULL,'enabled',0.00,0),(30,6,'宠物除臭剂','天然除臭剂，500ml',48.00,180,'https://picsum.photos/seed/product30/300/300','2024-01-07 04:00:00','2024-01-07 04:00:00',NULL,NULL,'enabled',0.00,0),(31,8,'宠物营养膏','综合营养膏，120g',88.00,100,'https://picsum.photos/seed/product31/300/300','2024-01-08 04:00:00','2024-01-08 04:00:00',NULL,NULL,'enabled',0.00,0),(32,8,'宠物钙片','补钙片，200片装',68.00,120,'https://picsum.photos/seed/product32/300/300','2024-01-08 04:00:00','2024-01-08 04:00:00',NULL,NULL,'enabled',0.00,0),(33,8,'宠物益生菌','调理肠胃益生菌，30包',98.00,80,'https://picsum.photos/seed/product33/300/300','2024-01-08 04:00:00','2024-01-08 04:00:00',NULL,NULL,'enabled',0.00,0),(34,8,'宠物鱼油','深海鱼油，美毛护肤',128.00,60,'https://picsum.photos/seed/product34/300/300','2024-01-08 04:00:00','2024-01-08 04:00:00',NULL,NULL,'enabled',0.00,0),(35,8,'宠物维生素','复合维生素，100片装',58.00,100,'https://picsum.photos/seed/product35/300/300','2024-01-08 04:00:00','2024-01-08 04:00:00',NULL,NULL,'enabled',0.00,0),(36,10,'宠物窝','保暖宠物窝，可拆洗',168.00,50,'https://picsum.photos/seed/product36/300/300','2024-01-09 04:00:00','2024-01-09 04:00:00',NULL,NULL,'enabled',0.00,0),(37,10,'宠物床','豪华宠物床，舒适透气',258.00,30,'https://picsum.photos/seed/product37/300/300','2024-01-09 04:00:00','2024-01-09 04:00:00',NULL,NULL,'enabled',0.00,0),(38,10,'猫抓板','瓦楞纸猫抓板，保护家具',38.00,200,'https://picsum.photos/seed/product38/300/300','2024-01-09 04:00:00','2024-01-09 04:00:00',NULL,NULL,'enabled',0.00,0),(39,10,'宠物垫子','夏季凉垫，透气舒适',68.00,100,'https://picsum.photos/seed/product39/300/300','2024-01-09 04:00:00','2024-01-09 04:00:00',NULL,NULL,'enabled',0.00,0),(40,10,'宠物毯子','柔软宠物毯，多尺寸可选',48.00,150,'https://picsum.photos/seed/product40/300/300','2024-01-09 04:00:00','2024-01-09 04:00:00',NULL,NULL,'enabled',0.00,0),(41,1,'宠物航空箱','IATA标准航空箱，适合旅行',358.00,40,'https://picsum.photos/seed/product41/300/300','2024-01-10 04:00:00','2024-01-10 04:00:00',NULL,NULL,'enabled',0.00,0),(42,2,'宠物背包','太空舱宠物背包，透气舒适',268.00,60,'https://picsum.photos/seed/product42/300/300','2024-01-11 04:00:00','2024-01-11 04:00:00',NULL,NULL,'enabled',0.00,0),(43,3,'宠物推车','可折叠宠物推车，出行方便',488.00,25,'https://picsum.photos/seed/product43/300/300','2024-01-12 04:00:00','2024-01-12 04:00:00',NULL,NULL,'enabled',0.00,0),(44,4,'宠物梳子','专业宠物梳，去浮毛',38.00,200,'https://picsum.photos/seed/product44/300/300','2024-01-13 04:00:00','2024-01-13 04:00:00',NULL,NULL,'enabled',0.00,0),(45,5,'宠物指甲剪','安全指甲剪，带LED灯',28.00,300,'https://picsum.photos/seed/product45/300/300','2024-01-14 04:00:00','2024-01-14 04:00:00',NULL,NULL,'enabled',0.00,0),(46,6,'宠物剃毛器','静音剃毛器，全身水洗',158.00,80,'https://picsum.photos/seed/product46/300/300','2024-01-15 04:00:00','2024-01-15 04:00:00',NULL,NULL,'enabled',0.00,0),(47,8,'宠物吹风机','专业宠物吹风机，低噪音',268.00,50,'https://picsum.photos/seed/product47/300/300','2024-01-16 04:00:00','2024-01-16 04:00:00',NULL,NULL,'enabled',0.00,0),(48,10,'宠物零食','鸡肉干零食，200g',48.00,200,'https://picsum.photos/seed/product48/300/300','2024-01-17 04:00:00','2024-01-17 04:00:00',NULL,NULL,'enabled',0.00,0),(49,1,'宠物猫罐头','金枪鱼宠物猫罐头，12罐装',88.00,100,'https://picsum.photos/seed/product49/300/300','2024-01-18 04:00:00','2026-04-22 15:05:44',NULL,NULL,'enabled',0.00,0),(50,2,'狗零食','牛肉粒零食，500g',68.00,150,'https://picsum.photos/seed/product50/300/300','2024-01-19 04:00:00','2024-01-19 04:00:00',NULL,NULL,'enabled',0.00,0),(2001,2004,'宠物粮食 成犬专用','高品质成犬粮，营养均衡',258.90,100,NULL,'2026-04-22 14:31:59','2026-04-22 14:31:59',NULL,NULL,'enabled',0.00,0),(2002,2004,'宠物玩具 发声球','狗狗喜爱的发声玩具',39.50,200,NULL,'2026-04-22 14:31:59','2026-04-22 14:31:59',NULL,NULL,'enabled',0.00,0),(2003,2004,'宠物牵引绳','结实耐用的牵引绳',49.90,150,NULL,'2026-04-22 14:31:59','2026-04-22 14:31:59',NULL,NULL,'enabled',0.00,0),(3001,3004,'宠物粮食 成犬专用','高品质成犬粮，营养均衡',258.90,100,NULL,'2026-04-22 14:34:03','2026-04-22 14:34:03',NULL,NULL,'enabled',0.00,0),(3002,3004,'宠物玩具 发声球','狗狗喜爱的发声玩具',39.50,200,NULL,'2026-04-22 14:34:03','2026-04-22 14:34:03',NULL,NULL,'enabled',0.00,0),(3003,3004,'宠物牵引绳','结实耐用的牵引绳',49.90,150,NULL,'2026-04-22 14:34:03','2026-04-22 14:34:03',NULL,NULL,'enabled',0.00,0),(4001,4004,'宠物粮食 成犬专用','高品质成犬粮，营养均衡',258.90,100,NULL,'2026-04-22 14:36:04','2026-04-22 14:36:04',NULL,NULL,'enabled',0.00,0),(4002,4004,'宠物玩具 发声球','狗狗喜爱的发声玩具',39.50,200,NULL,'2026-04-22 14:36:04','2026-04-22 14:36:04',NULL,NULL,'enabled',0.00,0),(4003,4004,'宠物牵引绳','结实耐用的牵引绳',49.90,150,NULL,'2026-04-22 14:36:04','2026-04-22 14:36:04',NULL,NULL,'enabled',0.00,0);
/*!40000 ALTER TABLE `product` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `product_category`
--

DROP TABLE IF EXISTS `product_category`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `product_category` (
  `id` int NOT NULL AUTO_INCREMENT COMMENT '类目 ID',
  `parent_id` int NOT NULL DEFAULT '0' COMMENT '父类目 ID（0 表示一级类目）',
  `level` tinyint NOT NULL DEFAULT '1' COMMENT '类目层级（1: 一级，2: 二级，3: 三级）',
  `name` varchar(100) COLLATE utf8mb4_unicode_ci NOT NULL COMMENT '类目名称',
  `icon` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL COMMENT '类目图标 URL',
  `description` varchar(500) COLLATE utf8mb4_unicode_ci DEFAULT NULL COMMENT '类目描述',
  `sort_order` int NOT NULL DEFAULT '0' COMMENT '排序（数值越小越靠前）',
  `status` enum('enabled','disabled') COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'enabled' COMMENT '状态（enabled: 启用，disabled: 禁用）',
  `is_leaf` tinyint(1) NOT NULL DEFAULT '0' COMMENT '是否叶子节点（0: 否，1: 是）',
  `created_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `updated_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  PRIMARY KEY (`id`),
  KEY `idx_parent_id` (`parent_id`),
  KEY `idx_level` (`level`),
  KEY `idx_sort_order` (`sort_order`),
  KEY `idx_status` (`status`)
) ENGINE=InnoDB AUTO_INCREMENT=108 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='商品类目表';
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `product_category`
--

LOCK TABLES `product_category` WRITE;
/*!40000 ALTER TABLE `product_category` DISABLE KEYS */;
INSERT INTO `product_category` VALUES (101,0,1,'食品','/icons/product/food.svg','宠物食品，包括主粮、零食、营养品等',1,'enabled',0,'2026-04-26 15:21:00','2026-04-26 15:21:00'),(102,0,1,'药品','/icons/product/medicine.svg','宠物药品，包括处方药、非处方药、保健品等',2,'enabled',0,'2026-04-26 15:21:00','2026-04-26 15:21:00'),(103,0,1,'活体','/icons/product/live.svg','活体宠物，包括猫、狗、小宠等',3,'enabled',0,'2026-04-26 15:21:00','2026-04-26 15:21:00'),(104,0,1,'智能设备','/icons/product/smart.svg','宠物智能设备，包括喂食器、饮水机、智能猫砂盆等',4,'enabled',0,'2026-04-26 15:21:00','2026-04-26 15:21:00'),(105,0,1,'洗护用品','/icons/product/cleaning.svg','宠物洗护用品，包括香波、护毛素、清洁剂等',5,'enabled',0,'2026-04-26 15:21:00','2026-04-26 15:21:00'),(106,0,1,'玩具用品','/icons/product/toys.svg','宠物玩具用品，包括玩具、窝垫、牵引绳等',6,'enabled',0,'2026-04-26 15:21:00','2026-04-26 15:21:00'),(107,0,1,'其他','/icons/product/other.svg','其他宠物商品',7,'enabled',0,'2026-04-26 15:21:00','2026-04-26 15:21:00');
/*!40000 ALTER TABLE `product_category` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `product_order`
--

DROP TABLE IF EXISTS `product_order`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `product_order` (
  `id` int NOT NULL AUTO_INCREMENT,
  `user_id` int NOT NULL,
  `merchant_id` int NOT NULL,
  `total_price` decimal(10,2) NOT NULL,
  `status` enum('pending','paid','shipped','completed','cancelled') CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT 'pending',
  `shipping_address` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  `cancelled_at` datetime(6) DEFAULT NULL,
  `completed_at` datetime(6) DEFAULT NULL,
  `freight` decimal(10,2) DEFAULT NULL,
  `logistics_company` varchar(50) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `logistics_number` varchar(100) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `order_no` varchar(50) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `paid_at` datetime(6) DEFAULT NULL,
  `pay_method` varchar(20) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `remark` varchar(500) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `shipped_at` datetime(6) DEFAULT NULL,
  `transaction_id` varchar(100) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `UK_s3pfxadnwjydoovmdb0ddt95d` (`order_no`),
  KEY `idx_product_order_merchant_id` (`merchant_id`),
  KEY `idx_product_order_user_id` (`user_id`),
  KEY `idx_product_order_status` (`status`),
  KEY `idx_product_order_order_no` (`order_no`),
  CONSTRAINT `product_order_ibfk_1` FOREIGN KEY (`user_id`) REFERENCES `user` (`id`),
  CONSTRAINT `product_order_ibfk_2` FOREIGN KEY (`merchant_id`) REFERENCES `merchant` (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=4005 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `product_order`
--

LOCK TABLES `product_order` WRITE;
/*!40000 ALTER TABLE `product_order` DISABLE KEYS */;
INSERT INTO `product_order` VALUES (1,1,1,266.00,'completed','北京市朝阳区建国路88号院1号楼101室','2024-02-01 02:00:00','2024-02-05 07:00:00',NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL),(2,1,2,486.00,'completed','北京市朝阳区建国路88号院1号楼101室','2024-02-02 03:00:00','2024-02-06 08:00:00',NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL),(3,2,3,194.00,'completed','上海市浦东新区陆家嘴环路100号金茂大厦','2024-02-03 04:00:00','2024-02-07 09:00:00',NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL),(4,2,4,184.00,'completed','上海市浦东新区陆家嘴环路100号金茂大厦','2024-02-04 05:00:00','2024-02-08 10:00:00',NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL),(5,3,5,93.00,'completed','广州市天河区天河路385号太古汇','2024-02-05 06:00:00','2024-02-09 11:00:00',NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL),(6,3,6,194.00,'completed','广州市天河区天河路385号太古汇','2024-02-06 07:00:00','2024-02-10 12:00:00',NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL),(7,4,8,284.00,'completed','深圳市南山区科技园南路18号腾讯大厦','2024-02-07 08:00:00','2024-02-11 13:00:00',NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL),(8,4,10,274.00,'completed','深圳市南山区科技园南路18号腾讯大厦','2024-02-08 09:00:00','2024-02-12 14:00:00',NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL),(9,5,1,426.00,'completed','杭州市西湖区文三路398号东信大厦','2024-02-09 10:00:00','2024-02-13 15:00:00',NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL),(10,5,2,456.00,'completed','杭州市西湖区文三路398号东信大厦','2024-02-10 11:00:00','2024-02-14 15:00:00',NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL),(11,6,3,88.00,'completed','成都市锦江区春熙路88号IFS国际金融中心','2024-02-11 12:00:00','2024-02-15 15:00:00',NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL),(12,6,4,106.00,'completed','成都市锦江区春熙路88号IFS国际金融中心','2024-02-12 13:00:00','2024-02-16 15:00:00',NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL),(13,7,5,60.00,'shipped','武汉市江汉区解放大道688号武汉广场','2024-02-13 14:00:00','2024-02-18 02:00:00',NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL),(14,7,6,134.00,'shipped','武汉市江汉区解放大道688号武汉广场','2024-02-14 15:00:00','2024-02-19 02:00:00',NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL),(15,8,8,196.00,'shipped','南京市鼓楼区中山路18号德基广场','2024-02-15 02:00:00','2024-02-20 02:00:00',NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL),(16,8,10,216.00,'shipped','南京市鼓楼区中山路18号德基广场','2024-02-16 03:00:00','2024-02-21 02:00:00',NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL),(17,9,1,138.00,'paid','西安市雁塔区小寨东路128号赛格国际','2024-02-17 04:00:00','2024-02-17 04:30:00',NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL),(18,9,2,188.00,'paid','西安市雁塔区小寨东路128号赛格国际','2024-02-18 05:00:00','2024-02-18 05:30:00',NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL),(19,10,3,48.00,'paid','重庆市渝中区解放碑步行街88号环球金融中心','2024-02-19 06:00:00','2024-02-19 06:30:00',NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL),(20,10,4,68.00,'paid','重庆市渝中区解放碑步行街88号环球金融中心','2024-02-20 07:00:00','2024-02-20 07:30:00',NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL),(21,11,5,35.00,'pending','北京市海淀区中关村大街1号海龙大厦','2024-02-21 08:00:00','2024-02-21 08:00:00',NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL),(22,11,6,58.00,'pending','北京市海淀区中关村大街1号海龙大厦','2024-02-22 09:00:00','2024-02-22 09:00:00',NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL),(23,12,8,88.00,'pending','上海市徐汇区漕溪北路88号圣爱广场','2024-02-23 10:00:00','2024-02-23 10:00:00',NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL),(24,12,10,48.00,'pending','上海市徐汇区漕溪北路88号圣爱广场','2024-02-24 11:00:00','2024-02-24 11:00:00',NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL),(25,13,1,268.00,'cancelled','广州市越秀区中山五路219号中旅商业城','2024-02-01 12:00:00','2024-02-02 02:00:00',NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL),(26,14,2,298.00,'cancelled','深圳市福田区福华三路88号财富大厦','2024-02-02 13:00:00','2024-02-03 02:00:00',NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL),(27,15,3,25.00,'cancelled','杭州市上城区延安路98号银泰百货','2024-02-03 14:00:00','2024-02-04 02:00:00',NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL),(28,16,4,58.00,'cancelled','成都市武侯区人民南路四段1号来福士广场','2024-02-04 15:00:00','2024-02-05 02:00:00',NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL),(29,17,5,15.00,'cancelled','武汉市武昌区中南路1号中商广场','2024-02-05 02:00:00','2024-02-06 02:00:00',NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL),(30,18,6,68.00,'cancelled','南京市玄武区中山路18号德基广场','2024-02-06 03:00:00','2024-02-07 02:00:00',NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL),(2001,2001,2004,258.90,'pending','北京市朝阳区建国路88号','2026-04-22 14:31:59','2026-04-22 14:31:59',NULL,NULL,NULL,NULL,NULL,'PS202401200001',NULL,NULL,NULL,NULL,NULL),(2002,2001,2004,79.00,'paid','北京市朝阳区建国路88号','2026-04-22 14:31:59','2026-04-22 14:31:59',NULL,NULL,NULL,NULL,NULL,'PS202401190002',NULL,NULL,NULL,NULL,NULL),(2003,2001,2004,49.90,'shipped','北京市朝阳区建国路88号','2026-04-22 14:31:59','2026-04-22 14:31:59',NULL,NULL,NULL,NULL,NULL,'PS202401180003',NULL,NULL,NULL,NULL,NULL),(2004,2001,2004,129.90,'completed','北京市朝阳区建国路88号','2026-04-22 14:31:59','2026-04-22 14:31:59',NULL,NULL,NULL,NULL,NULL,'PS202401150004',NULL,NULL,NULL,NULL,NULL),(4001,4001,4004,258.90,'pending','北京市朝阳区建国路88号','2026-04-22 14:36:04','2026-04-22 14:36:04',NULL,NULL,NULL,NULL,NULL,'PS202404200001',NULL,NULL,NULL,NULL,NULL),(4002,4001,4004,79.00,'paid','北京市朝阳区建国路88号','2026-04-22 14:36:04','2026-04-22 14:36:04',NULL,NULL,NULL,NULL,NULL,'PS202404190002',NULL,NULL,NULL,NULL,NULL),(4003,4001,4004,49.90,'shipped','北京市朝阳区建国路88号','2026-04-22 14:36:04','2026-04-22 14:36:04',NULL,NULL,NULL,NULL,NULL,'PS202404180003',NULL,NULL,NULL,NULL,NULL),(4004,4001,4004,129.90,'completed','北京市朝阳区建国路88号','2026-04-22 14:36:04','2026-04-22 14:36:04',NULL,NULL,NULL,NULL,NULL,'PS202404150004',NULL,NULL,NULL,NULL,NULL);
/*!40000 ALTER TABLE `product_order` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `product_order_item`
--

DROP TABLE IF EXISTS `product_order_item`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `product_order_item` (
  `id` int NOT NULL AUTO_INCREMENT,
  `order_id` int NOT NULL,
  `product_id` int NOT NULL,
  `quantity` int NOT NULL,
  `price` decimal(10,2) NOT NULL,
  PRIMARY KEY (`id`),
  KEY `order_id` (`order_id`),
  KEY `product_id` (`product_id`),
  CONSTRAINT `product_order_item_ibfk_1` FOREIGN KEY (`order_id`) REFERENCES `product_order` (`id`),
  CONSTRAINT `product_order_item_ibfk_2` FOREIGN KEY (`product_id`) REFERENCES `product` (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=4005 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `product_order_item`
--

LOCK TABLES `product_order_item` WRITE;
/*!40000 ALTER TABLE `product_order_item` DISABLE KEYS */;
INSERT INTO `product_order_item` VALUES (1,1,1,1,128.00),(2,1,5,1,138.00),(3,2,6,1,298.00),(4,2,7,1,188.00),(5,3,11,2,58.00),(6,3,12,2,38.00),(7,4,16,1,68.00),(8,4,17,1,58.00),(9,4,18,1,48.00),(10,5,21,2,18.00),(11,5,22,2,15.00),(12,5,23,1,38.00),(13,6,26,1,58.00),(14,6,27,1,68.00),(15,6,28,2,28.00),(16,7,31,2,88.00),(17,7,32,1,68.00),(18,7,33,1,98.00),(19,8,36,1,168.00),(20,8,38,1,38.00),(21,8,39,1,68.00),(22,9,3,1,268.00),(23,9,4,1,288.00),(24,9,49,1,88.00),(25,10,41,1,358.00),(26,10,42,1,268.00),(27,10,50,1,68.00),(28,11,13,1,68.00),(29,11,14,1,48.00),(30,12,19,1,38.00),(31,12,20,1,58.00),(32,12,45,1,28.00),(33,13,24,1,25.00),(34,13,25,1,35.00),(35,14,28,1,28.00),(36,14,29,1,38.00),(37,14,30,1,48.00),(38,14,48,1,48.00),(39,15,34,1,128.00),(40,15,35,1,58.00),(41,15,50,1,68.00),(42,16,37,1,258.00),(43,16,40,1,48.00),(44,16,49,1,88.00),(45,17,2,1,138.00),(46,18,8,1,168.00),(47,18,48,1,48.00),(48,19,15,1,28.00),(49,19,21,1,18.00),(50,20,16,1,68.00),(51,21,22,1,15.00),(52,21,23,1,38.00),(53,21,45,1,28.00),(54,22,26,1,58.00),(55,23,31,1,88.00),(56,24,48,1,48.00),(57,25,3,1,268.00),(58,26,6,1,298.00),(59,27,24,1,25.00),(60,28,28,2,28.00),(2001,2001,2001,1,258.90),(2002,2002,2002,2,39.50),(2003,2003,2003,1,49.90),(2004,2004,2001,1,129.90),(4001,4001,4001,1,258.90),(4002,4002,4002,2,39.50),(4003,4003,4003,1,49.90),(4004,4004,4001,1,129.90);
/*!40000 ALTER TABLE `product_order_item` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `review`
--

DROP TABLE IF EXISTS `review`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `review` (
  `id` int NOT NULL AUTO_INCREMENT,
  `user_id` int NOT NULL,
  `merchant_id` int NOT NULL,
  `service_id` int NOT NULL,
  `appointment_id` int NOT NULL,
  `rating` int NOT NULL,
  `comment` text CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci,
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  `reply_content` text CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci,
  `reply_time` timestamp NULL DEFAULT NULL,
  `status` varchar(20) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `image` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT NULL COMMENT '璇勪环鍥剧墖',
  PRIMARY KEY (`id`),
  KEY `user_id` (`user_id`),
  KEY `appointment_id` (`appointment_id`),
  KEY `idx_review_merchant_id` (`merchant_id`),
  KEY `idx_review_service_id` (`service_id`),
  KEY `idx_review_rating` (`rating`),
  CONSTRAINT `review_ibfk_1` FOREIGN KEY (`user_id`) REFERENCES `user` (`id`),
  CONSTRAINT `review_ibfk_2` FOREIGN KEY (`merchant_id`) REFERENCES `merchant` (`id`),
  CONSTRAINT `review_ibfk_3` FOREIGN KEY (`service_id`) REFERENCES `service` (`id`),
  CONSTRAINT `review_ibfk_4` FOREIGN KEY (`appointment_id`) REFERENCES `appointment` (`id`),
  CONSTRAINT `review_chk_1` CHECK ((`rating` between 1 and 5))
) ENGINE=InnoDB AUTO_INCREMENT=4010 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `review`
--

LOCK TABLES `review` WRITE;
/*!40000 ALTER TABLE `review` DISABLE KEYS */;
INSERT INTO `review` VALUES (1,1,1,1,1,5,'服务非常好，洗得很干净，工作人员很专业！','2024-02-01 04:30:00',NULL,NULL,NULL,NULL),(2,1,1,2,2,5,'造型设计得很漂亮，我家小白现在更可爱了！','2024-02-05 08:30:00',NULL,NULL,NULL,NULL),(3,2,2,4,3,4,'体检很全面，医生也很专业，就是等了挺久。','2024-02-03 03:30:00',NULL,NULL,NULL,NULL),(4,2,2,5,4,5,'打疫苗很顺利，医生很温柔，豆豆没有害怕。','2024-02-10 03:30:00',NULL,NULL,NULL,NULL),(5,3,3,7,5,5,'训练效果很好，旺财现在会坐下和握手了！','2024-02-08 08:30:00',NULL,NULL,NULL,NULL),(6,3,4,9,6,4,'SPA服务不错，橘子很享受，就是价格有点贵。','2024-02-12 09:30:00',NULL,NULL,NULL,NULL),(7,4,5,12,7,5,'摄影师很专业，拍的照片很漂亮，值得推荐！','2024-02-15 05:30:00',NULL,NULL,NULL,NULL),(8,5,6,14,8,4,'接送服务很准时，司机师傅很热情。','2024-02-18 02:30:00',NULL,NULL,NULL,NULL),(9,6,8,17,9,5,'按摩师手法很好，小宝做完很放松。','2024-02-20 08:30:00',NULL,NULL,NULL,NULL),(10,7,10,19,10,4,'游泳设施不错，阿福玩得很开心。','2024-02-22 03:30:00',NULL,NULL,NULL,NULL),(11,1,2,4,3,5,'第二次来体检了，服务一如既往的好！','2024-02-10 04:00:00',NULL,NULL,NULL,NULL),(12,2,3,7,5,4,'训练师很有耐心，效果不错。','2024-02-15 04:00:00',NULL,NULL,NULL,NULL),(13,3,4,9,6,5,'SPA环境很好，服务也很周到。','2024-02-20 04:00:00',NULL,NULL,NULL,NULL),(14,4,5,12,7,5,'照片拍得很美，后期修图也很自然。','2024-02-25 04:00:00',NULL,NULL,NULL,NULL),(15,5,6,14,8,4,'接送服务方便快捷，省了不少心。','2024-03-01 04:00:00',NULL,NULL,NULL,NULL),(16,6,8,17,9,5,'按摩服务很专业，下次还会来。','2024-03-05 04:00:00',NULL,NULL,NULL,NULL),(17,7,10,19,10,4,'游泳池水质很好，环境也很干净。','2024-03-10 04:00:00',NULL,NULL,NULL,NULL),(18,8,1,1,11,5,'洗澡服务很棒，毛毛现在香香的。','2024-03-15 04:00:00',NULL,NULL,NULL,NULL),(19,9,2,4,12,4,'体检报告很详细，医生解释得很清楚。','2024-03-20 04:00:00',NULL,NULL,NULL,NULL),(20,10,3,7,13,5,'训练效果显著，旺旺进步很大。','2024-03-25 04:00:00',NULL,NULL,NULL,NULL),(21,11,4,9,14,4,'SPA服务不错，环境很舒适。','2024-03-30 04:00:00',NULL,NULL,NULL,NULL),(22,12,5,12,15,5,'摄影团队很专业，照片质量很高。','2024-04-01 04:00:00',NULL,NULL,NULL,NULL),(23,1,3,7,5,5,'第三次来训练了，效果越来越好。','2024-04-05 04:00:00',NULL,NULL,NULL,NULL),(24,2,4,9,6,4,'SPA服务很享受，就是预约有点难。','2024-04-10 04:00:00',NULL,NULL,NULL,NULL),(25,3,5,12,7,5,'照片拍得很有创意，非常喜欢！','2024-04-15 04:00:00',NULL,NULL,NULL,NULL),(26,4,6,14,8,4,'接送服务准时，态度也很好。','2024-04-20 04:00:00',NULL,NULL,NULL,NULL),(27,5,8,17,9,5,'按摩手法很专业，小宝很享受。','2024-04-25 04:00:00',NULL,NULL,NULL,NULL),(28,6,10,19,10,4,'游泳设施齐全，安全措施做得很好。','2024-04-30 04:00:00',NULL,NULL,NULL,NULL),(29,7,1,2,2,5,'美容服务一如既往的好！','2024-05-01 04:00:00',NULL,NULL,NULL,NULL),(30,8,2,5,4,4,'疫苗服务很专业，下次还会来。','2024-05-05 04:00:00',NULL,NULL,NULL,NULL),(4001,4001,4001,4001,4003,5,'服务非常好，狗狗很喜欢','2026-04-22 14:36:04',NULL,NULL,NULL,NULL),(4002,4001,4002,4002,4002,4,'医生很专业，检查很仔细','2026-04-22 14:36:04',NULL,NULL,NULL,NULL),(4003,4001,4003,4003,4003,5,'寄养环境很好，狗狗很开心','2026-04-22 14:36:04',NULL,NULL,NULL,NULL),(4007,1,4006,4004,4005,5,'服务非常好！','2026-04-22 15:59:36',NULL,NULL,NULL,NULL),(4008,2,4006,4005,4006,4,'效果不错','2026-04-22 15:59:36',NULL,NULL,NULL,NULL),(4009,3,4006,4006,4007,5,'很放心在这里寄养','2026-04-22 15:59:36',NULL,NULL,NULL,NULL);
/*!40000 ALTER TABLE `review` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `role`
--

DROP TABLE IF EXISTS `role`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `role` (
  `id` int NOT NULL AUTO_INCREMENT,
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  `description` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `name` varchar(100) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `updated_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `role`
--

LOCK TABLES `role` WRITE;
/*!40000 ALTER TABLE `role` DISABLE KEYS */;
/*!40000 ALTER TABLE `role` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `role_permission`
--

DROP TABLE IF EXISTS `role_permission`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `role_permission` (
  `role_id` int NOT NULL,
  `permission_id` int NOT NULL,
  PRIMARY KEY (`role_id`,`permission_id`),
  KEY `fk_role_permission_permission` (`permission_id`),
  CONSTRAINT `fk_role_permission_permission` FOREIGN KEY (`permission_id`) REFERENCES `permission` (`id`) ON DELETE CASCADE,
  CONSTRAINT `fk_role_permission_role` FOREIGN KEY (`role_id`) REFERENCES `role` (`id`) ON DELETE CASCADE,
  CONSTRAINT `FKa6jx8n8xkesmjmv6jqug6bg68` FOREIGN KEY (`role_id`) REFERENCES `role` (`id`),
  CONSTRAINT `FKf8yllw1ecvwqy3ehyxawqa1qp` FOREIGN KEY (`permission_id`) REFERENCES `permission` (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `role_permission`
--

LOCK TABLES `role_permission` WRITE;
/*!40000 ALTER TABLE `role_permission` DISABLE KEYS */;
/*!40000 ALTER TABLE `role_permission` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `scheduled_task`
--

DROP TABLE IF EXISTS `scheduled_task`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `scheduled_task` (
  `id` int NOT NULL AUTO_INCREMENT,
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  `cron_expression` varchar(100) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `description` text CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci,
  `last_execute_time` timestamp NULL DEFAULT NULL,
  `name` varchar(100) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `next_execute_time` timestamp NULL DEFAULT NULL,
  `status` varchar(20) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `type` varchar(50) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `updated_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `scheduled_task`
--

LOCK TABLES `scheduled_task` WRITE;
/*!40000 ALTER TABLE `scheduled_task` DISABLE KEYS */;
/*!40000 ALTER TABLE `scheduled_task` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `search_history`
--

DROP TABLE IF EXISTS `search_history`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `search_history` (
  `id` int NOT NULL AUTO_INCREMENT,
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  `keyword` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `user_id` int NOT NULL,
  PRIMARY KEY (`id`),
  KEY `idx_user_created` (`user_id`,`created_at` DESC),
  CONSTRAINT `FKp5pug3072mbsc7bwdt1mrtbl6` FOREIGN KEY (`user_id`) REFERENCES `user` (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `search_history`
--

LOCK TABLES `search_history` WRITE;
/*!40000 ALTER TABLE `search_history` DISABLE KEYS */;
/*!40000 ALTER TABLE `search_history` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `service`
--

DROP TABLE IF EXISTS `service`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `service` (
  `id` int NOT NULL AUTO_INCREMENT,
  `merchant_id` int NOT NULL,
  `name` varchar(100) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `description` text CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci,
  `price` decimal(10,2) DEFAULT NULL,
  `duration` int DEFAULT NULL,
  `image` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  `category` varchar(50) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `status` varchar(20) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `rating` decimal(3,2) DEFAULT '0.00' COMMENT '鏈嶅姟璇勫垎',
  `reservation_count` int DEFAULT '0' COMMENT '棰勭害娆℃暟',
  PRIMARY KEY (`id`),
  KEY `idx_service_merchant_id` (`merchant_id`),
  KEY `idx_service_status` (`status`),
  KEY `idx_service_rating` (`rating`),
  CONSTRAINT `service_ibfk_1` FOREIGN KEY (`merchant_id`) REFERENCES `merchant` (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=4008 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `service`
--

LOCK TABLES `service` WRITE;
/*!40000 ALTER TABLE `service` DISABLE KEYS */;
INSERT INTO `service` VALUES (1,1,'宠物洗澡','专业宠物洗澡服务，包含吹干、梳理',88.00,60,'https://picsum.photos/seed/service1/300/200','2024-01-02 03:00:00','2024-01-02 03:00:00',NULL,NULL,0.00,0),(2,1,'宠物美容','专业造型设计，让您的宠物焕然一新',168.00,120,'https://picsum.photos/seed/service2/300/200','2024-01-02 03:00:00','2024-01-02 03:00:00',NULL,NULL,0.00,0),(3,1,'宠物寄养','舒适环境，专人照顾，让您安心出行',128.00,1440,'https://picsum.photos/seed/service3/300/200','2024-01-02 03:00:00','2024-01-02 03:00:00',NULL,NULL,0.00,0),(4,2,'宠物体检','全面健康检查，预防疾病',298.00,90,'https://picsum.photos/seed/service4/300/200','2024-01-03 03:00:00','2024-01-03 03:00:00',NULL,NULL,0.00,0),(5,2,'疫苗接种','正规疫苗，专业注射',128.00,30,'https://picsum.photos/seed/service5/300/200','2024-01-03 03:00:00','2024-01-03 03:00:00',NULL,NULL,0.00,0),(6,2,'驱虫服务','体内外驱虫，保护宠物健康',98.00,30,'https://picsum.photos/seed/service6/300/200','2024-01-03 03:00:00','2024-01-03 03:00:00',NULL,NULL,0.00,0),(7,3,'宠物训练','基础服从训练，纠正不良行为',388.00,60,'https://picsum.photos/seed/service7/300/200','2024-01-04 03:00:00','2024-01-04 03:00:00',NULL,NULL,0.00,0),(8,3,'行为矫正','专业行为矫正，解决宠物行为问题',488.00,90,'https://picsum.photos/seed/service8/300/200','2024-01-04 03:00:00','2024-01-04 03:00:00',NULL,NULL,0.00,0),(9,4,'宠物SPA','精油SPA，放松身心',268.00,90,'https://picsum.photos/seed/service9/300/200','2024-01-05 03:00:00','2024-01-05 03:00:00',NULL,NULL,0.00,0),(10,4,'指甲修剪','专业指甲修剪，防止抓伤',38.00,20,'https://picsum.photos/seed/service10/300/200','2024-01-05 03:00:00','2024-01-05 03:00:00',NULL,NULL,0.00,0),(11,4,'耳道清洁','专业耳道清洁，预防耳部疾病',58.00,20,'https://picsum.photos/seed/service11/300/200','2024-01-05 03:00:00','2024-01-05 03:00:00',NULL,NULL,0.00,0),(12,5,'宠物摄影','专业宠物摄影，记录美好瞬间',588.00,120,'https://picsum.photos/seed/service12/300/200','2024-01-06 03:00:00','2024-01-06 03:00:00',NULL,NULL,0.00,0),(13,5,'宠物婚介','为您的宠物寻找另一半',288.00,60,'https://picsum.photos/seed/service13/300/200','2024-01-06 03:00:00','2024-01-06 03:00:00',NULL,NULL,0.00,0),(14,6,'宠物接送','专车接送，安全便捷',68.00,60,'https://picsum.photos/seed/service14/300/200','2024-01-07 03:00:00','2024-01-07 03:00:00',NULL,NULL,0.00,0),(15,6,'上门服务','专业上门服务，方便快捷',188.00,90,'https://picsum.photos/seed/service15/300/200','2024-01-07 03:00:00','2024-01-07 03:00:00',NULL,NULL,0.00,0),(16,6,'宠物日托','白天托管，晚上接回',98.00,480,'https://picsum.photos/seed/service16/300/200','2024-01-07 03:00:00','2024-01-07 03:00:00',NULL,NULL,0.00,0),(17,8,'宠物按摩','专业按摩，缓解疲劳',168.00,60,'https://picsum.photos/seed/service17/300/200','2024-01-08 03:00:00','2024-01-08 03:00:00',NULL,NULL,0.00,0),(18,8,'牙齿清洁','专业洗牙，口腔护理',198.00,45,'https://picsum.photos/seed/service18/300/200','2024-01-08 03:00:00','2024-01-08 03:00:00',NULL,NULL,0.00,0),(19,10,'宠物游泳','室内恒温泳池，锻炼身体',128.00,60,'https://picsum.photos/seed/service19/300/200','2024-01-09 03:00:00','2024-01-09 03:00:00',NULL,NULL,0.00,0),(20,10,'宠物瑜伽','与宠物一起做瑜伽，增进感情',168.00,60,'https://picsum.photos/seed/service20/300/200','2024-01-09 03:00:00','2024-01-09 03:00:00',NULL,NULL,0.00,0),(21,1,'宠物造型','创意造型设计，个性十足',228.00,150,'https://picsum.photos/seed/service21/300/200','2024-01-10 03:00:00','2024-01-10 03:00:00',NULL,NULL,0.00,0),(22,2,'绝育手术','专业绝育手术，安全可靠',888.00,120,'https://picsum.photos/seed/service22/300/200','2024-01-11 03:00:00','2024-01-11 03:00:00',NULL,NULL,0.00,0),(23,3,'宠物保险咨询','专业宠物保险咨询服务',0.00,30,'https://picsum.photos/seed/service23/300/200','2024-01-12 03:00:00','2024-01-12 03:00:00',NULL,NULL,0.00,0),(24,4,'宠物营养咨询','专业营养师一对一咨询',98.00,45,'https://picsum.photos/seed/service24/300/200','2024-01-13 03:00:00','2024-01-13 03:00:00',NULL,NULL,0.00,0),(25,5,'宠物生日派对','为您的宠物举办生日派对',688.00,180,'https://picsum.photos/seed/service25/300/200','2024-01-14 03:00:00','2024-01-14 03:00:00',NULL,NULL,0.00,0),(26,6,'宠物殡葬服务','体面的告别仪式',1288.00,240,'https://picsum.photos/seed/service26/300/200','2024-01-15 03:00:00','2024-01-15 03:00:00',NULL,NULL,0.00,0),(27,8,'宠物心理咨询','专业宠物心理咨询服务',188.00,60,'https://picsum.photos/seed/service27/300/200','2024-01-16 03:00:00','2024-01-16 03:00:00',NULL,NULL,0.00,0),(28,10,'宠物服装定制','量身定制宠物服装',288.00,180,'https://picsum.photos/seed/service28/300/200','2024-01-17 03:00:00','2024-01-17 03:00:00',NULL,NULL,0.00,0),(29,1,'宠物接送机','机场接送服务',188.00,120,'https://picsum.photos/seed/service29/300/200','2024-01-18 03:00:00','2024-01-18 03:00:00',NULL,NULL,0.00,0),(30,2,'宠物急救','24小时宠物急救服务',388.00,60,'https://picsum.photos/seed/service30/300/200','2024-01-19 03:00:00','2024-01-19 03:00:00',NULL,NULL,0.00,0),(2001,2001,'宠物洗澡美容套餐','包含洗澡、剪毛、修指甲等服务',88.00,90,NULL,'2026-04-22 14:31:59','2026-04-22 14:31:59',NULL,'1',0.00,0),(2002,2002,'宠物健康体检','全面的宠物健康检查',150.00,60,NULL,'2026-04-22 14:31:59','2026-04-22 14:31:59',NULL,'1',0.00,0),(2003,2003,'宠物寄养服务','提供舒适的寄养环境',50.00,1440,NULL,'2026-04-22 14:31:59','2026-04-22 14:31:59',NULL,'1',0.00,0),(3001,3001,'宠物洗澡美容套餐','包含洗澡、剪毛、修指甲等服务',88.00,90,NULL,'2026-04-22 14:34:03','2026-04-22 14:34:03',NULL,'1',0.00,0),(3002,3002,'宠物健康体检','全面的宠物健康检查',150.00,60,NULL,'2026-04-22 14:34:03','2026-04-22 14:34:03',NULL,'1',0.00,0),(3003,3003,'宠物寄养服务','提供舒适的寄养环境',50.00,1440,NULL,'2026-04-22 14:34:03','2026-04-22 14:34:03',NULL,'1',0.00,0),(4001,4001,'宠物洗澡美容套餐','包含洗澡、剪毛、修指甲等服务',88.00,90,NULL,'2026-04-22 14:36:04','2026-04-22 14:36:04',NULL,'1',0.00,0),(4002,4002,'宠物健康体检','全面的宠物健康检查',150.00,60,NULL,'2026-04-22 14:36:04','2026-04-22 14:36:04',NULL,'1',0.00,0),(4003,4003,'宠物寄养服务','提供舒适的寄养环境',50.00,1440,NULL,'2026-04-22 14:36:04','2026-04-22 14:36:04',NULL,'1',0.00,0),(4004,4006,'宠物洗澡','专业宠物洗澡服务',50.00,60,NULL,'2026-04-22 15:57:49','2026-04-22 15:57:49',NULL,'enabled',5.00,10),(4005,4006,'宠物美容','专业宠物美容造型',80.00,90,NULL,'2026-04-22 15:57:49','2026-04-22 15:57:49',NULL,'enabled',4.50,5),(4006,4006,'宠物寄养','安全舒适的宠物寄养服务',100.00,1440,NULL,'2026-04-22 15:57:49','2026-04-22 15:57:49',NULL,'enabled',4.00,3),(4007,4007,'测试宠物美容服务','专业的宠物美容服务，包括洗澡、修剪、造型等',99.00,60,NULL,NULL,NULL,'美容','enabled',0.00,0);
/*!40000 ALTER TABLE `service` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `service_category`
--

DROP TABLE IF EXISTS `service_category`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `service_category` (
  `id` int NOT NULL AUTO_INCREMENT COMMENT '类目 ID',
  `parent_id` int NOT NULL DEFAULT '0' COMMENT '父类目 ID（0 表示一级类目）',
  `level` tinyint NOT NULL DEFAULT '1' COMMENT '类目层级（1: 一级，2: 二级，3: 三级）',
  `name` varchar(100) COLLATE utf8mb4_unicode_ci NOT NULL COMMENT '类目名称',
  `icon` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL COMMENT '类目图标 URL',
  `description` varchar(500) COLLATE utf8mb4_unicode_ci DEFAULT NULL COMMENT '类目描述',
  `sort_order` int NOT NULL DEFAULT '0' COMMENT '排序（数值越小越靠前）',
  `status` enum('enabled','disabled') COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'enabled' COMMENT '状态（enabled: 启用，disabled: 禁用）',
  `is_leaf` tinyint(1) NOT NULL DEFAULT '0' COMMENT '是否叶子节点（0: 否，1: 是）',
  `created_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `updated_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  PRIMARY KEY (`id`),
  KEY `idx_parent_id` (`parent_id`),
  KEY `idx_level` (`level`),
  KEY `idx_sort_order` (`sort_order`),
  KEY `idx_status` (`status`)
) ENGINE=InnoDB AUTO_INCREMENT=7 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='服务类目表';
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `service_category`
--

LOCK TABLES `service_category` WRITE;
/*!40000 ALTER TABLE `service_category` DISABLE KEYS */;
INSERT INTO `service_category` VALUES (1,0,1,'美容','/icons/service/grooming.svg','宠物美容服务，包括洗澡、修剪、造型设计等',1,'enabled',0,'2026-04-26 15:21:00','2026-04-26 15:21:00'),(2,0,1,'医疗','/icons/service/medical.svg','宠物医疗服务，包括诊疗、疫苗、体检、手术等',2,'enabled',0,'2026-04-26 15:21:00','2026-04-26 15:21:00'),(3,0,1,'训练','/icons/service/training.svg','宠物行为训练，包括基础训练、技能训练、矫正训练等',3,'enabled',0,'2026-04-26 15:21:00','2026-04-26 15:21:00'),(4,0,1,'寄养','/icons/service/boarding.svg','宠物寄养服务，包括日托、长期寄养、VIP 寄养等',4,'enabled',0,'2026-04-26 15:21:00','2026-04-26 15:21:00'),(5,0,1,'殡葬','/icons/service/funeral.svg','宠物殡葬服务，包括火化、安葬、纪念等',5,'enabled',0,'2026-04-26 15:21:00','2026-04-26 15:21:00'),(6,0,1,'其他','/icons/service/other.svg','其他宠物服务',6,'enabled',0,'2026-04-26 15:21:00','2026-04-26 15:21:00');
/*!40000 ALTER TABLE `service_category` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `service_template`
--

DROP TABLE IF EXISTS `service_template`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `service_template` (
  `id` int NOT NULL AUTO_INCREMENT COMMENT '模板 ID',
  `template_name` varchar(100) COLLATE utf8mb4_unicode_ci NOT NULL COMMENT '模板名称',
  `category_id` int NOT NULL COMMENT '关联服务类目 ID',
  `description` varchar(500) COLLATE utf8mb4_unicode_ci DEFAULT NULL COMMENT '模板描述',
  `base_price` decimal(10,2) DEFAULT NULL COMMENT '基础价格',
  `base_duration` int DEFAULT NULL COMMENT '基础时长（分钟）',
  `template_type` enum('standard','custom') COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'standard' COMMENT '模板类型（standard: 标准，custom: 定制）',
  `status` enum('enabled','disabled') COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'enabled' COMMENT '状态',
  `created_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `updated_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  PRIMARY KEY (`id`),
  KEY `idx_category_id` (`category_id`),
  KEY `idx_template_type` (`template_type`),
  KEY `idx_status` (`status`),
  CONSTRAINT `fk_template_service_category` FOREIGN KEY (`category_id`) REFERENCES `service_category` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=9 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='服务模板表';
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `service_template`
--

LOCK TABLES `service_template` WRITE;
/*!40000 ALTER TABLE `service_template` DISABLE KEYS */;
INSERT INTO `service_template` VALUES (1,'宠物基础美容套餐',1,'包含洗澡、吹干、基础修剪',88.00,60,'standard','enabled','2026-04-26 15:21:00','2026-04-26 15:21:00'),(2,'宠物精致美容套餐',1,'包含洗澡、造型修剪、修甲、洁耳',168.00,90,'standard','enabled','2026-04-26 15:21:00','2026-04-26 15:21:00'),(3,'SPA 护理套餐',1,'包含 SPA 浴、护毛、按摩',288.00,120,'custom','enabled','2026-04-26 15:21:00','2026-04-26 15:21:00'),(4,'宠物基础体检',2,'包含体温、体重、听诊、触诊',50.00,30,'standard','enabled','2026-04-26 15:21:00','2026-04-26 15:21:00'),(5,'宠物全面体检',2,'包含血常规、生化、X 光、B 超',580.00,120,'standard','enabled','2026-04-26 15:21:00','2026-04-26 15:21:00'),(6,'疫苗接种套餐',2,'包含三联疫苗 + 狂犬疫苗',180.00,20,'standard','enabled','2026-04-26 15:21:00','2026-04-26 15:21:00'),(7,'基础服从训练',3,'包含坐下、握手、等待等基础指令',1500.00,1800,'standard','enabled','2026-04-26 15:21:00','2026-04-26 15:21:00'),(8,'行为矫正训练',3,'纠正吠叫、扑人、乱咬等不良行为',2000.00,2400,'custom','enabled','2026-04-26 15:21:00','2026-04-26 15:21:00');
/*!40000 ALTER TABLE `service_template` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `service_template_item`
--

DROP TABLE IF EXISTS `service_template_item`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `service_template_item` (
  `id` int NOT NULL AUTO_INCREMENT COMMENT '模板服务项 ID',
  `template_id` int NOT NULL COMMENT '模板 ID',
  `item_name` varchar(100) COLLATE utf8mb4_unicode_ci NOT NULL COMMENT '服务项名称',
  `item_description` varchar(500) COLLATE utf8mb4_unicode_ci DEFAULT NULL COMMENT '服务项描述',
  `price_adjustment` decimal(10,2) NOT NULL DEFAULT '0.00' COMMENT '价格调整（正数增加，负数减少）',
  `duration_adjustment` int NOT NULL DEFAULT '0' COMMENT '时长调整（分钟）',
  `is_optional` tinyint(1) NOT NULL DEFAULT '0' COMMENT '是否可选（0: 否，1: 是）',
  `sort_order` int NOT NULL DEFAULT '0' COMMENT '排序',
  `status` enum('enabled','disabled') COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'enabled' COMMENT '状态',
  `created_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `updated_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  PRIMARY KEY (`id`),
  KEY `idx_template_id` (`template_id`),
  KEY `idx_is_optional` (`is_optional`),
  KEY `idx_status` (`status`),
  CONSTRAINT `fk_template_item_service_template` FOREIGN KEY (`template_id`) REFERENCES `service_template` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=16 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='模板服务项表';
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `service_template_item`
--

LOCK TABLES `service_template_item` WRITE;
/*!40000 ALTER TABLE `service_template_item` DISABLE KEYS */;
INSERT INTO `service_template_item` VALUES (1,1,'洗澡','使用专业宠物香波',0.00,0,0,1,'enabled','2026-04-26 15:21:00','2026-04-26 15:21:00'),(2,1,'吹干','专业吹水机吹干',0.00,0,0,2,'enabled','2026-04-26 15:21:00','2026-04-26 15:21:00'),(3,1,'基础修剪','简单修剪毛发',0.00,0,0,3,'enabled','2026-04-26 15:21:00','2026-04-26 15:21:00'),(4,1,'修甲','修剪指甲',10.00,10,1,4,'enabled','2026-04-26 15:21:00','2026-04-26 15:21:00'),(5,1,'洁耳','清洁耳道',15.00,10,1,5,'enabled','2026-04-26 15:21:00','2026-04-26 15:21:00'),(6,2,'洗澡','使用专业宠物香波',0.00,0,0,1,'enabled','2026-04-26 15:21:00','2026-04-26 15:21:00'),(7,2,'造型修剪','根据品种修剪造型',0.00,30,0,2,'enabled','2026-04-26 15:21:00','2026-04-26 15:21:00'),(8,2,'修甲','修剪指甲并打磨',0.00,10,0,3,'enabled','2026-04-26 15:21:00','2026-04-26 15:21:00'),(9,2,'洁耳','深度清洁耳道',0.00,10,0,4,'enabled','2026-04-26 15:21:00','2026-04-26 15:21:00'),(10,2,'挤肛门腺','清理肛门腺',20.00,10,1,5,'enabled','2026-04-26 15:21:00','2026-04-26 15:21:00'),(11,4,'体温测量','测量体温',0.00,5,0,1,'enabled','2026-04-26 15:21:00','2026-04-26 15:21:00'),(12,4,'体重测量','测量体重',0.00,2,0,2,'enabled','2026-04-26 15:21:00','2026-04-26 15:21:00'),(13,4,'听诊','心肺听诊',0.00,10,0,3,'enabled','2026-04-26 15:21:00','2026-04-26 15:21:00'),(14,4,'触诊','全身触诊',0.00,10,0,4,'enabled','2026-04-26 15:21:00','2026-04-26 15:21:00'),(15,4,'皮肤检查','皮肤状况检查',0.00,5,1,5,'enabled','2026-04-26 15:21:00','2026-04-26 15:21:00');
/*!40000 ALTER TABLE `service_template_item` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `system_config`
--

DROP TABLE IF EXISTS `system_config`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `system_config` (
  `id` int NOT NULL AUTO_INCREMENT,
  `contact_email` varchar(100) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `contact_phone` varchar(20) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  `footer_text` varchar(500) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `icp_number` varchar(50) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `logo` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `site_description` varchar(500) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `site_keywords` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `site_name` varchar(100) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `system_config`
--

LOCK TABLES `system_config` WRITE;
/*!40000 ALTER TABLE `system_config` DISABLE KEYS */;
/*!40000 ALTER TABLE `system_config` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `system_settings`
--

DROP TABLE IF EXISTS `system_settings`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `system_settings` (
  `id` int NOT NULL AUTO_INCREMENT,
  `alipay_app_id` varchar(100) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `alipay_notify_url` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `alipay_private_key` text CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci,
  `alipay_public_key` text CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci,
  `allowed_file_types` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  `email_from` varchar(100) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `email_password` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `email_port` int DEFAULT NULL,
  `email_smtp` varchar(100) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `email_username` varchar(100) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `max_file_size` bigint DEFAULT NULL,
  `sms_api_key` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `sms_api_secret` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `sms_provider` varchar(50) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `sms_sign_name` varchar(50) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  `upload_path` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `wechat_app_id` varchar(100) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `wechat_app_secret` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `wechat_mch_id` varchar(50) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `wechat_pay_cert` text CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci,
  `wechat_pay_key` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `system_settings`
--

LOCK TABLES `system_settings` WRITE;
/*!40000 ALTER TABLE `system_settings` DISABLE KEYS */;
/*!40000 ALTER TABLE `system_settings` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `user`
--

DROP TABLE IF EXISTS `user`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `user` (
  `id` int NOT NULL AUTO_INCREMENT,
  `username` varchar(50) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `email` varchar(100) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `password` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `phone` varchar(20) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `avatar` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  `status` enum('active','disabled') CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT 'active',
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_phone` (`phone`)
) ENGINE=InnoDB AUTO_INCREMENT=4009 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `user`
--

LOCK TABLES `user` WRITE;
/*!40000 ALTER TABLE `user` DISABLE KEYS */;
INSERT INTO `user` VALUES (1,'张三','zhangsan@example.com','$2a$10$N.zmdr9k7uOCQb376NoUnuTJ8iAt6Z5EHsM8lE9lBOsl7iAt6Z5EH','13800138001','https://picsum.photos/seed/user1/100/100','2024-01-01 01:00:00','2024-01-01 01:00:00','active'),(2,'李四','lisi@example.com','$2a$10$N.zmdr9k7uOCQb376NoUnuTJ8iAt6Z5EHsM8lE9lBOsl7iAt6Z5EH','13800138002','https://picsum.photos/seed/user2/100/100','2024-01-02 01:00:00','2024-01-02 01:00:00','active'),(3,'王五','wangwu@example.com','$2a$10$N.zmdr9k7uOCQb376NoUnuTJ8iAt6Z5EHsM8lE9lBOsl7iAt6Z5EH','13800138003','https://picsum.photos/seed/user3/100/100','2024-01-03 01:00:00','2024-01-03 01:00:00','active'),(4,'赵六','zhaoliu@example.com','$2a$10$N.zmdr9k7uOCQb376NoUnuTJ8iAt6Z5EHsM8lE9lBOsl7iAt6Z5EH','13800138004','https://picsum.photos/seed/user4/100/100','2024-01-04 01:00:00','2024-01-04 01:00:00','active'),(5,'孙七','sunqi@example.com','$2a$10$N.zmdr9k7uOCQb376NoUnuTJ8iAt6Z5EHsM8lE9lBOsl7iAt6Z5EH','13800138005','https://picsum.photos/seed/user5/100/100','2024-01-05 01:00:00','2024-01-05 01:00:00','active'),(6,'周八','zhouba@example.com','$2a$10$N.zmdr9k7uOCQb376NoUnuTJ8iAt6Z5EHsM8lE9lBOsl7iAt6Z5EH','13800138006','https://picsum.photos/seed/user6/100/100','2024-01-06 01:00:00','2024-01-06 01:00:00','active'),(7,'吴九','wujiu@example.com','$2a$10$N.zmdr9k7uOCQb376NoUnuTJ8iAt6Z5EHsM8lE9lBOsl7iAt6Z5EH','13800138007','https://picsum.photos/seed/user7/100/100','2024-01-07 01:00:00','2024-01-07 01:00:00','active'),(8,'郑十','zhengshi@example.com','$2a$10$N.zmdr9k7uOCQb376NoUnuTJ8iAt6Z5EHsM8lE9lBOsl7iAt6Z5EH','13800138008','https://picsum.photos/seed/user8/100/100','2024-01-08 01:00:00','2024-01-08 01:00:00','active'),(9,'刘明','liuming@example.com','$2a$10$N.zmdr9k7uOCQb376NoUnuTJ8iAt6Z5EHsM8lE9lBOsl7iAt6Z5EH','13800138009','https://picsum.photos/seed/user9/100/100','2024-01-09 01:00:00','2024-01-09 01:00:00','active'),(10,'陈红','chenhong@example.com','$2a$10$N.zmdr9k7uOCQb376NoUnuTJ8iAt6Z5EHsM8lE9lBOsl7iAt6Z5EH','13800138010','https://picsum.photos/seed/user10/100/100','2024-01-10 01:00:00','2024-01-10 01:00:00','active'),(11,'杨洋','yangyang@example.com','$2a$10$N.zmdr9k7uOCQb376NoUnuTJ8iAt6Z5EHsM8lE9lBOsl7iAt6Z5EH','13800138011','https://picsum.photos/seed/user11/100/100','2024-01-11 01:00:00','2024-01-11 01:00:00','active'),(12,'黄丽','huangli@example.com','$2a$10$N.zmdr9k7uOCQb376NoUnuTJ8iAt6Z5EHsM8lE9lBOsl7iAt6Z5EH','13800138012','https://picsum.photos/seed/user12/100/100','2024-01-12 01:00:00','2024-01-12 01:00:00','active'),(13,'林峰','linfeng@example.com','$2a$10$N.zmdr9k7uOCQb376NoUnuTJ8iAt6Z5EHsM8lE9lBOsl7iAt6Z5EH','13800138013','https://picsum.photos/seed/user13/100/100','2024-01-13 01:00:00','2024-01-13 01:00:00','active'),(14,'何芳','hefang@example.com','$2a$10$N.zmdr9k7uOCQb376NoUnuTJ8iAt6Z5EHsM8lE9lBOsl7iAt6Z5EH','13800138014','https://picsum.photos/seed/user14/100/100','2024-01-14 01:00:00','2024-01-14 01:00:00','active'),(15,'马超','machao@example.com','$2a$10$N.zmdr9k7uOCQb376NoUnuTJ8iAt6Z5EHsM8lE9lBOsl7iAt6Z5EH','13800138015','https://picsum.photos/seed/user15/100/100','2024-01-15 01:00:00','2024-01-15 01:00:00','active'),(16,'高洁','gaojie@example.com','$2a$10$N.zmdr9k7uOCQb376NoUnuTJ8iAt6Z5EHsM8lE9lBOsl7iAt6Z5EH','13800138016','https://picsum.photos/seed/user16/100/100','2024-01-16 01:00:00','2024-01-16 01:00:00','active'),(17,'罗伟','luowei@example.com','$2a$10$N.zmdr9k7uOCQb376NoUnuTJ8iAt6Z5EHsM8lE9lBOsl7iAt6Z5EH','13800138017','https://picsum.photos/seed/user17/100/100','2024-01-17 01:00:00','2024-01-17 01:00:00','active'),(18,'梁静','liangjing@example.com','$2a$10$N.zmdr9k7uOCQb376NoUnuTJ8iAt6Z5EHsM8lE9lBOsl7iAt6Z5EH','13800138018','https://picsum.photos/seed/user18/100/100','2024-01-18 01:00:00','2024-01-18 01:00:00','active'),(19,'宋强','songqiang@example.com','$2a$10$N.zmdr9k7uOCQb376NoUnuTJ8iAt6Z5EHsM8lE9lBOsl7iAt6Z5EH','13800138019','https://picsum.photos/seed/user19/100/100','2024-01-19 01:00:00','2024-01-19 01:00:00','active'),(20,'谢敏','xiemin@example.com','$2a$10$N.zmdr9k7uOCQb376NoUnuTJ8iAt6Z5EHsM8lE9lBOsl7iAt6Z5EH','13800138020','https://picsum.photos/seed/user20/100/100','2024-01-20 01:00:00','2024-01-20 01:00:00','active'),(26,'用户一','user1@qq.com','$2a$10$rD9D.p77foidqn0qHb0H6OB0hgIi9fkZXTnM/XkNeUDOSEDysr.2G','13412340001',NULL,'2026-04-20 16:17:45','2026-04-20 16:17:45','active'),(28,'13900139001','','$2a$10$i6lXN2dv339Q/b.MwxXIcugTtHGnN6Jr/q1BwIRuH2kgfMQzxpjbm','13900139001',NULL,'2026-04-20 17:17:59','2026-04-20 17:17:59','active'),(31,'用户13412340002','','$2a$10$jcN0fkzbN8KncBeN5XrhX.gwcKSutw4/204Jx6Nf3Fyp8/7c8MCI.','13412340002',NULL,'2026-04-20 17:45:36','2026-04-20 17:45:36','active'),(2001,'测试用户','user2@example.com','$2a$10$eS5vZq7s8j5f6g7h8i9j0k','13999999995',NULL,'2026-04-22 14:31:59','2026-04-22 14:31:59','active'),(3001,'测试用户','user3@example.com','$2a$10$eS5vZq7s8j5f6g7h8i9j0k','13777777775',NULL,'2026-04-22 14:34:03','2026-04-22 14:34:03','active'),(4001,'测试用户','user4@example.com','.zmdr9k7uOCQb376NoUnuTJ8iAt6Z5EHsM8lE9lBOsl7iAt6Z5EH','13666666665',NULL,'2026-04-22 14:36:04','2026-04-22 14:39:09','active'),(4002,'测试用户999','','$2a$10$TdqCb5lw2UPBuubBhhIEiu1zJ6XCfhhe4wVfy0bRfuBSmW5B8RZ8i','13999999999',NULL,'2026-04-22 14:46:00','2026-04-22 14:46:00','active'),(4003,'TestAdmin','','$2a$10$XIhTckH2R7h1ty/yq7hNAus/f/maHTq1Pp2wWwuomghLJix6kLBYe','13900000001',NULL,'2026-04-22 15:35:22','2026-04-22 15:35:22','active'),(4004,'testuser','testuser@example.com','$2a$10$cgUVW4S5YGdIAg/sUA9w/uVcQ.mTK.5UWGh4ZssJzBe/LvTmik6Fm','13800138000',NULL,'2026-04-23 17:49:21','2026-04-23 17:49:21','active'),(4005,'test_user_z6uno1lb','test_cs38ma09@test.com','$2a$10$B/Do3xXQXC.VJVyIJ.3v4uy8QqTKQ2XEEzcdvHfdpGWoEo18/XM/.','13817286240',NULL,'2026-04-23 17:53:50','2026-04-23 17:53:50','active'),(4006,'test_user_0x03xcza','test_3z48fld6@test.com','$2a$10$kt.xBu79Wze6rIbmKv4U7Ou70zJnVkirLTRF/sgs6SNGk98WoON5q','13829531553',NULL,'2026-04-23 17:53:51','2026-04-23 17:53:51','active'),(4007,'test_user_sf3fb2j5','test_x6nsrx58@test.com','$2a$10$EoYR2Z1ZTtgKrEFvDIH.cO.sQ6ZY7p41qqWT5R1lb9h1svwGVEt3W','13878060592',NULL,'2026-04-23 17:53:51','2026-04-23 17:53:51','active'),(4008,'test_user_5pnvvumf','test_2g3oh0ks@test.com','$2a$10$l1MlYfy.D89.BFfHqN9WU.jR3oZYqDqkAVthBfgHahWK3TsfA/V1m','13878728288',NULL,'2026-04-23 17:59:44','2026-04-23 17:59:44','active');
/*!40000 ALTER TABLE `user` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Temporary view structure for view `v_approval_stats`
--

DROP TABLE IF EXISTS `v_approval_stats`;
/*!50001 DROP VIEW IF EXISTS `v_approval_stats`*/;
SET @saved_cs_client     = @@character_set_client;
/*!50503 SET character_set_client = utf8mb4 */;
/*!50001 CREATE VIEW `v_approval_stats` AS SELECT 
 1 AS `process_id`,
 1 AS `process_name`,
 1 AS `total_count`,
 1 AS `pending_count`,
 1 AS `approving_count`,
 1 AS `approved_count`,
 1 AS `rejected_count`,
 1 AS `revoked_count`,
 1 AS `avg_approval_hours`*/;
SET character_set_client = @saved_cs_client;

--
-- Temporary view structure for view `v_meeting_room_stats`
--

DROP TABLE IF EXISTS `v_meeting_room_stats`;
/*!50001 DROP VIEW IF EXISTS `v_meeting_room_stats`*/;
SET @saved_cs_client     = @@character_set_client;
/*!50503 SET character_set_client = utf8mb4 */;
/*!50001 CREATE VIEW `v_meeting_room_stats` AS SELECT 
 1 AS `room_id`,
 1 AS `room_name`,
 1 AS `room_code`,
 1 AS `total_meetings`,
 1 AS `completed_meetings`,
 1 AS `scheduled_meetings`,
 1 AS `total_hours`*/;
SET character_set_client = @saved_cs_client;

--
-- Temporary view structure for view `v_task_stats`
--

DROP TABLE IF EXISTS `v_task_stats`;
/*!50001 DROP VIEW IF EXISTS `v_task_stats`*/;
SET @saved_cs_client     = @@character_set_client;
/*!50503 SET character_set_client = utf8mb4 */;
/*!50001 CREATE VIEW `v_task_stats` AS SELECT 
 1 AS `owner_id`,
 1 AS `owner_name`,
 1 AS `total_tasks`,
 1 AS `not_started_count`,
 1 AS `in_progress_count`,
 1 AS `completed_count`,
 1 AS `overdue_count`,
 1 AS `avg_progress`*/;
SET character_set_client = @saved_cs_client;

--
-- Dumping routines for database 'cg'
--

--
-- Current Database: `db_reggie`
--

CREATE DATABASE /*!32312 IF NOT EXISTS*/ `db_reggie` /*!40100 DEFAULT CHARACTER SET gb2312 */ /*!80016 DEFAULT ENCRYPTION='N' */;

USE `db_reggie`;

--
-- Table structure for table `address_book`
--

DROP TABLE IF EXISTS `address_book`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `address_book` (
  `id` bigint NOT NULL COMMENT '主键',
  `user_id` bigint NOT NULL COMMENT '用户id',
  `consignee` varchar(50) CHARACTER SET utf8mb3 COLLATE utf8mb3_bin NOT NULL COMMENT '收货人',
  `sex` tinyint NOT NULL COMMENT '性别 0 女 1 男',
  `phone` varchar(11) CHARACTER SET utf8mb3 COLLATE utf8mb3_bin NOT NULL COMMENT '手机号',
  `province_code` varchar(12) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci DEFAULT NULL COMMENT '省级区划编号',
  `province_name` varchar(32) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci DEFAULT NULL COMMENT '省级名称',
  `city_code` varchar(12) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci DEFAULT NULL COMMENT '市级区划编号',
  `city_name` varchar(32) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci DEFAULT NULL COMMENT '市级名称',
  `district_code` varchar(12) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci DEFAULT NULL COMMENT '区级区划编号',
  `district_name` varchar(32) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci DEFAULT NULL COMMENT '区级名称',
  `detail` varchar(200) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci DEFAULT NULL COMMENT '详细地址',
  `label` varchar(100) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci DEFAULT NULL COMMENT '标签',
  `is_default` tinyint(1) NOT NULL DEFAULT '0' COMMENT '默认 0 否 1是',
  `create_time` datetime NOT NULL COMMENT '创建时间',
  `update_time` datetime NOT NULL COMMENT '更新时间',
  `create_user` bigint NOT NULL COMMENT '创建人',
  `update_user` bigint NOT NULL COMMENT '修改人',
  `is_deleted` int NOT NULL DEFAULT '0' COMMENT '是否删除',
  PRIMARY KEY (`id`) USING BTREE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb3 COLLATE=utf8mb3_bin COMMENT='地址管理';
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `address_book`
--

LOCK TABLES `address_book` WRITE;
/*!40000 ALTER TABLE `address_book` DISABLE KEYS */;
INSERT INTO `address_book` VALUES (1417414526093082626,1635571534550573058,'小明',1,'13812345678',NULL,NULL,NULL,NULL,NULL,NULL,'昌平区金燕龙办公楼','公司',1,'2023-02-20 17:22:12','2023-02-20 17:26:33',1635571534550573058,1635571534550573058,0),(1417414926166769666,1635571534550573058,'小李',1,'13512345678',NULL,NULL,NULL,NULL,NULL,NULL,'测试','家',0,'2023-02-20 17:23:47','2023-02-20 17:23:47',1635571534550573058,1635571534550573058,0);
/*!40000 ALTER TABLE `address_book` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `category`
--

DROP TABLE IF EXISTS `category`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `category` (
  `id` bigint NOT NULL COMMENT '主键',
  `type` int DEFAULT NULL COMMENT '类型   1 菜品分类 2 套餐分类',
  `name` varchar(64) CHARACTER SET utf8mb3 COLLATE utf8mb3_bin NOT NULL COMMENT '分类名称',
  `sort` int NOT NULL DEFAULT '0' COMMENT '顺序',
  `create_time` datetime NOT NULL COMMENT '创建时间',
  `update_time` datetime NOT NULL COMMENT '更新时间',
  `create_user` bigint NOT NULL COMMENT '创建人',
  `update_user` bigint NOT NULL COMMENT '修改人',
  PRIMARY KEY (`id`) USING BTREE,
  UNIQUE KEY `idx_category_name` (`name`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb3 COLLATE=utf8mb3_bin COMMENT='菜品及套餐分类';
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `category`
--

LOCK TABLES `category` WRITE;
/*!40000 ALTER TABLE `category` DISABLE KEYS */;
INSERT INTO `category` VALUES (1397844263642378242,1,'湘菜',1,'2023-02-27 09:16:58','2023-02-15 20:25:23',1,1),(1397844303408574465,1,'徽菜',2,'2023-02-27 09:17:07','2023-02-02 14:27:22',1,1),(1397844391040167938,1,'粤菜',3,'2023-02-27 09:17:28','2023-02-09 14:37:13',1,1),(1413341197421846529,1,'饮品',11,'2023-02-09 11:36:15','2023-02-09 14:39:15',1,1),(1413342269393674242,2,'商务套餐',5,'2023-02-09 11:40:30','2023-02-09 14:43:45',1,1),(1413384954989060097,1,'主食',12,'2023-02-09 14:30:07','2023-02-09 14:39:19',1,1),(1413386191767674881,2,'儿童套餐',6,'2023-02-09 14:35:02','2023-02-09 14:39:05',1,1);
/*!40000 ALTER TABLE `category` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `dish`
--

DROP TABLE IF EXISTS `dish`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `dish` (
  `id` bigint NOT NULL COMMENT '主键',
  `name` varchar(64) CHARACTER SET utf8mb3 COLLATE utf8mb3_bin NOT NULL COMMENT '菜品名称',
  `category_id` bigint NOT NULL COMMENT '菜品分类id',
  `price` decimal(10,2) DEFAULT NULL COMMENT '菜品价格',
  `code` varchar(64) CHARACTER SET utf8mb3 COLLATE utf8mb3_bin NOT NULL COMMENT '商品码',
  `image` varchar(200) CHARACTER SET utf8mb3 COLLATE utf8mb3_bin NOT NULL COMMENT '图片',
  `description` varchar(400) CHARACTER SET utf8mb3 COLLATE utf8mb3_bin DEFAULT NULL COMMENT '描述信息',
  `status` int NOT NULL DEFAULT '1' COMMENT '0 停售 1 起售',
  `sort` int NOT NULL DEFAULT '0' COMMENT '顺序',
  `create_time` datetime NOT NULL COMMENT '创建时间',
  `update_time` datetime NOT NULL COMMENT '更新时间',
  `create_user` bigint NOT NULL COMMENT '创建人',
  `update_user` bigint NOT NULL COMMENT '修改人',
  `is_deleted` int NOT NULL DEFAULT '0' COMMENT '是否删除',
  PRIMARY KEY (`id`) USING BTREE,
  UNIQUE KEY `idx_dish_name` (`name`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb3 COLLATE=utf8mb3_bin COMMENT='菜品管理';
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `dish`
--

LOCK TABLES `dish` WRITE;
/*!40000 ALTER TABLE `dish` DISABLE KEYS */;
INSERT INTO `dish` VALUES (1397849739276890114,'辣子鸡',1397844263642378242,7800.00,'222222222','f966a38e-1280-40be-bb52-5699d13cb3d9.jpg','来自鲜嫩美味的小鸡，值得一尝',1,0,'2023-02-27 09:38:43','2023-02-27 09:38:43',1,1,0),(1397850140982161409,'毛氏红烧肉',1397844263642378242,6800.00,'123412341234','0a3b3288-3446-4420-bbff-f263d0c02d8e.jpg','毛氏红烧肉毛氏红烧肉，确定不来一份？',1,0,'2023-02-27 09:40:19','2023-02-27 09:40:19',1,1,0),(1397850392090947585,'组庵鱼翅',1397844263642378242,4800.00,'123412341234','740c79ce-af29-41b8-b78d-5f49c96e38c4.jpg','组庵鱼翅，看图足以表明好吃程度',1,0,'2023-02-27 09:41:19','2023-02-27 09:41:19',1,1,0),(1397850851245600769,'霸王别姬',1397844263642378242,12800.00,'123412341234','057dd338-e487-4bbc-a74c-0384c44a9ca3.jpg','还有什么比霸王别姬更美味的呢？',1,0,'2023-02-27 09:43:08','2023-02-27 09:43:08',1,1,0),(1397851099502260226,'全家福',1397844263642378242,11800.00,'23412341234','a53a4e6a-3b83-4044-87f9-9d49b30a8fdc.jpg','别光吃肉啦，来份全家福吧，让你长寿又美味',1,0,'2023-02-27 09:44:08','2023-02-27 09:44:08',1,1,0),(1397851370462687234,'邵阳猪血丸子',1397844263642378242,13800.00,'1246812345678','2a50628e-7758-4c51-9fbb-d37c61cdacad.jpg','看，美味不？来嘛来嘛，这才是最爱吖',1,0,'2023-02-27 09:45:12','2023-02-27 09:45:12',1,1,0),(1397851668262465537,'口味蛇',1397844263642378242,16800.00,'1234567812345678','0f4bd884-dc9c-4cf9-b59e-7d5958fec3dd.jpg','爬行界的扛把子，东兴-口味蛇，让你欲罢不能',1,0,'2023-02-27 09:46:23','2023-02-27 09:46:23',1,1,0),(1397853183287013378,'麻辣兔头',1397844303408574465,19800.00,'123456787654321','2a2e9d66-b41d-4645-87bd-95f2cfeed218.jpg','麻辣兔头的详细制作，麻辣鲜香，色泽红润，回味悠长',1,0,'2023-02-27 09:52:24','2023-02-27 09:52:24',1,1,0),(1397853709101740034,'蒜泥白肉',1397844303408574465,9800.00,'1234321234321','d2f61d70-ac85-4529-9b74-6d9a2255c6d7.jpg','多么的有食欲啊',1,0,'2023-02-27 09:54:30','2023-02-27 09:54:30',1,1,0),(1397853890262118402,'鱼香肉丝',1397844303408574465,3800.00,'1234212321234','8dcfda14-5712-4d28-82f7-ae905b3c2308.jpg','鱼香肉丝简直就是我们童年回忆的一道经典菜，上学的时候点个鱼香肉丝盖饭坐在宿舍床上看着肥皂剧，绝了！现在完美复刻一下上学的时候感觉',1,0,'2023-02-27 09:55:13','2023-02-27 09:55:13',1,1,0),(1397854652581064706,'麻辣水煮鱼',1397844303408574465,14800.00,'2345312·345321','1fdbfbf3-1d86-4b29-a3fc-46345852f2f8.jpg','鱼片是买的切好的鱼片，放几个虾，增加味道',1,0,'2023-02-27 09:58:15','2023-02-27 09:58:15',1,1,0),(1397854865672679425,'鱼香炒鸡蛋',1397844303408574465,2000.00,'23456431·23456','0f252364-a561-4e8d-8065-9a6797a6b1d3.jpg','鱼香菜也是川味的特色。里面没有鱼却鱼香味',1,0,'2023-02-27 09:59:06','2023-02-27 09:59:06',1,1,0),(1397860242057375745,'脆皮烧鹅',1397844391040167938,12800.00,'123456786543213456','e476f679-5c15-436b-87fa-8c4e9644bf33.jpeg','“广东烤鸭美而香，却胜烧鹅说古冈（今新会），燕瘦环肥各佳妙，君休偏重便宜坊”，可见烧鹅与烧鸭在粤菜之中已早负盛名。作为广州最普遍和最受欢迎的烧烤肉食，以它的“色泽金红，皮脆肉嫩，味香可口”的特色，在省城各大街小巷的烧卤店随处可见。',1,0,'2023-02-27 10:20:27','2023-02-27 10:20:27',1,1,0),(1397860578738352129,'白切鸡',1397844391040167938,6600.00,'12345678654','9ec6fc2d-50d2-422e-b954-de87dcd04198.jpeg','白切鸡是一道色香味俱全的特色传统名肴，又叫白斩鸡，是粤菜系鸡肴中的一种，始于清代的民间。白切鸡通常选用细骨农家鸡与沙姜、蒜茸等食材，慢火煮浸白切鸡皮爽肉滑，清淡鲜美。著名的泮溪酒家白切鸡，曾获商业部优质产品金鼎奖。湛江白切鸡更是驰名粤港澳。粤菜厨坛中，鸡的菜式有200余款之多，而最为人常食不厌的正是白切鸡，深受食家青睐。',1,0,'2023-02-27 10:21:48','2023-02-27 10:21:48',1,1,0),(1397860792492666881,'烤乳猪',1397844391040167938,38800.00,'213456432123456','2e96a7e3-affb-438e-b7c3-e1430df425c9.jpeg','广式烧乳猪主料是小乳猪，辅料是蒜，调料是五香粉、芝麻酱、八角粉等，本菜品主要通过将食材放入炭火中烧烤而成。烤乳猪是广州最著名的特色菜，并且是“满汉全席”中的主打菜肴之一。烤乳猪也是许多年来广东人祭祖的祭品之一，是家家都少不了的应节之物，用乳猪祭完先人后，亲戚们再聚餐食用。',1,0,'2023-02-27 10:22:39','2023-02-27 10:22:39',1,1,0),(1397860963880316929,'脆皮乳鸽',1397844391040167938,10800.00,'1234563212345','3fabb83a-1c09-4fd9-892b-4ef7457daafa.jpeg','“脆皮乳鸽”是广东菜中的一道传统名菜，属于粤菜系，具有皮脆肉嫩、色泽红亮、鲜香味美的特点，常吃可使身体强健，清肺顺气。随着菜品制作工艺的不断发展，逐渐形成了熟炸法、生炸法和烤制法三种制作方法。无论那种制作方法，都是在鸽子经过一系列的加工，挂脆皮水后再加工而成，正宗的“脆皮乳鸽皮脆肉嫩、色泽红亮、鲜香味美、香气馥郁。这三种方法的制作过程都不算复杂，但想达到理想的效果并不容易。',1,0,'2023-02-27 10:23:19','2023-02-27 10:23:19',1,1,0),(1397861683434139649,'清蒸河鲜海鲜',1397844391040167938,38800.00,'1234567876543213456','1405081e-f545-42e1-86a2-f7559ae2e276.jpeg','新鲜的海鲜，清蒸是最好的处理方式。鲜，体会为什么叫海鲜。清蒸是广州最经典的烹饪手法，过去岭南地区由于峻山大岭阻隔，交通不便，经济发展起步慢，自家打的鱼放在锅里煮了就吃，没有太多的讲究，但却发现这清淡的煮法能使鱼的鲜甜跃然舌尖。',1,0,'2023-02-27 10:26:11','2023-02-27 10:26:11',1,1,0),(1397862198033297410,'老火靓汤',1397844391040167938,49800.00,'123456786532455','583df4b7-a159-4cfc-9543-4f666120b25f.jpeg','老火靓汤又称广府汤，是广府人传承数千年的食补养生秘方，慢火煲煮的中华老火靓汤，火候足，时间长，既取药补之效，又取入口之甘甜。 广府老火汤种类繁多，可以用各种汤料和烹调方法，烹制出各种不同口味、不同功效的汤来。',1,0,'2023-02-27 10:28:14','2023-02-27 10:28:14',1,1,0),(1397862477831122945,'上汤焗龙虾',1397844391040167938,108800.00,'1234567865432','5b8d2da3-3744-4bb3-acdc-329056b8259d.jpeg','上汤焗龙虾是一道色香味俱全的传统名菜，属于粤菜系。此菜以龙虾为主料，配以高汤制成的一道海鲜美食。本品肉质洁白细嫩，味道鲜美，蛋白质含量高，脂肪含量低，营养丰富。是色香味俱全的传统名菜。',1,0,'2023-02-27 10:29:20','2023-02-27 10:29:20',1,1,0),(1413342036832100354,'北冰洋',1413341197421846529,500.00,'','c99e0aab-3cb7-4eaa-80fd-f47d4ffea694.png','',1,0,'2023-02-09 11:39:35','2023-02-09 15:12:18',1,1,0),(1413384757047271425,'王老吉',1413341197421846529,500.00,'','00874a5e-0df2-446b-8f69-a30eb7d88ee8.png','',1,0,'2023-02-09 14:29:20','2023-02-12 09:09:16',1,1,0),(1413385247889891330,'米饭',1413384954989060097,200.00,'','ee04a05a-1230-46b6-8ad5-1a95b140fff3.png','',1,0,'2023-02-09 14:31:17','2023-02-11 16:35:26',1,1,0);
/*!40000 ALTER TABLE `dish` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `dish_flavor`
--

DROP TABLE IF EXISTS `dish_flavor`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `dish_flavor` (
  `id` bigint NOT NULL COMMENT '主键',
  `dish_id` bigint NOT NULL COMMENT '菜品',
  `name` varchar(64) CHARACTER SET utf8mb3 COLLATE utf8mb3_bin NOT NULL COMMENT '口味名称',
  `value` varchar(500) CHARACTER SET utf8mb3 COLLATE utf8mb3_bin DEFAULT NULL COMMENT '口味数据list',
  `create_time` datetime NOT NULL COMMENT '创建时间',
  `update_time` datetime NOT NULL COMMENT '更新时间',
  `create_user` bigint NOT NULL COMMENT '创建人',
  `update_user` bigint NOT NULL COMMENT '修改人',
  `is_deleted` int NOT NULL DEFAULT '0' COMMENT '是否删除',
  PRIMARY KEY (`id`) USING BTREE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb3 COLLATE=utf8mb3_bin COMMENT='菜品口味关系表';
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `dish_flavor`
--

LOCK TABLES `dish_flavor` WRITE;
/*!40000 ALTER TABLE `dish_flavor` DISABLE KEYS */;
INSERT INTO `dish_flavor` VALUES (1397849417888346113,1397849417854791681,'辣度','[\"不辣\",\"微辣\",\"中辣\",\"重辣\"]','2023-02-27 09:37:27','2023-02-27 09:37:27',1,1,0),(1397849739297861633,1397849739276890114,'忌口','[\"不要葱\",\"不要蒜\",\"不要香菜\",\"不要辣\"]','2023-02-27 09:38:43','2023-02-27 09:38:43',1,1,0),(1397849739323027458,1397849739276890114,'辣度','[\"不辣\",\"微辣\",\"中辣\",\"重辣\"]','2023-02-27 09:38:43','2023-02-27 09:38:43',1,1,0),(1397849936421761025,1397849936404983809,'忌口','[\"不要葱\",\"不要蒜\",\"不要香菜\",\"不要辣\"]','2023-02-27 09:39:30','2023-02-27 09:39:30',1,1,0),(1397849936438538241,1397849936404983809,'辣度','[\"不辣\",\"微辣\",\"中辣\",\"重辣\"]','2023-02-27 09:39:30','2023-02-27 09:39:30',1,1,0),(1397850141015715841,1397850140982161409,'忌口','[\"不要葱\",\"不要蒜\",\"不要香菜\",\"不要辣\"]','2023-02-27 09:40:19','2023-02-27 09:40:19',1,1,0),(1397850141040881665,1397850140982161409,'辣度','[\"不辣\",\"微辣\",\"中辣\",\"重辣\"]','2023-02-27 09:40:19','2023-02-27 09:40:19',1,1,0),(1397850392120307713,1397850392090947585,'辣度','[\"不辣\",\"微辣\",\"中辣\",\"重辣\"]','2023-02-27 09:41:19','2023-02-27 09:41:19',1,1,0),(1397850392137084929,1397850392090947585,'辣度','[\"不辣\",\"微辣\",\"中辣\",\"重辣\"]','2023-02-27 09:41:19','2023-02-27 09:41:19',1,1,0),(1397850630734262274,1397850630700707841,'忌口','[\"不要葱\",\"不要蒜\",\"不要香菜\",\"不要辣\"]','2023-02-27 09:42:16','2023-02-27 09:42:16',1,1,0),(1397850630755233794,1397850630700707841,'辣度','[\"微辣\",\"中辣\",\"重辣\"]','2023-02-27 09:42:16','2023-02-27 09:42:16',1,1,0),(1397850851274960898,1397850851245600769,'忌口','[\"不要蒜\",\"不要香菜\",\"不要辣\"]','2023-02-27 09:43:08','2023-02-27 09:43:08',1,1,0),(1397850851283349505,1397850851245600769,'辣度','[\"不辣\",\"微辣\",\"中辣\",\"重辣\"]','2023-02-27 09:43:08','2023-02-27 09:43:08',1,1,0),(1397851099523231745,1397851099502260226,'忌口','[\"不要葱\",\"不要蒜\",\"不要香菜\",\"不要辣\"]','2023-02-27 09:44:08','2023-02-27 09:44:08',1,1,0),(1397851099527426050,1397851099502260226,'辣度','[\"不辣\",\"微辣\",\"中辣\"]','2023-02-27 09:44:08','2023-02-27 09:44:08',1,1,0),(1397851370483658754,1397851370462687234,'温度','[\"热饮\",\"常温\",\"去冰\",\"少冰\",\"多冰\"]','2023-02-27 09:45:12','2023-02-27 09:45:12',1,1,0),(1397851370483658755,1397851370462687234,'忌口','[\"不要葱\",\"不要蒜\",\"不要香菜\",\"不要辣\"]','2023-02-27 09:45:12','2023-02-27 09:45:12',1,1,0),(1397851370483658756,1397851370462687234,'辣度','[\"不辣\",\"微辣\",\"中辣\",\"重辣\"]','2023-02-27 09:45:12','2023-02-27 09:45:12',1,1,0),(1397851668283437058,1397851668262465537,'温度','[\"热饮\",\"常温\",\"去冰\",\"少冰\",\"多冰\"]','2023-02-27 09:46:23','2023-02-27 09:46:23',1,1,0),(1397852391180120065,1397852391150759938,'忌口','[\"不要葱\",\"不要香菜\",\"不要辣\"]','2023-02-27 09:49:16','2023-02-27 09:49:16',1,1,0),(1397852391196897281,1397852391150759938,'辣度','[\"不辣\",\"微辣\",\"重辣\"]','2023-02-27 09:49:16','2023-02-27 09:49:16',1,1,0),(1397853183307984898,1397853183287013378,'辣度','[\"不辣\",\"微辣\",\"中辣\",\"重辣\"]','2023-02-27 09:52:24','2023-02-27 09:52:24',1,1,0),(1397853423486414850,1397853423461249026,'辣度','[\"不辣\",\"微辣\",\"中辣\",\"重辣\"]','2023-02-27 09:53:22','2023-02-27 09:53:22',1,1,0),(1397853709126905857,1397853709101740034,'忌口','[\"不要葱\",\"不要蒜\",\"不要香菜\",\"不要辣\"]','2023-02-27 09:54:30','2023-02-27 09:54:30',1,1,0),(1397853890283089922,1397853890262118402,'辣度','[\"不辣\",\"微辣\",\"中辣\",\"重辣\"]','2023-02-27 09:55:13','2023-02-27 09:55:13',1,1,0),(1397854133632413697,1397854133603053569,'温度','[\"热饮\",\"常温\",\"去冰\",\"少冰\",\"多冰\"]','2023-02-27 09:56:11','2023-02-27 09:56:11',1,1,0),(1397854652623007745,1397854652581064706,'忌口','[\"不要葱\",\"不要蒜\",\"不要香菜\",\"不要辣\"]','2023-02-27 09:58:15','2023-02-27 09:58:15',1,1,0),(1397854652635590658,1397854652581064706,'辣度','[\"不辣\",\"微辣\",\"中辣\",\"重辣\"]','2023-02-27 09:58:15','2023-02-27 09:58:15',1,1,0),(1397854865735593986,1397854865672679425,'辣度','[\"不辣\",\"微辣\",\"中辣\",\"重辣\"]','2023-02-27 09:59:06','2023-02-27 09:59:06',1,1,0),(1397855742303186946,1397855742273826817,'辣度','[\"不辣\",\"微辣\",\"中辣\",\"重辣\"]','2023-02-27 10:02:35','2023-02-27 10:02:35',1,1,0),(1397855906497605633,1397855906468245506,'忌口','[\"不要葱\",\"不要蒜\",\"不要香菜\",\"不要辣\"]','2023-02-27 10:03:14','2023-02-27 10:03:14',1,1,0),(1397856190573621250,1397856190540066818,'辣度','[\"不辣\",\"微辣\",\"中辣\",\"重辣\"]','2023-02-27 10:04:21','2023-02-27 10:04:21',1,1,0),(1397859056709316609,1397859056684150785,'辣度','[\"不辣\",\"微辣\",\"中辣\",\"重辣\"]','2023-02-27 10:15:45','2023-02-27 10:15:45',1,1,0),(1397859277837217794,1397859277812051969,'辣度','[\"不辣\",\"微辣\",\"中辣\",\"重辣\"]','2023-02-27 10:16:37','2023-02-27 10:16:37',1,1,0),(1397859487502086146,1397859487476920321,'辣度','[\"不辣\",\"微辣\",\"中辣\",\"重辣\"]','2023-02-27 10:17:27','2023-02-27 10:17:27',1,1,0),(1397859757061615618,1397859757036449794,'甜味','[\"无糖\",\"少糖\",\"半躺\",\"多糖\",\"全糖\"]','2023-02-27 10:18:32','2023-02-27 10:18:32',1,1,0),(1397860242086735874,1397860242057375745,'辣度','[\"不辣\",\"微辣\",\"中辣\",\"重辣\"]','2023-02-27 10:20:27','2023-02-27 10:20:27',1,1,0),(1397860963918065665,1397860963880316929,'辣度','[\"不辣\",\"微辣\",\"中辣\",\"重辣\"]','2023-02-27 10:23:19','2023-02-27 10:23:19',1,1,0),(1397861135754506242,1397861135733534722,'甜味','[\"无糖\",\"少糖\",\"半躺\",\"多糖\",\"全糖\"]','2023-02-27 10:24:00','2023-02-27 10:24:00',1,1,0),(1397861370035744769,1397861370010578945,'辣度','[\"不辣\",\"微辣\",\"中辣\",\"重辣\"]','2023-02-27 10:24:56','2023-02-27 10:24:56',1,1,0),(1397861683459305474,1397861683434139649,'忌口','[\"不要葱\",\"不要蒜\",\"不要香菜\",\"不要辣\"]','2023-02-27 10:26:11','2023-02-27 10:26:11',1,1,0),(1397861898467717121,1397861898438356993,'忌口','[\"不要葱\",\"不要蒜\",\"不要香菜\",\"不要辣\"]','2023-02-27 10:27:02','2023-02-27 10:27:02',1,1,0),(1397862198054268929,1397862198033297410,'忌口','[\"不要葱\",\"不要蒜\",\"不要香菜\",\"不要辣\"]','2023-02-27 10:28:14','2023-02-27 10:28:14',1,1,0),(1397862477835317250,1397862477831122945,'辣度','[\"不辣\",\"微辣\",\"中辣\"]','2023-02-27 10:29:20','2023-02-27 10:29:20',1,1,0),(1398089545865015297,1398089545676271617,'温度','[\"热饮\",\"常温\",\"去冰\",\"少冰\",\"多冰\"]','2023-02-28 01:31:38','2023-02-28 01:31:38',1,1,0),(1398089782323097601,1398089782285348866,'辣度','[\"不辣\",\"微辣\",\"中辣\",\"重辣\"]','2023-02-28 01:32:34','2023-02-28 01:32:34',1,1,0),(1398090003262255106,1398090003228700673,'忌口','[\"不要葱\",\"不要蒜\",\"不要香菜\",\"不要辣\"]','2023-02-28 01:33:27','2023-02-28 01:33:27',1,1,0),(1398090264554811394,1398090264517062657,'忌口','[\"不要葱\",\"不要蒜\",\"不要香菜\",\"不要辣\"]','2023-02-28 01:34:29','2023-02-28 01:34:29',1,1,0),(1398090455399837698,1398090455324340225,'辣度','[\"不辣\",\"微辣\",\"中辣\",\"重辣\"]','2023-02-28 01:35:14','2023-02-28 01:35:14',1,1,0),(1398090685449023490,1398090685419663362,'温度','[\"热饮\",\"常温\",\"去冰\",\"少冰\",\"多冰\"]','2023-02-28 01:36:09','2023-02-28 01:36:09',1,1,0),(1398090825358422017,1398090825329061889,'忌口','[\"不要葱\",\"不要蒜\",\"不要香菜\",\"不要辣\"]','2023-02-28 01:36:43','2023-02-28 01:36:43',1,1,0),(1398091007051476993,1398091007017922561,'辣度','[\"不辣\",\"微辣\",\"中辣\",\"重辣\"]','2023-02-28 01:37:26','2023-02-28 01:37:26',1,1,0),(1398091296164851713,1398091296131297281,'辣度','[\"不辣\",\"微辣\",\"中辣\",\"重辣\"]','2023-02-28 01:38:35','2023-02-28 01:38:35',1,1,0),(1398091546531246081,1398091546480914433,'忌口','[\"不要葱\",\"不要蒜\",\"不要香菜\",\"不要辣\"]','2023-02-28 01:39:35','2023-02-28 01:39:35',1,1,0),(1398091729809747969,1398091729788776450,'辣度','[\"不辣\",\"微辣\",\"中辣\",\"重辣\"]','2023-02-28 01:40:18','2023-02-28 01:40:18',1,1,0),(1398091889499484161,1398091889449152513,'辣度','[\"不辣\",\"微辣\",\"中辣\",\"重辣\"]','2023-02-28 01:40:56','2023-02-28 01:40:56',1,1,0),(1398092095179763713,1398092095142014978,'辣度','[\"不辣\",\"微辣\",\"中辣\",\"重辣\"]','2023-02-28 01:41:45','2023-02-28 01:41:45',1,1,0),(1398092283877306370,1398092283847946241,'辣度','[\"不辣\",\"微辣\",\"中辣\",\"重辣\"]','2023-02-28 01:42:30','2023-02-28 01:42:30',1,1,0),(1398094018939236354,1398094018893099009,'辣度','[\"不辣\",\"微辣\",\"中辣\",\"重辣\"]','2023-02-28 01:49:24','2023-02-28 01:49:24',1,1,0),(1398094391494094850,1398094391456346113,'辣度','[\"不辣\",\"微辣\",\"中辣\",\"重辣\"]','2023-02-28 01:50:53','2023-02-28 01:50:53',1,1,0),(1399574026165727233,1399305325713600514,'辣度','[\"不辣\",\"微辣\",\"中辣\",\"重辣\"]','2023-02-01 03:50:25','2023-02-01 03:50:25',1399309715396669441,1399309715396669441,0),(1413389540592263169,1413384757047271425,'温度','[\"常温\",\"冷藏\"]','2023-02-12 09:09:16','2023-02-12 09:09:16',1,1,0),(1413389684020682754,1413342036832100354,'温度','[\"常温\",\"冷藏\"]','2023-02-09 15:12:18','2023-02-09 15:12:18',1,1,0);
/*!40000 ALTER TABLE `dish_flavor` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `employee`
--

DROP TABLE IF EXISTS `employee`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `employee` (
  `id` bigint NOT NULL COMMENT '主键',
  `name` varchar(32) CHARACTER SET utf8mb3 COLLATE utf8mb3_bin NOT NULL COMMENT '姓名',
  `username` varchar(32) CHARACTER SET utf8mb3 COLLATE utf8mb3_bin NOT NULL COMMENT '用户名',
  `password` varchar(64) CHARACTER SET utf8mb3 COLLATE utf8mb3_bin NOT NULL COMMENT '密码',
  `phone` varchar(11) CHARACTER SET utf8mb3 COLLATE utf8mb3_bin NOT NULL COMMENT '手机号',
  `sex` varchar(2) CHARACTER SET utf8mb3 COLLATE utf8mb3_bin NOT NULL COMMENT '性别',
  `id_number` varchar(18) CHARACTER SET utf8mb3 COLLATE utf8mb3_bin NOT NULL COMMENT '身份证号',
  `status` int NOT NULL DEFAULT '1' COMMENT '状态 0:禁用，1:正常',
  `create_time` datetime NOT NULL COMMENT '创建时间',
  `update_time` datetime NOT NULL COMMENT '更新时间',
  `create_user` bigint NOT NULL COMMENT '创建人',
  `update_user` bigint NOT NULL COMMENT '修改人',
  PRIMARY KEY (`id`) USING BTREE,
  UNIQUE KEY `idx_username` (`username`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb3 COLLATE=utf8mb3_bin COMMENT='员工信息';
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `employee`
--

LOCK TABLES `employee` WRITE;
/*!40000 ALTER TABLE `employee` DISABLE KEYS */;
INSERT INTO `employee` VALUES (1,'黑马','admin','e10adc3949ba59abbe56e057f20f883e','13812312312','1','110101199001010047',1,'2023-02-11 17:20:07','2023-02-10 02:24:09',1,1);
/*!40000 ALTER TABLE `employee` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `order_detail`
--

DROP TABLE IF EXISTS `order_detail`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `order_detail` (
  `id` bigint NOT NULL COMMENT '主键',
  `name` varchar(50) CHARACTER SET utf8mb3 COLLATE utf8mb3_bin DEFAULT NULL COMMENT '名字',
  `image` varchar(100) CHARACTER SET utf8mb3 COLLATE utf8mb3_bin DEFAULT NULL COMMENT '图片',
  `order_id` bigint NOT NULL COMMENT '订单id',
  `dish_id` bigint DEFAULT NULL COMMENT '菜品id',
  `setmeal_id` bigint DEFAULT NULL COMMENT '套餐id',
  `dish_flavor` varchar(50) CHARACTER SET utf8mb3 COLLATE utf8mb3_bin DEFAULT NULL COMMENT '口味',
  `number` int NOT NULL DEFAULT '1' COMMENT '数量',
  `amount` decimal(10,2) NOT NULL COMMENT '金额',
  PRIMARY KEY (`id`) USING BTREE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb3 COLLATE=utf8mb3_bin COMMENT='订单明细表';
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `order_detail`
--

LOCK TABLES `order_detail` WRITE;
/*!40000 ALTER TABLE `order_detail` DISABLE KEYS */;
INSERT INTO `order_detail` VALUES (1637724520949256194,'全家福','a53a4e6a-3b83-4044-87f9-9d49b30a8fdc.jpg',1637724520886341634,1397851099502260226,NULL,'不要香菜,不辣',1,118.00),(1637724520966033410,'米饭','ee04a05a-1230-46b6-8ad5-1a95b140fff3.png',1637724520886341634,1413385247889891330,NULL,NULL,1,2.00),(1637725486817775619,'儿童套餐A计划','61d20592-b37f-4d72-a864-12ad5bb8f3bb.jpg',1637725486817775618,NULL,1415580119015145474,NULL,1,40.00);
/*!40000 ALTER TABLE `order_detail` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `orders`
--

DROP TABLE IF EXISTS `orders`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `orders` (
  `id` bigint NOT NULL COMMENT '主键',
  `number` varchar(50) CHARACTER SET utf8mb3 COLLATE utf8mb3_bin DEFAULT NULL COMMENT '订单号',
  `status` int NOT NULL DEFAULT '1' COMMENT '订单状态 1待付款，2待派送，3已派送，4已完成，5已取消',
  `user_id` bigint NOT NULL COMMENT '下单用户',
  `address_book_id` bigint NOT NULL COMMENT '地址id',
  `order_time` datetime NOT NULL COMMENT '下单时间',
  `checkout_time` datetime NOT NULL COMMENT '结账时间',
  `pay_method` int NOT NULL DEFAULT '1' COMMENT '支付方式 1微信,2支付宝',
  `amount` decimal(10,2) NOT NULL COMMENT '实收金额',
  `remark` varchar(100) CHARACTER SET utf8mb3 COLLATE utf8mb3_bin DEFAULT NULL COMMENT '备注',
  `phone` varchar(255) CHARACTER SET utf8mb3 COLLATE utf8mb3_bin DEFAULT NULL,
  `address` varchar(255) CHARACTER SET utf8mb3 COLLATE utf8mb3_bin DEFAULT NULL,
  `user_name` varchar(255) CHARACTER SET utf8mb3 COLLATE utf8mb3_bin DEFAULT NULL,
  `consignee` varchar(255) CHARACTER SET utf8mb3 COLLATE utf8mb3_bin DEFAULT NULL,
  PRIMARY KEY (`id`) USING BTREE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb3 COLLATE=utf8mb3_bin COMMENT='订单表';
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `orders`
--

LOCK TABLES `orders` WRITE;
/*!40000 ALTER TABLE `orders` DISABLE KEYS */;
INSERT INTO `orders` VALUES (1637724520886341634,'1637724520852787201',3,1635571534550573058,1417414526093082626,'2023-03-12 15:55:28','2023-03-12 15:55:28',1,120.00,'','13812345678','昌平区金燕龙办公楼',NULL,'大明'),(1637725486817775618,'1637725486817775617',4,1635571534550573058,1417414526093082626,'2023-03-10 15:59:18','2023-03-10 15:59:18',1,40.00,'','13812345678','昌平区金燕龙办公楼',NULL,'大明');
/*!40000 ALTER TABLE `orders` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `setmeal`
--

DROP TABLE IF EXISTS `setmeal`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `setmeal` (
  `id` bigint NOT NULL COMMENT '主键',
  `category_id` bigint NOT NULL COMMENT '菜品分类id',
  `name` varchar(64) CHARACTER SET utf8mb3 COLLATE utf8mb3_bin NOT NULL COMMENT '套餐名称',
  `price` decimal(10,2) NOT NULL COMMENT '套餐价格',
  `status` int DEFAULT NULL COMMENT '状态 0:停用 1:启用',
  `code` varchar(32) CHARACTER SET utf8mb3 COLLATE utf8mb3_bin DEFAULT NULL COMMENT '编码',
  `description` varchar(512) CHARACTER SET utf8mb3 COLLATE utf8mb3_bin DEFAULT NULL COMMENT '描述信息',
  `image` varchar(255) CHARACTER SET utf8mb3 COLLATE utf8mb3_bin DEFAULT NULL COMMENT '图片',
  `create_time` datetime NOT NULL COMMENT '创建时间',
  `update_time` datetime NOT NULL COMMENT '更新时间',
  `create_user` bigint NOT NULL COMMENT '创建人',
  `update_user` bigint NOT NULL COMMENT '修改人',
  `is_deleted` int NOT NULL DEFAULT '0' COMMENT '是否删除',
  PRIMARY KEY (`id`) USING BTREE,
  UNIQUE KEY `idx_setmeal_name` (`name`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb3 COLLATE=utf8mb3_bin COMMENT='套餐';
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `setmeal`
--

LOCK TABLES `setmeal` WRITE;
/*!40000 ALTER TABLE `setmeal` DISABLE KEYS */;
INSERT INTO `setmeal` VALUES (1415580119015145474,1413386191767674881,'儿童套餐A计划',4000.00,1,'','','61d20592-b37f-4d72-a864-12ad5bb8f3bb.jpg','2023-02-15 15:52:55','2023-02-15 15:52:55',1415576781934608386,1415576781934608386,0);
/*!40000 ALTER TABLE `setmeal` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `setmeal_dish`
--

DROP TABLE IF EXISTS `setmeal_dish`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `setmeal_dish` (
  `id` bigint NOT NULL COMMENT '主键',
  `setmeal_id` varchar(32) CHARACTER SET utf8mb3 COLLATE utf8mb3_bin NOT NULL COMMENT '套餐id ',
  `dish_id` varchar(32) CHARACTER SET utf8mb3 COLLATE utf8mb3_bin NOT NULL COMMENT '菜品id',
  `name` varchar(32) CHARACTER SET utf8mb3 COLLATE utf8mb3_bin DEFAULT NULL COMMENT '菜品名称 （冗余字段）',
  `price` decimal(10,2) DEFAULT NULL COMMENT '菜品原价（冗余字段）',
  `copies` int NOT NULL COMMENT '份数',
  `sort` int NOT NULL DEFAULT '0' COMMENT '排序',
  `create_time` datetime NOT NULL COMMENT '创建时间',
  `update_time` datetime NOT NULL COMMENT '更新时间',
  `create_user` bigint NOT NULL COMMENT '创建人',
  `update_user` bigint NOT NULL COMMENT '修改人',
  `is_deleted` int NOT NULL DEFAULT '0' COMMENT '是否删除',
  PRIMARY KEY (`id`) USING BTREE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb3 COLLATE=utf8mb3_bin COMMENT='套餐菜品关系';
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `setmeal_dish`
--

LOCK TABLES `setmeal_dish` WRITE;
/*!40000 ALTER TABLE `setmeal_dish` DISABLE KEYS */;
INSERT INTO `setmeal_dish` VALUES (1415580119052894209,'1415580119015145474','1397862198033297410','老火靓汤',49800.00,1,0,'2023-02-15 15:52:55','2023-02-15 15:52:55',1415576781934608386,1415576781934608386,0),(1415580119061282817,'1415580119015145474','1413342036832100354','北冰洋',500.00,1,0,'2023-02-15 15:52:55','2023-02-15 15:52:55',1415576781934608386,1415576781934608386,0),(1415580119069671426,'1415580119015145474','1413385247889891330','米饭',200.00,1,0,'2023-02-15 15:52:55','2023-02-15 15:52:55',1415576781934608386,1415576781934608386,0);
/*!40000 ALTER TABLE `setmeal_dish` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `shopping_cart`
--

DROP TABLE IF EXISTS `shopping_cart`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `shopping_cart` (
  `id` bigint NOT NULL COMMENT '主键',
  `name` varchar(50) CHARACTER SET utf8mb3 COLLATE utf8mb3_bin DEFAULT NULL COMMENT '名称',
  `image` varchar(100) CHARACTER SET utf8mb3 COLLATE utf8mb3_bin DEFAULT NULL COMMENT '图片',
  `user_id` bigint NOT NULL COMMENT '主键',
  `dish_id` bigint DEFAULT NULL COMMENT '菜品id',
  `setmeal_id` bigint DEFAULT NULL COMMENT '套餐id',
  `dish_flavor` varchar(50) CHARACTER SET utf8mb3 COLLATE utf8mb3_bin DEFAULT NULL COMMENT '口味',
  `number` int NOT NULL DEFAULT '1' COMMENT '数量',
  `amount` decimal(10,2) NOT NULL COMMENT '金额',
  `create_time` datetime DEFAULT NULL COMMENT '创建时间',
  PRIMARY KEY (`id`) USING BTREE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb3 COLLATE=utf8mb3_bin COMMENT='购物车';
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `shopping_cart`
--

LOCK TABLES `shopping_cart` WRITE;
/*!40000 ALTER TABLE `shopping_cart` DISABLE KEYS */;
/*!40000 ALTER TABLE `shopping_cart` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `user`
--

DROP TABLE IF EXISTS `user`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `user` (
  `id` bigint NOT NULL COMMENT '主键',
  `name` varchar(50) CHARACTER SET utf8mb3 COLLATE utf8mb3_bin DEFAULT NULL COMMENT '姓名',
  `phone` varchar(100) CHARACTER SET utf8mb3 COLLATE utf8mb3_bin NOT NULL COMMENT '手机号',
  `sex` varchar(2) CHARACTER SET utf8mb3 COLLATE utf8mb3_bin DEFAULT NULL COMMENT '性别',
  `id_number` varchar(18) CHARACTER SET utf8mb3 COLLATE utf8mb3_bin DEFAULT NULL COMMENT '身份证号',
  `avatar` varchar(500) CHARACTER SET utf8mb3 COLLATE utf8mb3_bin DEFAULT NULL COMMENT '头像',
  `status` int DEFAULT '0' COMMENT '状态 0:禁用，1:正常',
  PRIMARY KEY (`id`) USING BTREE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb3 COLLATE=utf8mb3_bin COMMENT='用户信息';
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `user`
--

LOCK TABLES `user` WRITE;
/*!40000 ALTER TABLE `user` DISABLE KEYS */;
/*!40000 ALTER TABLE `user` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Dumping routines for database 'db_reggie'
--

--
-- Current Database: `employee_management`
--

CREATE DATABASE /*!32312 IF NOT EXISTS*/ `employee_management` /*!40100 DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci */ /*!80016 DEFAULT ENCRYPTION='N' */;

USE `employee_management`;

--
-- Table structure for table `user`
--

DROP TABLE IF EXISTS `user`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `user` (
  `id` bigint NOT NULL AUTO_INCREMENT COMMENT '用户ID',
  `name` varchar(30) NOT NULL COMMENT '用户姓名',
  `del_flag` char(1) DEFAULT '0' COMMENT '删除标志（0代表存在 1代表删除）',
  `remark` varchar(500) DEFAULT NULL COMMENT '备注',
  `avatar` varchar(100) DEFAULT '' COMMENT '头像地址',
  `sex` varchar(30) DEFAULT '0' COMMENT '用户性别（0未知 1男 2女）',
  `update_by` varchar(64) DEFAULT '' COMMENT '更新者',
  `update_time` datetime DEFAULT NULL COMMENT '更新时间',
  `login_ip` varchar(128) DEFAULT '' COMMENT '最后登录IP',
  `login_date` datetime DEFAULT NULL COMMENT '最后登录时间',
  `pwd_update_date` datetime DEFAULT NULL COMMENT '密码更新时间',
  `create_by` varchar(64) DEFAULT '' COMMENT '创建者',
  `create_time` datetime DEFAULT NULL COMMENT '创建时间',
  `nickname` varchar(30) NOT NULL COMMENT '用户昵称',
  `type` varchar(2) DEFAULT '00' COMMENT '用户类型（00普通用户 01管理员）',
  `email` varchar(50) DEFAULT '' COMMENT '用户邮箱',
  `phone` varchar(11) DEFAULT '' COMMENT '手机号码',
  `password` varchar(100) DEFAULT '' COMMENT '密码',
  `status` char(1) DEFAULT '0' COMMENT '帐号状态（0正常 1停用）',
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci COMMENT='用户表';
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `user`
--

LOCK TABLES `user` WRITE;
/*!40000 ALTER TABLE `user` DISABLE KEYS */;
/*!40000 ALTER TABLE `user` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Dumping routines for database 'employee_management'
--
/*!50003 DROP PROCEDURE IF EXISTS `batch_insert_user` */;
/*!50003 SET @saved_cs_client      = @@character_set_client */ ;
/*!50003 SET @saved_cs_results     = @@character_set_results */ ;
/*!50003 SET @saved_col_connection = @@collation_connection */ ;
/*!50003 SET character_set_client  = gbk */ ;
/*!50003 SET character_set_results = gbk */ ;
/*!50003 SET collation_connection  = gbk_chinese_ci */ ;
/*!50003 SET @saved_sql_mode       = @@sql_mode */ ;
/*!50003 SET sql_mode              = 'ONLY_FULL_GROUP_BY,STRICT_TRANS_TABLES,NO_ZERO_IN_DATE,NO_ZERO_DATE,ERROR_FOR_DIVISION_BY_ZERO,NO_ENGINE_SUBSTITUTION' */ ;
DELIMITER ;;
CREATE DEFINER=`root`@`localhost` PROCEDURE `batch_insert_user`(IN insert_count INT)
BEGIN
    DECLARE i INT DEFAULT 1;
    START TRANSACTION;
    WHILE i <= insert_count DO
        INSERT INTO `user` (
            `id`, `name`, `del_flag`, `remark`, `avatar`, `sex`, 
            `update_by`, `update_time`, `login_ip`, `login_date`, `pwd_update_date`,
            `create_by`, `create_time`, `nickname`, `type`, `email`, `phone`, 
            `password`, `status`
        ) VALUES (
            i,
            CONCAT('�û�', i),
            '0',
            CONCAT('�������ݵ�', i, '��'),
            '',
            IF(i % 2 = 1, '��', 'Ů'),
            '����Ա',
            NOW(),
            CONCAT('192.168.1.', i % 255),
            DATE_SUB(NOW(), INTERVAL FLOOR(RAND() * 30) DAY),
            DATE_SUB(NOW(), INTERVAL FLOOR(RAND() * 90) DAY),
            '����Ա',
            DATE_SUB(NOW(), INTERVAL FLOOR(RAND() * 365) DAY),
            CONCAT('user', i),
            IF(i <= 2, '01', '00'),
            CONCAT('user', i, '@example.com'),
            CONCAT('138', LPAD(i, 8, '0')),
            CONCAT('pwd', i),
            '0'
        );
        SET i = i + 1;
        IF i % 1000 = 0 THEN
            COMMIT;
            START TRANSACTION;
        END IF;
    END WHILE;
    COMMIT;
END ;;
DELIMITER ;
/*!50003 SET sql_mode              = @saved_sql_mode */ ;
/*!50003 SET character_set_client  = @saved_cs_client */ ;
/*!50003 SET character_set_results = @saved_cs_results */ ;
/*!50003 SET collation_connection  = @saved_col_connection */ ;

--
-- Current Database: `food_delivery`
--

CREATE DATABASE /*!32312 IF NOT EXISTS*/ `food_delivery` /*!40100 DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci */ /*!80016 DEFAULT ENCRYPTION='N' */;

USE `food_delivery`;

--
-- Table structure for table `admin`
--

DROP TABLE IF EXISTS `admin`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `admin` (
  `id` bigint NOT NULL AUTO_INCREMENT COMMENT '主键',
  `username` varchar(50) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL COMMENT '用户名',
  `password` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL COMMENT '密码（BCrypt加密）',
  `name` varchar(50) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL COMMENT '姓名',
  `phone` varchar(20) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT NULL COMMENT '手机号',
  `email` varchar(100) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT NULL COMMENT '邮箱',
  `role` tinyint NOT NULL DEFAULT '2' COMMENT '角色（1-平台管理员，2-商家管理员）',
  `store_id` bigint DEFAULT NULL COMMENT '关联店铺ID（商家管理员必填）',
  `status` tinyint DEFAULT '1' COMMENT '状态（0-禁用，1-正常）',
  `created_at` datetime DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `updated_at` datetime DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_username` (`username`),
  UNIQUE KEY `uk_employee_username_store` (`username`,`store_id`),
  KEY `idx_role` (`role`),
  KEY `idx_store_id` (`store_id`),
  KEY `idx_status` (`status`),
  CONSTRAINT `fk_employee_store` FOREIGN KEY (`store_id`) REFERENCES `store` (`id`) ON DELETE SET NULL ON UPDATE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=2029616225982582787 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='员工表（商家管理员和平台管理员）';
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `admin`
--

LOCK TABLES `admin` WRITE;
/*!40000 ALTER TABLE `admin` DISABLE KEYS */;
INSERT INTO `admin` VALUES (1,'admin','$2a$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcfl7p92ldGxad68LJZdL17lhWy','系统管理员','13800138000','admin@takeout.com',1,NULL,1,'2026-02-13 00:55:47','2026-03-21 06:55:35'),(2,'shop_admin1','$2a$10$YGOQxcXKyrkkGqPUhNgX4uhpk/Pk7xZpjL2kEjI9rT3k8ojc0reFq','肯德基管理员','13800138001','admin1@kfc.com',2,1,1,'2026-02-13 00:55:47','2026-03-21 06:55:35'),(3,'shop_admin2','$2a$10$aRFCS7oGzpmk/ftuelbJQuBnPsUhyNTesR9hIBl/O74Nyz8nYMWuK','麦当劳管理员','13800138002','admin2@mcdonalds.com',2,2,1,'2026-02-13 00:55:47','2026-03-21 06:55:35'),(4,'shop_admin3','$2a$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi','星巴克管理员','13800138003','admin3@starbucks.com',2,3,1,'2026-02-13 00:55:47','2026-03-21 06:55:35'),(5,'shop_admin4','$2a$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi','必胜客管理员','13800138004','admin4@pizzahut.com',2,4,1,'2026-02-13 00:55:47','2026-03-21 06:55:36'),(6,'shop_admin5','$2a$10$BYSnFOuBb86zlD5sREkEu.mCdsgWD/J2thz8hCmds/A8KDh84.p8G','喜茶管理员','13800138005','admin5@heytea.com',2,5,1,'2026-02-13 00:55:47','2026-03-21 06:55:36'),(2029616225982582786,'shop_admin6','$2a$10$AIeMonEAhpix3uGkE4M/AeJicdVCmtkYLIGCzVWtaICN49rlMxSX6','兰州拉面管理员','400-8888-8888',NULL,2,7,0,'2026-03-06 01:53:11','2026-03-06 01:53:11');
/*!40000 ALTER TABLE `admin` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `dish`
--

DROP TABLE IF EXISTS `dish`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `dish` (
  `id` bigint NOT NULL AUTO_INCREMENT COMMENT '主键',
  `name` varchar(50) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL COMMENT '菜品名称',
  `price` decimal(10,2) NOT NULL COMMENT '价格',
  `description` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT NULL COMMENT '描述',
  `image` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT NULL COMMENT '图片',
  `status` tinyint DEFAULT '1' COMMENT '状态（0-停售，1-起售）',
  `store_id` bigint DEFAULT NULL COMMENT '所属店铺ID',
  `stock` int DEFAULT '100',
  `stock_status` int DEFAULT '1',
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_dish_name_store` (`name`,`store_id`),
  KEY `idx_status` (`status`),
  KEY `idx_store_id` (`store_id`),
  CONSTRAINT `fk_dish_store` FOREIGN KEY (`store_id`) REFERENCES `store` (`id`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=665 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='菜品表';
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `dish`
--

LOCK TABLES `dish` WRITE;
/*!40000 ALTER TABLE `dish` DISABLE KEYS */;
INSERT INTO `dish` VALUES (1,'香辣鸡腿堡',19.00,'香辣鸡腿堡，外酥里嫩，香辣可口','https://example.com/kfc/burger1.jpg',1,1,100,1),(2,'奥尔良烤鸡腿堡',20.00,'奥尔良烤鸡腿堡，鲜嫩多汁','https://example.com/kfc/burger2.jpg',1,1,100,1),(3,'原味鸡',12.00,'原味鸡，经典美味','https://example.com/kfc/chicken1.jpg',1,1,100,1),(4,'香辣鸡翅',13.00,'香辣鸡翅，外酥里嫩','https://example.com/kfc/wing1.jpg',1,1,100,1),(5,'薯条（大）',12.00,'薯条（大），金黄酥脆','https://example.com/kfc/fries1.jpg',1,1,100,1),(6,'蛋挞',8.00,'葡式蛋挞，香甜可口','https://example.com/kfc/tart1.jpg',1,1,100,1),(7,'可乐',9.00,'可口可乐，冰爽解渴','https://example.com/kfc/coke1.jpg',1,1,100,1),(8,'雪碧',9.00,'雪碧，清爽怡人','https://example.com/kfc/sprite1.jpg',1,1,100,1),(9,'巨无霸',24.00,'巨无霸，双层牛肉，满足感十足','https://example.com/mcd/burger1.jpg',1,2,100,1),(10,'麦辣鸡腿堡',19.00,'麦辣鸡腿堡，香辣过瘾','https://example.com/mcd/burger2.jpg',1,2,100,1),(11,'麦乐鸡',18.00,'麦乐鸡，外酥里嫩','https://example.com/mcd/nuggets1.jpg',1,2,100,1),(12,'薯条（中）',10.00,'薯条（中），金黄酥脆','https://example.com/mcd/fries1.jpg',0,2,100,1),(13,'麦旋风',15.00,'麦旋风，香浓美味','https://example.com/mcd/shake1.jpg',1,2,100,1),(14,'可乐',9.00,'可口可乐，冰爽解渴','/common/download?name=89809835-7d76-4ecf-bb84-e395bbe4525e.jpg',0,2,100,1),(15,'拿铁',19.90,'拿铁，香浓咖啡与丝滑牛奶的完美融合','/common/download?name=https://example.com/sb/latte1.jpg',0,3,100,1),(16,'美式咖啡',8.90,'美式咖啡，纯正咖啡香','/common/download?name=/common/download?name=https://example.com/sb/americano1.jpg',0,3,100,1),(17,'卡布奇诺',19.90,'卡布奇诺，经典意式咖啡','/common/download?name=https://example.com/sb/cappuccino1.jpg',0,3,100,1),(18,'抹茶星冰乐',19.90,'抹茶星冰乐，清爽冰爽','/common/download?name=https://example.com/sb/matcha1.jpg',0,3,100,1),(19,'芒果西番莲果茶',14.90,'芒果西番莲果茶，果香浓郁','/common/download?name=https://example.com/sb/fruittea1.jpg',0,3,100,1),(20,'芝士蛋糕',19.90,'芝士蛋糕，香甜可口','/common/download?name=/common/download?name=https://example.com/sb/cake1.jpg',0,3,100,1),(21,'可颂',9.90,'可颂，酥脆可口','/common/download?name=/common/download?name=/common/download?name=https://example.com/sb/croissant1.jpg',0,3,100,1),(22,'超级至尊披萨',89.00,'超级至尊披萨，多种配料，丰富美味','https://example.com/ph/pizza1.jpg',1,4,100,1),(23,'夏威夷风情披萨',79.00,'夏威夷风情披萨，清爽果香','https://example.com/ph/pizza2.jpg',1,4,100,1),(24,'意大利肉酱面',45.00,'意大利肉酱面，经典意式风味','https://example.com/ph/pasta1.jpg',1,4,100,1),(25,'奶油蘑菇汤',18.00,'奶油蘑菇汤，香浓美味','https://example.com/ph/soup1.jpg',1,4,100,1),(26,'炸鸡翅',28.00,'炸鸡翅，外酥里嫩','https://example.com/ph/wing1.jpg',1,4,100,1),(27,'提拉米苏',32.00,'提拉米苏，经典意式甜点','https://example.com/ph/tiramisu1.jpg',1,4,100,1),(28,'芝芝莓莓',28.00,'芝芝莓莓，新鲜草莓与芝士的完美结合','https://example.com/ht/milktea1.jpg',1,5,100,1),(29,'多肉葡萄',28.00,'多肉葡萄，果肉饱满，口感丰富','https://example.com/ht/milktea2.jpg',1,5,100,1),(30,'满杯水果茶',32.00,'满杯水果茶，多种水果，清爽解渴','https://example.com/ht/fruittea1.jpg',1,5,100,1),(31,'满杯红柚茶',28.00,'满杯红柚茶，清新果香','https://example.com/ht/fruittea2.jpg',1,5,100,1),(32,'纯绿茶',18.00,'纯绿茶，清香淡雅','https://example.com/ht/greentea1.jpg',1,5,100,1),(33,'珍珠奶茶',22.00,'珍珠奶茶，经典港式风味','https://example.com/ht/bobatea1.jpg',1,5,100,1),(34,'蛋挞',12.00,'葡式蛋挞，香甜可口','https://example.com/ht/tart1.jpg',1,5,100,1),(35,'蛋糕',18.00,'蛋糕，松软香甜','https://example.com/ht/cake1.jpg',1,5,100,1),(36,'芝芝芒芒',29.00,'芝芝芒芒，新鲜芒果与芝士的完美结合','https://example.com/ht/milktea3.jpg',1,5,100,1),(37,'芝芝桃桃',28.00,'芝芝桃桃，新鲜桃子与芝士的完美结合','https://example.com/ht/milktea4.jpg',1,5,100,1),(38,'黑糖珍珠奶茶',24.00,'黑糖珍珠奶茶，经典台式风味','https://example.com/ht/milktea5.jpg',1,5,100,1),(39,'抹茶奶茶',26.00,'抹茶奶茶，日式抹茶风味','https://example.com/ht/milktea6.jpg',1,5,100,1),(40,'焦糖奶茶',24.00,'焦糖奶茶，香甜可口','https://example.com/ht/milktea7.jpg',1,5,100,1),(41,'燕麦奶茶',25.00,'燕麦奶茶，健康营养','https://example.com/ht/milktea8.jpg',1,5,100,1),(42,'红豆奶茶',23.00,'红豆奶茶，软糯香甜','https://example.com/ht/milktea9.jpg',1,5,100,1),(43,'芋泥奶茶',25.00,'芋泥奶茶，细腻绵密','https://example.com/ht/milktea10.jpg',1,5,100,1),(44,'满杯橙子茶',26.00,'满杯橙子茶，清新果香','https://example.com/ht/fruittea3.jpg',1,5,100,1),(45,'满杯蓝莓茶',28.00,'满杯蓝莓茶，抗氧化','https://example.com/ht/fruittea4.jpg',1,5,100,1),(46,'满杯猕猴桃茶',27.00,'满杯猕猴桃茶，维C丰富','https://example.com/ht/fruittea5.jpg',1,5,100,1),(47,'满杯菠萝茶',25.00,'满杯菠萝茶，热带风情','https://example.com/ht/fruittea6.jpg',1,5,100,1),(48,'满杯草莓茶',27.00,'满杯草莓茶，香甜可口','https://example.com/ht/fruittea7.jpg',1,5,100,1),(49,'满杯西瓜茶',24.00,'满杯西瓜茶，清爽解渴','https://example.com/ht/fruittea8.jpg',1,5,100,1),(50,'茉莉花茶',16.00,'茉莉花茶，清香淡雅','https://example.com/ht/greentea2.jpg',1,5,100,1),(51,'乌龙茶',18.00,'乌龙茶，香气四溢','https://example.com/ht/greentea3.jpg',1,5,100,1),(52,'红茶',16.00,'红茶，醇厚香甜','https://example.com/ht/greentea4.jpg',1,5,100,1),(53,'普洱茶',20.00,'普洱茶，醇厚回甘','https://example.com/ht/greentea5.jpg',1,5,100,1),(54,'Chicken Nuggets',1.00,'Crispy outside, tender inside','/common/download?name=test.jpg',0,5,100,1),(55,'薯条',12.00,'薯条，金黄酥脆','https://example.com/ht/snack2.jpg',1,5,100,1),(56,'鸡翅',18.00,'鸡翅，香辣可口','https://example.com/ht/snack3.jpg',1,5,100,1),(57,'鸡柳',15.00,'鸡柳，鲜嫩多汁','https://example.com/ht/snack4.jpg',1,5,100,1),(58,'洋葱圈',10.00,'洋葱圈，酥脆可口','https://example.com/ht/snack5.jpg',1,5,100,1),(59,'上校鸡块',12.00,'上校鸡块，经典美味','https://example.com/ht/snack6.jpg',1,5,100,1),(660,'kfc111',1111.00,'1','https://example.com/ht/greentea3.jpg',1,NULL,100,1),(661,'kfc2',2.00,'','https://example.com/ht/greentea3.jpg',1,1,100,1),(663,'双层吉士堡',12.00,'','https://example.com/ht/greentea3.jpg',1,2,100,1),(664,'店铺3新建菜品',333.00,'','https://example.com/ht/greentea3.jpg',1,3,100,1);
/*!40000 ALTER TABLE `dish` ENABLE KEYS */;
UNLOCK TABLES;
/*!50003 SET @saved_cs_client      = @@character_set_client */ ;
/*!50003 SET @saved_cs_results     = @@character_set_results */ ;
/*!50003 SET @saved_col_connection = @@collation_connection */ ;
/*!50003 SET character_set_client  = gbk */ ;
/*!50003 SET character_set_results = gbk */ ;
/*!50003 SET collation_connection  = gbk_chinese_ci */ ;
/*!50003 SET @saved_sql_mode       = @@sql_mode */ ;
/*!50003 SET sql_mode              = 'ONLY_FULL_GROUP_BY,STRICT_TRANS_TABLES,NO_ZERO_IN_DATE,NO_ZERO_DATE,ERROR_FOR_DIVISION_BY_ZERO,NO_ENGINE_SUBSTITUTION' */ ;
DELIMITER ;;
/*!50003 CREATE*/ /*!50017 DEFINER=`root`@`localhost`*/ /*!50003 TRIGGER `trg_dish_stock_status` BEFORE UPDATE ON `dish` FOR EACH ROW BEGIN
    IF NEW.stock <= 0 THEN
        SET NEW.stock_status = 0;
    ELSEIF NEW.stock <= 10 THEN
        SET NEW.stock_status = 2;
    ELSE
        SET NEW.stock_status = 1;
    END IF;
END */;;
DELIMITER ;
/*!50003 SET sql_mode              = @saved_sql_mode */ ;
/*!50003 SET character_set_client  = @saved_cs_client */ ;
/*!50003 SET character_set_results = @saved_cs_results */ ;
/*!50003 SET collation_connection  = @saved_col_connection */ ;

--
-- Table structure for table `order_detail`
--

DROP TABLE IF EXISTS `order_detail`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `order_detail` (
  `id` bigint NOT NULL AUTO_INCREMENT COMMENT '主键',
  `name` varchar(50) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT NULL COMMENT '名称',
  `order_id` bigint NOT NULL COMMENT '订单ID',
  `dish_id` bigint DEFAULT NULL COMMENT '菜品ID',
  `number` int DEFAULT NULL COMMENT '数量',
  `amount` decimal(10,2) DEFAULT NULL COMMENT '金额',
  `image` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT NULL COMMENT '菜品图片',
  PRIMARY KEY (`id`),
  KEY `idx_order_id` (`order_id`),
  KEY `idx_dish_id` (`dish_id`),
  CONSTRAINT `fk_order_detail_dish` FOREIGN KEY (`dish_id`) REFERENCES `dish` (`id`) ON DELETE SET NULL ON UPDATE CASCADE,
  CONSTRAINT `fk_order_detail_order` FOREIGN KEY (`order_id`) REFERENCES `orders` (`id`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=281 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='订单详情表';
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `order_detail`
--

LOCK TABLES `order_detail` WRITE;
/*!40000 ALTER TABLE `order_detail` DISABLE KEYS */;
INSERT INTO `order_detail` VALUES (1,'香辣鸡腿堡',1,1,1,19.00,NULL),(2,'薯条（大）',1,5,1,12.00,NULL),(3,'可乐',1,7,1,9.00,NULL),(4,'巨无霸',2,9,1,24.00,NULL),(5,'薯条（中）',2,11,1,10.00,NULL),(6,'可乐',2,14,1,9.00,NULL),(7,'拿铁',3,15,1,32.00,NULL),(8,'超级至尊披萨',4,22,1,89.00,NULL),(9,'芝芝莓莓',5,29,2,56.00,NULL),(10,'香辣鸡腿堡',6,1,2,38.00,NULL),(11,'奥尔良烤鸡腿堡',6,2,1,20.00,NULL),(12,'可乐',6,7,2,18.00,NULL),(13,'麦辣鸡腿堡',7,10,2,38.00,NULL),(14,'薯条（中）',7,11,1,10.00,NULL),(15,'可乐',7,14,1,9.00,NULL),(16,'拿铁',8,15,2,64.00,NULL),(17,'多肉葡萄',9,30,1,28.00,NULL),(18,'珍珠奶茶',9,34,1,22.00,NULL),(19,'夏威夷风情披萨',10,23,1,79.00,NULL),(20,'香辣鸡腿堡',11,1,1,19.00,NULL),(21,'原味鸡',11,3,1,12.00,NULL),(22,'可乐',11,7,1,9.00,NULL),(23,'拿铁',12,15,1,32.00,NULL),(24,'可颂',12,20,1,18.00,NULL),(25,'芝芝莓莓',13,29,2,56.00,NULL),(26,'超级至尊披萨',14,22,1,89.00,NULL),(27,'意大利肉酱面',14,24,1,45.00,NULL),(28,'巨无霸',15,9,2,48.00,NULL),(29,'可乐',15,14,1,9.00,NULL),(30,'奥尔良烤鸡腿堡',16,2,1,20.00,NULL),(31,'香辣鸡翅',16,4,1,13.00,NULL),(32,'芝芝莓莓',17,29,1,28.00,NULL),(33,'拿铁',18,15,1,32.00,NULL),(34,'可颂',18,20,1,18.00,NULL),(35,'巨无霸',19,9,1,24.00,NULL),(36,'薯条（中）',19,11,1,10.00,NULL),(37,'可乐',19,14,1,9.00,NULL),(38,'夏威夷风情披萨',20,23,1,79.00,NULL),(39,'香辣鸡腿堡',21,1,1,19.00,NULL),(40,'原味鸡',21,3,1,12.00,NULL),(41,'可乐',21,7,1,9.00,NULL),(42,'满杯水果茶',22,31,1,32.00,NULL),(43,'珍珠奶茶',22,34,1,22.00,NULL),(44,'拿铁',23,15,1,32.00,NULL),(45,'巨无霸',24,9,2,48.00,NULL),(46,'可乐',24,14,1,9.00,NULL),(47,'夏威夷风情披萨',25,23,1,79.00,NULL),(48,'香辣鸡腿堡',26,1,1,19.00,NULL),(49,'薯条（大）',26,5,1,12.00,NULL),(50,'可乐',26,7,1,9.00,NULL),(51,'拿铁',27,15,1,32.00,NULL),(52,'可颂',27,20,1,18.00,NULL),(53,'芝芝莓莓',28,29,2,56.00,NULL),(54,'巨无霸',29,9,1,24.00,NULL),(55,'薯条（中）',29,11,1,10.00,NULL),(56,'可乐',29,14,1,9.00,NULL),(57,'超级至尊披萨',30,22,1,89.00,NULL),(58,'意大利肉酱面',30,24,1,45.00,NULL),(59,'香辣鸡腿堡',31,1,1,19.00,NULL),(60,'原味鸡',31,3,1,12.00,NULL),(61,'可乐',31,7,1,9.00,NULL),(62,'多肉葡萄',32,30,1,28.00,NULL),(63,'珍珠奶茶',32,34,1,22.00,NULL),(64,'拿铁',33,15,1,32.00,NULL),(65,'巨无霸',34,9,2,48.00,NULL),(66,'可乐',34,14,1,9.00,NULL),(67,'夏威夷风情披萨',35,23,1,79.00,NULL),(68,'茉莉花茶',36,NULL,1,NULL,'https://example.com/ht/greentea2.jpg'),(69,'巨无霸',37,NULL,1,NULL,'https://example.com/mcd/burger1.jpg'),(70,'麦辣鸡腿堡',37,NULL,1,NULL,'https://example.com/mcd/burger2.jpg'),(71,'麦乐鸡',37,NULL,1,NULL,'https://example.com/mcd/nuggets1.jpg'),(72,'薯条（中）',37,NULL,1,NULL,'https://example.com/mcd/fries1.jpg'),(73,'麦旋风',37,NULL,1,NULL,'https://example.com/mcd/shake1.jpg'),(74,'可乐',37,NULL,1,NULL,'https://example.com/mcd/coke1.jpg'),(75,'超级至尊披萨',38,22,1,89.00,'https://example.com/ph/pizza1.jpg'),(76,'可颂',39,21,1,18.00,'https://example.com/sb/croissant1.jpg'),(77,'美式咖啡',39,16,1,25.00,'https://example.com/sb/americano1.jpg'),(78,'芝士蛋糕',39,20,1,28.00,'https://example.com/sb/cake1.jpg'),(79,'芒果西番莲果茶',39,19,1,30.00,'https://example.com/sb/fruittea1.jpg'),(80,'拿铁',39,15,1,32.00,'https://example.com/sb/latte1.jpg'),(81,'卡布奇诺',39,17,1,32.00,'https://example.com/sb/cappuccino1.jpg'),(82,'抹茶星冰乐',39,18,1,35.00,'https://example.com/sb/matcha1.jpg'),(83,'芝士蛋糕',40,20,1,28.00,'https://example.com/sb/cake1.jpg'),(84,'可颂',41,21,2,18.00,'https://example.com/sb/croissant1.jpg'),(85,'美式咖啡',41,16,1,25.00,'https://example.com/sb/americano1.jpg'),(86,'芝士蛋糕',41,20,1,28.00,'https://example.com/sb/cake1.jpg'),(87,'芒果西番莲果茶',41,19,1,30.00,'https://example.com/sb/fruittea1.jpg'),(88,'拿铁',41,15,1,32.00,'https://example.com/sb/latte1.jpg'),(89,'卡布奇诺',41,17,1,32.00,'https://example.com/sb/cappuccino1.jpg'),(90,'抹茶星冰乐',41,18,1,35.00,'https://example.com/sb/matcha1.jpg'),(91,'拿铁',42,15,2,32.00,'https://example.com/sb/latte1.jpg'),(92,'芒果西番莲果茶',42,19,5,30.00,'https://example.com/sb/fruittea1.jpg'),(93,'美式咖啡',43,16,1,25.00,'https://example.com/sb/americano1.jpg'),(94,'可颂',44,21,1,18.00,'https://example.com/sb/croissant1.jpg'),(95,'美式咖啡',44,16,1,25.00,'https://example.com/sb/americano1.jpg'),(96,'卡布奇诺',44,17,1,32.00,'https://example.com/sb/cappuccino1.jpg'),(97,'抹茶星冰乐',44,18,1,35.00,'https://example.com/sb/matcha1.jpg'),(98,'可颂',45,21,1,18.00,'https://example.com/sb/croissant1.jpg'),(99,'美式咖啡',45,16,1,25.00,'https://example.com/sb/americano1.jpg'),(100,'芝士蛋糕',45,20,1,28.00,'https://example.com/sb/cake1.jpg'),(101,'芒果西番莲果茶',45,19,1,30.00,'https://example.com/sb/fruittea1.jpg'),(102,'卡布奇诺',45,17,1,32.00,'https://example.com/sb/cappuccino1.jpg'),(103,'蛋挞',46,6,1,8.00,'https://example.com/kfc/tart1.jpg'),(104,'巨无霸',47,9,1,24.00,'https://example.com/mcd/burger1.jpg'),(105,'麦辣鸡腿堡',47,10,1,19.00,'https://example.com/mcd/burger2.jpg'),(106,'麦乐鸡',48,11,1,18.00,'https://example.com/mcd/nuggets1.jpg'),(107,'巨无霸',48,9,1,24.00,'https://example.com/mcd/burger1.jpg'),(108,'麦旋风',49,13,1,15.00,'https://example.com/mcd/shake1.jpg'),(109,'可乐',49,14,1,9.00,'https://example.com/mcd/coke1.jpg'),(110,'可乐',50,14,1,9.00,'https://example.com/mcd/coke1.jpg'),(111,'薯条（中）',50,12,1,10.00,'https://example.com/mcd/fries1.jpg'),(112,'可乐',51,14,3,9.00,'https://example.com/mcd/coke1.jpg'),(113,'薯条（中）',51,12,4,10.00,'https://example.com/mcd/fries1.jpg'),(114,'麦旋风',51,13,3,15.00,'https://example.com/mcd/shake1.jpg'),(115,'麦乐鸡',51,11,2,18.00,'https://example.com/mcd/nuggets1.jpg'),(116,'麦辣鸡腿堡',51,10,1,19.00,'https://example.com/mcd/burger2.jpg'),(117,'巨无霸',51,9,11,24.00,'https://example.com/mcd/burger1.jpg'),(118,'可颂',52,21,1,18.00,'https://example.com/sb/croissant1.jpg'),(119,'芒果西番莲果茶',53,19,1,30.00,'https://example.com/sb/fruittea1.jpg'),(120,'拿铁',53,15,1,32.00,'https://example.com/sb/latte1.jpg'),(121,'蛋挞',54,6,1,8.00,'https://example.com/kfc/tart1.jpg'),(122,'可乐',54,7,1,9.00,'https://example.com/kfc/coke1.jpg'),(123,'雪碧',54,8,1,9.00,'https://example.com/kfc/sprite1.jpg'),(124,'洋葱圈',54,58,1,10.00,'https://example.com/ht/snack5.jpg'),(125,'原味鸡',54,3,1,12.00,'https://example.com/kfc/chicken1.jpg'),(126,'洋葱圈',55,58,11,10.00,'https://example.com/ht/snack5.jpg'),(127,'可颂',55,21,13,18.00,'https://example.com/sb/croissant1.jpg'),(128,'美式咖啡',55,16,12,25.00,'https://example.com/sb/americano1.jpg'),(129,'芝士蛋糕',55,20,6,28.00,'https://example.com/sb/cake1.jpg'),(130,'芒果西番莲果茶',55,19,16,30.00,'https://example.com/sb/fruittea1.jpg'),(131,'拿铁',55,15,3,32.00,'https://example.com/sb/latte1.jpg'),(132,'卡布奇诺',55,17,3,32.00,'https://example.com/sb/cappuccino1.jpg'),(133,'抹茶星冰乐',55,18,1,35.00,'https://example.com/sb/matcha1.jpg'),(134,'蛋挞',56,6,104,8.00,'https://example.com/kfc/tart1.jpg'),(135,'可乐',56,7,45,9.00,'https://example.com/kfc/coke1.jpg'),(136,'雪碧',56,8,24,9.00,'https://example.com/kfc/sprite1.jpg'),(137,'洋葱圈',56,58,32,10.00,'https://example.com/ht/snack5.jpg'),(138,'原味鸡',56,3,36,12.00,'https://example.com/kfc/chicken1.jpg'),(139,'薯条（大）',56,5,55,12.00,'https://example.com/kfc/fries1.jpg'),(140,'蛋挞',56,34,33,12.00,'https://example.com/ht/tart1.jpg'),(141,'薯条',56,55,23,12.00,'https://example.com/ht/snack2.jpg'),(142,'上校鸡块',56,59,22,12.00,'https://example.com/ht/snack6.jpg'),(143,'香辣鸡翅',56,4,14,13.00,'https://example.com/kfc/wing1.jpg'),(144,'鸡米花',56,54,17,15.00,'https://example.com/ht/snack1.jpg'),(145,'鸡柳',56,57,8,15.00,'https://example.com/ht/snack4.jpg'),(146,'蛋糕',56,35,7,18.00,'https://example.com/ht/cake1.jpg'),(147,'鸡翅',56,56,2,18.00,'https://example.com/ht/snack3.jpg'),(148,'香辣鸡腿堡',56,1,1,19.00,'https://example.com/kfc/burger1.jpg'),(149,'奥尔良烤鸡腿堡',56,2,13,20.00,'https://example.com/kfc/burger2.jpg'),(150,'蛋挞',57,6,1,8.00,'https://example.com/kfc/tart1.jpg'),(151,'可乐',57,7,1,9.00,'https://example.com/kfc/coke1.jpg'),(152,'奥尔良烤鸡腿堡',58,2,1,20.00,'https://example.com/kfc/burger2.jpg'),(153,'香辣鸡腿堡',58,1,1,19.00,'https://example.com/kfc/burger1.jpg'),(154,'无上至尊豪华皇帝披萨套餐',59,NULL,1,888.00,'https://example.com/ht/greentea3.jpg'),(155,'炸鸡翅',60,26,9,28.00,'https://example.com/ph/wing1.jpg'),(156,'提拉米苏',60,27,3,32.00,'https://example.com/ph/tiramisu1.jpg'),(157,'意大利肉酱面',60,24,3,45.00,'https://example.com/ph/pasta1.jpg'),(158,'夏威夷风情披萨',60,23,2,79.00,'https://example.com/ph/pizza2.jpg'),(159,'超级至尊披萨',60,22,2,89.00,'https://example.com/ph/pizza1.jpg'),(160,'无上至尊豪华皇帝披萨套餐',60,NULL,3,888.00,'https://example.com/ht/greentea3.jpg'),(161,'蛋挞',61,34,576,12.00,'https://example.com/ht/tart1.jpg'),(162,'蛋糕',61,35,62,18.00,'https://example.com/ht/cake1.jpg'),(163,'鸡米花',61,54,155,15.00,'https://example.com/ht/snack1.jpg'),(164,'薯条',61,55,301,12.00,'https://example.com/ht/snack2.jpg'),(165,'鸡翅',61,56,5,18.00,'https://example.com/ht/snack3.jpg'),(166,'鸡柳',61,57,38,15.00,'https://example.com/ht/snack4.jpg'),(167,'洋葱圈',61,58,530,10.00,'https://example.com/ht/snack5.jpg'),(168,'上校鸡块',61,59,255,12.00,'https://example.com/ht/snack6.jpg'),(169,'全量购买套餐',62,NULL,1,9999.00,'https://example.com/ht/greentea3.jpg'),(170,'1+1随心选',63,NULL,1,13.90,'https://example.com/ht/greentea3.jpg'),(171,'店铺3新建菜品',64,664,15,333.00,'https://example.com/ht/greentea3.jpg'),(172,'店铺3新建菜品',65,664,99,333.00,'https://example.com/ht/greentea3.jpg'),(173,'可乐',66,14,1,9.00,'https://example.com/mcd/coke1.jpg'),(174,'薯条（中）',67,12,1,10.00,'https://example.com/mcd/fries1.jpg'),(175,'双层吉士堡',67,663,7,12.00,'https://example.com/ht/greentea3.jpg'),(176,'巨无霸',67,9,2,24.00,'https://example.com/mcd/burger1.jpg'),(177,'麦辣鸡腿堡',67,10,3,19.00,'https://example.com/mcd/burger2.jpg'),(178,'麦乐鸡',67,11,2,18.00,'https://example.com/mcd/nuggets1.jpg'),(179,'1+1随心选',67,NULL,2,13.90,'https://example.com/ht/greentea3.jpg'),(180,'可乐',68,14,3,9.00,'https://example.com/mcd/coke1.jpg'),(181,'巨无霸',68,9,2,24.00,'https://example.com/mcd/burger1.jpg'),(182,'麦辣鸡腿堡',68,10,2,19.00,'https://example.com/mcd/burger2.jpg'),(183,'麦乐鸡',68,11,3,18.00,'https://example.com/mcd/nuggets1.jpg'),(184,'麦旋风',68,13,2,15.00,'https://example.com/mcd/shake1.jpg'),(185,'可乐',69,14,19,9.00,'https://example.com/mcd/coke1.jpg'),(186,'薯条（中）',69,12,53,10.00,'https://example.com/mcd/fries1.jpg'),(187,'双层吉士堡',69,663,67,12.00,'https://example.com/ht/greentea3.jpg'),(188,'双层吉士堡',69,663,1,12.00,'https://example.com/ht/greentea3.jpg'),(189,'麦旋风',69,13,43,15.00,'https://example.com/mcd/shake1.jpg'),(190,'麦乐鸡',69,11,43,18.00,'https://example.com/mcd/nuggets1.jpg'),(191,'麦辣鸡腿堡',69,10,64,19.00,'https://example.com/mcd/burger2.jpg'),(192,'巨无霸',69,9,88,24.00,'https://example.com/mcd/burger1.jpg'),(193,'薯条（中）',70,12,188,10.00,'https://example.com/mcd/fries1.jpg'),(194,'麦旋风',71,13,3,15.00,'https://example.com/mcd/shake1.jpg'),(195,'薯条（中）',72,12,3,10.00,'https://example.com/mcd/fries1.jpg'),(196,'薯条（中）',73,12,5,10.00,'https://example.com/mcd/fries1.jpg'),(197,'薯条（中）',74,12,1,10.00,'https://example.com/mcd/fries1.jpg'),(198,'麦旋风',74,13,1,15.00,'https://example.com/mcd/shake1.jpg'),(199,'可乐',74,14,1,9.00,'https://example.com/mcd/coke1.jpg'),(200,'双层吉士堡',74,663,1,12.00,'https://example.com/ht/greentea3.jpg'),(201,'可乐',75,14,2,9.00,'/common/download?name=89809835-7d76-4ecf-bb84-e395bbe4525e.jpg'),(202,'薯条（中）',75,12,2,10.00,'https://example.com/mcd/fries1.jpg'),(203,'双层吉士堡',75,663,2,12.00,'https://example.com/ht/greentea3.jpg'),(204,'巨无霸',75,9,2,24.00,'https://example.com/mcd/burger1.jpg'),(205,'奶油蘑菇汤',76,25,1,18.00,'https://example.com/ph/soup1.jpg'),(206,'炸鸡翅',76,26,1,28.00,'https://example.com/ph/wing1.jpg'),(207,'洋葱圈',77,58,2,10.00,'https://example.com/ht/snack5.jpg'),(208,'上校鸡块',77,59,2,12.00,'https://example.com/ht/snack6.jpg'),(209,'Chicken Nuggets',78,54,1,1.00,'/common/download?name=test.jpg'),(210,'洋葱圈',78,58,1,10.00,'https://example.com/ht/snack5.jpg'),(211,'上校鸡块',78,59,1,12.00,'https://example.com/ht/snack6.jpg'),(212,'薯条',78,55,1,12.00,'https://example.com/ht/snack2.jpg'),(213,'蛋挞',78,34,1,12.00,'https://example.com/ht/tart1.jpg'),(214,'鸡柳',78,57,1,15.00,'https://example.com/ht/snack4.jpg'),(215,'茉莉花茶',78,50,1,16.00,'https://example.com/ht/greentea2.jpg'),(216,'红茶',78,52,1,16.00,'https://example.com/ht/greentea4.jpg'),(217,'纯绿茶',78,32,1,18.00,'https://example.com/ht/greentea1.jpg'),(218,'蛋糕',78,35,1,18.00,'https://example.com/ht/cake1.jpg'),(219,'鸡翅',78,56,1,18.00,'https://example.com/ht/snack3.jpg'),(220,'乌龙茶',78,51,1,18.00,'https://example.com/ht/greentea3.jpg'),(221,'普洱茶',78,53,1,20.00,'https://example.com/ht/greentea5.jpg'),(222,'珍珠奶茶',78,33,1,22.00,'https://example.com/ht/bobatea1.jpg'),(223,'红豆奶茶',78,42,1,23.00,'https://example.com/ht/milktea9.jpg'),(224,'满杯西瓜茶',78,49,1,24.00,'https://example.com/ht/fruittea8.jpg'),(225,'焦糖奶茶',78,40,1,24.00,'https://example.com/ht/milktea7.jpg'),(226,'黑糖珍珠奶茶',78,38,1,24.00,'https://example.com/ht/milktea5.jpg'),(227,'芋泥奶茶',78,43,1,25.00,'https://example.com/ht/milktea10.jpg'),(228,'燕麦奶茶',78,41,1,25.00,'https://example.com/ht/milktea8.jpg'),(229,'满杯菠萝茶',78,47,1,25.00,'https://example.com/ht/fruittea6.jpg'),(230,'满杯橙子茶',78,44,1,26.00,'https://example.com/ht/fruittea3.jpg'),(231,'抹茶奶茶',78,39,1,26.00,'https://example.com/ht/milktea6.jpg'),(232,'满杯草莓茶',78,48,1,27.00,'https://example.com/ht/fruittea7.jpg'),(233,'满杯猕猴桃茶',78,46,1,27.00,'https://example.com/ht/fruittea5.jpg'),(234,'满杯蓝莓茶',78,45,1,28.00,'https://example.com/ht/fruittea4.jpg'),(235,'芝芝莓莓',78,28,1,28.00,'https://example.com/ht/milktea1.jpg'),(236,'芝芝桃桃',78,37,1,28.00,'https://example.com/ht/milktea4.jpg'),(237,'满杯红柚茶',78,31,1,28.00,'https://example.com/ht/fruittea2.jpg'),(238,'多肉葡萄',78,29,1,28.00,'https://example.com/ht/milktea2.jpg'),(239,'芝芝芒芒',78,36,1,29.00,'https://example.com/ht/milktea3.jpg'),(240,'满杯水果茶',78,30,1,32.00,'https://example.com/ht/fruittea1.jpg'),(241,'蛋挞',79,34,12,12.00,'https://example.com/ht/tart1.jpg'),(242,'Chicken Nuggets',79,54,406,1.00,'/common/download?name=test.jpg'),(243,'薯条',79,55,11,12.00,'https://example.com/ht/snack2.jpg'),(244,'鸡柳',79,57,3,15.00,'https://example.com/ht/snack4.jpg'),(245,'洋葱圈',79,58,106,10.00,'https://example.com/ht/snack5.jpg'),(246,'上校鸡块',79,59,166,12.00,'https://example.com/ht/snack6.jpg'),(247,NULL,80,57,3,15.00,'https://via.placeholder.com/80x80/f5f5f5/999999?text=No+Image'),(248,NULL,80,59,166,12.00,'https://via.placeholder.com/80x80/f5f5f5/999999?text=No+Image'),(249,NULL,80,59,166,12.00,'https://via.placeholder.com/80x80/f5f5f5/999999?text=No+Image'),(250,NULL,80,59,166,12.00,'https://via.placeholder.com/80x80/f5f5f5/999999?text=No+Image'),(251,NULL,80,58,106,10.00,'https://via.placeholder.com/80x80/f5f5f5/999999?text=No+Image'),(252,NULL,80,58,106,10.00,'https://via.placeholder.com/80x80/f5f5f5/999999?text=No+Image'),(253,NULL,80,58,106,10.00,'https://via.placeholder.com/80x80/f5f5f5/999999?text=No+Image'),(254,NULL,80,57,3,15.00,'https://via.placeholder.com/80x80/f5f5f5/999999?text=No+Image'),(255,NULL,80,57,3,15.00,'https://via.placeholder.com/80x80/f5f5f5/999999?text=No+Image'),(256,NULL,80,34,12,12.00,'https://via.placeholder.com/80x80/f5f5f5/999999?text=No+Image'),(257,NULL,80,55,11,12.00,'https://via.placeholder.com/80x80/f5f5f5/999999?text=No+Image'),(258,NULL,80,55,11,12.00,'https://via.placeholder.com/80x80/f5f5f5/999999?text=No+Image'),(259,NULL,80,55,11,12.00,'https://via.placeholder.com/80x80/f5f5f5/999999?text=No+Image'),(260,NULL,80,54,406,1.00,'https://via.placeholder.com/80x80/f5f5f5/999999?text=No+Image'),(261,NULL,80,54,406,1.00,'https://via.placeholder.com/80x80/f5f5f5/999999?text=No+Image'),(262,NULL,80,54,406,1.00,'https://via.placeholder.com/80x80/f5f5f5/999999?text=No+Image'),(263,NULL,80,34,12,12.00,'https://via.placeholder.com/80x80/f5f5f5/999999?text=No+Image'),(264,NULL,80,34,12,12.00,'https://via.placeholder.com/80x80/f5f5f5/999999?text=No+Image'),(265,'kfc2',80,661,2,2.00,'https://example.com/ht/greentea3.jpg'),(266,'蛋挞',80,6,2,8.00,'https://example.com/kfc/tart1.jpg'),(267,'可乐',80,7,2,9.00,'https://example.com/kfc/coke1.jpg'),(268,'雪碧',80,8,2,9.00,'https://example.com/kfc/sprite1.jpg'),(269,'薯条（大）',80,5,2,12.00,'https://example.com/kfc/fries1.jpg'),(270,'香辣鸡翅',80,4,1,13.00,'https://example.com/kfc/wing1.jpg'),(271,'香辣鸡翅',80,4,1,13.00,'https://example.com/kfc/wing1.jpg'),(272,'香辣鸡腿堡',80,1,1,19.00,'https://example.com/kfc/burger1.jpg'),(273,'奥尔良烤鸡腿堡',80,2,1,20.00,'https://example.com/kfc/burger2.jpg'),(274,'奥尔良烤鸡腿堡',80,2,1,20.00,'https://example.com/kfc/burger2.jpg'),(275,'蛋挞',81,6,1,8.00,'https://example.com/kfc/tart1.jpg'),(276,'可乐',82,7,2,9.00,'https://example.com/kfc/coke1.jpg'),(277,'雪碧',82,8,2,9.00,'https://example.com/kfc/sprite1.jpg'),(278,'香辣鸡翅',82,4,2,13.00,'https://example.com/kfc/wing1.jpg'),(279,'香辣鸡腿堡',82,1,2,19.00,'https://example.com/kfc/burger1.jpg'),(280,'奥尔良烤鸡腿堡',82,2,2,20.00,'https://example.com/kfc/burger2.jpg');
/*!40000 ALTER TABLE `order_detail` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `orders`
--

DROP TABLE IF EXISTS `orders`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `orders` (
  `id` bigint NOT NULL AUTO_INCREMENT COMMENT '主键',
  `number` varchar(50) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL COMMENT '订单编号',
  `status` tinyint DEFAULT '0',
  `user_id` bigint NOT NULL COMMENT '用户ID',
  `user_name` varchar(50) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT NULL COMMENT '用户名',
  `store_id` bigint NOT NULL COMMENT '店铺ID',
  `address_book_id` bigint DEFAULT NULL COMMENT '地址簿ID',
  `order_time` datetime DEFAULT NULL COMMENT '下单时间',
  `checkout_time` datetime DEFAULT NULL COMMENT '结账时间',
  `pay_time` datetime DEFAULT NULL COMMENT '付款时间',
  `store_name` varchar(100) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT NULL COMMENT '店铺名称',
  `amount` decimal(10,2) NOT NULL COMMENT '订单金额',
  `pay_method` tinyint DEFAULT NULL COMMENT '支付方式（1-微信，2-支付宝）',
  `pay_status` tinyint DEFAULT '0' COMMENT '支付状态（0-未支付，1-已支付）',
  `receiver` varchar(50) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT NULL COMMENT '收货人',
  `address` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT NULL COMMENT '收货地址',
  `phone` varchar(20) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT NULL COMMENT '联系电话',
  `remark` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT NULL COMMENT '备注',
  `create_time` datetime DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `update_time` datetime DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  `rating` tinyint DEFAULT NULL COMMENT '店铺评分（1-5星）',
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_number` (`number`),
  KEY `idx_user_id` (`user_id`),
  KEY `idx_store_id` (`store_id`),
  KEY `idx_status` (`status`),
  KEY `idx_create_time` (`create_time`),
  CONSTRAINT `fk_orders_store` FOREIGN KEY (`store_id`) REFERENCES `store` (`id`) ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT `fk_orders_user` FOREIGN KEY (`user_id`) REFERENCES `user` (`id`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=83 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='订单表';
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `orders`
--

LOCK TABLES `orders` WRITE;
/*!40000 ALTER TABLE `orders` DISABLE KEYS */;
INSERT INTO `orders` VALUES (1,'2026021400001',5,1,'测试用户1',1,1,'2026-02-14 11:30:00','2026-02-14 11:35:00','2026-02-14 11:32:00','肯德基',38.00,1,1,'张三','北京市北京市东城区建国路88号1号楼101室','13900139001','不要辣','2026-02-14 11:30:00','2026-03-04 15:46:11',4),(2,'2026021400002',5,2,'测试用户2',2,NULL,'2026-02-14 12:15:00','2026-02-14 12:20:00','2026-02-14 12:17:00','麦当劳',43.00,2,1,'测试用户2','北京市北京市东城区建国路99号2号楼202室','13900139002','多加冰','2026-02-14 12:15:00','2026-03-04 15:46:11',3),(3,'2026021400003',5,3,'测试用户3',3,NULL,'2026-02-14 14:30:00','2026-02-14 14:32:00','2026-02-14 14:31:00','星巴克',32.00,1,1,'测试用户3','北京市北京市东城区建国路100号3号楼303室','13900139003','少糖','2026-02-14 14:30:00','2026-03-04 15:46:11',3),(4,'2026021400004',5,1,'测试用户1',4,NULL,'2026-02-14 18:45:00','2026-02-14 18:50:00','2026-02-14 18:47:00','必胜客',89.00,2,1,'张三','北京市北京市东城区建国路88号1号楼101室','13900139001','','2026-02-14 18:45:00','2026-03-04 15:46:11',5),(5,'2026021400005',5,2,'测试用户2',5,NULL,'2026-02-14 20:00:00','2026-02-14 20:02:00','2026-02-14 20:01:00','喜茶',56.00,1,1,'测试用户2','北京市北京市东城区建国路99号2号楼202室','13900139002','常温','2026-02-14 20:00:00','2026-03-04 15:46:11',4),(6,'2026021500001',5,1,'测试用户1',1,1,'2026-02-15 10:30:00','2026-02-15 10:35:00','2026-02-15 10:32:00','肯德基',68.00,1,1,'张三','北京市北京市东城区建国路88号1号楼101室','13900139001','','2026-02-15 10:30:00','2026-03-04 15:46:11',4),(7,'2026021500002',5,3,'测试用户3',2,NULL,'2026-02-15 12:00:00','2026-02-15 12:05:00','2026-02-15 12:02:00','麦当劳',52.00,2,1,'测试用户3','北京市北京市东城区建国路100号3号楼303室','13900139003','','2026-02-15 12:00:00','2026-03-04 15:46:11',5),(8,'2026021500003',5,2,'测试用户2',3,NULL,'2026-02-15 15:30:00','2026-02-15 15:32:00','2026-02-15 15:31:00','星巴克',64.00,1,1,'测试用户2','北京市北京市东城区建国路99号2号楼202室','13900139002','两杯少糖','2026-02-15 15:30:00','2026-03-04 15:46:11',3),(9,'2026021500004',5,1,'测试用户1',5,NULL,'2026-02-15 16:45:00','2026-02-15 16:47:00','2026-02-15 16:46:00','喜茶',44.00,2,1,'张三','北京市北京市东城区建国路88号1号楼101室','13900139001','去冰','2026-02-15 16:45:00','2026-03-04 15:46:11',5),(10,'2026021500005',5,3,'测试用户3',4,NULL,'2026-02-15 19:00:00','2026-02-15 19:05:00','2026-02-15 19:02:00','必胜客',73.00,1,1,'测试用户3','北京市北京市东城区建国路100号3号楼303室','13900139003','','2026-02-15 19:00:00','2026-03-04 15:46:11',5),(11,'2026021600001',5,2,'测试用户2',1,NULL,'2026-02-16 11:00:00','2026-02-16 11:05:00','2026-02-16 11:02:00','肯德基',44.00,2,1,'测试用户2','北京市北京市东城区建国路99号2号楼202室','13900139002','不要辣','2026-02-16 11:00:00','2026-03-04 15:46:11',5),(12,'2026021600002',5,1,'测试用户1',3,1,'2026-02-16 14:15:00','2026-02-16 14:17:00','2026-02-16 14:16:00','星巴克',50.00,1,1,'张三','北京市北京市东城区建国路88号1号楼101室','13900139001','少糖','2026-02-16 14:15:00','2026-03-04 15:46:11',5),(13,'2026021600003',5,3,'测试用户3',5,NULL,'2026-02-16 15:30:00','2026-02-16 15:32:00','2026-02-16 15:31:00','喜茶',56.00,2,1,'测试用户3','北京市北京市东城区建国路100号3号楼303室','13900139003','常温','2026-02-16 15:30:00','2026-03-04 15:46:11',4),(14,'2026021600004',5,2,'测试用户2',4,NULL,'2026-02-16 18:00:00','2026-02-16 18:05:00','2026-02-16 18:02:00','必胜客',128.00,1,1,'测试用户2','北京市北京市东城区建国路99号2号楼202室','13900139002','','2026-02-16 18:00:00','2026-03-04 15:46:11',5),(15,'2026021600005',5,1,'测试用户1',2,1,'2026-02-16 20:30:00','2026-02-16 20:35:00','2026-02-16 20:32:00','麦当劳',52.00,2,1,'张三','北京市北京市东城区建国路88号1号楼101室','13900139001','','2026-02-16 20:30:00','2026-03-04 15:46:11',4),(16,'2026021700001',5,3,'测试用户3',1,NULL,'2026-02-17 12:00:00','2026-02-17 12:05:00','2026-02-17 12:02:00','肯德基',33.00,1,1,'测试用户3','北京市北京市东城区建国路100号3号楼303室','13900139003','','2026-02-17 12:00:00','2026-03-04 15:46:11',4),(17,'2026021700002',5,1,'测试用户1',5,1,'2026-02-17 15:00:00','2026-02-17 15:02:00','2026-02-17 15:01:00','喜茶',28.00,2,1,'张三','北京市北京市东城区建国路88号1号楼101室','13900139001','去冰','2026-02-17 15:00:00','2026-03-04 15:46:11',5),(18,'2026021700003',5,2,'测试用户2',3,NULL,'2026-02-17 16:30:00','2026-02-17 16:32:00','2026-02-17 16:31:00','星巴克',50.00,1,1,'测试用户2','北京市北京市东城区建国路99号2号楼202室','13900139002','少糖','2026-02-17 16:30:00','2026-03-04 15:46:11',5),(19,'2026021700004',5,3,'测试用户3',2,NULL,'2026-02-17 18:45:00','2026-02-17 18:50:00','2026-02-17 18:47:00','麦当劳',43.00,2,1,'测试用户3','北京市北京市东城区建国路100号3号楼303室','13900139003','','2026-02-17 18:45:00','2026-03-04 15:46:11',3),(20,'2026021700005',5,1,'测试用户1',4,1,'2026-02-17 19:30:00','2026-02-17 19:35:00','2026-02-17 19:32:00','必胜客',79.00,1,1,'张三','北京市北京市东城区建国路88号1号楼101室','13900139001','','2026-02-17 19:30:00','2026-03-04 15:46:11',3),(21,'2026021800001',5,1,'测试用户1',1,1,'2026-02-18 11:30:00','2026-02-18 11:35:00','2026-02-18 11:32:00','肯德基',44.00,1,1,'张三','北京市北京市东城区建国路88号1号楼101室','13900139001','不要辣','2026-02-18 11:30:00','2026-03-04 15:46:11',4),(22,'2026021800002',5,2,'测试用户2',5,NULL,'2026-02-18 14:00:00','2026-02-18 14:02:00','2026-02-18 14:01:00','喜茶',60.00,2,1,'测试用户2','北京市北京市东城区建国路99号2号楼202室','13900139002','去冰','2026-02-18 14:00:00','2026-03-04 15:46:11',4),(23,'2026021800003',5,3,'测试用户3',3,NULL,'2026-02-18 15:45:00','2026-02-18 15:47:00','2026-02-18 15:46:00','星巴克',32.00,1,1,'测试用户3','北京市北京市东城区建国路100号3号楼303室','13900139003','少糖','2026-02-18 15:45:00','2026-03-04 15:46:11',3),(24,'2026021800004',5,1,'测试用户1',2,1,'2026-02-18 18:00:00','2026-02-18 18:05:00','2026-02-18 18:02:00','麦当劳',52.00,2,1,'张三','北京市北京市东城区建国路88号1号楼101室','13900139001','','2026-02-18 18:00:00','2026-03-04 15:46:11',4),(25,'2026021800005',5,2,'测试用户2',4,NULL,'2026-02-18 19:30:00','2026-02-18 19:35:00','2026-02-18 19:32:00','必胜客',73.00,1,1,'测试用户2','北京市北京市东城区建国路99号2号楼202室','13900139002','','2026-02-18 19:30:00','2026-03-04 15:46:11',5),(26,'2026021900001',5,3,'测试用户3',1,NULL,'2026-02-19 12:15:00','2026-02-19 12:20:00','2026-02-19 12:17:00','肯德基',38.00,2,1,'测试用户3','北京市北京市东城区建国路100号3号楼303室','13900139003','','2026-02-19 12:15:00','2026-03-04 15:46:11',3),(27,'2026021900002',5,1,'测试用户1',3,1,'2026-02-19 14:30:00','2026-02-19 14:32:00','2026-02-19 14:31:00','星巴克',50.00,1,1,'张三','北京市北京市东城区建国路88号1号楼101室','13900139001','少糖','2026-02-19 14:30:00','2026-03-04 15:46:11',5),(28,'2026021900003',5,2,'测试用户2',5,NULL,'2026-02-19 15:15:00','2026-02-19 15:17:00','2026-02-19 15:16:00','喜茶',56.00,2,1,'测试用户2','北京市北京市东城区建国路99号2号楼202室','13900139002','常温','2026-02-19 15:15:00','2026-03-04 15:46:11',5),(29,'2026021900004',5,3,'测试用户3',2,NULL,'2026-02-19 18:30:00','2026-02-19 18:35:00','2026-02-19 18:32:00','麦当劳',43.00,1,1,'测试用户3','北京市北京市东城区建国路100号3号楼303室','13900139003','','2026-02-19 18:30:00','2026-03-04 15:46:11',4),(30,'2026021900005',5,1,'测试用户1',4,1,'2026-02-19 20:00:00','2026-02-19 20:05:00','2026-02-19 20:02:00','必胜客',128.00,2,1,'张三','北京市北京市东城区建国路88号1号楼101室','13900139001','','2026-02-19 20:00:00','2026-03-04 15:46:11',5),(31,'2026022000001',5,2,'测试用户2',1,NULL,'2026-02-20 11:00:00','2026-02-20 11:05:00','2026-02-20 11:02:00','肯德基',44.00,1,1,'测试用户2','北京市北京市东城区建国路99号2号楼202室','13900139002','不要辣','2026-02-20 11:00:00','2026-03-04 15:46:11',3),(32,'2026022000002',5,3,'测试用户3',5,NULL,'2026-02-20 14:45:00','2026-02-20 14:47:00','2026-02-20 14:46:00','喜茶',44.00,2,1,'测试用户3','北京市北京市东城区建国路100号3号楼303室','13900139003','去冰','2026-02-20 14:45:00','2026-03-04 15:46:11',4),(33,'2026022000003',5,1,'测试用户1',3,1,'2026-02-20 16:00:00','2026-02-20 16:02:00','2026-02-20 16:01:00','星巴克',32.00,1,1,'张三','北京市北京市东城区建国路88号1号楼101室','13900139001','少糖','2026-02-20 16:00:00','2026-03-04 15:46:11',4),(34,'2026022000004',5,2,'测试用户2',2,NULL,'2026-02-20 18:15:00','2026-02-20 18:20:00','2026-02-20 18:17:00','麦当劳',52.00,2,1,'测试用户2','北京市北京市东城区建国路99号2号楼202室','13900139002','','2026-02-20 18:15:00','2026-03-04 15:46:11',5),(35,'2026022000005',5,3,'测试用户3',4,NULL,'2026-02-20 19:45:00','2026-02-20 19:50:00','2026-02-20 19:47:00','必胜客',79.00,1,1,'测试用户3','北京市北京市东城区建国路100号3号楼303室','13900139003','','2026-02-20 19:45:00','2026-03-04 15:46:11',4),(36,'1771865939989',5,1,NULL,5,NULL,NULL,NULL,NULL,'喜茶',16.00,NULL,0,'张test1','建国路88号1号楼test1室','13900139001',NULL,'2026-02-24 00:59:00','2026-03-04 15:46:11',4),(37,'1771905034019',5,2,NULL,2,NULL,NULL,NULL,NULL,'麦当劳',95.00,NULL,0,'李四','test2路','13900139002',NULL,'2026-02-24 11:50:34','2026-03-04 15:46:11',4),(38,'1771913280353',5,1,NULL,4,NULL,NULL,NULL,NULL,'必胜客',89.00,NULL,0,'张test1','建国路88号1号楼test1室','13900139001',NULL,'2026-02-24 14:08:00','2026-03-04 15:46:11',3),(39,'1771919288672',6,3,NULL,3,NULL,NULL,NULL,NULL,'星巴克',200.00,NULL,0,'王五','test3大道test3街test3号test3户','13900139003',NULL,'2026-02-24 15:48:09','2026-03-04 15:46:11',4),(40,'1771920379062',5,3,NULL,3,NULL,NULL,NULL,NULL,'星巴克',28.00,2,1,'王五','test3大道test3街test3号test3户','13900139003',NULL,'2026-02-24 16:06:19','2026-03-04 15:46:11',3),(41,'1771921884365',5,3,NULL,3,NULL,NULL,NULL,NULL,'星巴克',218.00,1,1,'王五','test3大道test3街test3号test3户','13900139003',NULL,'2026-02-24 16:31:24','2026-03-04 15:46:11',3),(42,'1771922323232',5,1,NULL,3,NULL,NULL,NULL,NULL,'星巴克',214.00,2,1,'张test1','建国路88号1号楼test1室','13900139001',NULL,'2026-02-24 16:38:43','2026-03-04 15:46:11',4),(43,'1771922345266',5,3,NULL,3,NULL,NULL,NULL,NULL,'星巴克',25.00,2,1,'王五','test3大道test3街test3号test3户','13900139003',NULL,'2026-02-24 16:39:05','2026-03-04 15:46:11',3),(44,'1771922403248',5,1,NULL,3,NULL,NULL,NULL,NULL,'星巴克',110.00,1,1,'张test1','建国路88号1号楼test1室','13900139001',NULL,'2026-02-24 16:40:03','2026-03-04 15:46:11',3),(45,'1771922738872',5,1,NULL,3,NULL,NULL,NULL,NULL,'星巴克',133.00,2,1,'张test1','建国路88号1号楼test1室','13900139001',NULL,'2026-02-24 16:45:39','2026-03-04 15:46:11',4),(46,'1771923561931',5,2,NULL,1,NULL,NULL,NULL,NULL,'肯德基',8.00,2,1,'李四','test2路','13900139002',NULL,'2026-02-24 16:59:22','2026-03-04 15:46:11',4),(47,'1771923620119',5,2,NULL,2,NULL,NULL,NULL,NULL,'麦当劳',43.00,2,1,'李四','test2路','13900139002',NULL,'2026-02-24 17:00:20','2026-03-04 15:46:11',4),(48,'1771924061584',5,2,NULL,2,NULL,NULL,NULL,NULL,'麦当劳',42.00,2,1,'李四','test2路','13900139002',NULL,'2026-02-24 17:07:42','2026-03-04 15:46:11',3),(49,'1771924173768',5,2,NULL,2,NULL,NULL,NULL,NULL,'麦当劳',24.00,2,1,'李四','test2路','13900139002',NULL,'2026-02-24 17:09:34','2026-03-04 15:46:11',5),(50,'1771924201985',2,2,NULL,2,NULL,NULL,NULL,NULL,'麦当劳',19.00,2,1,'李四','test2路','13900139002',NULL,'2026-02-24 17:10:02','2026-03-19 22:35:03',4),(51,'1771924289370',5,3,NULL,2,NULL,NULL,NULL,NULL,'麦当劳',431.00,2,1,'王五','test3大道test3街test3号test3户','13900139003',NULL,'2026-02-24 17:11:29','2026-03-04 15:46:11',3),(52,'1771932517252',5,2,NULL,3,NULL,NULL,NULL,NULL,'星巴克',18.00,2,1,'李四','test2路','13900139002',NULL,'2026-02-24 19:28:37','2026-03-04 15:46:11',3),(53,'1771934337329',5,2,NULL,3,NULL,NULL,NULL,NULL,'星巴克',62.00,2,1,'李四','test2路','13900139002',NULL,'2026-02-24 19:58:57','2026-03-04 15:46:11',4),(54,'1772007260158',5,2,NULL,1,NULL,NULL,NULL,NULL,'肯德基',48.00,2,1,'李四','test2路','13900139002',NULL,'2026-02-25 16:14:20','2026-03-04 15:46:11',3),(55,'1772009788977',5,2,NULL,3,NULL,NULL,NULL,NULL,'星巴克',1519.00,2,1,'李四','test2路','13900139002',NULL,'2026-02-25 16:56:29','2026-03-04 15:46:11',3),(56,'1772027031129',5,3,NULL,1,NULL,NULL,NULL,NULL,'肯德基',4799.00,2,1,'王五','test3大道test3街test3号test3户','13900139003',NULL,'2026-02-25 21:43:51','2026-03-04 15:46:11',3),(57,'1772088712046',5,1,NULL,1,NULL,NULL,NULL,NULL,'肯德基',17.00,2,1,'张test1','建国路88号1号楼test1室','13900139001',NULL,'2026-02-26 14:51:52','2026-03-04 15:46:11',5),(58,'1772532638334',5,2,NULL,1,NULL,NULL,NULL,NULL,'肯德基',39.00,2,1,'李四','test2路','13900139002',NULL,'2026-03-03 18:10:38','2026-03-04 15:46:11',4),(59,'1772544349530',5,2,NULL,4,NULL,NULL,NULL,NULL,'必胜客',888.00,2,1,'李四','test2路','13900139002',NULL,'2026-03-03 21:25:50','2026-03-04 15:46:11',5),(60,'1772552472058',5,2,NULL,4,NULL,NULL,NULL,NULL,'必胜客',3483.00,2,1,'李四','test2路','13900139002',NULL,'2026-03-03 23:41:12','2026-03-04 15:46:11',4),(61,'1772554898551',5,3,NULL,5,NULL,NULL,NULL,NULL,'喜茶',22985.00,2,1,'王五','test3大道test3街test3号test3户','13900139003',NULL,'2026-03-04 00:21:39','2026-03-04 15:46:11',5),(62,'1772555231097',5,3,NULL,5,NULL,NULL,NULL,NULL,'喜茶',9999.00,1,1,'王五','test3大道test3街test3号test3户','13900139003',NULL,'2026-03-04 00:27:11','2026-03-04 15:46:11',3),(63,'1772556893137',5,2,NULL,2,NULL,NULL,NULL,NULL,'麦当劳',13.90,2,1,'李四','test2路','13900139002',NULL,'2026-03-04 00:54:53','2026-03-04 15:46:11',4),(64,'1772606736261',5,1,NULL,3,NULL,NULL,NULL,NULL,'星巴克',4995.00,2,1,'张test1','建国路88号1号楼test1室','13900139001',NULL,'2026-03-04 14:45:36','2026-03-04 15:46:11',5),(65,'1772607538337',5,3,NULL,3,NULL,NULL,NULL,NULL,'星巴克',32967.00,1,1,'王五','test3大道test3街test3号test3户','13900139003',NULL,'2026-03-04 14:58:58','2026-03-04 15:46:11',5),(66,'1772718262212',0,2,NULL,2,NULL,NULL,NULL,NULL,'麦当劳',9.00,NULL,0,'李四','test2路','13900139002',NULL,'2026-03-05 21:44:22','2026-03-05 21:44:22',NULL),(67,'1772729303775',5,3,NULL,2,NULL,NULL,NULL,NULL,'麦当劳17',262.80,2,1,'王五','test3大道test3街test3号test3户','13900139003',NULL,'2026-03-06 00:48:24','2026-03-08 22:42:45',NULL),(68,'1773505532976',5,1,NULL,2,NULL,NULL,NULL,NULL,'麦当劳17',197.00,2,1,'张test1','建国路88号1号楼test1室','13900139001',NULL,'2026-03-15 00:25:33','2026-03-15 00:25:40',NULL),(69,'1773506248595',5,1,NULL,2,NULL,NULL,NULL,NULL,'麦当劳17',6264.00,2,1,'张test1','建国路88号1号楼test1室','13900139001',NULL,'2026-03-15 00:37:29','2026-03-15 00:37:42',NULL),(70,'1773507048105',5,1,NULL,2,NULL,NULL,NULL,NULL,'麦当劳17',1880.00,2,1,'张test1','建国路88号1号楼test1室','13900139001',NULL,'2026-03-15 00:50:48','2026-03-19 21:44:29',NULL),(71,'1773507055457',5,1,NULL,2,NULL,NULL,NULL,NULL,'麦当劳17',45.00,2,1,'张test1','建国路88号1号楼test1室','13900139001',NULL,'2026-03-15 00:50:55','2026-03-15 00:51:15',NULL),(72,'1773507065739',5,1,NULL,2,NULL,NULL,NULL,NULL,'麦当劳17',30.00,2,1,'张test1','建国路88号1号楼test1室','13900139001',NULL,'2026-03-15 00:51:06','2026-03-15 00:51:12',NULL),(73,'1773507278980',5,3,NULL,2,NULL,NULL,NULL,NULL,'麦当劳17',50.00,2,1,'王五','test3大道test3街test3号test3户','13900139003',NULL,'2026-03-15 00:54:39','2026-03-15 00:54:56',NULL),(74,'1773734244993',5,4,NULL,2,NULL,NULL,NULL,NULL,NULL,46.00,2,1,'19012341234','19012341234的地址','19012341234',NULL,'2026-03-17 15:57:25','2026-03-17 15:58:06',NULL),(75,'1773841175926',5,2,NULL,2,NULL,NULL,NULL,NULL,NULL,110.00,2,1,'lishi444test2','test2账户的第二个地址捏','13422222222',NULL,'2026-03-18 21:39:36','2026-03-18 21:39:52',NULL),(76,'1773845528786',2,3,NULL,4,NULL,NULL,NULL,NULL,NULL,46.00,2,1,'王五','test3大道test3街test3号test3户','13900139003',NULL,'2026-03-18 22:52:09','2026-03-18 22:52:14',NULL),(77,'1773845577716',5,3,NULL,5,NULL,NULL,NULL,NULL,NULL,44.00,2,1,'王五','test3大道test3街test3号test3户','13900139003',NULL,'2026-03-18 22:52:58','2026-03-18 22:53:14',NULL),(78,'1773849565674',5,3,NULL,5,NULL,NULL,NULL,NULL,NULL,685.00,2,1,'王五','test3大道test3街test3号test3户','13900139003',NULL,'2026-03-18 23:59:26','2026-03-19 00:00:18',NULL),(79,'1773850151247',5,5,NULL,5,NULL,NULL,NULL,NULL,NULL,3779.00,2,1,'17012345678','17012345678的地址','17012345678',NULL,'2026-03-19 00:09:11','2026-03-19 00:09:30',NULL),(80,'1774077608862',5,3,NULL,1,NULL,NULL,NULL,NULL,NULL,11502.00,2,1,'王五','test3大道test3街test3号test3户','13900139003',NULL,'2026-03-21 15:20:09','2026-03-21 15:20:22',NULL),(81,'1774077658179',5,3,NULL,1,NULL,NULL,NULL,NULL,NULL,8.00,2,1,'王五','test3大道test3街test3号test3户','13900139003',NULL,'2026-03-21 15:20:58','2026-03-21 15:21:08',NULL),(82,'1774077681689',5,3,NULL,1,NULL,NULL,NULL,NULL,NULL,140.00,2,1,'王五','test3大道test3街test3号test3户','13900139003',NULL,'2026-03-21 15:21:22','2026-03-21 15:21:32',NULL);
/*!40000 ALTER TABLE `orders` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `shopping_cart`
--

DROP TABLE IF EXISTS `shopping_cart`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `shopping_cart` (
  `id` bigint NOT NULL AUTO_INCREMENT COMMENT '主键',
  `name` varchar(50) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT NULL COMMENT '名称',
  `image` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT NULL COMMENT '图片',
  `user_id` bigint NOT NULL COMMENT '用户ID',
  `store_id` bigint DEFAULT NULL,
  `store_name` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT NULL COMMENT '店铺名称',
  `dish_id` bigint DEFAULT NULL COMMENT '菜品ID',
  `number` int NOT NULL COMMENT '数量',
  `amount` decimal(10,2) NOT NULL COMMENT '金额',
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_shopping_cart_user_dish` (`user_id`,`dish_id`,`store_id`),
  KEY `idx_user_id` (`user_id`),
  KEY `idx_dish_id` (`dish_id`),
  KEY `idx_store_id` (`store_id`),
  CONSTRAINT `fk_shopping_cart_dish` FOREIGN KEY (`dish_id`) REFERENCES `dish` (`id`) ON DELETE SET NULL ON UPDATE CASCADE,
  CONSTRAINT `fk_shopping_cart_user` FOREIGN KEY (`user_id`) REFERENCES `user` (`id`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=541 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='购物车表';
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `shopping_cart`
--

LOCK TABLES `shopping_cart` WRITE;
/*!40000 ALTER TABLE `shopping_cart` DISABLE KEYS */;
INSERT INTO `shopping_cart` VALUES (514,NULL,NULL,2,NULL,NULL,34,12,12.00),(515,NULL,NULL,2,NULL,NULL,54,406,1.00),(516,NULL,NULL,2,NULL,NULL,55,11,12.00),(517,NULL,NULL,2,NULL,NULL,57,3,15.00),(518,NULL,NULL,2,NULL,NULL,58,106,10.00),(519,NULL,NULL,2,NULL,NULL,59,166,12.00),(520,NULL,NULL,2,NULL,NULL,34,12,12.00),(521,NULL,NULL,2,NULL,NULL,54,406,1.00),(522,NULL,NULL,2,NULL,NULL,55,11,12.00),(523,NULL,NULL,2,NULL,NULL,57,3,15.00),(524,NULL,NULL,2,NULL,NULL,58,106,10.00),(525,NULL,NULL,2,NULL,NULL,59,166,12.00);
/*!40000 ALTER TABLE `shopping_cart` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `store`
--

DROP TABLE IF EXISTS `store`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `store` (
  `id` bigint NOT NULL AUTO_INCREMENT COMMENT '主键',
  `name` varchar(100) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL COMMENT '店铺名称',
  `address` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT NULL COMMENT '店铺地址',
  `phone` varchar(20) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT NULL COMMENT '联系电话',
  `description` text CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci COMMENT '店铺简介',
  `image` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT NULL COMMENT '店铺图片',
  `status` tinyint DEFAULT '1' COMMENT '营业状态（0-打烊，1-营业中）',
  `category_id` bigint DEFAULT NULL COMMENT '分类ID',
  `open_time` varchar(10) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT NULL COMMENT '营业开始时间',
  `close_time` varchar(10) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT NULL COMMENT '营业结束时间',
  `delivery_fee` decimal(10,2) DEFAULT '0.00' COMMENT '配送费',
  `min_order_amount` decimal(10,2) DEFAULT '0.00' COMMENT '起送金额',
  `create_time` datetime DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `update_time` datetime DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  `sales` int DEFAULT '0' COMMENT '月销量',
  `rating` decimal(2,1) DEFAULT '5.0' COMMENT '店铺评分',
  PRIMARY KEY (`id`),
  KEY `idx_status` (`status`),
  KEY `idx_category_id` (`category_id`)
) ENGINE=InnoDB AUTO_INCREMENT=8 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='店铺表';
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `store`
--

LOCK TABLES `store` WRITE;
/*!40000 ALTER TABLE `store` DISABLE KEYS */;
INSERT INTO `store` VALUES (1,'肯德基1111','北京市朝阳区建国路88号','400-823-8230','肯德基（KFC），全球知名快餐连锁品牌，主营炸鸡、汉堡等西式快餐','/common/download?name=7cd0c3a6-5671-4196-baef-3975aa67ac63.png',1,1,'06:00','23:00',5.00,20.00,'2026-02-13 00:55:47','2026-03-21 15:22:23',138,4.8),(2,'肯德基','北京市朝阳区','13800138000','麦当劳（McDonald\'s），全球最大快餐连锁企业，主营汉堡、薯条等','https://example.com/images/kfc.jpg',1,1,'06:00','23:00',5.00,20.00,'2026-03-19 14:58:55','2026-03-19 23:01:14',221,4.1),(3,'星巴克','北京市朝阳区建国路100号','400-820-6988','星巴克（Starbucks），全球知名咖啡连锁品牌，主营咖啡、茶饮等','https://example.com/images/starbucks.jpg',1,2,'07:00','22:00',3.00,15.00,'2026-02-13 00:55:47','2026-03-15 11:24:50',1056,4.6),(4,'必胜客1','北京市朝阳区建国路101号','400-812-3123','必胜客（Pizza Hut），全球知名披萨连锁品牌，主营披萨、意面等','https://example.com/images/pizzahut.jpg',1,1,'10:00','22:00',6.00,30.00,'2026-02-13 00:55:47','2026-03-06 00:14:15',187,4.7),(5,'喜茶16','北京市朝阳区建国路102号','400-888-8888','喜茶（HEYTEA），中国知名新式茶饮品牌，主营奶茶、果茶等','/common/download?name=b7f080fc-2823-48c0-94e9-c17c52980fa9.jpg',1,2,'09:00','22:00',4.00,10.00,'2026-02-13 00:55:47','2026-03-18 00:15:30',152,4.3),(6,'沙县','北京建国路22号','13722223333','沙县店铺描述','',1,NULL,'09:00','22:00',6.00,6.00,'2026-03-05 09:46:03','2026-03-05 20:10:25',0,5.0),(7,'兰州拉面','北京路3号','400-8888-8888','兰州拉面 牛肉面 凉面 牛肉干饺 牛肉炒饭 大盘鸡','https://example.com/images/kfc.jpg',1,NULL,'10:00','23:00',0.00,0.00,'2026-03-06 01:53:11','2026-03-15 11:24:45',0,5.0);
/*!40000 ALTER TABLE `store` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `store_balance`
--

DROP TABLE IF EXISTS `store_balance`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `store_balance` (
  `id` bigint NOT NULL AUTO_INCREMENT COMMENT '主键ID',
  `store_id` bigint NOT NULL COMMENT '店铺ID',
  `balance` decimal(10,2) NOT NULL DEFAULT '0.00' COMMENT '可提现金额',
  `total_revenue` decimal(10,2) NOT NULL DEFAULT '0.00' COMMENT '总营收',
  `withdrawn_amount` decimal(10,2) NOT NULL DEFAULT '0.00' COMMENT '已提现金额',
  `last_update_time` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '最后更新时间',
  `create_time` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_store_id` (`store_id`),
  CONSTRAINT `fk_store_balance_store` FOREIGN KEY (`store_id`) REFERENCES `store` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=6 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='店铺余额表';
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `store_balance`
--

LOCK TABLES `store_balance` WRITE;
/*!40000 ALTER TABLE `store_balance` DISABLE KEYS */;
INSERT INTO `store_balance` VALUES (1,1,11689.00,16505.00,5816.00,'2026-02-25 17:09:39','2026-02-25 16:27:58'),(2,2,3966.00,12658.70,10692.70,'2026-02-25 17:09:39','2026-02-25 16:27:58'),(3,3,42481.00,39481.00,0.00,'2026-02-25 17:11:18','2026-02-25 16:27:58'),(4,4,8371.00,4371.00,0.00,'2026-02-25 17:09:39','2026-02-25 16:27:58'),(5,5,4508.00,37492.00,37984.00,'2026-02-25 17:09:39','2026-02-25 16:27:58');
/*!40000 ALTER TABLE `store_balance` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `user`
--

DROP TABLE IF EXISTS `user`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `user` (
  `id` bigint NOT NULL AUTO_INCREMENT COMMENT '主键',
  `username` varchar(50) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT NULL COMMENT '用户名',
  `password` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL COMMENT '密码（BCrypt加密）',
  `name` varchar(50) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT NULL COMMENT '姓名',
  `phone` varchar(20) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL COMMENT '手机号',
  `email` varchar(100) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT NULL COMMENT '邮箱',
  `sex` tinyint DEFAULT NULL COMMENT '性别（0-女，1-男）',
  `id_number` varchar(18) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT NULL COMMENT '身份证号',
  `avatar` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT NULL COMMENT '头像',
  `status` tinyint DEFAULT '1' COMMENT '状态（0-禁用，1-正常）',
  `create_time` datetime DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `update_time` datetime DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_phone` (`phone`),
  KEY `idx_username` (`username`),
  KEY `idx_status` (`status`)
) ENGINE=InnoDB AUTO_INCREMENT=8 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='前端用户表';
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `user`
--

LOCK TABLES `user` WRITE;
/*!40000 ALTER TABLE `user` DISABLE KEYS */;
INSERT INTO `user` VALUES (1,'test1改名','$2a$10$zpa1eO0TOMZQDNarKvRkfOgSfRL5Xbz3qsRF/dmnyQfAMSAdz6bKG','测试用户1','13412341234','test1@example.com',0,'110101199001011234','https://example.com/avatar1.jpg',1,'2026-02-13 00:55:47','2026-03-04 02:09:50'),(2,'用户13900139002','$2a$10$KzP.pHszJ8LLwTlIaKa/Ke1SnUkH7VC5GMhiAdBAiXWuuzb/gf8Hu','测试用户2','13900139002','test2@example.com',0,'110101199002022345','https://example.com/avatar2.jpg',1,'2026-02-13 00:55:47','2026-03-19 15:26:21'),(3,'test3','$2a$10$mCypajnG86Xm/4/ZWDLGt.IXdu.2qo/LB457.UozU.A2Um1MNXozy','测试用户3','13900139003','test3@example.com',1,'110101199003033456','https://example.com/avatar3.jpg',1,'2026-02-13 00:55:47','2026-02-19 15:40:14'),(4,'李4','$2a$10$mmefTYNqymoZLNFUV8JdheyeZiDNVL.5jpqxVcB7sI92AFBIovhai','','19012341234','lifour@example.com',0,NULL,NULL,1,'2026-03-04 16:25:35','2026-03-04 16:47:56'),(5,NULL,'$2a$10$XF0.mQjtfolfR63cOskC.uG.STlA4np7eUFXjk73F04NdSgV7HsD2',NULL,'17012345678',NULL,NULL,NULL,NULL,1,'2026-03-04 16:49:13','2026-03-04 16:49:13'),(6,NULL,'$2a$10$REFQCkKCvrE.4NOeoY3THeesd24U5E6hN0U.t7DD7twpGKQvw19ki',NULL,'13800138000',NULL,NULL,NULL,NULL,1,'2026-03-18 22:29:41','2026-03-18 22:29:41'),(7,NULL,'$2a$10$q4lVLR8L0/DGPQjxLVYAz.CrJYBz2b4Dj33rtOq9CEaTr6n42qJH2',NULL,'13412221222',NULL,NULL,NULL,NULL,1,'2026-03-19 15:05:45','2026-03-19 15:05:45');
/*!40000 ALTER TABLE `user` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `user_addresses`
--

DROP TABLE IF EXISTS `user_addresses`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `user_addresses` (
  `id` bigint NOT NULL AUTO_INCREMENT COMMENT '主键',
  `user_id` bigint NOT NULL COMMENT '用户ID',
  `consignee` varchar(50) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL COMMENT '收货人姓名',
  `phone` varchar(20) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL COMMENT '手机号',
  `detail` varchar(200) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT NULL COMMENT '详细地址',
  `is_default` tinyint DEFAULT '0' COMMENT '是否默认（0-否，1-是）',
  `create_time` datetime DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `update_time` datetime DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  PRIMARY KEY (`id`),
  KEY `idx_user_id` (`user_id`),
  KEY `idx_is_default` (`is_default`),
  CONSTRAINT `fk_address_book_user` FOREIGN KEY (`user_id`) REFERENCES `user` (`id`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=10 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='地址簿表';
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `user_addresses`
--

LOCK TABLES `user_addresses` WRITE;
/*!40000 ALTER TABLE `user_addresses` DISABLE KEYS */;
INSERT INTO `user_addresses` VALUES (1,1,'张test1','13900139001','建国路88号1号楼test1室',1,'2026-02-13 00:55:47','2026-02-24 00:58:04'),(2,1,'张三','13900139001','建国路99号2号楼202室',0,'2026-02-13 00:55:47','2026-02-20 21:05:07'),(3,2,'李四','13900139002','test2路',0,'2026-02-24 11:44:29','2026-03-18 13:39:19'),(4,3,'王五','13900139003','test3大道test3街test3号test3户',1,'2026-02-24 14:30:03','2026-02-24 14:30:03'),(5,4,'19012341234','19012341234','19012341234的地址',1,'2026-03-17 07:57:12','2026-03-17 07:57:12'),(8,5,'17012345678','17012345678','17012345678的地址',1,'2026-03-18 16:09:03','2026-03-18 16:09:03'),(9,1,'张三','13800138000','北京市朝阳区某某街道某某小区1号楼101室',1,'2026-03-19 17:17:12','2026-03-19 17:17:12');
/*!40000 ALTER TABLE `user_addresses` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `withdrawal_record`
--

DROP TABLE IF EXISTS `withdrawal_record`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `withdrawal_record` (
  `id` bigint NOT NULL AUTO_INCREMENT COMMENT '主键ID',
  `store_id` bigint NOT NULL COMMENT '店铺ID',
  `amount` decimal(10,2) NOT NULL COMMENT '提现金额',
  `status` tinyint NOT NULL DEFAULT '0' COMMENT '提现状态：0-申请中，1-已通过，2-已拒绝',
  `bank_name` varchar(100) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT NULL COMMENT '银行名称',
  `bank_account` varchar(100) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT NULL COMMENT '银行账号',
  `account_name` varchar(100) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT NULL COMMENT '账户名称',
  `apply_time` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '申请时间',
  `process_time` datetime DEFAULT NULL COMMENT '处理时间',
  `remark` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT NULL COMMENT '备注',
  PRIMARY KEY (`id`),
  KEY `idx_store_id` (`store_id`),
  KEY `idx_status` (`status`),
  CONSTRAINT `fk_withdrawal_store` FOREIGN KEY (`store_id`) REFERENCES `store` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=13 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='提现记录表';
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `withdrawal_record`
--

LOCK TABLES `withdrawal_record` WRITE;
/*!40000 ALTER TABLE `withdrawal_record` DISABLE KEYS */;
INSERT INTO `withdrawal_record` VALUES (1,1,5816.00,1,'中国银行','6222021234567890123','测试账户','2026-02-26 15:00:51','2026-02-26 15:00:51',NULL),(8,5,37984.00,1,'中国银行','6222021234567890123','测试账户','2026-03-08 22:28:22','2026-03-08 22:28:22',NULL),(9,2,2276.70,1,'中国银行','6222021234567890123','测试账户','2026-03-08 22:42:52','2026-03-08 22:42:52',NULL),(10,2,8416.00,1,NULL,NULL,NULL,'2026-03-15 00:51:27','2026-03-15 00:51:27',NULL),(11,1,0.00,0,NULL,NULL,NULL,'2026-03-19 18:38:07','2026-03-19 10:36:48',NULL),(12,1,0.00,0,NULL,NULL,NULL,'2026-03-19 18:38:10','2026-03-19 10:36:48',NULL);
/*!40000 ALTER TABLE `withdrawal_record` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Dumping routines for database 'food_delivery'
--

--
-- Current Database: `mmall`
--

CREATE DATABASE /*!32312 IF NOT EXISTS*/ `mmall` /*!40100 DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci */ /*!80016 DEFAULT ENCRYPTION='N' */;

USE `mmall`;

--
-- Table structure for table `mmall_cart`
--

DROP TABLE IF EXISTS `mmall_cart`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `mmall_cart` (
  `id` int NOT NULL AUTO_INCREMENT,
  `user_id` int NOT NULL,
  `product_id` int DEFAULT NULL COMMENT '商品id',
  `quantity` int DEFAULT NULL COMMENT '数量',
  `checked` int DEFAULT NULL COMMENT '是否选择,1=已勾选,0=未勾选',
  `create_time` datetime DEFAULT NULL COMMENT '创建时间',
  `update_time` datetime DEFAULT NULL COMMENT '更新时间',
  PRIMARY KEY (`id`),
  KEY `user_id_index` (`user_id`) USING BTREE
) ENGINE=InnoDB AUTO_INCREMENT=146 DEFAULT CHARSET=utf8mb3;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `mmall_cart`
--

LOCK TABLES `mmall_cart` WRITE;
/*!40000 ALTER TABLE `mmall_cart` DISABLE KEYS */;
INSERT INTO `mmall_cart` VALUES (126,21,26,1,1,'2017-04-13 21:27:06','2017-04-13 21:27:06');
/*!40000 ALTER TABLE `mmall_cart` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `mmall_category`
--

DROP TABLE IF EXISTS `mmall_category`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `mmall_category` (
  `id` int NOT NULL AUTO_INCREMENT COMMENT '类别Id',
  `parent_id` int DEFAULT NULL COMMENT '父类别id当id=0时说明是根节点,一级类别',
  `name` varchar(50) DEFAULT NULL COMMENT '类别名称',
  `status` tinyint(1) DEFAULT '1' COMMENT '类别状态1-正常,2-已废弃',
  `sort_order` int DEFAULT NULL COMMENT '排序编号,同类展示顺序,数值相等则自然排序',
  `create_time` datetime DEFAULT NULL COMMENT '创建时间',
  `update_time` datetime DEFAULT NULL COMMENT '更新时间',
  PRIMARY KEY (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=100032 DEFAULT CHARSET=utf8mb3;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `mmall_category`
--

LOCK TABLES `mmall_category` WRITE;
/*!40000 ALTER TABLE `mmall_category` DISABLE KEYS */;
INSERT INTO `mmall_category` VALUES (100001,0,'家用电器',1,NULL,'2017-03-25 16:46:00','2017-03-25 16:46:00'),(100002,0,'数码3C',1,NULL,'2017-03-25 16:46:21','2017-03-25 16:46:21'),(100003,0,'服装箱包',1,NULL,'2017-03-25 16:49:53','2017-03-25 16:49:53'),(100004,0,'食品生鲜',1,NULL,'2017-03-25 16:50:19','2017-03-25 16:50:19'),(100005,0,'酒水饮料',1,NULL,'2017-03-25 16:50:29','2017-03-25 16:50:29'),(100006,100001,'冰箱',1,NULL,'2017-03-25 16:52:15','2017-03-25 16:52:15'),(100007,100001,'电视',1,NULL,'2017-03-25 16:52:26','2017-03-25 16:52:26'),(100008,100001,'洗衣机',1,NULL,'2017-03-25 16:52:39','2017-03-25 16:52:39'),(100009,100001,'空调',1,NULL,'2017-03-25 16:52:45','2017-03-25 16:52:45'),(100010,100001,'电热水器',1,NULL,'2017-03-25 16:52:54','2017-03-25 16:52:54'),(100011,100002,'电脑',1,NULL,'2017-03-25 16:53:18','2017-03-25 16:53:18'),(100012,100002,'手机',1,NULL,'2017-03-25 16:53:27','2017-03-25 16:53:27'),(100013,100002,'平板电脑',1,NULL,'2017-03-25 16:53:35','2017-03-25 16:53:35'),(100014,100002,'数码相机',1,NULL,'2017-03-25 16:53:56','2017-03-25 16:53:56'),(100015,100002,'3C配件',1,NULL,'2017-03-25 16:54:07','2017-03-25 16:54:07'),(100016,100003,'女装',1,NULL,'2017-03-25 16:54:44','2017-03-25 16:54:44'),(100017,100003,'帽子',1,NULL,'2017-03-25 16:54:51','2017-03-25 16:54:51'),(100018,100003,'旅行箱',1,NULL,'2017-03-25 16:55:02','2017-03-25 16:55:02'),(100019,100003,'手提包',1,NULL,'2017-03-25 16:55:09','2017-03-25 16:55:09'),(100020,100003,'保暖内衣',1,NULL,'2017-03-25 16:55:18','2017-03-25 16:55:18'),(100021,100004,'零食',1,NULL,'2017-03-25 16:55:30','2017-03-25 16:55:30'),(100022,100004,'生鲜',1,NULL,'2017-03-25 16:55:37','2017-03-25 16:55:37'),(100023,100004,'半成品菜',1,NULL,'2017-03-25 16:55:47','2017-03-25 16:55:47'),(100024,100004,'速冻食品',1,NULL,'2017-03-25 16:55:56','2017-03-25 16:55:56'),(100025,100004,'进口食品',1,NULL,'2017-03-25 16:56:06','2017-03-25 16:56:06'),(100026,100005,'白酒',1,NULL,'2017-03-25 16:56:22','2017-03-25 16:56:22'),(100027,100005,'红酒',1,NULL,'2017-03-25 16:56:30','2017-03-25 16:56:30'),(100028,100005,'饮料',1,NULL,'2017-03-25 16:56:37','2017-03-25 16:56:37'),(100029,100005,'调制鸡尾酒',1,NULL,'2017-03-25 16:56:45','2017-03-25 16:56:45'),(100030,100005,'进口洋酒',1,NULL,'2017-03-25 16:57:05','2017-03-25 16:57:05');
/*!40000 ALTER TABLE `mmall_category` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `mmall_order`
--

DROP TABLE IF EXISTS `mmall_order`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `mmall_order` (
  `id` int NOT NULL AUTO_INCREMENT COMMENT '订单id',
  `order_no` bigint DEFAULT NULL COMMENT '订单号',
  `user_id` int DEFAULT NULL COMMENT '用户id',
  `shipping_id` int DEFAULT NULL,
  `payment` decimal(20,2) DEFAULT NULL COMMENT '实际付款金额,单位是元,保留两位小数',
  `payment_type` int DEFAULT NULL COMMENT '支付类型,1-在线支付',
  `postage` int DEFAULT NULL COMMENT '运费,单位是元',
  `status` int DEFAULT NULL COMMENT '订单状态:0-已取消-10-未付款，20-已付款，40-已发货，50-交易成功，60-交易关闭',
  `payment_time` datetime DEFAULT NULL COMMENT '支付时间',
  `send_time` datetime DEFAULT NULL COMMENT '发货时间',
  `end_time` datetime DEFAULT NULL COMMENT '交易完成时间',
  `close_time` datetime DEFAULT NULL COMMENT '交易关闭时间',
  `create_time` datetime DEFAULT NULL COMMENT '创建时间',
  `update_time` datetime DEFAULT NULL COMMENT '更新时间',
  PRIMARY KEY (`id`),
  UNIQUE KEY `order_no_index` (`order_no`) USING BTREE
) ENGINE=InnoDB AUTO_INCREMENT=118 DEFAULT CHARSET=utf8mb3;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `mmall_order`
--

LOCK TABLES `mmall_order` WRITE;
/*!40000 ALTER TABLE `mmall_order` DISABLE KEYS */;
INSERT INTO `mmall_order` VALUES (103,1491753014256,1,25,13998.00,1,0,10,NULL,NULL,NULL,NULL,'2017-04-09 23:50:14','2017-04-09 23:50:14'),(104,1491830695216,1,26,13998.00,1,0,10,NULL,NULL,NULL,NULL,'2017-04-10 21:24:55','2017-04-10 21:24:55'),(105,1492089528889,1,29,3299.00,1,0,10,NULL,NULL,NULL,NULL,'2017-04-13 21:18:48','2017-04-13 21:18:48'),(106,1492090946105,1,29,27894.00,1,0,20,'2017-04-13 21:42:40',NULL,NULL,NULL,'2017-04-13 21:42:26','2017-04-13 21:42:41'),(107,1492091003128,1,29,8597.00,1,0,20,'2017-04-13 21:43:38',NULL,NULL,NULL,'2017-04-13 21:43:23','2017-04-13 21:43:38'),(108,1492091051313,1,29,1999.00,1,0,10,NULL,NULL,NULL,NULL,'2017-04-13 21:44:11','2017-04-13 21:44:11'),(109,1492091061513,1,29,6598.00,1,0,10,NULL,NULL,NULL,NULL,'2017-04-13 21:44:21','2017-04-13 21:44:21'),(110,1492091069563,1,29,3299.00,1,0,10,NULL,NULL,NULL,NULL,'2017-04-13 21:44:29','2017-04-13 21:44:29'),(111,1492091076073,1,29,4299.00,1,0,10,NULL,NULL,NULL,NULL,'2017-04-13 21:44:36','2017-04-13 21:44:36'),(112,1492091083720,1,29,3299.00,1,0,10,NULL,NULL,NULL,NULL,'2017-04-13 21:44:43','2017-04-13 21:44:43'),(113,1492091089794,1,29,6999.00,1,0,10,NULL,NULL,NULL,NULL,'2017-04-13 21:44:49','2017-04-13 21:44:49'),(114,1492091096400,1,29,6598.00,1,0,10,NULL,NULL,NULL,NULL,'2017-04-13 21:44:56','2017-04-13 21:44:56'),(115,1492091102371,1,29,3299.00,1,0,10,NULL,NULL,NULL,NULL,'2017-04-13 21:45:02','2017-04-13 21:45:02'),(116,1492091110004,1,29,8598.00,1,0,40,'2017-04-13 21:55:16','2017-04-13 21:55:31',NULL,NULL,'2017-04-13 21:45:09','2017-04-13 21:55:31'),(117,1492091141269,1,29,22894.00,1,0,20,'2017-04-13 21:46:06',NULL,NULL,NULL,'2017-04-13 21:45:41','2017-04-13 21:46:07');
/*!40000 ALTER TABLE `mmall_order` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `mmall_order_item`
--

DROP TABLE IF EXISTS `mmall_order_item`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `mmall_order_item` (
  `id` int NOT NULL AUTO_INCREMENT COMMENT '订单子表id',
  `user_id` int DEFAULT NULL,
  `order_no` bigint DEFAULT NULL,
  `product_id` int DEFAULT NULL COMMENT '商品id',
  `product_name` varchar(100) DEFAULT NULL COMMENT '商品名称',
  `product_image` varchar(500) DEFAULT NULL COMMENT '商品图片地址',
  `current_unit_price` decimal(20,2) DEFAULT NULL COMMENT '生成订单时的商品单价，单位是元,保留两位小数',
  `quantity` int DEFAULT NULL COMMENT '商品数量',
  `total_price` decimal(20,2) DEFAULT NULL COMMENT '商品总价,单位是元,保留两位小数',
  `create_time` datetime DEFAULT NULL,
  `update_time` datetime DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `order_no_index` (`order_no`) USING BTREE,
  KEY `order_no_user_id_index` (`user_id`,`order_no`) USING BTREE
) ENGINE=InnoDB AUTO_INCREMENT=135 DEFAULT CHARSET=utf8mb3;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `mmall_order_item`
--

LOCK TABLES `mmall_order_item` WRITE;
/*!40000 ALTER TABLE `mmall_order_item` DISABLE KEYS */;
INSERT INTO `mmall_order_item` VALUES (113,1,1491753014256,26,'Apple iPhone 7 Plus (A1661) 128G 玫瑰金色 移动联通电信4G手机','241997c4-9e62-4824-b7f0-7425c3c28917.jpeg',6999.00,2,13998.00,'2017-04-09 23:50:14','2017-04-09 23:50:14'),(114,1,1491830695216,26,'Apple iPhone 7 Plus (A1661) 128G 玫瑰金色 移动联通电信4G手机','241997c4-9e62-4824-b7f0-7425c3c28917.jpeg',6999.00,2,13998.00,'2017-04-10 21:24:55','2017-04-10 21:24:55'),(115,1,1492089528889,27,'Midea/美的 BCD-535WKZM(E)冰箱双开门对开门风冷无霜智能电家用','ac3e571d-13ce-4fad-89e8-c92c2eccf536.jpeg',3299.00,1,3299.00,'2017-04-13 21:18:48','2017-04-13 21:18:48'),(116,1,1492090946105,29,'Haier/海尔HJ100-1HU1 10公斤滚筒洗衣机全自动带烘干家用大容量 洗烘一体','173335a4-5dce-4afd-9f18-a10623724c4e.jpeg',4299.00,2,8598.00,'2017-04-13 21:42:26','2017-04-13 21:42:26'),(117,1,1492090946105,28,'4+64G送手环/Huawei/华为 nova 手机P9/P10plus青春','0093f5d3-bdb4-4fb0-bec5-5465dfd26363.jpeg',1999.00,1,1999.00,'2017-04-13 21:42:26','2017-04-13 21:42:26'),(118,1,1492090946105,27,'Midea/美的 BCD-535WKZM(E)冰箱双开门对开门风冷无霜智能电家用','ac3e571d-13ce-4fad-89e8-c92c2eccf536.jpeg',3299.00,1,3299.00,'2017-04-13 21:42:26','2017-04-13 21:42:26'),(119,1,1492090946105,26,'Apple iPhone 7 Plus (A1661) 128G 玫瑰金色 移动联通电信4G手机','241997c4-9e62-4824-b7f0-7425c3c28917.jpeg',6999.00,2,13998.00,'2017-04-13 21:42:26','2017-04-13 21:42:26'),(120,1,1492091003128,27,'Midea/美的 BCD-535WKZM(E)冰箱双开门对开门风冷无霜智能电家用','ac3e571d-13ce-4fad-89e8-c92c2eccf536.jpeg',3299.00,2,6598.00,'2017-04-13 21:43:23','2017-04-13 21:43:23'),(121,1,1492091003128,28,'4+64G送手环/Huawei/华为 nova 手机P9/P10plus青春','0093f5d3-bdb4-4fb0-bec5-5465dfd26363.jpeg',1999.00,1,1999.00,'2017-04-13 21:43:23','2017-04-13 21:43:23'),(122,1,1492091051313,28,'4+64G送手环/Huawei/华为 nova 手机P9/P10plus青春','0093f5d3-bdb4-4fb0-bec5-5465dfd26363.jpeg',1999.00,1,1999.00,'2017-04-13 21:44:11','2017-04-13 21:44:11'),(123,1,1492091061513,27,'Midea/美的 BCD-535WKZM(E)冰箱双开门对开门风冷无霜智能电家用','ac3e571d-13ce-4fad-89e8-c92c2eccf536.jpeg',3299.00,2,6598.00,'2017-04-13 21:44:21','2017-04-13 21:44:21'),(124,1,1492091069563,27,'Midea/美的 BCD-535WKZM(E)冰箱双开门对开门风冷无霜智能电家用','ac3e571d-13ce-4fad-89e8-c92c2eccf536.jpeg',3299.00,1,3299.00,'2017-04-13 21:44:29','2017-04-13 21:44:29'),(125,1,1492091076073,29,'Haier/海尔HJ100-1HU1 10公斤滚筒洗衣机全自动带烘干家用大容量 洗烘一体','173335a4-5dce-4afd-9f18-a10623724c4e.jpeg',4299.00,1,4299.00,'2017-04-13 21:44:36','2017-04-13 21:44:36'),(126,1,1492091083720,27,'Midea/美的 BCD-535WKZM(E)冰箱双开门对开门风冷无霜智能电家用','ac3e571d-13ce-4fad-89e8-c92c2eccf536.jpeg',3299.00,1,3299.00,'2017-04-13 21:44:43','2017-04-13 21:44:43'),(127,1,1492091089794,26,'Apple iPhone 7 Plus (A1661) 128G 玫瑰金色 移动联通电信4G手机','241997c4-9e62-4824-b7f0-7425c3c28917.jpeg',6999.00,1,6999.00,'2017-04-13 21:44:49','2017-04-13 21:44:49'),(128,1,1492091096400,27,'Midea/美的 BCD-535WKZM(E)冰箱双开门对开门风冷无霜智能电家用','ac3e571d-13ce-4fad-89e8-c92c2eccf536.jpeg',3299.00,2,6598.00,'2017-04-13 21:44:56','2017-04-13 21:44:56'),(129,1,1492091102371,27,'Midea/美的 BCD-535WKZM(E)冰箱双开门对开门风冷无霜智能电家用','ac3e571d-13ce-4fad-89e8-c92c2eccf536.jpeg',3299.00,1,3299.00,'2017-04-13 21:45:02','2017-04-13 21:45:02'),(130,1,1492091110004,29,'Haier/海尔HJ100-1HU1 10公斤滚筒洗衣机全自动带烘干家用大容量 洗烘一体','173335a4-5dce-4afd-9f18-a10623724c4e.jpeg',4299.00,2,8598.00,'2017-04-13 21:45:09','2017-04-13 21:45:09'),(131,1,1492091141269,26,'Apple iPhone 7 Plus (A1661) 128G 玫瑰金色 移动联通电信4G手机','241997c4-9e62-4824-b7f0-7425c3c28917.jpeg',6999.00,1,6999.00,'2017-04-13 21:45:41','2017-04-13 21:45:41'),(132,1,1492091141269,27,'Midea/美的 BCD-535WKZM(E)冰箱双开门对开门风冷无霜智能电家用','ac3e571d-13ce-4fad-89e8-c92c2eccf536.jpeg',3299.00,1,3299.00,'2017-04-13 21:45:41','2017-04-13 21:45:41'),(133,1,1492091141269,29,'Haier/海尔HJ100-1HU1 10公斤滚筒洗衣机全自动带烘干家用大容量 洗烘一体','173335a4-5dce-4afd-9f18-a10623724c4e.jpeg',4299.00,2,8598.00,'2017-04-13 21:45:41','2017-04-13 21:45:41'),(134,1,1492091141269,28,'4+64G送手环/Huawei/华为 nova 手机P9/P10plus青春','0093f5d3-bdb4-4fb0-bec5-5465dfd26363.jpeg',1999.00,2,3998.00,'2017-04-13 21:45:41','2017-04-13 21:45:41');
/*!40000 ALTER TABLE `mmall_order_item` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `mmall_pay_info`
--

DROP TABLE IF EXISTS `mmall_pay_info`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `mmall_pay_info` (
  `id` int NOT NULL AUTO_INCREMENT,
  `user_id` int DEFAULT NULL COMMENT '用户id',
  `order_no` bigint DEFAULT NULL COMMENT '订单号',
  `pay_platform` int DEFAULT NULL COMMENT '支付平台:1-支付宝,2-微信',
  `platform_number` varchar(200) DEFAULT NULL COMMENT '支付宝支付流水号',
  `platform_status` varchar(20) DEFAULT NULL COMMENT '支付宝支付状态',
  `create_time` datetime DEFAULT NULL COMMENT '创建时间',
  `update_time` datetime DEFAULT NULL COMMENT '更新时间',
  PRIMARY KEY (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=61 DEFAULT CHARSET=utf8mb3;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `mmall_pay_info`
--

LOCK TABLES `mmall_pay_info` WRITE;
/*!40000 ALTER TABLE `mmall_pay_info` DISABLE KEYS */;
INSERT INTO `mmall_pay_info` VALUES (53,1,1492090946105,1,'2017041321001004300200116250','WAIT_BUYER_PAY','2017-04-13 21:42:33','2017-04-13 21:42:33'),(54,1,1492090946105,1,'2017041321001004300200116250','TRADE_SUCCESS','2017-04-13 21:42:41','2017-04-13 21:42:41'),(55,1,1492091003128,1,'2017041321001004300200116251','WAIT_BUYER_PAY','2017-04-13 21:43:31','2017-04-13 21:43:31'),(56,1,1492091003128,1,'2017041321001004300200116251','TRADE_SUCCESS','2017-04-13 21:43:38','2017-04-13 21:43:38'),(57,1,1492091141269,1,'2017041321001004300200116252','WAIT_BUYER_PAY','2017-04-13 21:45:59','2017-04-13 21:45:59'),(58,1,1492091141269,1,'2017041321001004300200116252','TRADE_SUCCESS','2017-04-13 21:46:07','2017-04-13 21:46:07'),(59,1,1492091110004,1,'2017041321001004300200116396','WAIT_BUYER_PAY','2017-04-13 21:55:08','2017-04-13 21:55:08'),(60,1,1492091110004,1,'2017041321001004300200116396','TRADE_SUCCESS','2017-04-13 21:55:17','2017-04-13 21:55:17');
/*!40000 ALTER TABLE `mmall_pay_info` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `mmall_product`
--

DROP TABLE IF EXISTS `mmall_product`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `mmall_product` (
  `id` int NOT NULL AUTO_INCREMENT COMMENT '商品id',
  `category_id` int NOT NULL COMMENT '分类id,对应mmall_category表的主键',
  `name` varchar(100) NOT NULL COMMENT '商品名称',
  `subtitle` varchar(200) DEFAULT NULL COMMENT '商品副标题',
  `main_image` varchar(500) DEFAULT NULL COMMENT '产品主图,url相对地址',
  `sub_images` text COMMENT '图片地址,json格式,扩展用',
  `detail` text COMMENT '商品详情',
  `price` decimal(20,2) NOT NULL COMMENT '价格,单位-元保留两位小数',
  `stock` int NOT NULL COMMENT '库存数量',
  `status` int DEFAULT '1' COMMENT '商品状态.1-在售 2-下架 3-删除',
  `create_time` datetime DEFAULT NULL COMMENT '创建时间',
  `update_time` datetime DEFAULT NULL COMMENT '更新时间',
  PRIMARY KEY (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=30 DEFAULT CHARSET=utf8mb3;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `mmall_product`
--

LOCK TABLES `mmall_product` WRITE;
/*!40000 ALTER TABLE `mmall_product` DISABLE KEYS */;
INSERT INTO `mmall_product` VALUES (26,100002,'Apple iPhone 7 Plus (A1661) 128G 玫瑰金色 移动联通电信4G手机','iPhone 7，现更以红色呈现。','241997c4-9e62-4824-b7f0-7425c3c28917.jpeg','241997c4-9e62-4824-b7f0-7425c3c28917.jpeg,b6c56eb0-1748-49a9-98dc-bcc4b9788a54.jpeg,92f17532-1527-4563-aa1d-ed01baa0f7b2.jpeg,3adbe4f7-e374-4533-aa79-cc4a98c529bf.jpeg','<p><img alt=\"10000.jpg\" src=\"http://img.happymmall.com/00bce8d4-e9af-4c8d-b205-e6c75c7e252b.jpg\" width=\"790\" height=\"553\"><br></p><p><img alt=\"20000.jpg\" src=\"http://img.happymmall.com/4a70b4b4-01ee-46af-9468-31e67d0995b8.jpg\" width=\"790\" height=\"525\"><br></p><p><img alt=\"30000.jpg\" src=\"http://img.happymmall.com/0570e033-12d7-49b2-88f3-7a5d84157223.jpg\" width=\"790\" height=\"365\"><br></p><p><img alt=\"40000.jpg\" src=\"http://img.happymmall.com/50515c02-3255-44b9-a829-9e141a28c08a.jpg\" width=\"790\" height=\"525\"><br></p><p><img alt=\"50000.jpg\" src=\"http://img.happymmall.com/c138fc56-5843-4287-a029-91cf3732d034.jpg\" width=\"790\" height=\"525\"><br></p><p><img alt=\"60000.jpg\" src=\"http://img.happymmall.com/c92d1f8a-9827-453f-9d37-b10a3287e894.jpg\" width=\"790\" height=\"525\"><br></p><p><br></p><p><img alt=\"TB24p51hgFkpuFjSspnXXb4qFXa-1776456424.jpg\" src=\"http://img.happymmall.com/bb1511fc-3483-471f-80e5-c7c81fa5e1dd.jpg\" width=\"790\" height=\"375\"><br></p><p><br></p><p><img alt=\"shouhou.jpg\" src=\"http://img.happymmall.com/698e6fbe-97ea-478b-8170-008ad24030f7.jpg\" width=\"750\" height=\"150\"><br></p><p><img alt=\"999.jpg\" src=\"http://img.happymmall.com/ee276fe6-5d79-45aa-8393-ba1d210f9c89.jpg\" width=\"790\" height=\"351\"><br></p>',6999.00,9991,1,NULL,'2017-04-13 21:45:41'),(27,100006,'Midea/美的 BCD-535WKZM(E)冰箱双开门对开门风冷无霜智能电家用','送品牌烤箱，五一大促','ac3e571d-13ce-4fad-89e8-c92c2eccf536.jpeg','ac3e571d-13ce-4fad-89e8-c92c2eccf536.jpeg,4bb02f1c-62d5-48cc-b358-97b05af5740d.jpeg,36bdb49c-72ae-4185-9297-78829b54b566.jpeg','<p><img alt=\"miaoshu.jpg\" src=\"http://img.happymmall.com/9c5c74e6-6615-4aa0-b1fc-c17a1eff6027.jpg\" width=\"790\" height=\"444\"><br></p><p><img alt=\"miaoshu2.jpg\" src=\"http://img.happymmall.com/31dc1a94-f354-48b8-a170-1a1a6de8751b.jpg\" width=\"790\" height=\"1441\"><img alt=\"miaoshu3.jpg\" src=\"http://img.happymmall.com/7862594b-3063-4b52-b7d4-cea980c604e0.jpg\" width=\"790\" height=\"1442\"><img alt=\"miaoshu4.jpg\" src=\"http://img.happymmall.com/9a650563-dc85-44d6-b174-d6960cfb1d6a.jpg\" width=\"790\" height=\"1441\"><br></p>',3299.00,8876,1,'2017-04-13 18:51:54','2017-04-13 21:45:41'),(28,100012,'4+64G送手环/Huawei/华为 nova 手机P9/P10plus青春','NOVA青春版1999元','0093f5d3-bdb4-4fb0-bec5-5465dfd26363.jpeg','0093f5d3-bdb4-4fb0-bec5-5465dfd26363.jpeg,13da2172-4445-4eb5-a13f-c5d4ede8458c.jpeg,58d5d4b7-58d4-4948-81b6-2bae4f79bf02.jpeg','<p><img alt=\"11TB2fKK3cl0kpuFjSsziXXa.oVXa_!!1777180618.jpg\" src=\"http://img.happymmall.com/5c2d1c6d-9e09-48ce-bbdb-e833b42ff664.jpg\" width=\"790\" height=\"966\"><img alt=\"22TB2YP3AkEhnpuFjSZFpXXcpuXXa_!!1777180618.jpg\" src=\"http://img.happymmall.com/9a10b877-818f-4a27-b6f7-62887f3fb39d.jpg\" width=\"790\" height=\"1344\"><img alt=\"33TB2Yyshk.hnpuFjSZFpXXcpuXXa_!!1777180618.jpg\" src=\"http://img.happymmall.com/7d7fbd69-a3cb-4efe-8765-423bf8276e3e.jpg\" width=\"790\" height=\"700\"><img alt=\"TB2diyziB8kpuFjSspeXXc7IpXa_!!1777180618.jpg\" src=\"http://img.happymmall.com/1d7160d2-9dba-422f-b2a0-e92847ba6ce9.jpg\" width=\"790\" height=\"393\"><br></p>',1999.00,9994,1,'2017-04-13 18:57:18','2017-04-13 21:45:41'),(29,100008,'Haier/海尔HJ100-1HU1 10公斤滚筒洗衣机全自动带烘干家用大容量 洗烘一体','门店机型 德邦送货','173335a4-5dce-4afd-9f18-a10623724c4e.jpeg','173335a4-5dce-4afd-9f18-a10623724c4e.jpeg,42b1b8bc-27c7-4ee1-80ab-753d216a1d49.jpeg,2f1b3de1-1eb1-4c18-8ca2-518934931bec.jpeg','<p><img alt=\"1TB2WLZrcIaK.eBjSspjXXXL.XXa_!!2114960396.jpg\" src=\"http://img.happymmall.com/ffcce953-81bd-463c-acd1-d690b263d6df.jpg\" width=\"790\" height=\"920\"><img alt=\"2TB2zhOFbZCO.eBjSZFzXXaRiVXa_!!2114960396.jpg\" src=\"http://img.happymmall.com/58a7bd25-c3e7-4248-9dba-158ef2a90e70.jpg\" width=\"790\" height=\"1052\"><img alt=\"3TB27mCtb7WM.eBjSZFhXXbdWpXa_!!2114960396.jpg\" src=\"http://img.happymmall.com/2edbe9b3-28be-4a8b-a9c3-82e40703f22f.jpg\" width=\"790\" height=\"820\"><br></p>',4299.00,9993,1,'2017-04-13 19:07:47','2017-04-13 21:45:41');
/*!40000 ALTER TABLE `mmall_product` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `mmall_shipping`
--

DROP TABLE IF EXISTS `mmall_shipping`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `mmall_shipping` (
  `id` int NOT NULL AUTO_INCREMENT,
  `user_id` int DEFAULT NULL COMMENT '用户id',
  `receiver_name` varchar(20) DEFAULT NULL COMMENT '收货姓名',
  `receiver_phone` varchar(20) DEFAULT NULL COMMENT '收货固定电话',
  `receiver_mobile` varchar(20) DEFAULT NULL COMMENT '收货移动电话',
  `receiver_province` varchar(20) DEFAULT NULL COMMENT '省份',
  `receiver_city` varchar(20) DEFAULT NULL COMMENT '城市',
  `receiver_district` varchar(20) DEFAULT NULL COMMENT '区/县',
  `receiver_address` varchar(200) DEFAULT NULL COMMENT '详细地址',
  `receiver_zip` varchar(6) DEFAULT NULL COMMENT '邮编',
  `create_time` datetime DEFAULT NULL,
  `update_time` datetime DEFAULT NULL,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=33 DEFAULT CHARSET=utf8mb3;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `mmall_shipping`
--

LOCK TABLES `mmall_shipping` WRITE;
/*!40000 ALTER TABLE `mmall_shipping` DISABLE KEYS */;
INSERT INTO `mmall_shipping` VALUES (4,13,'geely','010','18688888888','北京','北京市','海淀区','中关村','100000','2017-01-22 14:26:25','2017-01-22 14:26:25'),(7,17,'Rosen','13800138000','13800138000','北京','北京',NULL,'中关村','100000','2017-03-29 12:11:01','2017-03-29 12:11:01'),(29,1,'吉利','13800138000','13800138000','北京','北京','海淀区','海淀区中关村','100000','2017-04-09 18:33:32','2017-04-09 18:33:32');
/*!40000 ALTER TABLE `mmall_shipping` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `mmall_user`
--

DROP TABLE IF EXISTS `mmall_user`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `mmall_user` (
  `id` int NOT NULL AUTO_INCREMENT COMMENT '用户表id',
  `username` varchar(50) NOT NULL COMMENT '用户名',
  `password` varchar(50) NOT NULL COMMENT '用户密码，MD5加密',
  `email` varchar(50) DEFAULT NULL,
  `phone` varchar(20) DEFAULT NULL,
  `question` varchar(100) DEFAULT NULL COMMENT '找回密码问题',
  `answer` varchar(100) DEFAULT NULL COMMENT '找回密码答案',
  `role` int NOT NULL COMMENT '角色0-管理员,1-普通用户',
  `create_time` datetime NOT NULL COMMENT '创建时间',
  `update_time` datetime NOT NULL COMMENT '最后一次更新时间',
  PRIMARY KEY (`id`),
  UNIQUE KEY `user_name_unique` (`username`) USING BTREE
) ENGINE=InnoDB AUTO_INCREMENT=22 DEFAULT CHARSET=utf8mb3;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `mmall_user`
--

LOCK TABLES `mmall_user` WRITE;
/*!40000 ALTER TABLE `mmall_user` DISABLE KEYS */;
INSERT INTO `mmall_user` VALUES (1,'admin','427338237BD929443EC5D48E24FD2B1A','admin@happymmall.com','13800138000','问题','答案',1,'2016-11-06 16:56:45','2017-04-04 19:27:36'),(13,'geely','08E9A6EA287E70E7E3F7C982BF7923AC','geely@happymmall.com','13800138000','问题','答案',0,'2016-11-19 22:19:25','2016-11-19 22:19:25'),(17,'rosen','095AC193FE2212EEC7A93E8FEFF11902','rosen1@happymmall.com','13800138000','问题','答案',0,'2017-03-17 10:51:33','2017-04-09 23:13:26'),(21,'soonerbetter','DE6D76FE7C40D5A1A8F04213F2BEFBEE','test06@happymmall.com','13800138000','105204','105204',0,'2017-04-13 21:26:22','2017-04-13 21:26:22');
/*!40000 ALTER TABLE `mmall_user` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Dumping routines for database 'mmall'
--

--
-- Current Database: `onlinetakeout`
--

CREATE DATABASE /*!32312 IF NOT EXISTS*/ `onlinetakeout` /*!40100 DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci */ /*!80016 DEFAULT ENCRYPTION='N' */;

USE `onlinetakeout`;

--
-- Table structure for table `categories`
--

DROP TABLE IF EXISTS `categories`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `categories` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `created_at` datetime(3) DEFAULT NULL,
  `updated_at` datetime(3) DEFAULT NULL,
  `deleted_at` datetime(3) DEFAULT NULL,
  `store_id` bigint unsigned DEFAULT NULL,
  `name` varchar(50) COLLATE utf8mb4_unicode_ci NOT NULL,
  `sort` bigint DEFAULT '0',
  PRIMARY KEY (`id`),
  KEY `idx_categories_deleted_at` (`deleted_at`),
  KEY `fk_categories_store` (`store_id`),
  CONSTRAINT `fk_categories_store` FOREIGN KEY (`store_id`) REFERENCES `stores` (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=10 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `categories`
--

LOCK TABLES `categories` WRITE;
/*!40000 ALTER TABLE `categories` DISABLE KEYS */;
INSERT INTO `categories` VALUES (1,NULL,NULL,NULL,1,'Burger',1),(2,NULL,NULL,NULL,1,'Fries',2),(3,NULL,NULL,NULL,1,'Drink',3),(4,NULL,NULL,NULL,2,'Fried Chicken',1),(5,NULL,NULL,NULL,2,'Burger',2),(6,NULL,NULL,NULL,2,'Drink',3),(7,NULL,NULL,NULL,3,'Pizza',1),(8,NULL,NULL,NULL,3,'Pasta',2),(9,NULL,NULL,NULL,3,'Drink',3);
/*!40000 ALTER TABLE `categories` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `employees`
--

DROP TABLE IF EXISTS `employees`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `employees` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `created_at` datetime(3) DEFAULT NULL,
  `updated_at` datetime(3) DEFAULT NULL,
  `deleted_at` datetime(3) DEFAULT NULL,
  `username` varchar(50) COLLATE utf8mb4_unicode_ci NOT NULL,
  `password` varchar(100) COLLATE utf8mb4_unicode_ci NOT NULL,
  `name` varchar(50) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `phone` varchar(20) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `email` varchar(100) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `status` bigint DEFAULT '1',
  PRIMARY KEY (`id`),
  UNIQUE KEY `username` (`username`),
  KEY `idx_employees_deleted_at` (`deleted_at`)
) ENGINE=InnoDB AUTO_INCREMENT=3 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `employees`
--

LOCK TABLES `employees` WRITE;
/*!40000 ALTER TABLE `employees` DISABLE KEYS */;
INSERT INTO `employees` VALUES (1,NULL,NULL,NULL,'admin','123456','Admin','13800138000','admin@example.com',1),(2,NULL,NULL,NULL,'employee1','123456','Employee1','13900139001','employee1@example.com',1);
/*!40000 ALTER TABLE `employees` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `foods`
--

DROP TABLE IF EXISTS `foods`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `foods` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `created_at` datetime(3) DEFAULT NULL,
  `updated_at` datetime(3) DEFAULT NULL,
  `deleted_at` datetime(3) DEFAULT NULL,
  `store_id` bigint unsigned DEFAULT NULL,
  `category_id` bigint unsigned DEFAULT NULL,
  `name` varchar(100) COLLATE utf8mb4_unicode_ci NOT NULL,
  `price` decimal(10,2) NOT NULL,
  `description` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `image` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `status` bigint DEFAULT '1',
  PRIMARY KEY (`id`),
  KEY `idx_foods_deleted_at` (`deleted_at`),
  KEY `fk_foods_store` (`store_id`),
  KEY `fk_foods_category` (`category_id`),
  CONSTRAINT `fk_foods_category` FOREIGN KEY (`category_id`) REFERENCES `categories` (`id`),
  CONSTRAINT `fk_foods_store` FOREIGN KEY (`store_id`) REFERENCES `stores` (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=13 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `foods`
--

LOCK TABLES `foods` WRITE;
/*!40000 ALTER TABLE `foods` DISABLE KEYS */;
INSERT INTO `foods` VALUES (1,NULL,NULL,NULL,1,1,'Big Mac',21.50,'Classic burger','burger1.jpg',1),(2,NULL,NULL,NULL,1,1,'Spicy Chicken Burger',18.50,'Spicy chicken burger','burger2.jpg',1),(3,NULL,NULL,NULL,1,2,'Large Fries',12.00,'Medium fries','fries1.jpg',1),(4,NULL,NULL,NULL,1,3,'Coke',9.00,'Medium coke','drink1.jpg',1),(5,NULL,NULL,NULL,2,4,'Original Chicken',15.00,'Classic original chicken','chicken1.jpg',1),(6,NULL,NULL,NULL,2,4,'Spicy Wings',12.00,'Spicy chicken wings','chicken2.jpg',1),(7,NULL,NULL,NULL,2,5,'Crispy Chicken Burger',19.00,'Crispy chicken burger','burger3.jpg',1),(8,NULL,NULL,NULL,2,6,'Nine Treasures Juice',11.00,'Mixed fruit juice','drink2.jpg',1),(9,NULL,NULL,NULL,3,7,'Super Supreme Pizza',89.00,'Multiple toppings','pizza1.jpg',1),(10,NULL,NULL,NULL,3,7,'Seafood Pizza',99.00,'Seafood toppings','pizza2.jpg',1),(11,NULL,NULL,NULL,3,8,'Classic Pasta',39.00,'Tomato sauce','pasta1.jpg',1),(12,NULL,NULL,NULL,3,9,'Iced Black Tea',12.00,'Chilled black tea','drink3.jpg',1);
/*!40000 ALTER TABLE `foods` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `order_items`
--

DROP TABLE IF EXISTS `order_items`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `order_items` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `created_at` datetime(3) DEFAULT NULL,
  `updated_at` datetime(3) DEFAULT NULL,
  `deleted_at` datetime(3) DEFAULT NULL,
  `order_id` bigint unsigned DEFAULT NULL,
  `food_id` bigint unsigned DEFAULT NULL,
  `quantity` bigint NOT NULL,
  `price` decimal(10,2) NOT NULL,
  PRIMARY KEY (`id`),
  KEY `idx_order_items_deleted_at` (`deleted_at`),
  KEY `fk_orders_items` (`order_id`),
  KEY `fk_order_items_food` (`food_id`),
  CONSTRAINT `fk_order_items_food` FOREIGN KEY (`food_id`) REFERENCES `foods` (`id`),
  CONSTRAINT `fk_orders_items` FOREIGN KEY (`order_id`) REFERENCES `orders` (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=9 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `order_items`
--

LOCK TABLES `order_items` WRITE;
/*!40000 ALTER TABLE `order_items` DISABLE KEYS */;
INSERT INTO `order_items` VALUES (1,NULL,NULL,NULL,1,1,1,21.50),(2,NULL,NULL,NULL,1,3,1,12.00),(3,NULL,NULL,NULL,1,4,1,9.00),(4,NULL,NULL,NULL,2,5,2,15.00),(5,NULL,NULL,NULL,2,7,1,19.00),(6,NULL,NULL,NULL,2,8,1,11.00),(7,NULL,NULL,NULL,3,9,1,89.00),(8,NULL,NULL,NULL,3,12,1,12.00);
/*!40000 ALTER TABLE `order_items` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `orders`
--

DROP TABLE IF EXISTS `orders`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `orders` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `created_at` datetime(3) DEFAULT NULL,
  `updated_at` datetime(3) DEFAULT NULL,
  `deleted_at` datetime(3) DEFAULT NULL,
  `user_id` bigint unsigned DEFAULT NULL,
  `store_id` bigint unsigned DEFAULT NULL,
  `total_amount` decimal(10,2) NOT NULL,
  `status` bigint DEFAULT '0',
  `address` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `phone` varchar(20) COLLATE utf8mb4_unicode_ci NOT NULL,
  PRIMARY KEY (`id`),
  KEY `idx_orders_deleted_at` (`deleted_at`),
  KEY `fk_orders_user` (`user_id`),
  KEY `fk_orders_store` (`store_id`),
  CONSTRAINT `fk_orders_store` FOREIGN KEY (`store_id`) REFERENCES `stores` (`id`),
  CONSTRAINT `fk_orders_user` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=4 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `orders`
--

LOCK TABLES `orders` WRITE;
/*!40000 ALTER TABLE `orders` DISABLE KEYS */;
INSERT INTO `orders` VALUES (1,'2026-03-13 13:04:24.885','2026-03-13 13:04:56.389',NULL,1,1,42.50,3,'Wangjing SOHO T1, Chaoyang District, Beijing','13812345678'),(2,'2026-03-13 13:04:24.888','2026-03-13 13:04:24.888',NULL,2,2,42.00,1,'No.1 Zhongguancun Street, Haidian District, Beijing','13987654321'),(3,'2026-03-13 13:04:24.890','2026-03-13 13:04:24.890',NULL,3,3,138.00,0,'No.88 Financial Street, Xicheng District, Beijing','13765432198');
/*!40000 ALTER TABLE `orders` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `stores`
--

DROP TABLE IF EXISTS `stores`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `stores` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `created_at` datetime(3) DEFAULT NULL,
  `updated_at` datetime(3) DEFAULT NULL,
  `deleted_at` datetime(3) DEFAULT NULL,
  `name` varchar(100) COLLATE utf8mb4_unicode_ci NOT NULL,
  `address` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `phone` varchar(20) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `status` bigint DEFAULT '1',
  PRIMARY KEY (`id`),
  KEY `idx_stores_deleted_at` (`deleted_at`)
) ENGINE=InnoDB AUTO_INCREMENT=4 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `stores`
--

LOCK TABLES `stores` WRITE;
/*!40000 ALTER TABLE `stores` DISABLE KEYS */;
INSERT INTO `stores` VALUES (1,NULL,NULL,NULL,'McDonald\'s','No.88 Jianguo Road, Chaoyang District, Beijing','010-12345678',1),(2,NULL,NULL,NULL,'KFC','No.1 Zhongguancun Street, Haidian District, Beijing','010-87654321',1),(3,NULL,NULL,NULL,'Pizza Hut','No.120 Xidan Street, Xicheng District, Beijing','010-11223344',1);
/*!40000 ALTER TABLE `stores` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `users`
--

DROP TABLE IF EXISTS `users`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `users` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `created_at` datetime(3) DEFAULT NULL,
  `updated_at` datetime(3) DEFAULT NULL,
  `deleted_at` datetime(3) DEFAULT NULL,
  `username` varchar(50) COLLATE utf8mb4_unicode_ci NOT NULL,
  `password` varchar(100) COLLATE utf8mb4_unicode_ci NOT NULL,
  `name` varchar(50) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `phone` varchar(20) COLLATE utf8mb4_unicode_ci NOT NULL,
  `address` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `username` (`username`),
  KEY `idx_users_deleted_at` (`deleted_at`)
) ENGINE=InnoDB AUTO_INCREMENT=6 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `users`
--

LOCK TABLES `users` WRITE;
/*!40000 ALTER TABLE `users` DISABLE KEYS */;
INSERT INTO `users` VALUES (1,NULL,NULL,NULL,'user1','123456','Zhang San','13812345678','Wangjing SOHO, Chaoyang District, Beijing'),(2,NULL,NULL,NULL,'user2','123456','Li Si','13987654321','Zhongguancun, Haidian District, Beijing'),(3,NULL,NULL,NULL,'user3','123456','Wang Wu','13765432198','Financial Street, Xicheng District, Beijing'),(4,'2026-03-13 12:29:10.859','2026-03-13 13:04:56.381',NULL,'testuser','123456','Test User','13800138000','Test Address');
/*!40000 ALTER TABLE `users` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Dumping routines for database 'onlinetakeout'
--

--
-- Current Database: `petshop`
--

CREATE DATABASE /*!32312 IF NOT EXISTS*/ `petshop` /*!40100 DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci */ /*!80016 DEFAULT ENCRYPTION='N' */;

USE `petshop`;

--
-- Table structure for table `activity`
--

DROP TABLE IF EXISTS `activity`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `activity` (
  `id` int NOT NULL AUTO_INCREMENT,
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  `description` text CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci,
  `end_time` timestamp NULL DEFAULT NULL,
  `name` varchar(100) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `start_time` timestamp NULL DEFAULT NULL,
  `status` varchar(20) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `type` varchar(50) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  `organizer` varchar(100) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT NULL COMMENT '娲诲姩缁勭粐鑰',
  `location` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT NULL COMMENT '娲诲姩鍦扮偣',
  `max_participants` int DEFAULT '0' COMMENT '鏈?ぇ鍙備笌浜烘暟',
  `current_participants` int DEFAULT '0' COMMENT '褰撳墠鍙備笌浜烘暟',
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `activity`
--

LOCK TABLES `activity` WRITE;
/*!40000 ALTER TABLE `activity` DISABLE KEYS */;
/*!40000 ALTER TABLE `activity` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `address`
--

DROP TABLE IF EXISTS `address`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `address` (
  `id` int NOT NULL AUTO_INCREMENT,
  `city` varchar(50) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `contact_name` varchar(50) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  `detail_address` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `district` varchar(50) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `is_default` bit(1) NOT NULL,
  `phone` varchar(20) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `province` varchar(50) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `updated_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  `user_id` int NOT NULL,
  PRIMARY KEY (`id`),
  KEY `FKda8tuywtf0gb6sedwk7la1pgi` (`user_id`),
  CONSTRAINT `FKda8tuywtf0gb6sedwk7la1pgi` FOREIGN KEY (`user_id`) REFERENCES `user` (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `address`
--

LOCK TABLES `address` WRITE;
/*!40000 ALTER TABLE `address` DISABLE KEYS */;
/*!40000 ALTER TABLE `address` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `admin`
--

DROP TABLE IF EXISTS `admin`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `admin` (
  `id` int NOT NULL AUTO_INCREMENT,
  `username` varchar(50) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `password` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `username` (`username`)
) ENGINE=InnoDB AUTO_INCREMENT=8 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `admin`
--

LOCK TABLES `admin` WRITE;
/*!40000 ALTER TABLE `admin` DISABLE KEYS */;
INSERT INTO `admin` VALUES (2,'superadmin','$2a$10$N.zmdr9k7uOCQb376NoUnuTJ8iAt6Z5EHsM8lE9lBOsl7iAt6Z5EH','2024-01-01 00:00:00','2024-01-01 00:00:00'),(3,'operator','$2a$10$N.zmdr9k7uOCQb376NoUnuTJ8iAt6Z5EHsM8lE9lBOsl7iAt6Z5EH','2024-01-01 00:00:00','2024-01-01 00:00:00'),(6,'admin','$2a$10$XIhTckH2R7h1ty/yq7hNAus/f/maHTq1Pp2wWwuomghLJix6kLBYe','2026-04-22 15:35:51','2026-04-22 15:35:51'),(7,'17012340001管理员','$2a$10$8YsMevtNKjmCV/ipA8hcI.C6CMDqETCq1McjcFuSnuydDfpFR.OLm','2026-04-23 15:14:40','2026-04-23 15:14:40');
/*!40000 ALTER TABLE `admin` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `announcement`
--

DROP TABLE IF EXISTS `announcement`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `announcement` (
  `id` int NOT NULL AUTO_INCREMENT,
  `title` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `content` text CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  `status` varchar(20) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=11 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `announcement`
--

LOCK TABLES `announcement` WRITE;
/*!40000 ALTER TABLE `announcement` DISABLE KEYS */;
INSERT INTO `announcement` VALUES (1,'平台上线公告','尊敬的用户，我们的宠物服务平台正式上线了！感谢您的支持与信任，我们将竭诚为您提供优质的宠物服务。','2024-01-01 03:00:00','2024-01-01 03:00:00',NULL),(2,'春节营业时间调整通知','春节期间（2024年2月10日-2月17日），部分商家营业时间有所调整，请提前预约。','2024-01-20 03:00:00','2024-01-20 03:00:00',NULL),(3,'新功能上线：在线预约系统升级','我们的在线预约系统已完成升级，新增了智能推荐、快速预约等功能，欢迎体验！','2024-02-01 03:00:00','2024-02-01 03:00:00',NULL),(4,'宠物健康知识讲座预告','我们将于2024年3月举办宠物健康知识讲座，邀请知名宠物医生分享养宠经验，敬请关注！','2024-02-15 03:00:00','2024-02-15 03:00:00',NULL),(5,'会员积分活动开启','即日起至2024年3月31日，注册会员可享受双倍积分优惠，积分可兑换精美礼品！','2024-02-20 03:00:00','2024-02-20 03:00:00',NULL),(6,'平台服务协议更新通知','我们更新了平台服务协议，请仔细阅读相关条款，继续使用即表示同意新协议。','2024-03-01 03:00:00','2024-03-01 03:00:00',NULL),(7,'春季宠物护理小贴士','春季是宠物换毛期，请注意给宠物梳毛、补充营养，定期进行健康检查。','2024-03-10 03:00:00','2024-03-10 03:00:00',NULL),(8,'商家入驻优惠政策','新商家入驻可享受首月免佣金优惠，名额有限，先到先得！','2024-03-15 03:00:00','2024-03-15 03:00:00',NULL),(9,'宠物摄影大赛即将开始','我们将于4月举办宠物摄影大赛，欢迎上传您家萌宠的精彩瞬间，赢取丰厚奖品！','2024-03-20 03:00:00','2024-03-20 03:00:00',NULL),(10,'系统维护通知','系统将于2024年3月25日凌晨2:00-6:00进行维护升级，届时服务将暂停，请提前安排。','2024-03-22 03:00:00','2024-03-22 03:00:00',NULL);
/*!40000 ALTER TABLE `announcement` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `appointment`
--

DROP TABLE IF EXISTS `appointment`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `appointment` (
  `id` int NOT NULL AUTO_INCREMENT,
  `user_id` int NOT NULL,
  `merchant_id` int NOT NULL,
  `service_id` int NOT NULL,
  `pet_id` int NOT NULL,
  `appointment_time` datetime NOT NULL,
  `status` enum('pending','confirmed','completed','cancelled') CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT 'pending',
  `total_price` decimal(10,2) DEFAULT NULL,
  `notes` text CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci,
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  `order_no` varchar(50) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT NULL COMMENT '棰勭害鍗曞彿',
  PRIMARY KEY (`id`),
  UNIQUE KEY `order_no` (`order_no`),
  KEY `pet_id` (`pet_id`),
  KEY `idx_appointment_merchant_id` (`merchant_id`),
  KEY `idx_appointment_user_id` (`user_id`),
  KEY `idx_appointment_service_id` (`service_id`),
  KEY `idx_appointment_status` (`status`),
  KEY `idx_appointment_appointment_time` (`appointment_time`),
  KEY `idx_appointment_order_no` (`order_no`),
  CONSTRAINT `appointment_ibfk_1` FOREIGN KEY (`user_id`) REFERENCES `user` (`id`),
  CONSTRAINT `appointment_ibfk_2` FOREIGN KEY (`merchant_id`) REFERENCES `merchant` (`id`),
  CONSTRAINT `appointment_ibfk_3` FOREIGN KEY (`service_id`) REFERENCES `service` (`id`),
  CONSTRAINT `appointment_ibfk_4` FOREIGN KEY (`pet_id`) REFERENCES `pet` (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=4008 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `appointment`
--

LOCK TABLES `appointment` WRITE;
/*!40000 ALTER TABLE `appointment` DISABLE KEYS */;
INSERT INTO `appointment` VALUES (1,1,1,1,1,'2024-02-01 10:00:00','completed',88.00,'希望能洗得干净一点','2024-01-25 01:00:00','2024-02-01 04:00:00',NULL),(2,1,1,2,1,'2024-02-05 14:00:00','completed',168.00,'剪个可爱的造型','2024-01-26 01:00:00','2024-02-05 08:00:00',NULL),(3,2,2,4,3,'2024-02-03 09:00:00','completed',298.00,'全面体检','2024-01-27 01:00:00','2024-02-03 03:00:00',NULL),(4,2,2,5,3,'2024-02-10 10:00:00','completed',128.00,'打疫苗','2024-01-28 01:00:00','2024-02-10 03:00:00',NULL),(5,3,3,7,5,'2024-02-08 14:00:00','completed',388.00,'训练坐下和握手','2024-01-29 01:00:00','2024-02-08 08:00:00',NULL),(6,3,4,9,6,'2024-02-12 15:00:00','completed',268.00,'做一次SPA','2024-01-30 01:00:00','2024-02-12 09:00:00',NULL),(7,4,5,12,7,'2024-02-15 10:00:00','completed',588.00,'拍一组艺术照','2024-01-31 01:00:00','2024-02-15 05:00:00',NULL),(8,5,6,14,9,'2024-02-18 09:00:00','completed',68.00,'接送服务','2024-02-01 01:00:00','2024-02-18 02:00:00',NULL),(9,6,8,17,11,'2024-02-20 14:00:00','completed',168.00,'按摩放松','2024-02-02 01:00:00','2024-02-20 08:00:00',NULL),(10,7,10,19,13,'2024-02-22 10:00:00','completed',128.00,'游泳锻炼','2024-02-03 01:00:00','2024-02-22 03:00:00',NULL),(11,8,1,1,15,'2024-02-25 11:00:00','confirmed',88.00,'洗澡服务','2024-02-04 01:00:00','2024-02-04 01:00:00',NULL),(12,9,2,4,17,'2024-02-26 09:00:00','confirmed',298.00,'体检服务','2024-02-05 01:00:00','2024-02-05 01:00:00',NULL),(13,10,3,7,19,'2024-02-27 14:00:00','confirmed',388.00,'训练服务','2024-02-06 01:00:00','2024-02-06 01:00:00',NULL),(14,11,4,9,21,'2024-02-28 15:00:00','confirmed',268.00,'SPA服务','2024-02-07 01:00:00','2024-02-07 01:00:00',NULL),(15,12,5,12,23,'2024-02-29 10:00:00','confirmed',588.00,'摄影服务','2024-02-08 01:00:00','2024-02-08 01:00:00',NULL),(16,13,6,14,25,'2024-03-01 09:00:00','pending',68.00,'接送服务','2024-02-09 01:00:00','2024-02-09 01:00:00',NULL),(17,14,8,17,26,'2024-03-02 14:00:00','pending',168.00,'按摩服务','2024-02-10 01:00:00','2024-02-10 01:00:00',NULL),(18,15,10,19,27,'2024-03-03 10:00:00','pending',128.00,'游泳服务','2024-02-11 01:00:00','2024-02-11 01:00:00',NULL),(19,16,1,2,28,'2024-03-04 11:00:00','pending',168.00,'美容服务','2024-02-12 01:00:00','2024-02-12 01:00:00',NULL),(20,17,2,5,29,'2024-03-05 09:00:00','pending',128.00,'疫苗服务','2024-02-13 01:00:00','2024-02-13 01:00:00',NULL),(21,18,3,8,30,'2024-03-06 14:00:00','pending',488.00,'行为矫正','2024-02-14 01:00:00','2024-02-14 01:00:00',NULL),(22,19,4,10,1,'2024-03-07 15:00:00','pending',38.00,'指甲修剪','2024-02-15 01:00:00','2024-02-15 01:00:00',NULL),(23,20,5,13,2,'2024-03-08 10:00:00','pending',288.00,'婚介服务','2024-02-16 01:00:00','2024-02-16 01:00:00',NULL),(24,1,6,15,3,'2024-03-09 09:00:00','pending',188.00,'上门服务','2024-02-17 01:00:00','2024-02-17 01:00:00',NULL),(25,2,8,18,4,'2024-03-10 14:00:00','pending',198.00,'牙齿清洁','2024-02-18 01:00:00','2024-02-18 01:00:00',NULL),(26,3,10,20,5,'2024-03-11 10:00:00','pending',168.00,'瑜伽课程','2024-02-19 01:00:00','2024-02-19 01:00:00',NULL),(27,4,1,3,7,'2024-02-01 18:00:00','cancelled',128.00,'寄养服务','2024-01-20 01:00:00','2024-01-30 02:00:00',NULL),(28,5,2,6,9,'2024-02-05 09:00:00','cancelled',98.00,'驱虫服务','2024-01-21 01:00:00','2024-02-01 02:00:00',NULL),(29,6,3,7,11,'2024-02-10 14:00:00','cancelled',388.00,'训练服务','2024-01-22 01:00:00','2024-02-08 02:00:00',NULL),(30,7,4,11,13,'2024-02-15 09:00:00','cancelled',58.00,'耳道清洁','2024-01-23 01:00:00','2024-02-10 02:00:00',NULL),(31,8,5,12,15,'2024-02-20 10:00:00','cancelled',588.00,'摄影服务','2024-01-24 01:00:00','2024-02-15 02:00:00',NULL),(32,9,6,16,17,'2024-03-12 09:00:00','pending',98.00,'日托服务','2024-02-20 01:00:00','2024-02-20 01:00:00',NULL),(33,10,8,21,19,'2024-03-13 11:00:00','pending',228.00,'造型服务','2024-02-21 01:00:00','2024-02-21 01:00:00',NULL),(34,11,10,22,21,'2024-03-14 09:00:00','pending',888.00,'绝育手术','2024-02-22 01:00:00','2024-02-22 01:00:00',NULL),(35,12,1,23,23,'2024-03-15 14:00:00','pending',0.00,'保险咨询','2024-02-23 01:00:00','2024-02-23 01:00:00',NULL),(36,13,2,24,25,'2024-03-16 15:00:00','pending',98.00,'营养咨询','2024-02-24 01:00:00','2024-02-24 01:00:00',NULL),(37,14,3,25,26,'2024-03-17 10:00:00','pending',688.00,'生日派对','2024-02-25 01:00:00','2024-02-25 01:00:00',NULL),(38,15,4,26,27,'2024-03-18 09:00:00','pending',1288.00,'殡葬服务','2024-02-26 01:00:00','2024-02-26 01:00:00',NULL),(39,16,8,27,28,'2024-03-19 14:00:00','pending',188.00,'心理咨询','2024-02-27 01:00:00','2024-02-27 01:00:00',NULL),(40,17,10,28,29,'2024-03-20 10:00:00','pending',288.00,'服装定制','2024-02-28 01:00:00','2024-02-28 01:00:00',NULL),(2001,2001,2001,2001,2001,'2024-01-25 14:00:00','pending',88.00,'需要给狗狗剪指甲','2026-04-22 14:31:59','2026-04-22 14:31:59',NULL),(2002,2001,2002,2002,2002,'2024-01-20 10:30:00','confirmed',150.00,'年度体检','2026-04-22 14:31:59','2026-04-22 14:31:59',NULL),(2003,2001,2003,2003,2001,'2024-01-15 09:00:00','completed',50.00,'寄养3天','2026-04-22 14:31:59','2026-04-22 14:31:59',NULL),(2004,2001,2001,2001,2002,'2024-01-10 15:00:00','cancelled',88.00,'临时有事取消','2026-04-22 14:31:59','2026-04-22 14:31:59',NULL),(3001,3001,3001,3001,3001,'2024-01-25 14:00:00','pending',88.00,'需要给狗狗剪指甲','2026-04-22 14:34:03','2026-04-22 14:34:03',NULL),(3002,3001,3002,3002,3002,'2024-01-20 10:30:00','confirmed',150.00,'年度体检','2026-04-22 14:34:03','2026-04-22 14:34:03',NULL),(3003,3001,3003,3003,3001,'2024-01-15 09:00:00','completed',50.00,'寄养3天','2026-04-22 14:34:03','2026-04-22 14:34:03',NULL),(3004,3001,3001,3001,3002,'2024-01-10 15:00:00','cancelled',88.00,'临时有事取消','2026-04-22 14:34:03','2026-04-22 14:34:03',NULL),(4001,4001,4001,4001,4001,'2024-01-25 14:00:00','pending',88.00,'需要给狗狗剪指甲','2026-04-22 14:36:04','2026-04-22 14:36:04',NULL),(4002,4001,4002,4002,4002,'2024-01-20 10:30:00','confirmed',150.00,'年度体检','2026-04-22 14:36:04','2026-04-22 14:36:04',NULL),(4003,4001,4003,4003,4001,'2024-01-15 09:00:00','completed',50.00,'寄养3天','2026-04-22 14:36:04','2026-04-22 14:36:04',NULL),(4004,4001,4001,4001,4002,'2024-01-10 15:00:00','cancelled',88.00,'临时有事取消','2026-04-22 14:36:04','2026-04-22 14:36:04',NULL),(4005,1,4006,4004,1,'2026-04-20 10:00:00','completed',50.00,NULL,'2026-04-22 15:59:14','2026-04-22 15:59:14',NULL),(4006,2,4006,4005,3,'2026-04-21 14:00:00','completed',80.00,NULL,'2026-04-22 15:59:14','2026-04-22 15:59:14',NULL),(4007,3,4006,4006,5,'2026-04-22 09:00:00','completed',100.00,NULL,'2026-04-22 15:59:14','2026-04-22 15:59:14',NULL);
/*!40000 ALTER TABLE `appointment` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `cart`
--

DROP TABLE IF EXISTS `cart`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `cart` (
  `id` int NOT NULL AUTO_INCREMENT,
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  `quantity` int NOT NULL,
  `updated_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  `product_id` int NOT NULL,
  `user_id` int NOT NULL,
  PRIMARY KEY (`id`),
  KEY `FK3d704slv66tw6x5hmbm6p2x3u` (`product_id`),
  KEY `FKl70asp4l4w0jmbm1tqyofho4o` (`user_id`),
  CONSTRAINT `FK3d704slv66tw6x5hmbm6p2x3u` FOREIGN KEY (`product_id`) REFERENCES `product` (`id`),
  CONSTRAINT `FKl70asp4l4w0jmbm1tqyofho4o` FOREIGN KEY (`user_id`) REFERENCES `user` (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `cart`
--

LOCK TABLES `cart` WRITE;
/*!40000 ALTER TABLE `cart` DISABLE KEYS */;
/*!40000 ALTER TABLE `cart` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `category`
--

DROP TABLE IF EXISTS `category`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `category` (
  `id` int NOT NULL AUTO_INCREMENT,
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  `description` text CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci,
  `icon` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `merchant_id` int NOT NULL,
  `name` varchar(100) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `product_count` int NOT NULL,
  `sort` int NOT NULL,
  `status` enum('enabled','disabled') CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT 'enabled',
  `updated_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `category`
--

LOCK TABLES `category` WRITE;
/*!40000 ALTER TABLE `category` DISABLE KEYS */;
/*!40000 ALTER TABLE `category` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `favorite`
--

DROP TABLE IF EXISTS `favorite`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `favorite` (
  `id` int NOT NULL AUTO_INCREMENT,
  `user_id` int NOT NULL,
  `merchant_id` int NOT NULL,
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  `product_id` int DEFAULT NULL,
  `service_id` int DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `user_id` (`user_id`),
  KEY `merchant_id` (`merchant_id`),
  KEY `FKbg4txsew6x3gl6r9swcq190hg` (`product_id`),
  KEY `FK523w88i2ia25cqq2hahcs66yk` (`service_id`),
  CONSTRAINT `favorite_ibfk_1` FOREIGN KEY (`user_id`) REFERENCES `user` (`id`),
  CONSTRAINT `favorite_ibfk_2` FOREIGN KEY (`merchant_id`) REFERENCES `merchant` (`id`),
  CONSTRAINT `FK523w88i2ia25cqq2hahcs66yk` FOREIGN KEY (`service_id`) REFERENCES `service` (`id`),
  CONSTRAINT `FKbg4txsew6x3gl6r9swcq190hg` FOREIGN KEY (`product_id`) REFERENCES `product` (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=4005 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `favorite`
--

LOCK TABLES `favorite` WRITE;
/*!40000 ALTER TABLE `favorite` DISABLE KEYS */;
INSERT INTO `favorite` VALUES (1,1,1,'2024-02-01 02:00:00',NULL,NULL),(2,1,2,'2024-02-02 02:00:00',NULL,NULL),(3,2,3,'2024-02-03 02:00:00',NULL,NULL),(4,2,4,'2024-02-04 02:00:00',NULL,NULL),(5,3,5,'2024-02-05 02:00:00',NULL,NULL),(6,3,6,'2024-02-06 02:00:00',NULL,NULL),(7,4,8,'2024-02-07 02:00:00',NULL,NULL),(8,4,10,'2024-02-08 02:00:00',NULL,NULL),(9,5,1,'2024-02-09 02:00:00',NULL,NULL),(10,5,2,'2024-02-10 02:00:00',NULL,NULL),(11,6,3,'2024-02-11 02:00:00',NULL,NULL),(12,6,4,'2024-02-12 02:00:00',NULL,NULL),(13,7,5,'2024-02-13 02:00:00',NULL,NULL),(14,7,6,'2024-02-14 02:00:00',NULL,NULL),(15,8,8,'2024-02-15 02:00:00',NULL,NULL),(16,8,10,'2024-02-16 02:00:00',NULL,NULL),(17,9,1,'2024-02-17 02:00:00',NULL,NULL),(18,9,2,'2024-02-18 02:00:00',NULL,NULL),(19,10,3,'2024-02-19 02:00:00',NULL,NULL),(20,10,4,'2024-02-20 02:00:00',NULL,NULL),(2001,2001,2001,'2026-04-22 14:31:59',NULL,NULL),(2002,2001,2002,'2026-04-22 14:31:59',NULL,NULL),(2003,2001,2003,'2026-04-22 14:31:59',NULL,NULL),(2004,2001,2004,'2026-04-22 14:31:59',NULL,NULL),(4001,4001,4001,'2026-04-22 14:36:04',NULL,NULL),(4002,4001,4002,'2026-04-22 14:36:04',NULL,NULL),(4003,4001,4003,'2026-04-22 14:36:04',NULL,NULL),(4004,4001,4004,'2026-04-22 14:36:04',NULL,NULL);
/*!40000 ALTER TABLE `favorite` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `forum_comment`
--

DROP TABLE IF EXISTS `forum_comment`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `forum_comment` (
  `id` int NOT NULL AUTO_INCREMENT,
  `post_id` int NOT NULL,
  `user_id` int NOT NULL,
  `content` text CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `post_id` (`post_id`),
  KEY `user_id` (`user_id`),
  CONSTRAINT `forum_comment_ibfk_1` FOREIGN KEY (`post_id`) REFERENCES `forum_post` (`id`),
  CONSTRAINT `forum_comment_ibfk_2` FOREIGN KEY (`user_id`) REFERENCES `user` (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=41 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `forum_comment`
--

LOCK TABLES `forum_comment` WRITE;
/*!40000 ALTER TABLE `forum_comment` DISABLE KEYS */;
INSERT INTO `forum_comment` VALUES (1,1,2,'写得真好！我也是新手，学到了很多。','2024-02-01 07:00:00'),(2,1,3,'英短蓝猫真的很可爱，我也想养一只！','2024-02-01 08:00:00'),(3,2,1,'金毛真的很聪明，训练起来应该不难。','2024-02-02 07:00:00'),(4,2,4,'请问训练大概花了多长时间？','2024-02-02 08:00:00'),(5,3,5,'柯基真的太可爱了，特别是那个小短腿！','2024-02-03 07:00:00'),(6,3,6,'柯基的腰真的要注意保护，容易得腰椎病。','2024-02-03 08:00:00'),(7,4,7,'我也遇到同样的问题，期待大家的解答！','2024-02-04 07:00:00'),(8,4,8,'可以试试给猫咪梳毛，每天梳一梳会好很多。','2024-02-04 08:00:00'),(9,5,9,'这个时间表太有用了，收藏了！','2024-02-05 07:00:00'),(10,5,10,'请问幼猫第一针疫苗应该什么时候打？','2024-02-05 08:00:00'),(11,6,11,'选择猫粮真的太难了，品牌太多了。','2024-02-06 07:00:00'),(12,6,12,'建议选择无谷猫粮，对猫咪健康更好。','2024-02-06 08:00:00'),(13,7,13,'拉布拉多真的很温顺，很适合家庭养。','2024-02-07 07:00:00'),(14,7,14,'训练拉布拉多需要很大的耐心。','2024-02-07 08:00:00'),(15,8,15,'哈士奇拆家是出了名的，我家也是！','2024-02-08 07:00:00'),(16,8,16,'可以多带它出去运动，消耗精力。','2024-02-08 08:00:00'),(17,9,17,'绝育确实有利有弊，要慎重考虑。','2024-02-09 07:00:00'),(18,9,18,'我家猫咪绝育后性格变得更温顺了。','2024-02-09 08:00:00'),(19,10,19,'猫狗双全真的很幸福！','2024-02-10 07:00:00'),(20,10,20,'让它们从小一起长大，会更容易相处。','2024-02-10 08:00:00'),(21,11,1,'边牧真的超级聪明，学东西特别快！','2024-02-11 07:00:00'),(22,11,2,'边牧需要大量的运动，不然会很焦躁。','2024-02-11 08:00:00'),(23,12,3,'雪纳瑞的造型真的很多样，很可爱！','2024-02-12 07:00:00'),(24,12,4,'请问美容大概需要多少钱？','2024-02-12 08:00:00'),(25,13,5,'柴犬的微笑真的太治愈了！','2024-02-13 07:00:00'),(26,13,6,'柴犬有时候也很倔强，不好训练。','2024-02-13 08:00:00'),(27,14,7,'贵宾犬的毛色护理确实很重要。','2024-02-14 07:00:00'),(28,14,8,'可以用一些美毛产品，效果不错。','2024-02-14 08:00:00'),(29,15,9,'加菲猫真的很可爱，但是要注意眼部护理。','2024-02-15 07:00:00'),(30,15,10,'加菲猫容易有呼吸道问题，要注意。','2024-02-15 08:00:00'),(31,16,11,'选择玩具真的要看宠物的喜好。','2024-02-16 07:00:00'),(32,16,12,'我家猫咪最喜欢逗猫棒，百玩不厌。','2024-02-16 08:00:00'),(33,17,13,'带宠物旅行真的要准备很多东西。','2024-02-17 07:00:00'),(34,17,14,'航空箱是必备的，要提前准备。','2024-02-17 08:00:00'),(35,18,15,'折耳猫的健康问题确实要重视。','2024-02-18 07:00:00'),(36,18,16,'建议定期带折耳猫去做检查。','2024-02-18 08:00:00'),(37,19,17,'培养良好习惯真的很重要！','2024-02-19 07:00:00'),(38,19,18,'从小培养比长大后再训练容易得多。','2024-02-19 08:00:00'),(39,20,19,'宠物摄影真的很有趣！','2024-02-20 07:00:00'),(40,20,20,'请问用什么相机拍的效果比较好？','2024-02-20 08:00:00');
/*!40000 ALTER TABLE `forum_comment` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `forum_post`
--

DROP TABLE IF EXISTS `forum_post`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `forum_post` (
  `id` int NOT NULL AUTO_INCREMENT,
  `user_id` int NOT NULL,
  `title` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `content` text CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `view_count` int DEFAULT '0',
  `like_count` int DEFAULT '0',
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `user_id` (`user_id`),
  CONSTRAINT `forum_post_ibfk_1` FOREIGN KEY (`user_id`) REFERENCES `user` (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=21 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `forum_post`
--

LOCK TABLES `forum_post` WRITE;
/*!40000 ALTER TABLE `forum_post` DISABLE KEYS */;
INSERT INTO `forum_post` VALUES (1,1,'新手养猫指南：如何照顾你的第一只猫','大家好，我是一名新手铲屎官，最近刚养了一只英短蓝猫。想和大家分享一下我的养猫经验，希望对其他新手有所帮助。首先，要准备好猫粮、猫砂、猫窝等基本用品...',1256,89,'2024-02-01 06:00:00','2024-02-01 06:00:00'),(2,2,'金毛犬的训练心得分享','我家豆豆是一只3岁的金毛，经过一年的训练，现在已经学会了坐下、握手、趴下、等待等基本指令。今天想和大家分享一下我的训练心得...',986,67,'2024-02-02 06:00:00','2024-02-02 06:00:00'),(3,3,'柯基犬的日常护理注意事项','养柯基的朋友都知道，柯基虽然可爱，但是护理起来也有不少注意事项。今天想和大家聊聊柯基的日常护理，包括饮食、运动、毛发护理等方面...',756,45,'2024-02-03 06:00:00','2024-02-03 06:00:00'),(4,4,'猫咪掉毛严重怎么办？','最近我家咪咪掉毛特别严重，家里到处都是猫毛，真的很头疼。有没有什么好的方法可以减少猫咪掉毛呢？求大家支招！',1589,102,'2024-02-04 06:00:00','2024-02-04 06:00:00'),(5,5,'宠物疫苗接种时间表','很多新手铲屎官可能不知道宠物应该在什么时候接种疫苗。今天我整理了一份详细的疫苗接种时间表，希望对大家有所帮助...',2345,156,'2024-02-05 06:00:00','2024-02-05 06:00:00'),(6,6,'如何选择适合自己宠物的猫粮/狗粮','市面上的宠物粮品牌太多了，让人眼花缭乱。今天想和大家聊聊如何选择适合自己宠物的猫粮/狗粮，主要从营养成分、品牌信誉、价格等方面考虑...',1890,134,'2024-02-06 06:00:00','2024-02-06 06:00:00'),(7,7,'拉布拉多犬的性格特点与训练技巧','拉布拉多是非常聪明的犬种，性格温顺，很适合家庭饲养。今天想和大家分享一下拉布拉多的性格特点以及训练技巧...',1123,78,'2024-02-07 06:00:00','2024-02-07 06:00:00'),(8,8,'哈士奇拆家怎么办？','我家毛毛是一只2岁的哈士奇，最近开始疯狂拆家，沙发、鞋子、电线都被咬坏了。有没有什么好的方法可以阻止它拆家？求支招！',2156,189,'2024-02-08 06:00:00','2024-02-08 06:00:00'),(9,9,'宠物绝育的利与弊','关于宠物绝育，一直有很多争议。今天想和大家客观地讨论一下宠物绝育的利与弊，帮助大家做出更好的决定...',1678,145,'2024-02-09 06:00:00','2024-02-09 06:00:00'),(10,10,'如何让猫咪和狗狗和平相处','很多家庭同时养了猫和狗，但是让它们和平相处并不容易。今天想和大家分享一些让猫咪和狗狗和平相处的小技巧...',1345,98,'2024-02-10 06:00:00','2024-02-10 06:00:00'),(11,11,'边境牧羊犬的智商到底有多高？','边牧是公认的最聪明的犬种之一。今天想和大家聊聊边牧的智商到底有多高，以及如何发挥它们的聪明才智...',987,67,'2024-02-11 06:00:00','2024-02-11 06:00:00'),(12,12,'雪纳瑞的美容造型分享','雪纳瑞的造型真的很多样化，今天想和大家分享一些雪纳瑞的美容造型，包括标准造型、泰迪造型、婴儿造型等...',876,56,'2024-02-12 06:00:00','2024-02-12 06:00:00'),(13,13,'柴犬的微笑为什么那么治愈？','柴犬的微笑真的太治愈了！今天想和大家聊聊柴犬为什么会有这样的表情，以及如何让柴犬保持开心...',1567,123,'2024-02-13 06:00:00','2024-02-13 06:00:00'),(14,14,'贵宾犬的毛色护理技巧','贵宾犬的毛色很容易褪色或者变黄，今天想和大家分享一些贵宾犬毛色护理的技巧，让你的贵宾保持漂亮的毛色...',765,45,'2024-02-14 06:00:00','2024-02-14 06:00:00'),(15,15,'加菲猫的饲养注意事项','加菲猫因为脸部扁平，有一些特殊的饲养注意事项。今天想和大家分享一下加菲猫的饲养经验...',654,34,'2024-02-15 06:00:00','2024-02-15 06:00:00'),(16,16,'如何给宠物选择合适的玩具','市面上的宠物玩具太多了，如何选择合适的玩具呢？今天想和大家聊聊如何根据宠物的性格和喜好选择玩具...',543,23,'2024-02-16 06:00:00','2024-02-16 06:00:00'),(17,17,'宠物旅行必备物品清单','想带宠物出去旅行，但是不知道要准备什么？今天我整理了一份宠物旅行必备物品清单，希望对大家有所帮助...',432,12,'2024-02-17 06:00:00','2024-02-17 06:00:00'),(18,18,'折耳猫的健康问题及护理','折耳猫虽然可爱，但是有一些遗传性的健康问题。今天想和大家聊聊折耳猫的健康问题以及日常护理...',321,11,'2024-02-18 06:00:00','2024-02-18 06:00:00'),(19,19,'如何培养宠物的良好习惯','良好的习惯要从小培养，今天想和大家分享一些培养宠物良好习惯的方法，包括定点排便、不乱叫、不咬人等...',2345,167,'2024-02-19 06:00:00','2024-02-19 06:00:00'),(20,20,'宠物摄影技巧分享','想给宠物拍出好看的照片吗？今天想和大家分享一些宠物摄影的技巧，包括光线、角度、构图等方面...',1876,134,'2024-02-20 06:00:00','2024-02-20 06:00:00');
/*!40000 ALTER TABLE `forum_post` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `merchant`
--

DROP TABLE IF EXISTS `merchant`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `merchant` (
  `id` int NOT NULL AUTO_INCREMENT,
  `name` varchar(100) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `contact_person` varchar(50) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `phone` varchar(20) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `email` varchar(100) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `password` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `address` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `logo` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `status` enum('pending','approved','rejected') CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT 'pending',
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  `rating` decimal(3,2) DEFAULT '0.00' COMMENT '鍟嗗?璇勫垎',
  `rejection_reason` text CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci COMMENT '瀹℃牳鎷掔粷鍘熷洜',
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_phone` (`phone`),
  KEY `idx_merchant_status` (`status`),
  KEY `idx_merchant_rating` (`rating`)
) ENGINE=InnoDB AUTO_INCREMENT=4008 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `merchant`
--

LOCK TABLES `merchant` WRITE;
/*!40000 ALTER TABLE `merchant` DISABLE KEYS */;
INSERT INTO `merchant` VALUES (1,'萌宠乐园','张经理','13900139001','merchant1@pet.com','$2a$10$N.zmdr9k7uOCQb376NoUnuTJ8iAt6Z5EHsM8lE9lBOsl7iAt6Z5EH','北京市朝阳区建国路88号','https://picsum.photos/seed/merchant1/200/200','approved','2024-01-01 02:00:00','2024-01-01 02:00:00',0.00,NULL),(2,'爱宠之家','李经理','13900139002','merchant2@pet.com','$2a$10$N.zmdr9k7uOCQb376NoUnuTJ8iAt6Z5EHsM8lE9lBOsl7iAt6Z5EH','上海市浦东新区陆家嘴环路100号','https://picsum.photos/seed/merchant2/200/200','approved','2024-01-02 02:00:00','2024-01-02 02:00:00',0.00,NULL),(3,'宠物天堂','王经理','13900139003','merchant3@pet.com','$2a$10$N.zmdr9k7uOCQb376NoUnuTJ8iAt6Z5EHsM8lE9lBOsl7iAt6Z5EH','广州市天河区天河路385号','https://picsum.photos/seed/merchant3/200/200','approved','2024-01-03 02:00:00','2024-01-03 02:00:00',0.00,NULL),(4,'毛孩子宠物店','赵经理','13900139004','merchant4@pet.com','$2a$10$N.zmdr9k7uOCQb376NoUnuTJ8iAt6Z5EHsM8lE9lBOsl7iAt6Z5EH','深圳市南山区科技园南路18号','https://picsum.photos/seed/merchant4/200/200','approved','2024-01-04 02:00:00','2024-01-04 02:00:00',0.00,NULL),(5,'快乐宠物坊','孙经理','13900139005','merchant5@pet.com','$2a$10$N.zmdr9k7uOCQb376NoUnuTJ8iAt6Z5EHsM8lE9lBOsl7iAt6Z5EH','杭州市西湖区文三路398号','https://picsum.photos/seed/merchant5/200/200','approved','2024-01-05 02:00:00','2024-01-05 02:00:00',0.00,NULL),(6,'宠物世界','周经理','13900139006','merchant6@pet.com','$2a$10$N.zmdr9k7uOCQb376NoUnuTJ8iAt6Z5EHsM8lE9lBOsl7iAt6Z5EH','成都市锦江区春熙路88号','https://picsum.photos/seed/merchant6/200/200','approved','2024-01-06 02:00:00','2024-01-06 02:00:00',0.00,NULL),(7,'萌宠驿站','吴经理','13900139007','merchant7@pet.com','$2a$10$N.zmdr9k7uOCQb376NoUnuTJ8iAt6Z5EHsM8lE9lBOsl7iAt6Z5EH','武汉市江汉区解放大道688号','https://picsum.photos/seed/merchant7/200/200','pending','2024-01-07 02:00:00','2024-01-07 02:00:00',0.00,NULL),(8,'宠物乐园','郑经理','13900139008','merchant8@pet.com','$2a$10$N.zmdr9k7uOCQb376NoUnuTJ8iAt6Z5EHsM8lE9lBOsl7iAt6Z5EH','南京市鼓楼区中山路18号','https://picsum.photos/seed/merchant8/200/200','approved','2024-01-08 02:00:00','2024-01-08 02:00:00',0.00,NULL),(9,'爱宠生活馆','刘经理','13900139009','merchant9@pet.com','$2a$10$N.zmdr9k7uOCQb376NoUnuTJ8iAt6Z5EHsM8lE9lBOsl7iAt6Z5EH','西安市雁塔区小寨东路128号','https://picsum.photos/seed/merchant9/200/200','rejected','2024-01-09 02:00:00','2024-01-09 02:00:00',0.00,NULL),(10,'宠物小镇','陈经理','13900139010','merchant10@pet.com','$2a$10$N.zmdr9k7uOCQb376NoUnuTJ8iAt6Z5EHsM8lE9lBOsl7iAt6Z5EH','重庆市渝中区解放碑步行街88号','https://picsum.photos/seed/merchant10/200/200','approved','2024-01-10 02:00:00','2024-01-10 02:00:00',0.00,NULL),(101,'爱心宠物美容会所','张经理','13888888881','grooming1@example.com','$2a$10$eS5vZq7s8j5f6g7h8i9j0k','北京市朝阳区建国路88号',NULL,'approved','2026-04-22 14:29:10','2026-04-22 14:29:10',0.00,NULL),(102,'宠物健康医院','李医生','13888888882','hospital1@example.com','$2a$10$eS5vZq7s8j5f6g7h8i9j0k','北京市海淀区中关村大街1号',NULL,'approved','2026-04-22 14:29:10','2026-04-22 14:29:10',0.00,NULL),(103,'快乐宠物寄养中心','王主管','13888888883','boarding1@example.com','$2a$10$eS5vZq7s8j5f6g7h8i9j0k','北京市丰台区丰台路100号',NULL,'approved','2026-04-22 14:29:10','2026-04-22 14:29:10',0.00,NULL),(104,'宠物用品专卖店','赵老板','13888888884','store1@example.com','$2a$10$eS5vZq7s8j5f6g7h8i9j0k','北京市西城区西单大街120号',NULL,'approved','2026-04-22 14:29:10','2026-04-22 14:29:10',0.00,NULL),(2001,'爱心宠物美容会所','张经理','13999999991','grooming2@example.com','$2a$10$eS5vZq7s8j5f6g7h8i9j0k','北京市朝阳区建国路88号',NULL,'approved','2026-04-22 14:31:59','2026-04-22 14:31:59',0.00,NULL),(2002,'宠物健康医院','李医生','13999999992','hospital2@example.com','$2a$10$eS5vZq7s8j5f6g7h8i9j0k','北京市海淀区中关村大街1号',NULL,'approved','2026-04-22 14:31:59','2026-04-22 14:31:59',0.00,NULL),(2003,'快乐宠物寄养中心','王主管','13999999993','boarding2@example.com','$2a$10$eS5vZq7s8j5f6g7h8i9j0k','北京市丰台区丰台路100号',NULL,'approved','2026-04-22 14:31:59','2026-04-22 14:31:59',0.00,NULL),(2004,'宠物用品专卖店','赵老板','13999999994','store2@example.com','$2a$10$eS5vZq7s8j5f6g7h8i9j0k','北京市西城区西单大街120号',NULL,'approved','2026-04-22 14:31:59','2026-04-22 14:31:59',0.00,NULL),(3001,'爱心宠物美容会所','张经理','13777777771','grooming3@example.com','$2a$10$eS5vZq7s8j5f6g7h8i9j0k','北京市朝阳区建国路88号',NULL,'approved','2026-04-22 14:34:03','2026-04-22 14:34:03',0.00,NULL),(3002,'宠物健康医院','李医生','13777777772','hospital3@example.com','$2a$10$eS5vZq7s8j5f6g7h8i9j0k','北京市海淀区中关村大街1号',NULL,'approved','2026-04-22 14:34:03','2026-04-22 14:34:03',0.00,NULL),(3003,'快乐宠物寄养中心','王主管','13777777773','boarding3@example.com','$2a$10$eS5vZq7s8j5f6g7h8i9j0k','北京市丰台区丰台路100号',NULL,'approved','2026-04-22 14:34:03','2026-04-22 14:34:03',0.00,NULL),(3004,'宠物用品专卖店','赵老板','13777777774','store3@example.com','$2a$10$eS5vZq7s8j5f6g7h8i9j0k','北京市西城区西单大街120号',NULL,'approved','2026-04-22 14:34:03','2026-04-22 14:34:03',0.00,NULL),(4001,'爱心宠物美容会所','张经理','13666666661','grooming4@example.com','$2a$10$eS5vZq7s8j5f6g7h8i9j0k','北京市朝阳区建国路88号',NULL,'approved','2026-04-22 14:36:04','2026-04-22 14:36:04',0.00,NULL),(4002,'宠物健康医院','李医生','13666666662','hospital4@example.com','$2a$10$eS5vZq7s8j5f6g7h8i9j0k','北京市海淀区中关村大街1号',NULL,'approved','2026-04-22 14:36:04','2026-04-22 14:36:04',0.00,NULL),(4003,'快乐宠物寄养中心','王主管','13666666663','boarding4@example.com','$2a$10$eS5vZq7s8j5f6g7h8i9j0k','北京市丰台区丰台路100号',NULL,'approved','2026-04-22 14:36:04','2026-04-22 14:36:04',0.00,NULL),(4004,'宠物用品专卖店','赵老板','13666666664','store4@example.com','$2a$10$eS5vZq7s8j5f6g7h8i9j0k','北京市西城区西单大街120号',NULL,'approved','2026-04-22 14:36:04','2026-04-22 14:36:04',0.00,NULL),(4005,'测试商家8','测试联系人','13999999998','','$2a$10$xLan.YkHKFXn5y2JDZpRI.cv/6KCdVX5B8tgpd7J91GSO2f0aD0c.','测试地址','','approved','2026-04-22 14:47:45','2026-04-22 14:47:57',0.00,NULL),(4006,'商家13912340001','','13912340001','','$2a$10$M.sQPD8k6TM2GINd2FtaQeIS1mHOBXsniuE/qtn6AZpo2XZYnSy2y','商家13912340001的地址','','approved','2026-04-22 15:21:50','2026-04-22 15:26:24',0.00,NULL),(4007,'测试商家','测试联系人','13900139000','merchant@example.com','$2a$10$3q2DaUxij2Hdd2Z4Uzu.t.m709kxNFRLZbyAAxj2DGiGi8UznFz2C','测试地址123号','','approved','2026-04-23 17:49:36','2026-04-23 17:50:06',0.00,NULL);
/*!40000 ALTER TABLE `merchant` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `merchant_settings`
--

DROP TABLE IF EXISTS `merchant_settings`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `merchant_settings` (
  `id` int NOT NULL AUTO_INCREMENT,
  `appointment_notification` bit(1) NOT NULL,
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  `is_open` bit(1) NOT NULL,
  `notification_type` varchar(20) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `order_notification` bit(1) NOT NULL,
  `review_notification` bit(1) NOT NULL,
  `updated_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  `merchant_id` int NOT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `UK_3ixetpfe9t8y15y1o411rm2al` (`merchant_id`),
  CONSTRAINT `FKtii8sr13yjdy0k100rig8ymb1` FOREIGN KEY (`merchant_id`) REFERENCES `merchant` (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=2 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `merchant_settings`
--

LOCK TABLES `merchant_settings` WRITE;
/*!40000 ALTER TABLE `merchant_settings` DISABLE KEYS */;
INSERT INTO `merchant_settings` VALUES (1,_binary '','2026-04-22 16:43:34',_binary '','email',_binary '',_binary '','2026-04-22 16:43:34',4006);
/*!40000 ALTER TABLE `merchant_settings` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `notification`
--

DROP TABLE IF EXISTS `notification`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `notification` (
  `id` int NOT NULL AUTO_INCREMENT,
  `content` text CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci,
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  `is_read` bit(1) NOT NULL,
  `summary` varchar(500) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `title` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `type` varchar(20) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `user_id` int NOT NULL,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `notification`
--

LOCK TABLES `notification` WRITE;
/*!40000 ALTER TABLE `notification` DISABLE KEYS */;
/*!40000 ALTER TABLE `notification` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `operation_log`
--

DROP TABLE IF EXISTS `operation_log`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `operation_log` (
  `id` int NOT NULL AUTO_INCREMENT,
  `action` varchar(100) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `admin_id` int DEFAULT NULL,
  `admin_name` varchar(50) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  `detail` text CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci,
  `ip_address` varchar(50) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `target_id` int DEFAULT NULL,
  `target_type` varchar(50) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `operation_log`
--

LOCK TABLES `operation_log` WRITE;
/*!40000 ALTER TABLE `operation_log` DISABLE KEYS */;
/*!40000 ALTER TABLE `operation_log` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `permission`
--

DROP TABLE IF EXISTS `permission`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `permission` (
  `id` int NOT NULL AUTO_INCREMENT,
  `code` varchar(100) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  `description` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `name` varchar(100) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `UK_a7ujv987la0i7a0o91ueevchc` (`code`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `permission`
--

LOCK TABLES `permission` WRITE;
/*!40000 ALTER TABLE `permission` DISABLE KEYS */;
/*!40000 ALTER TABLE `permission` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `pet`
--

DROP TABLE IF EXISTS `pet`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `pet` (
  `id` int NOT NULL AUTO_INCREMENT,
  `user_id` int NOT NULL,
  `name` varchar(50) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `type` varchar(50) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `breed` varchar(50) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `age` int DEFAULT NULL,
  `gender` enum('male','female') CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `avatar` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `description` text CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci,
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `user_id` (`user_id`),
  CONSTRAINT `pet_ibfk_1` FOREIGN KEY (`user_id`) REFERENCES `user` (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=4004 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `pet`
--

LOCK TABLES `pet` WRITE;
/*!40000 ALTER TABLE `pet` DISABLE KEYS */;
INSERT INTO `pet` VALUES (1,1,'小白','狗','萨摩耶',2,'male','https://picsum.photos/seed/pet1/150/150','活泼可爱的小萨摩耶，喜欢玩耍','2024-01-02 02:00:00','2024-01-02 02:00:00'),(2,1,'小黑','猫','英短',1,'female','https://picsum.photos/seed/pet2/150/150','温顺的英短蓝猫，喜欢睡觉','2024-01-03 02:00:00','2024-01-03 02:00:00'),(3,2,'豆豆','狗','金毛',3,'male','https://picsum.photos/seed/pet3/150/150','聪明的金毛寻回犬，非常听话','2024-01-04 02:00:00','2024-01-04 02:00:00'),(4,2,'咪咪','猫','布偶猫',2,'female','https://picsum.photos/seed/pet4/150/150','漂亮的布偶猫，性格温顺','2024-01-05 02:00:00','2024-01-05 02:00:00'),(5,3,'旺财','狗','柯基',2,'male','https://picsum.photos/seed/pet5/150/150','短腿柯基，走路摇摇晃晃','2024-01-06 02:00:00','2024-01-06 02:00:00'),(6,3,'橘子','猫','橘猫',3,'male','https://picsum.photos/seed/pet6/150/150','胖胖的橘猫，特别爱吃','2024-01-07 02:00:00','2024-01-07 02:00:00'),(7,4,'球球','狗','泰迪',1,'female','https://picsum.photos/seed/pet7/150/150','棕色泰迪，毛发卷卷的','2024-01-08 02:00:00','2024-01-08 02:00:00'),(8,4,'花花','猫','三花猫',2,'female','https://picsum.photos/seed/pet8/150/150','三花猫妈妈，很会照顾人','2024-01-09 02:00:00','2024-01-09 02:00:00'),(9,5,'大黄','狗','中华田园犬',4,'male','https://picsum.photos/seed/pet9/150/150','忠诚的中华田园犬','2024-01-10 02:00:00','2024-01-10 02:00:00'),(10,5,'雪球','猫','波斯猫',1,'male','https://picsum.photos/seed/pet10/150/150','白色的波斯猫，眼睛是蓝色的','2024-01-11 02:00:00','2024-01-11 02:00:00'),(11,6,'小宝','狗','比熊',2,'female','https://picsum.photos/seed/pet11/150/150','白色比熊，像棉花糖一样','2024-01-12 02:00:00','2024-01-12 02:00:00'),(12,6,'小美','猫','美短',1,'female','https://picsum.photos/seed/pet12/150/150','银色虎斑美短，非常活泼','2024-01-13 02:00:00','2024-01-13 02:00:00'),(13,7,'阿福','狗','拉布拉多',3,'male','https://picsum.photos/seed/pet13/150/150','黑色的拉布拉多，很聪明','2024-01-14 02:00:00','2024-01-14 02:00:00'),(14,7,'小橘','猫','橘猫',2,'male','https://picsum.photos/seed/pet14/150/150','另一只橘猫，也很胖','2024-01-15 02:00:00','2024-01-15 02:00:00'),(15,8,'毛毛','狗','哈士奇',2,'male','https://picsum.photos/seed/pet15/150/150','二哈，经常拆家','2024-01-16 02:00:00','2024-01-16 02:00:00'),(16,8,'小灰','猫','英短',3,'male','https://picsum.photos/seed/pet16/150/150','灰色英短，很安静','2024-01-17 02:00:00','2024-01-17 02:00:00'),(17,9,'豆包','狗','法斗',1,'male','https://picsum.photos/seed/pet17/150/150','可爱的法斗，喜欢打呼噜','2024-01-18 02:00:00','2024-01-18 02:00:00'),(18,9,'小雪','猫','暹罗猫',2,'female','https://picsum.photos/seed/pet18/150/150','重点色暹罗，很粘人','2024-01-19 02:00:00','2024-01-19 02:00:00'),(19,10,'旺旺','狗','博美',2,'female','https://picsum.photos/seed/pet19/150/150','小巧的博美，叫声很响','2024-01-20 02:00:00','2024-01-20 02:00:00'),(20,10,'小黑','猫','黑猫',1,'male','https://picsum.photos/seed/pet20/150/150','神秘的黑猫，眼睛是绿色的','2024-01-21 02:00:00','2024-01-21 02:00:00'),(21,11,'乐乐','狗','边境牧羊犬',2,'male','https://picsum.photos/seed/pet21/150/150','聪明的边牧，会接飞盘','2024-01-22 02:00:00','2024-01-22 02:00:00'),(22,11,'小蓝','猫','英短蓝猫',1,'male','https://picsum.photos/seed/pet22/150/150','蓝色英短，圆脸很可爱','2024-01-23 02:00:00','2024-01-23 02:00:00'),(23,12,'多多','狗','雪纳瑞',3,'male','https://picsum.photos/seed/pet23/150/150','灰色的雪纳瑞，胡子很长','2024-01-24 02:00:00','2024-01-24 02:00:00'),(24,12,'小花','猫','狸花猫',2,'female','https://picsum.photos/seed/pet24/150/150','狸花猫，花纹很漂亮','2024-01-25 02:00:00','2024-01-25 02:00:00'),(25,13,'皮皮','狗','柴犬',1,'male','https://picsum.photos/seed/pet25/150/150','柴犬，笑起来很治愈','2024-01-26 02:00:00','2024-01-26 02:00:00'),(26,14,'小黄','狗','金毛',2,'male','https://picsum.photos/seed/pet26/150/150','另一只金毛，也很聪明','2024-01-27 02:00:00','2024-01-27 02:00:00'),(27,15,'妞妞','狗','贵宾犬',3,'female','https://picsum.photos/seed/pet27/150/150','粉色贵宾，很爱美','2024-01-28 02:00:00','2024-01-28 02:00:00'),(28,16,'小胖','猫','加菲猫',2,'male','https://picsum.photos/seed/pet28/150/150','加菲猫，脸扁扁的','2024-01-29 02:00:00','2024-01-29 02:00:00'),(29,17,'欢欢','狗','萨摩耶',1,'female','https://picsum.photos/seed/pet29/150/150','另一只萨摩耶，也很白','2024-01-30 02:00:00','2024-01-30 02:00:00'),(30,18,'小乖','猫','折耳猫',2,'female','https://picsum.photos/seed/pet30/150/150','苏格兰折耳猫，耳朵耷拉着','2024-01-31 02:00:00','2024-01-31 02:00:00'),(2001,2001,'小白','狗','萨摩耶',3,'male',NULL,'活泼可爱的萨摩耶','2026-04-22 14:31:59','2026-04-22 14:31:59'),(2002,2001,'小黑','猫','英短',2,'female',NULL,'温顺的英短黑猫','2026-04-22 14:31:59','2026-04-22 14:31:59'),(3001,3001,'小白','狗','萨摩耶',3,'male',NULL,'活泼可爱的萨摩耶','2026-04-22 14:34:03','2026-04-22 14:34:03'),(3002,3001,'小黑','猫','英短',2,'female',NULL,'温顺的英短黑猫','2026-04-22 14:34:03','2026-04-22 14:34:03'),(4001,4001,'小白','狗','萨摩耶',3,'male',NULL,'活泼可爱的萨摩耶','2026-04-22 14:36:04','2026-04-22 14:36:04'),(4002,4001,'小黑','猫','英短',2,'female',NULL,'温顺的英短黑猫','2026-04-22 14:36:04','2026-04-22 14:36:04'),(4003,4004,'小黄','dog','金毛',2,'male',NULL,'一只可爱的金毛犬',NULL,NULL);
/*!40000 ALTER TABLE `pet` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `product`
--

DROP TABLE IF EXISTS `product`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `product` (
  `id` int NOT NULL AUTO_INCREMENT,
  `merchant_id` int NOT NULL,
  `name` varchar(100) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `description` text CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci,
  `price` decimal(10,2) NOT NULL,
  `stock` int NOT NULL,
  `image` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  `category` varchar(50) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `low_stock_threshold` int DEFAULT NULL,
  `status` enum('enabled','disabled') CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT 'enabled',
  `rating` decimal(3,2) DEFAULT '0.00' COMMENT '鍟嗗搧璇勫垎',
  `sales_volume` int DEFAULT '0' COMMENT '閿?噺',
  PRIMARY KEY (`id`),
  KEY `idx_product_merchant_id` (`merchant_id`),
  KEY `idx_product_status` (`status`),
  KEY `idx_product_rating` (`rating`),
  KEY `idx_product_sales_volume` (`sales_volume`),
  CONSTRAINT `product_ibfk_1` FOREIGN KEY (`merchant_id`) REFERENCES `merchant` (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=4004 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `product`
--

LOCK TABLES `product` WRITE;
/*!40000 ALTER TABLE `product` DISABLE KEYS */;
INSERT INTO `product` VALUES (1,1,'皇家宠物猫 2kg','法国皇家室内成宠物猫，营养均衡',128.00,100,'https://picsum.photos/seed/product1/300/300','2024-01-02 04:00:00','2026-04-22 15:05:44',NULL,NULL,'enabled',0.00,0),(2,1,'皇家宠物狗 2kg','法国皇家小型犬成犬粮',138.00,150,'https://picsum.photos/seed/product2/300/300','2024-01-02 04:00:00','2026-04-22 15:05:44',NULL,NULL,'enabled',0.00,0),(3,1,'渴望宠物猫 1.8kg','加拿大渴望六种鱼宠物猫',268.00,80,'https://picsum.photos/seed/product3/300/300','2024-01-02 04:00:00','2026-04-22 15:05:44',NULL,NULL,'enabled',0.00,0),(4,1,'渴望宠物狗 2kg','加拿大渴望原味宠物狗',288.00,60,'https://picsum.photos/seed/product4/300/300','2024-01-02 04:00:00','2026-04-22 15:05:44',NULL,NULL,'enabled',0.00,0),(5,1,'冠能宠物猫 1.5kg','冠能室内宠物猫，呵护泌尿健康',168.00,120,'https://picsum.photos/seed/product5/300/300','2024-01-02 04:00:00','2026-04-22 15:05:44',NULL,NULL,'enabled',0.00,0),(6,2,'宠物自动喂食器','智能定时喂食器，5L大容量',298.00,50,'https://picsum.photos/seed/product6/300/300','2024-01-03 04:00:00','2024-01-03 04:00:00',NULL,NULL,'enabled',0.00,0),(7,2,'宠物饮水机','静音循环过滤饮水机',188.00,80,'https://picsum.photos/seed/product7/300/300','2024-01-03 04:00:00','2024-01-03 04:00:00',NULL,NULL,'enabled',0.00,0),(8,2,'猫砂盆','全封闭猫砂盆，防臭防溅',168.00,60,'https://picsum.photos/seed/product8/300/300','2024-01-03 04:00:00','2024-01-03 04:00:00',NULL,NULL,'enabled',0.00,0),(9,2,'猫爬架','多层猫爬架，带猫窝',388.00,30,'https://picsum.photos/seed/product9/300/300','2024-01-03 04:00:00','2024-01-03 04:00:00',NULL,NULL,'enabled',0.00,0),(10,2,'狗笼','可折叠狗笼，适合中小型犬',258.00,40,'https://picsum.photos/seed/product10/300/300','2024-01-03 04:00:00','2024-01-03 04:00:00',NULL,NULL,'enabled',0.00,0),(11,3,'宠物牵引绳','可伸缩牵引绳，5米',58.00,200,'https://picsum.photos/seed/product11/300/300','2024-01-04 04:00:00','2024-01-04 04:00:00',NULL,NULL,'enabled',0.00,0),(12,3,'宠物项圈','真皮项圈，舒适耐用',38.00,300,'https://picsum.photos/seed/product12/300/300','2024-01-04 04:00:00','2024-01-04 04:00:00',NULL,NULL,'enabled',0.00,0),(13,3,'宠物衣服','冬季保暖衣服，多款可选',68.00,150,'https://picsum.photos/seed/product13/300/300','2024-01-04 04:00:00','2024-01-04 04:00:00',NULL,NULL,'enabled',0.00,0),(14,3,'宠物鞋子','防滑宠物鞋，4只装',48.00,180,'https://picsum.photos/seed/product14/300/300','2024-01-04 04:00:00','2024-01-04 04:00:00',NULL,NULL,'enabled',0.00,0),(15,3,'宠物帽子','可爱造型帽，拍照神器',28.00,250,'https://picsum.photos/seed/product15/300/300','2024-01-04 04:00:00','2024-01-04 04:00:00',NULL,NULL,'enabled',0.00,0),(16,4,'宠物洗毛液','温和无刺激洗毛液，500ml',68.00,100,'https://picsum.photos/seed/product16/300/300','2024-01-05 04:00:00','2024-01-05 04:00:00',NULL,NULL,'enabled',0.00,0),(17,4,'宠物护毛素','滋润护毛素，让毛发柔顺',58.00,100,'https://picsum.photos/seed/product17/300/300','2024-01-05 04:00:00','2024-01-05 04:00:00',NULL,NULL,'enabled',0.00,0),(18,4,'宠物耳液','清洁耳液，预防耳螨',48.00,120,'https://picsum.photos/seed/product18/300/300','2024-01-05 04:00:00','2024-01-05 04:00:00',NULL,NULL,'enabled',0.00,0),(19,4,'宠物眼药水','温和眼药水，清洁眼部',38.00,150,'https://picsum.photos/seed/product19/300/300','2024-01-05 04:00:00','2024-01-05 04:00:00',NULL,NULL,'enabled',0.00,0),(20,4,'宠物牙膏套装','宠物牙膏+牙刷套装',58.00,100,'https://picsum.photos/seed/product20/300/300','2024-01-05 04:00:00','2024-01-05 04:00:00',NULL,NULL,'enabled',0.00,0),(21,5,'猫玩具球','发光猫玩具球，3个装',18.00,500,'https://picsum.photos/seed/product21/300/300','2024-01-06 04:00:00','2024-01-06 04:00:00',NULL,NULL,'enabled',0.00,0),(22,5,'逗猫棒','羽毛逗猫棒，猫咪最爱',15.00,600,'https://picsum.photos/seed/product22/300/300','2024-01-06 04:00:00','2024-01-06 04:00:00',NULL,NULL,'enabled',0.00,0),(23,5,'狗咬胶','天然牛皮狗咬胶，磨牙洁齿',38.00,300,'https://picsum.photos/seed/product23/300/300','2024-01-06 04:00:00','2024-01-06 04:00:00',NULL,NULL,'enabled',0.00,0),(24,5,'飞盘','耐用飞盘，户外玩耍必备',25.00,400,'https://picsum.photos/seed/product24/300/300','2024-01-06 04:00:00','2024-01-06 04:00:00',NULL,NULL,'enabled',0.00,0),(25,5,'宠物毛绒玩具','可爱毛绒玩具，多种款式',35.00,250,'https://picsum.photos/seed/product25/300/300','2024-01-06 04:00:00','2024-01-06 04:00:00',NULL,NULL,'enabled',0.00,0),(26,6,'宠物尿垫','吸水尿垫，50片装',58.00,200,'https://picsum.photos/seed/product26/300/300','2024-01-07 04:00:00','2024-01-07 04:00:00',NULL,NULL,'enabled',0.00,0),(27,6,'猫砂','豆腐猫砂，6L装',68.00,150,'https://picsum.photos/seed/product27/300/300','2024-01-07 04:00:00','2024-01-07 04:00:00',NULL,NULL,'enabled',0.00,0),(28,6,'宠物湿巾','清洁湿巾，80片装',28.00,300,'https://picsum.photos/seed/product28/300/300','2024-01-07 04:00:00','2024-01-07 04:00:00',NULL,NULL,'enabled',0.00,0),(29,6,'宠物拾便袋','可降解拾便袋，15卷装',38.00,250,'https://picsum.photos/seed/product29/300/300','2024-01-07 04:00:00','2024-01-07 04:00:00',NULL,NULL,'enabled',0.00,0),(30,6,'宠物除臭剂','天然除臭剂，500ml',48.00,180,'https://picsum.photos/seed/product30/300/300','2024-01-07 04:00:00','2024-01-07 04:00:00',NULL,NULL,'enabled',0.00,0),(31,8,'宠物营养膏','综合营养膏，120g',88.00,100,'https://picsum.photos/seed/product31/300/300','2024-01-08 04:00:00','2024-01-08 04:00:00',NULL,NULL,'enabled',0.00,0),(32,8,'宠物钙片','补钙片，200片装',68.00,120,'https://picsum.photos/seed/product32/300/300','2024-01-08 04:00:00','2024-01-08 04:00:00',NULL,NULL,'enabled',0.00,0),(33,8,'宠物益生菌','调理肠胃益生菌，30包',98.00,80,'https://picsum.photos/seed/product33/300/300','2024-01-08 04:00:00','2024-01-08 04:00:00',NULL,NULL,'enabled',0.00,0),(34,8,'宠物鱼油','深海鱼油，美毛护肤',128.00,60,'https://picsum.photos/seed/product34/300/300','2024-01-08 04:00:00','2024-01-08 04:00:00',NULL,NULL,'enabled',0.00,0),(35,8,'宠物维生素','复合维生素，100片装',58.00,100,'https://picsum.photos/seed/product35/300/300','2024-01-08 04:00:00','2024-01-08 04:00:00',NULL,NULL,'enabled',0.00,0),(36,10,'宠物窝','保暖宠物窝，可拆洗',168.00,50,'https://picsum.photos/seed/product36/300/300','2024-01-09 04:00:00','2024-01-09 04:00:00',NULL,NULL,'enabled',0.00,0),(37,10,'宠物床','豪华宠物床，舒适透气',258.00,30,'https://picsum.photos/seed/product37/300/300','2024-01-09 04:00:00','2024-01-09 04:00:00',NULL,NULL,'enabled',0.00,0),(38,10,'猫抓板','瓦楞纸猫抓板，保护家具',38.00,200,'https://picsum.photos/seed/product38/300/300','2024-01-09 04:00:00','2024-01-09 04:00:00',NULL,NULL,'enabled',0.00,0),(39,10,'宠物垫子','夏季凉垫，透气舒适',68.00,100,'https://picsum.photos/seed/product39/300/300','2024-01-09 04:00:00','2024-01-09 04:00:00',NULL,NULL,'enabled',0.00,0),(40,10,'宠物毯子','柔软宠物毯，多尺寸可选',48.00,150,'https://picsum.photos/seed/product40/300/300','2024-01-09 04:00:00','2024-01-09 04:00:00',NULL,NULL,'enabled',0.00,0),(41,1,'宠物航空箱','IATA标准航空箱，适合旅行',358.00,40,'https://picsum.photos/seed/product41/300/300','2024-01-10 04:00:00','2024-01-10 04:00:00',NULL,NULL,'enabled',0.00,0),(42,2,'宠物背包','太空舱宠物背包，透气舒适',268.00,60,'https://picsum.photos/seed/product42/300/300','2024-01-11 04:00:00','2024-01-11 04:00:00',NULL,NULL,'enabled',0.00,0),(43,3,'宠物推车','可折叠宠物推车，出行方便',488.00,25,'https://picsum.photos/seed/product43/300/300','2024-01-12 04:00:00','2024-01-12 04:00:00',NULL,NULL,'enabled',0.00,0),(44,4,'宠物梳子','专业宠物梳，去浮毛',38.00,200,'https://picsum.photos/seed/product44/300/300','2024-01-13 04:00:00','2024-01-13 04:00:00',NULL,NULL,'enabled',0.00,0),(45,5,'宠物指甲剪','安全指甲剪，带LED灯',28.00,300,'https://picsum.photos/seed/product45/300/300','2024-01-14 04:00:00','2024-01-14 04:00:00',NULL,NULL,'enabled',0.00,0),(46,6,'宠物剃毛器','静音剃毛器，全身水洗',158.00,80,'https://picsum.photos/seed/product46/300/300','2024-01-15 04:00:00','2024-01-15 04:00:00',NULL,NULL,'enabled',0.00,0),(47,8,'宠物吹风机','专业宠物吹风机，低噪音',268.00,50,'https://picsum.photos/seed/product47/300/300','2024-01-16 04:00:00','2024-01-16 04:00:00',NULL,NULL,'enabled',0.00,0),(48,10,'宠物零食','鸡肉干零食，200g',48.00,200,'https://picsum.photos/seed/product48/300/300','2024-01-17 04:00:00','2024-01-17 04:00:00',NULL,NULL,'enabled',0.00,0),(49,1,'宠物猫罐头','金枪鱼宠物猫罐头，12罐装',88.00,100,'https://picsum.photos/seed/product49/300/300','2024-01-18 04:00:00','2026-04-22 15:05:44',NULL,NULL,'enabled',0.00,0),(50,2,'狗零食','牛肉粒零食，500g',68.00,150,'https://picsum.photos/seed/product50/300/300','2024-01-19 04:00:00','2024-01-19 04:00:00',NULL,NULL,'enabled',0.00,0),(2001,2004,'宠物粮食 成犬专用','高品质成犬粮，营养均衡',258.90,100,NULL,'2026-04-22 14:31:59','2026-04-22 14:31:59',NULL,NULL,'enabled',0.00,0),(2002,2004,'宠物玩具 发声球','狗狗喜爱的发声玩具',39.50,200,NULL,'2026-04-22 14:31:59','2026-04-22 14:31:59',NULL,NULL,'enabled',0.00,0),(2003,2004,'宠物牵引绳','结实耐用的牵引绳',49.90,150,NULL,'2026-04-22 14:31:59','2026-04-22 14:31:59',NULL,NULL,'enabled',0.00,0),(3001,3004,'宠物粮食 成犬专用','高品质成犬粮，营养均衡',258.90,100,NULL,'2026-04-22 14:34:03','2026-04-22 14:34:03',NULL,NULL,'enabled',0.00,0),(3002,3004,'宠物玩具 发声球','狗狗喜爱的发声玩具',39.50,200,NULL,'2026-04-22 14:34:03','2026-04-22 14:34:03',NULL,NULL,'enabled',0.00,0),(3003,3004,'宠物牵引绳','结实耐用的牵引绳',49.90,150,NULL,'2026-04-22 14:34:03','2026-04-22 14:34:03',NULL,NULL,'enabled',0.00,0),(4001,4004,'宠物粮食 成犬专用','高品质成犬粮，营养均衡',258.90,100,NULL,'2026-04-22 14:36:04','2026-04-22 14:36:04',NULL,NULL,'enabled',0.00,0),(4002,4004,'宠物玩具 发声球','狗狗喜爱的发声玩具',39.50,200,NULL,'2026-04-22 14:36:04','2026-04-22 14:36:04',NULL,NULL,'enabled',0.00,0),(4003,4004,'宠物牵引绳','结实耐用的牵引绳',49.90,150,NULL,'2026-04-22 14:36:04','2026-04-22 14:36:04',NULL,NULL,'enabled',0.00,0);
/*!40000 ALTER TABLE `product` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `product_order`
--

DROP TABLE IF EXISTS `product_order`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `product_order` (
  `id` int NOT NULL AUTO_INCREMENT,
  `user_id` int NOT NULL,
  `merchant_id` int NOT NULL,
  `total_price` decimal(10,2) NOT NULL,
  `status` enum('pending','paid','shipped','completed','cancelled') CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT 'pending',
  `shipping_address` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  `cancelled_at` datetime(6) DEFAULT NULL,
  `completed_at` datetime(6) DEFAULT NULL,
  `freight` decimal(10,2) DEFAULT NULL,
  `logistics_company` varchar(50) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `logistics_number` varchar(100) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `order_no` varchar(50) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `paid_at` datetime(6) DEFAULT NULL,
  `pay_method` varchar(20) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `remark` varchar(500) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `shipped_at` datetime(6) DEFAULT NULL,
  `transaction_id` varchar(100) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `UK_s3pfxadnwjydoovmdb0ddt95d` (`order_no`),
  KEY `idx_product_order_merchant_id` (`merchant_id`),
  KEY `idx_product_order_user_id` (`user_id`),
  KEY `idx_product_order_status` (`status`),
  KEY `idx_product_order_order_no` (`order_no`),
  CONSTRAINT `product_order_ibfk_1` FOREIGN KEY (`user_id`) REFERENCES `user` (`id`),
  CONSTRAINT `product_order_ibfk_2` FOREIGN KEY (`merchant_id`) REFERENCES `merchant` (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=4005 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `product_order`
--

LOCK TABLES `product_order` WRITE;
/*!40000 ALTER TABLE `product_order` DISABLE KEYS */;
INSERT INTO `product_order` VALUES (1,1,1,266.00,'completed','北京市朝阳区建国路88号院1号楼101室','2024-02-01 02:00:00','2024-02-05 07:00:00',NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL),(2,1,2,486.00,'completed','北京市朝阳区建国路88号院1号楼101室','2024-02-02 03:00:00','2024-02-06 08:00:00',NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL),(3,2,3,194.00,'completed','上海市浦东新区陆家嘴环路100号金茂大厦','2024-02-03 04:00:00','2024-02-07 09:00:00',NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL),(4,2,4,184.00,'completed','上海市浦东新区陆家嘴环路100号金茂大厦','2024-02-04 05:00:00','2024-02-08 10:00:00',NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL),(5,3,5,93.00,'completed','广州市天河区天河路385号太古汇','2024-02-05 06:00:00','2024-02-09 11:00:00',NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL),(6,3,6,194.00,'completed','广州市天河区天河路385号太古汇','2024-02-06 07:00:00','2024-02-10 12:00:00',NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL),(7,4,8,284.00,'completed','深圳市南山区科技园南路18号腾讯大厦','2024-02-07 08:00:00','2024-02-11 13:00:00',NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL),(8,4,10,274.00,'completed','深圳市南山区科技园南路18号腾讯大厦','2024-02-08 09:00:00','2024-02-12 14:00:00',NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL),(9,5,1,426.00,'completed','杭州市西湖区文三路398号东信大厦','2024-02-09 10:00:00','2024-02-13 15:00:00',NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL),(10,5,2,456.00,'completed','杭州市西湖区文三路398号东信大厦','2024-02-10 11:00:00','2024-02-14 15:00:00',NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL),(11,6,3,88.00,'completed','成都市锦江区春熙路88号IFS国际金融中心','2024-02-11 12:00:00','2024-02-15 15:00:00',NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL),(12,6,4,106.00,'completed','成都市锦江区春熙路88号IFS国际金融中心','2024-02-12 13:00:00','2024-02-16 15:00:00',NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL),(13,7,5,60.00,'shipped','武汉市江汉区解放大道688号武汉广场','2024-02-13 14:00:00','2024-02-18 02:00:00',NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL),(14,7,6,134.00,'shipped','武汉市江汉区解放大道688号武汉广场','2024-02-14 15:00:00','2024-02-19 02:00:00',NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL),(15,8,8,196.00,'shipped','南京市鼓楼区中山路18号德基广场','2024-02-15 02:00:00','2024-02-20 02:00:00',NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL),(16,8,10,216.00,'shipped','南京市鼓楼区中山路18号德基广场','2024-02-16 03:00:00','2024-02-21 02:00:00',NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL),(17,9,1,138.00,'paid','西安市雁塔区小寨东路128号赛格国际','2024-02-17 04:00:00','2024-02-17 04:30:00',NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL),(18,9,2,188.00,'paid','西安市雁塔区小寨东路128号赛格国际','2024-02-18 05:00:00','2024-02-18 05:30:00',NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL),(19,10,3,48.00,'paid','重庆市渝中区解放碑步行街88号环球金融中心','2024-02-19 06:00:00','2024-02-19 06:30:00',NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL),(20,10,4,68.00,'paid','重庆市渝中区解放碑步行街88号环球金融中心','2024-02-20 07:00:00','2024-02-20 07:30:00',NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL),(21,11,5,35.00,'pending','北京市海淀区中关村大街1号海龙大厦','2024-02-21 08:00:00','2024-02-21 08:00:00',NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL),(22,11,6,58.00,'pending','北京市海淀区中关村大街1号海龙大厦','2024-02-22 09:00:00','2024-02-22 09:00:00',NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL),(23,12,8,88.00,'pending','上海市徐汇区漕溪北路88号圣爱广场','2024-02-23 10:00:00','2024-02-23 10:00:00',NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL),(24,12,10,48.00,'pending','上海市徐汇区漕溪北路88号圣爱广场','2024-02-24 11:00:00','2024-02-24 11:00:00',NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL),(25,13,1,268.00,'cancelled','广州市越秀区中山五路219号中旅商业城','2024-02-01 12:00:00','2024-02-02 02:00:00',NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL),(26,14,2,298.00,'cancelled','深圳市福田区福华三路88号财富大厦','2024-02-02 13:00:00','2024-02-03 02:00:00',NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL),(27,15,3,25.00,'cancelled','杭州市上城区延安路98号银泰百货','2024-02-03 14:00:00','2024-02-04 02:00:00',NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL),(28,16,4,58.00,'cancelled','成都市武侯区人民南路四段1号来福士广场','2024-02-04 15:00:00','2024-02-05 02:00:00',NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL),(29,17,5,15.00,'cancelled','武汉市武昌区中南路1号中商广场','2024-02-05 02:00:00','2024-02-06 02:00:00',NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL),(30,18,6,68.00,'cancelled','南京市玄武区中山路18号德基广场','2024-02-06 03:00:00','2024-02-07 02:00:00',NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL),(2001,2001,2004,258.90,'pending','北京市朝阳区建国路88号','2026-04-22 14:31:59','2026-04-22 14:31:59',NULL,NULL,NULL,NULL,NULL,'PS202401200001',NULL,NULL,NULL,NULL,NULL),(2002,2001,2004,79.00,'paid','北京市朝阳区建国路88号','2026-04-22 14:31:59','2026-04-22 14:31:59',NULL,NULL,NULL,NULL,NULL,'PS202401190002',NULL,NULL,NULL,NULL,NULL),(2003,2001,2004,49.90,'shipped','北京市朝阳区建国路88号','2026-04-22 14:31:59','2026-04-22 14:31:59',NULL,NULL,NULL,NULL,NULL,'PS202401180003',NULL,NULL,NULL,NULL,NULL),(2004,2001,2004,129.90,'completed','北京市朝阳区建国路88号','2026-04-22 14:31:59','2026-04-22 14:31:59',NULL,NULL,NULL,NULL,NULL,'PS202401150004',NULL,NULL,NULL,NULL,NULL),(4001,4001,4004,258.90,'pending','北京市朝阳区建国路88号','2026-04-22 14:36:04','2026-04-22 14:36:04',NULL,NULL,NULL,NULL,NULL,'PS202404200001',NULL,NULL,NULL,NULL,NULL),(4002,4001,4004,79.00,'paid','北京市朝阳区建国路88号','2026-04-22 14:36:04','2026-04-22 14:36:04',NULL,NULL,NULL,NULL,NULL,'PS202404190002',NULL,NULL,NULL,NULL,NULL),(4003,4001,4004,49.90,'shipped','北京市朝阳区建国路88号','2026-04-22 14:36:04','2026-04-22 14:36:04',NULL,NULL,NULL,NULL,NULL,'PS202404180003',NULL,NULL,NULL,NULL,NULL),(4004,4001,4004,129.90,'completed','北京市朝阳区建国路88号','2026-04-22 14:36:04','2026-04-22 14:36:04',NULL,NULL,NULL,NULL,NULL,'PS202404150004',NULL,NULL,NULL,NULL,NULL);
/*!40000 ALTER TABLE `product_order` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `product_order_item`
--

DROP TABLE IF EXISTS `product_order_item`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `product_order_item` (
  `id` int NOT NULL AUTO_INCREMENT,
  `order_id` int NOT NULL,
  `product_id` int NOT NULL,
  `quantity` int NOT NULL,
  `price` decimal(10,2) NOT NULL,
  PRIMARY KEY (`id`),
  KEY `order_id` (`order_id`),
  KEY `product_id` (`product_id`),
  CONSTRAINT `product_order_item_ibfk_1` FOREIGN KEY (`order_id`) REFERENCES `product_order` (`id`),
  CONSTRAINT `product_order_item_ibfk_2` FOREIGN KEY (`product_id`) REFERENCES `product` (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=4005 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `product_order_item`
--

LOCK TABLES `product_order_item` WRITE;
/*!40000 ALTER TABLE `product_order_item` DISABLE KEYS */;
INSERT INTO `product_order_item` VALUES (1,1,1,1,128.00),(2,1,5,1,138.00),(3,2,6,1,298.00),(4,2,7,1,188.00),(5,3,11,2,58.00),(6,3,12,2,38.00),(7,4,16,1,68.00),(8,4,17,1,58.00),(9,4,18,1,48.00),(10,5,21,2,18.00),(11,5,22,2,15.00),(12,5,23,1,38.00),(13,6,26,1,58.00),(14,6,27,1,68.00),(15,6,28,2,28.00),(16,7,31,2,88.00),(17,7,32,1,68.00),(18,7,33,1,98.00),(19,8,36,1,168.00),(20,8,38,1,38.00),(21,8,39,1,68.00),(22,9,3,1,268.00),(23,9,4,1,288.00),(24,9,49,1,88.00),(25,10,41,1,358.00),(26,10,42,1,268.00),(27,10,50,1,68.00),(28,11,13,1,68.00),(29,11,14,1,48.00),(30,12,19,1,38.00),(31,12,20,1,58.00),(32,12,45,1,28.00),(33,13,24,1,25.00),(34,13,25,1,35.00),(35,14,28,1,28.00),(36,14,29,1,38.00),(37,14,30,1,48.00),(38,14,48,1,48.00),(39,15,34,1,128.00),(40,15,35,1,58.00),(41,15,50,1,68.00),(42,16,37,1,258.00),(43,16,40,1,48.00),(44,16,49,1,88.00),(45,17,2,1,138.00),(46,18,8,1,168.00),(47,18,48,1,48.00),(48,19,15,1,28.00),(49,19,21,1,18.00),(50,20,16,1,68.00),(51,21,22,1,15.00),(52,21,23,1,38.00),(53,21,45,1,28.00),(54,22,26,1,58.00),(55,23,31,1,88.00),(56,24,48,1,48.00),(57,25,3,1,268.00),(58,26,6,1,298.00),(59,27,24,1,25.00),(60,28,28,2,28.00),(2001,2001,2001,1,258.90),(2002,2002,2002,2,39.50),(2003,2003,2003,1,49.90),(2004,2004,2001,1,129.90),(4001,4001,4001,1,258.90),(4002,4002,4002,2,39.50),(4003,4003,4003,1,49.90),(4004,4004,4001,1,129.90);
/*!40000 ALTER TABLE `product_order_item` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `review`
--

DROP TABLE IF EXISTS `review`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `review` (
  `id` int NOT NULL AUTO_INCREMENT,
  `user_id` int NOT NULL,
  `merchant_id` int NOT NULL,
  `service_id` int NOT NULL,
  `appointment_id` int NOT NULL,
  `rating` int NOT NULL,
  `comment` text CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci,
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  `reply_content` text CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci,
  `reply_time` timestamp NULL DEFAULT NULL,
  `status` varchar(20) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `image` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT NULL COMMENT '璇勪环鍥剧墖',
  PRIMARY KEY (`id`),
  KEY `user_id` (`user_id`),
  KEY `appointment_id` (`appointment_id`),
  KEY `idx_review_merchant_id` (`merchant_id`),
  KEY `idx_review_service_id` (`service_id`),
  KEY `idx_review_rating` (`rating`),
  CONSTRAINT `review_ibfk_1` FOREIGN KEY (`user_id`) REFERENCES `user` (`id`),
  CONSTRAINT `review_ibfk_2` FOREIGN KEY (`merchant_id`) REFERENCES `merchant` (`id`),
  CONSTRAINT `review_ibfk_3` FOREIGN KEY (`service_id`) REFERENCES `service` (`id`),
  CONSTRAINT `review_ibfk_4` FOREIGN KEY (`appointment_id`) REFERENCES `appointment` (`id`),
  CONSTRAINT `review_chk_1` CHECK ((`rating` between 1 and 5))
) ENGINE=InnoDB AUTO_INCREMENT=4010 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `review`
--

LOCK TABLES `review` WRITE;
/*!40000 ALTER TABLE `review` DISABLE KEYS */;
INSERT INTO `review` VALUES (1,1,1,1,1,5,'服务非常好，洗得很干净，工作人员很专业！','2024-02-01 04:30:00',NULL,NULL,NULL,NULL),(2,1,1,2,2,5,'造型设计得很漂亮，我家小白现在更可爱了！','2024-02-05 08:30:00',NULL,NULL,NULL,NULL),(3,2,2,4,3,4,'体检很全面，医生也很专业，就是等了挺久。','2024-02-03 03:30:00',NULL,NULL,NULL,NULL),(4,2,2,5,4,5,'打疫苗很顺利，医生很温柔，豆豆没有害怕。','2024-02-10 03:30:00',NULL,NULL,NULL,NULL),(5,3,3,7,5,5,'训练效果很好，旺财现在会坐下和握手了！','2024-02-08 08:30:00',NULL,NULL,NULL,NULL),(6,3,4,9,6,4,'SPA服务不错，橘子很享受，就是价格有点贵。','2024-02-12 09:30:00',NULL,NULL,NULL,NULL),(7,4,5,12,7,5,'摄影师很专业，拍的照片很漂亮，值得推荐！','2024-02-15 05:30:00',NULL,NULL,NULL,NULL),(8,5,6,14,8,4,'接送服务很准时，司机师傅很热情。','2024-02-18 02:30:00',NULL,NULL,NULL,NULL),(9,6,8,17,9,5,'按摩师手法很好，小宝做完很放松。','2024-02-20 08:30:00',NULL,NULL,NULL,NULL),(10,7,10,19,10,4,'游泳设施不错，阿福玩得很开心。','2024-02-22 03:30:00',NULL,NULL,NULL,NULL),(11,1,2,4,3,5,'第二次来体检了，服务一如既往的好！','2024-02-10 04:00:00',NULL,NULL,NULL,NULL),(12,2,3,7,5,4,'训练师很有耐心，效果不错。','2024-02-15 04:00:00',NULL,NULL,NULL,NULL),(13,3,4,9,6,5,'SPA环境很好，服务也很周到。','2024-02-20 04:00:00',NULL,NULL,NULL,NULL),(14,4,5,12,7,5,'照片拍得很美，后期修图也很自然。','2024-02-25 04:00:00',NULL,NULL,NULL,NULL),(15,5,6,14,8,4,'接送服务方便快捷，省了不少心。','2024-03-01 04:00:00',NULL,NULL,NULL,NULL),(16,6,8,17,9,5,'按摩服务很专业，下次还会来。','2024-03-05 04:00:00',NULL,NULL,NULL,NULL),(17,7,10,19,10,4,'游泳池水质很好，环境也很干净。','2024-03-10 04:00:00',NULL,NULL,NULL,NULL),(18,8,1,1,11,5,'洗澡服务很棒，毛毛现在香香的。','2024-03-15 04:00:00',NULL,NULL,NULL,NULL),(19,9,2,4,12,4,'体检报告很详细，医生解释得很清楚。','2024-03-20 04:00:00',NULL,NULL,NULL,NULL),(20,10,3,7,13,5,'训练效果显著，旺旺进步很大。','2024-03-25 04:00:00',NULL,NULL,NULL,NULL),(21,11,4,9,14,4,'SPA服务不错，环境很舒适。','2024-03-30 04:00:00',NULL,NULL,NULL,NULL),(22,12,5,12,15,5,'摄影团队很专业，照片质量很高。','2024-04-01 04:00:00',NULL,NULL,NULL,NULL),(23,1,3,7,5,5,'第三次来训练了，效果越来越好。','2024-04-05 04:00:00',NULL,NULL,NULL,NULL),(24,2,4,9,6,4,'SPA服务很享受，就是预约有点难。','2024-04-10 04:00:00',NULL,NULL,NULL,NULL),(25,3,5,12,7,5,'照片拍得很有创意，非常喜欢！','2024-04-15 04:00:00',NULL,NULL,NULL,NULL),(26,4,6,14,8,4,'接送服务准时，态度也很好。','2024-04-20 04:00:00',NULL,NULL,NULL,NULL),(27,5,8,17,9,5,'按摩手法很专业，小宝很享受。','2024-04-25 04:00:00',NULL,NULL,NULL,NULL),(28,6,10,19,10,4,'游泳设施齐全，安全措施做得很好。','2024-04-30 04:00:00',NULL,NULL,NULL,NULL),(29,7,1,2,2,5,'美容服务一如既往的好！','2024-05-01 04:00:00',NULL,NULL,NULL,NULL),(30,8,2,5,4,4,'疫苗服务很专业，下次还会来。','2024-05-05 04:00:00',NULL,NULL,NULL,NULL),(4001,4001,4001,4001,4003,5,'服务非常好，狗狗很喜欢','2026-04-22 14:36:04',NULL,NULL,NULL,NULL),(4002,4001,4002,4002,4002,4,'医生很专业，检查很仔细','2026-04-22 14:36:04',NULL,NULL,NULL,NULL),(4003,4001,4003,4003,4003,5,'寄养环境很好，狗狗很开心','2026-04-22 14:36:04',NULL,NULL,NULL,NULL),(4007,1,4006,4004,4005,5,'服务非常好！','2026-04-22 15:59:36',NULL,NULL,NULL,NULL),(4008,2,4006,4005,4006,4,'效果不错','2026-04-22 15:59:36',NULL,NULL,NULL,NULL),(4009,3,4006,4006,4007,5,'很放心在这里寄养','2026-04-22 15:59:36',NULL,NULL,NULL,NULL);
/*!40000 ALTER TABLE `review` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `role`
--

DROP TABLE IF EXISTS `role`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `role` (
  `id` int NOT NULL AUTO_INCREMENT,
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  `description` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `name` varchar(100) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `updated_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `role`
--

LOCK TABLES `role` WRITE;
/*!40000 ALTER TABLE `role` DISABLE KEYS */;
/*!40000 ALTER TABLE `role` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `role_permission`
--

DROP TABLE IF EXISTS `role_permission`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `role_permission` (
  `role_id` int NOT NULL,
  `permission_id` int NOT NULL,
  PRIMARY KEY (`role_id`,`permission_id`),
  KEY `fk_role_permission_permission` (`permission_id`),
  CONSTRAINT `fk_role_permission_permission` FOREIGN KEY (`permission_id`) REFERENCES `permission` (`id`) ON DELETE CASCADE,
  CONSTRAINT `fk_role_permission_role` FOREIGN KEY (`role_id`) REFERENCES `role` (`id`) ON DELETE CASCADE,
  CONSTRAINT `FKa6jx8n8xkesmjmv6jqug6bg68` FOREIGN KEY (`role_id`) REFERENCES `role` (`id`),
  CONSTRAINT `FKf8yllw1ecvwqy3ehyxawqa1qp` FOREIGN KEY (`permission_id`) REFERENCES `permission` (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `role_permission`
--

LOCK TABLES `role_permission` WRITE;
/*!40000 ALTER TABLE `role_permission` DISABLE KEYS */;
/*!40000 ALTER TABLE `role_permission` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `scheduled_task`
--

DROP TABLE IF EXISTS `scheduled_task`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `scheduled_task` (
  `id` int NOT NULL AUTO_INCREMENT,
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  `cron_expression` varchar(100) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `description` text CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci,
  `last_execute_time` timestamp NULL DEFAULT NULL,
  `name` varchar(100) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `next_execute_time` timestamp NULL DEFAULT NULL,
  `status` varchar(20) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `type` varchar(50) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `updated_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `scheduled_task`
--

LOCK TABLES `scheduled_task` WRITE;
/*!40000 ALTER TABLE `scheduled_task` DISABLE KEYS */;
/*!40000 ALTER TABLE `scheduled_task` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `search_history`
--

DROP TABLE IF EXISTS `search_history`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `search_history` (
  `id` int NOT NULL AUTO_INCREMENT,
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  `keyword` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `user_id` int NOT NULL,
  PRIMARY KEY (`id`),
  KEY `idx_user_created` (`user_id`,`created_at` DESC),
  CONSTRAINT `FKp5pug3072mbsc7bwdt1mrtbl6` FOREIGN KEY (`user_id`) REFERENCES `user` (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `search_history`
--

LOCK TABLES `search_history` WRITE;
/*!40000 ALTER TABLE `search_history` DISABLE KEYS */;
/*!40000 ALTER TABLE `search_history` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `service`
--

DROP TABLE IF EXISTS `service`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `service` (
  `id` int NOT NULL AUTO_INCREMENT,
  `merchant_id` int NOT NULL,
  `name` varchar(100) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `description` text CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci,
  `price` decimal(10,2) DEFAULT NULL,
  `duration` int DEFAULT NULL,
  `image` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  `category` varchar(50) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `status` varchar(20) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `rating` decimal(3,2) DEFAULT '0.00' COMMENT '鏈嶅姟璇勫垎',
  `reservation_count` int DEFAULT '0' COMMENT '棰勭害娆℃暟',
  PRIMARY KEY (`id`),
  KEY `idx_service_merchant_id` (`merchant_id`),
  KEY `idx_service_status` (`status`),
  KEY `idx_service_rating` (`rating`),
  CONSTRAINT `service_ibfk_1` FOREIGN KEY (`merchant_id`) REFERENCES `merchant` (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=4008 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `service`
--

LOCK TABLES `service` WRITE;
/*!40000 ALTER TABLE `service` DISABLE KEYS */;
INSERT INTO `service` VALUES (1,1,'宠物洗澡','专业宠物洗澡服务，包含吹干、梳理',88.00,60,'https://picsum.photos/seed/service1/300/200','2024-01-02 03:00:00','2024-01-02 03:00:00',NULL,NULL,0.00,0),(2,1,'宠物美容','专业造型设计，让您的宠物焕然一新',168.00,120,'https://picsum.photos/seed/service2/300/200','2024-01-02 03:00:00','2024-01-02 03:00:00',NULL,NULL,0.00,0),(3,1,'宠物寄养','舒适环境，专人照顾，让您安心出行',128.00,1440,'https://picsum.photos/seed/service3/300/200','2024-01-02 03:00:00','2024-01-02 03:00:00',NULL,NULL,0.00,0),(4,2,'宠物体检','全面健康检查，预防疾病',298.00,90,'https://picsum.photos/seed/service4/300/200','2024-01-03 03:00:00','2024-01-03 03:00:00',NULL,NULL,0.00,0),(5,2,'疫苗接种','正规疫苗，专业注射',128.00,30,'https://picsum.photos/seed/service5/300/200','2024-01-03 03:00:00','2024-01-03 03:00:00',NULL,NULL,0.00,0),(6,2,'驱虫服务','体内外驱虫，保护宠物健康',98.00,30,'https://picsum.photos/seed/service6/300/200','2024-01-03 03:00:00','2024-01-03 03:00:00',NULL,NULL,0.00,0),(7,3,'宠物训练','基础服从训练，纠正不良行为',388.00,60,'https://picsum.photos/seed/service7/300/200','2024-01-04 03:00:00','2024-01-04 03:00:00',NULL,NULL,0.00,0),(8,3,'行为矫正','专业行为矫正，解决宠物行为问题',488.00,90,'https://picsum.photos/seed/service8/300/200','2024-01-04 03:00:00','2024-01-04 03:00:00',NULL,NULL,0.00,0),(9,4,'宠物SPA','精油SPA，放松身心',268.00,90,'https://picsum.photos/seed/service9/300/200','2024-01-05 03:00:00','2024-01-05 03:00:00',NULL,NULL,0.00,0),(10,4,'指甲修剪','专业指甲修剪，防止抓伤',38.00,20,'https://picsum.photos/seed/service10/300/200','2024-01-05 03:00:00','2024-01-05 03:00:00',NULL,NULL,0.00,0),(11,4,'耳道清洁','专业耳道清洁，预防耳部疾病',58.00,20,'https://picsum.photos/seed/service11/300/200','2024-01-05 03:00:00','2024-01-05 03:00:00',NULL,NULL,0.00,0),(12,5,'宠物摄影','专业宠物摄影，记录美好瞬间',588.00,120,'https://picsum.photos/seed/service12/300/200','2024-01-06 03:00:00','2024-01-06 03:00:00',NULL,NULL,0.00,0),(13,5,'宠物婚介','为您的宠物寻找另一半',288.00,60,'https://picsum.photos/seed/service13/300/200','2024-01-06 03:00:00','2024-01-06 03:00:00',NULL,NULL,0.00,0),(14,6,'宠物接送','专车接送，安全便捷',68.00,60,'https://picsum.photos/seed/service14/300/200','2024-01-07 03:00:00','2024-01-07 03:00:00',NULL,NULL,0.00,0),(15,6,'上门服务','专业上门服务，方便快捷',188.00,90,'https://picsum.photos/seed/service15/300/200','2024-01-07 03:00:00','2024-01-07 03:00:00',NULL,NULL,0.00,0),(16,6,'宠物日托','白天托管，晚上接回',98.00,480,'https://picsum.photos/seed/service16/300/200','2024-01-07 03:00:00','2024-01-07 03:00:00',NULL,NULL,0.00,0),(17,8,'宠物按摩','专业按摩，缓解疲劳',168.00,60,'https://picsum.photos/seed/service17/300/200','2024-01-08 03:00:00','2024-01-08 03:00:00',NULL,NULL,0.00,0),(18,8,'牙齿清洁','专业洗牙，口腔护理',198.00,45,'https://picsum.photos/seed/service18/300/200','2024-01-08 03:00:00','2024-01-08 03:00:00',NULL,NULL,0.00,0),(19,10,'宠物游泳','室内恒温泳池，锻炼身体',128.00,60,'https://picsum.photos/seed/service19/300/200','2024-01-09 03:00:00','2024-01-09 03:00:00',NULL,NULL,0.00,0),(20,10,'宠物瑜伽','与宠物一起做瑜伽，增进感情',168.00,60,'https://picsum.photos/seed/service20/300/200','2024-01-09 03:00:00','2024-01-09 03:00:00',NULL,NULL,0.00,0),(21,1,'宠物造型','创意造型设计，个性十足',228.00,150,'https://picsum.photos/seed/service21/300/200','2024-01-10 03:00:00','2024-01-10 03:00:00',NULL,NULL,0.00,0),(22,2,'绝育手术','专业绝育手术，安全可靠',888.00,120,'https://picsum.photos/seed/service22/300/200','2024-01-11 03:00:00','2024-01-11 03:00:00',NULL,NULL,0.00,0),(23,3,'宠物保险咨询','专业宠物保险咨询服务',0.00,30,'https://picsum.photos/seed/service23/300/200','2024-01-12 03:00:00','2024-01-12 03:00:00',NULL,NULL,0.00,0),(24,4,'宠物营养咨询','专业营养师一对一咨询',98.00,45,'https://picsum.photos/seed/service24/300/200','2024-01-13 03:00:00','2024-01-13 03:00:00',NULL,NULL,0.00,0),(25,5,'宠物生日派对','为您的宠物举办生日派对',688.00,180,'https://picsum.photos/seed/service25/300/200','2024-01-14 03:00:00','2024-01-14 03:00:00',NULL,NULL,0.00,0),(26,6,'宠物殡葬服务','体面的告别仪式',1288.00,240,'https://picsum.photos/seed/service26/300/200','2024-01-15 03:00:00','2024-01-15 03:00:00',NULL,NULL,0.00,0),(27,8,'宠物心理咨询','专业宠物心理咨询服务',188.00,60,'https://picsum.photos/seed/service27/300/200','2024-01-16 03:00:00','2024-01-16 03:00:00',NULL,NULL,0.00,0),(28,10,'宠物服装定制','量身定制宠物服装',288.00,180,'https://picsum.photos/seed/service28/300/200','2024-01-17 03:00:00','2024-01-17 03:00:00',NULL,NULL,0.00,0),(29,1,'宠物接送机','机场接送服务',188.00,120,'https://picsum.photos/seed/service29/300/200','2024-01-18 03:00:00','2024-01-18 03:00:00',NULL,NULL,0.00,0),(30,2,'宠物急救','24小时宠物急救服务',388.00,60,'https://picsum.photos/seed/service30/300/200','2024-01-19 03:00:00','2024-01-19 03:00:00',NULL,NULL,0.00,0),(2001,2001,'宠物洗澡美容套餐','包含洗澡、剪毛、修指甲等服务',88.00,90,NULL,'2026-04-22 14:31:59','2026-04-22 14:31:59',NULL,'1',0.00,0),(2002,2002,'宠物健康体检','全面的宠物健康检查',150.00,60,NULL,'2026-04-22 14:31:59','2026-04-22 14:31:59',NULL,'1',0.00,0),(2003,2003,'宠物寄养服务','提供舒适的寄养环境',50.00,1440,NULL,'2026-04-22 14:31:59','2026-04-22 14:31:59',NULL,'1',0.00,0),(3001,3001,'宠物洗澡美容套餐','包含洗澡、剪毛、修指甲等服务',88.00,90,NULL,'2026-04-22 14:34:03','2026-04-22 14:34:03',NULL,'1',0.00,0),(3002,3002,'宠物健康体检','全面的宠物健康检查',150.00,60,NULL,'2026-04-22 14:34:03','2026-04-22 14:34:03',NULL,'1',0.00,0),(3003,3003,'宠物寄养服务','提供舒适的寄养环境',50.00,1440,NULL,'2026-04-22 14:34:03','2026-04-22 14:34:03',NULL,'1',0.00,0),(4001,4001,'宠物洗澡美容套餐','包含洗澡、剪毛、修指甲等服务',88.00,90,NULL,'2026-04-22 14:36:04','2026-04-22 14:36:04',NULL,'1',0.00,0),(4002,4002,'宠物健康体检','全面的宠物健康检查',150.00,60,NULL,'2026-04-22 14:36:04','2026-04-22 14:36:04',NULL,'1',0.00,0),(4003,4003,'宠物寄养服务','提供舒适的寄养环境',50.00,1440,NULL,'2026-04-22 14:36:04','2026-04-22 14:36:04',NULL,'1',0.00,0),(4004,4006,'宠物洗澡','专业宠物洗澡服务',50.00,60,NULL,'2026-04-22 15:57:49','2026-04-22 15:57:49',NULL,'enabled',5.00,10),(4005,4006,'宠物美容','专业宠物美容造型',80.00,90,NULL,'2026-04-22 15:57:49','2026-04-22 15:57:49',NULL,'enabled',4.50,5),(4006,4006,'宠物寄养','安全舒适的宠物寄养服务',100.00,1440,NULL,'2026-04-22 15:57:49','2026-04-22 15:57:49',NULL,'enabled',4.00,3),(4007,4007,'测试宠物美容服务','专业的宠物美容服务，包括洗澡、修剪、造型等',99.00,60,NULL,NULL,NULL,'美容','enabled',0.00,0);
/*!40000 ALTER TABLE `service` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `system_config`
--

DROP TABLE IF EXISTS `system_config`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `system_config` (
  `id` int NOT NULL AUTO_INCREMENT,
  `contact_email` varchar(100) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `contact_phone` varchar(20) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  `footer_text` varchar(500) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `icp_number` varchar(50) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `logo` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `site_description` varchar(500) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `site_keywords` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `site_name` varchar(100) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `system_config`
--

LOCK TABLES `system_config` WRITE;
/*!40000 ALTER TABLE `system_config` DISABLE KEYS */;
/*!40000 ALTER TABLE `system_config` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `system_settings`
--

DROP TABLE IF EXISTS `system_settings`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `system_settings` (
  `id` int NOT NULL AUTO_INCREMENT,
  `alipay_app_id` varchar(100) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `alipay_notify_url` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `alipay_private_key` text CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci,
  `alipay_public_key` text CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci,
  `allowed_file_types` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  `email_from` varchar(100) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `email_password` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `email_port` int DEFAULT NULL,
  `email_smtp` varchar(100) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `email_username` varchar(100) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `max_file_size` bigint DEFAULT NULL,
  `sms_api_key` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `sms_api_secret` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `sms_provider` varchar(50) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `sms_sign_name` varchar(50) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  `upload_path` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `wechat_app_id` varchar(100) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `wechat_app_secret` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `wechat_mch_id` varchar(50) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `wechat_pay_cert` text CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci,
  `wechat_pay_key` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `system_settings`
--

LOCK TABLES `system_settings` WRITE;
/*!40000 ALTER TABLE `system_settings` DISABLE KEYS */;
/*!40000 ALTER TABLE `system_settings` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `user`
--

DROP TABLE IF EXISTS `user`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `user` (
  `id` int NOT NULL AUTO_INCREMENT,
  `username` varchar(50) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `email` varchar(100) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `password` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `phone` varchar(20) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `avatar` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  `status` enum('active','disabled') CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT 'active',
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_phone` (`phone`)
) ENGINE=InnoDB AUTO_INCREMENT=4009 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `user`
--

LOCK TABLES `user` WRITE;
/*!40000 ALTER TABLE `user` DISABLE KEYS */;
INSERT INTO `user` VALUES (1,'张三','zhangsan@example.com','$2a$10$N.zmdr9k7uOCQb376NoUnuTJ8iAt6Z5EHsM8lE9lBOsl7iAt6Z5EH','13800138001','https://picsum.photos/seed/user1/100/100','2024-01-01 01:00:00','2024-01-01 01:00:00','active'),(2,'李四','lisi@example.com','$2a$10$N.zmdr9k7uOCQb376NoUnuTJ8iAt6Z5EHsM8lE9lBOsl7iAt6Z5EH','13800138002','https://picsum.photos/seed/user2/100/100','2024-01-02 01:00:00','2024-01-02 01:00:00','active'),(3,'王五','wangwu@example.com','$2a$10$N.zmdr9k7uOCQb376NoUnuTJ8iAt6Z5EHsM8lE9lBOsl7iAt6Z5EH','13800138003','https://picsum.photos/seed/user3/100/100','2024-01-03 01:00:00','2024-01-03 01:00:00','active'),(4,'赵六','zhaoliu@example.com','$2a$10$N.zmdr9k7uOCQb376NoUnuTJ8iAt6Z5EHsM8lE9lBOsl7iAt6Z5EH','13800138004','https://picsum.photos/seed/user4/100/100','2024-01-04 01:00:00','2024-01-04 01:00:00','active'),(5,'孙七','sunqi@example.com','$2a$10$N.zmdr9k7uOCQb376NoUnuTJ8iAt6Z5EHsM8lE9lBOsl7iAt6Z5EH','13800138005','https://picsum.photos/seed/user5/100/100','2024-01-05 01:00:00','2024-01-05 01:00:00','active'),(6,'周八','zhouba@example.com','$2a$10$N.zmdr9k7uOCQb376NoUnuTJ8iAt6Z5EHsM8lE9lBOsl7iAt6Z5EH','13800138006','https://picsum.photos/seed/user6/100/100','2024-01-06 01:00:00','2024-01-06 01:00:00','active'),(7,'吴九','wujiu@example.com','$2a$10$N.zmdr9k7uOCQb376NoUnuTJ8iAt6Z5EHsM8lE9lBOsl7iAt6Z5EH','13800138007','https://picsum.photos/seed/user7/100/100','2024-01-07 01:00:00','2024-01-07 01:00:00','active'),(8,'郑十','zhengshi@example.com','$2a$10$N.zmdr9k7uOCQb376NoUnuTJ8iAt6Z5EHsM8lE9lBOsl7iAt6Z5EH','13800138008','https://picsum.photos/seed/user8/100/100','2024-01-08 01:00:00','2024-01-08 01:00:00','active'),(9,'刘明','liuming@example.com','$2a$10$N.zmdr9k7uOCQb376NoUnuTJ8iAt6Z5EHsM8lE9lBOsl7iAt6Z5EH','13800138009','https://picsum.photos/seed/user9/100/100','2024-01-09 01:00:00','2024-01-09 01:00:00','active'),(10,'陈红','chenhong@example.com','$2a$10$N.zmdr9k7uOCQb376NoUnuTJ8iAt6Z5EHsM8lE9lBOsl7iAt6Z5EH','13800138010','https://picsum.photos/seed/user10/100/100','2024-01-10 01:00:00','2024-01-10 01:00:00','active'),(11,'杨洋','yangyang@example.com','$2a$10$N.zmdr9k7uOCQb376NoUnuTJ8iAt6Z5EHsM8lE9lBOsl7iAt6Z5EH','13800138011','https://picsum.photos/seed/user11/100/100','2024-01-11 01:00:00','2024-01-11 01:00:00','active'),(12,'黄丽','huangli@example.com','$2a$10$N.zmdr9k7uOCQb376NoUnuTJ8iAt6Z5EHsM8lE9lBOsl7iAt6Z5EH','13800138012','https://picsum.photos/seed/user12/100/100','2024-01-12 01:00:00','2024-01-12 01:00:00','active'),(13,'林峰','linfeng@example.com','$2a$10$N.zmdr9k7uOCQb376NoUnuTJ8iAt6Z5EHsM8lE9lBOsl7iAt6Z5EH','13800138013','https://picsum.photos/seed/user13/100/100','2024-01-13 01:00:00','2024-01-13 01:00:00','active'),(14,'何芳','hefang@example.com','$2a$10$N.zmdr9k7uOCQb376NoUnuTJ8iAt6Z5EHsM8lE9lBOsl7iAt6Z5EH','13800138014','https://picsum.photos/seed/user14/100/100','2024-01-14 01:00:00','2024-01-14 01:00:00','active'),(15,'马超','machao@example.com','$2a$10$N.zmdr9k7uOCQb376NoUnuTJ8iAt6Z5EHsM8lE9lBOsl7iAt6Z5EH','13800138015','https://picsum.photos/seed/user15/100/100','2024-01-15 01:00:00','2024-01-15 01:00:00','active'),(16,'高洁','gaojie@example.com','$2a$10$N.zmdr9k7uOCQb376NoUnuTJ8iAt6Z5EHsM8lE9lBOsl7iAt6Z5EH','13800138016','https://picsum.photos/seed/user16/100/100','2024-01-16 01:00:00','2024-01-16 01:00:00','active'),(17,'罗伟','luowei@example.com','$2a$10$N.zmdr9k7uOCQb376NoUnuTJ8iAt6Z5EHsM8lE9lBOsl7iAt6Z5EH','13800138017','https://picsum.photos/seed/user17/100/100','2024-01-17 01:00:00','2024-01-17 01:00:00','active'),(18,'梁静','liangjing@example.com','$2a$10$N.zmdr9k7uOCQb376NoUnuTJ8iAt6Z5EHsM8lE9lBOsl7iAt6Z5EH','13800138018','https://picsum.photos/seed/user18/100/100','2024-01-18 01:00:00','2024-01-18 01:00:00','active'),(19,'宋强','songqiang@example.com','$2a$10$N.zmdr9k7uOCQb376NoUnuTJ8iAt6Z5EHsM8lE9lBOsl7iAt6Z5EH','13800138019','https://picsum.photos/seed/user19/100/100','2024-01-19 01:00:00','2024-01-19 01:00:00','active'),(20,'谢敏','xiemin@example.com','$2a$10$N.zmdr9k7uOCQb376NoUnuTJ8iAt6Z5EHsM8lE9lBOsl7iAt6Z5EH','13800138020','https://picsum.photos/seed/user20/100/100','2024-01-20 01:00:00','2024-01-20 01:00:00','active'),(26,'用户一','user1@qq.com','$2a$10$rD9D.p77foidqn0qHb0H6OB0hgIi9fkZXTnM/XkNeUDOSEDysr.2G','13412340001',NULL,'2026-04-20 16:17:45','2026-04-20 16:17:45','active'),(28,'13900139001','','$2a$10$i6lXN2dv339Q/b.MwxXIcugTtHGnN6Jr/q1BwIRuH2kgfMQzxpjbm','13900139001',NULL,'2026-04-20 17:17:59','2026-04-20 17:17:59','active'),(31,'用户13412340002','','$2a$10$jcN0fkzbN8KncBeN5XrhX.gwcKSutw4/204Jx6Nf3Fyp8/7c8MCI.','13412340002',NULL,'2026-04-20 17:45:36','2026-04-20 17:45:36','active'),(2001,'测试用户','user2@example.com','$2a$10$eS5vZq7s8j5f6g7h8i9j0k','13999999995',NULL,'2026-04-22 14:31:59','2026-04-22 14:31:59','active'),(3001,'测试用户','user3@example.com','$2a$10$eS5vZq7s8j5f6g7h8i9j0k','13777777775',NULL,'2026-04-22 14:34:03','2026-04-22 14:34:03','active'),(4001,'测试用户','user4@example.com','.zmdr9k7uOCQb376NoUnuTJ8iAt6Z5EHsM8lE9lBOsl7iAt6Z5EH','13666666665',NULL,'2026-04-22 14:36:04','2026-04-22 14:39:09','active'),(4002,'测试用户999','','$2a$10$TdqCb5lw2UPBuubBhhIEiu1zJ6XCfhhe4wVfy0bRfuBSmW5B8RZ8i','13999999999',NULL,'2026-04-22 14:46:00','2026-04-22 14:46:00','active'),(4003,'TestAdmin','','$2a$10$XIhTckH2R7h1ty/yq7hNAus/f/maHTq1Pp2wWwuomghLJix6kLBYe','13900000001',NULL,'2026-04-22 15:35:22','2026-04-22 15:35:22','active'),(4004,'testuser','testuser@example.com','$2a$10$cgUVW4S5YGdIAg/sUA9w/uVcQ.mTK.5UWGh4ZssJzBe/LvTmik6Fm','13800138000',NULL,'2026-04-23 17:49:21','2026-04-23 17:49:21','active'),(4005,'test_user_z6uno1lb','test_cs38ma09@test.com','$2a$10$B/Do3xXQXC.VJVyIJ.3v4uy8QqTKQ2XEEzcdvHfdpGWoEo18/XM/.','13817286240',NULL,'2026-04-23 17:53:50','2026-04-23 17:53:50','active'),(4006,'test_user_0x03xcza','test_3z48fld6@test.com','$2a$10$kt.xBu79Wze6rIbmKv4U7Ou70zJnVkirLTRF/sgs6SNGk98WoON5q','13829531553',NULL,'2026-04-23 17:53:51','2026-04-23 17:53:51','active'),(4007,'test_user_sf3fb2j5','test_x6nsrx58@test.com','$2a$10$EoYR2Z1ZTtgKrEFvDIH.cO.sQ6ZY7p41qqWT5R1lb9h1svwGVEt3W','13878060592',NULL,'2026-04-23 17:53:51','2026-04-23 17:53:51','active'),(4008,'test_user_5pnvvumf','test_2g3oh0ks@test.com','$2a$10$l1MlYfy.D89.BFfHqN9WU.jR3oZYqDqkAVthBfgHahWK3TsfA/V1m','13878728288',NULL,'2026-04-23 17:59:44','2026-04-23 17:59:44','active');
/*!40000 ALTER TABLE `user` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Dumping routines for database 'petshop'
--

--
-- Current Database: `takeout`
--

CREATE DATABASE /*!32312 IF NOT EXISTS*/ `takeout` /*!40100 DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci */ /*!80016 DEFAULT ENCRYPTION='N' */;

USE `takeout`;

--
-- Table structure for table `admin`
--

DROP TABLE IF EXISTS `admin`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `admin` (
  `id` bigint NOT NULL AUTO_INCREMENT COMMENT '主键',
  `username` varchar(50) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL COMMENT '用户名',
  `password` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL COMMENT '密码（BCrypt加密）',
  `name` varchar(50) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL COMMENT '姓名',
  `phone` varchar(20) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT NULL COMMENT '手机号',
  `email` varchar(100) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT NULL COMMENT '邮箱',
  `role` tinyint NOT NULL DEFAULT '2' COMMENT '角色（1-平台管理员，2-商家管理员）',
  `store_id` bigint DEFAULT NULL COMMENT '关联店铺ID（商家管理员必填）',
  `status` tinyint DEFAULT '1' COMMENT '状态（0-禁用，1-正常）',
  `created_at` datetime DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `updated_at` datetime DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_username` (`username`),
  UNIQUE KEY `uk_employee_username_store` (`username`,`store_id`),
  KEY `idx_role` (`role`),
  KEY `idx_store_id` (`store_id`),
  KEY `idx_status` (`status`),
  CONSTRAINT `fk_employee_store` FOREIGN KEY (`store_id`) REFERENCES `store` (`id`) ON DELETE SET NULL ON UPDATE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=2029616225982582787 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='员工表（商家管理员和平台管理员）';
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `admin`
--

LOCK TABLES `admin` WRITE;
/*!40000 ALTER TABLE `admin` DISABLE KEYS */;
INSERT INTO `admin` VALUES (1,'admin','$2a$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcfl7p92ldGxad68LJZdL17lhWy','系统管理员','13800138000','admin@takeout.com',1,NULL,1,'2026-02-13 00:55:47','2026-02-13 00:55:47'),(2,'shop_admin1','$2a$10$vOntSFCJwS/ObxLQ375rmu7WFj6XlLCW8n8iTK.oW0Yqex/Re1v7S','肯德基管理员','13800138001','admin1@kfc.com',2,1,1,'2026-02-13 00:55:47','2026-02-20 10:29:21'),(3,'shop_admin2','$2a$10$twCeIosAUMxEqSum/74jNeRief7fPFdIGrqzml.kPer/fd744P1eG','麦当劳管理员','13800138002','admin2@mcdonalds.com',2,2,1,'2026-02-13 00:55:47','2026-03-06 00:31:44'),(4,'shop_admin3','$2a$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi','星巴克管理员','13800138003','admin3@starbucks.com',2,3,1,'2026-02-13 00:55:47','2026-02-13 00:55:47'),(5,'shop_admin4','$2a$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi','必胜客管理员','13800138004','admin4@pizzahut.com',2,4,1,'2026-02-13 00:55:47','2026-02-13 00:55:47'),(6,'shop_admin5','$2a$10$BYSnFOuBb86zlD5sREkEu.mCdsgWD/J2thz8hCmds/A8KDh84.p8G','喜茶管理员','13800138005','admin5@heytea.com',2,5,1,'2026-02-13 00:55:47','2026-03-06 00:23:59'),(2029616225982582786,'shop_admin6','$2a$10$AIeMonEAhpix3uGkE4M/AeJicdVCmtkYLIGCzVWtaICN49rlMxSX6','兰州拉面管理员','400-8888-8888',NULL,2,7,0,'2026-03-06 01:53:11','2026-03-06 01:53:11');
/*!40000 ALTER TABLE `admin` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `dish`
--

DROP TABLE IF EXISTS `dish`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `dish` (
  `id` bigint NOT NULL AUTO_INCREMENT COMMENT '主键',
  `name` varchar(50) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL COMMENT '菜品名称',
  `price` decimal(10,2) NOT NULL COMMENT '价格',
  `description` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT NULL COMMENT '描述',
  `image` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT NULL COMMENT '图片',
  `status` tinyint DEFAULT '1' COMMENT '状态（0-停售，1-起售）',
  `store_id` bigint DEFAULT NULL COMMENT '所属店铺ID',
  `stock` int DEFAULT '100',
  `stock_status` int DEFAULT '1',
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_dish_name_store` (`name`,`store_id`),
  KEY `idx_status` (`status`),
  KEY `idx_store_id` (`store_id`),
  CONSTRAINT `fk_dish_store` FOREIGN KEY (`store_id`) REFERENCES `store` (`id`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=665 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='菜品表';
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `dish`
--

LOCK TABLES `dish` WRITE;
/*!40000 ALTER TABLE `dish` DISABLE KEYS */;
INSERT INTO `dish` VALUES (1,'香辣鸡腿堡',19.00,'香辣鸡腿堡，外酥里嫩，香辣可口','https://example.com/kfc/burger1.jpg',1,1,100,1),(2,'奥尔良烤鸡腿堡',20.00,'奥尔良烤鸡腿堡，鲜嫩多汁','https://example.com/kfc/burger2.jpg',1,1,100,1),(3,'原味鸡',12.00,'原味鸡，经典美味','https://example.com/kfc/chicken1.jpg',1,1,100,1),(4,'香辣鸡翅',13.00,'香辣鸡翅，外酥里嫩','https://example.com/kfc/wing1.jpg',1,1,100,1),(5,'薯条（大）',12.00,'薯条（大），金黄酥脆','https://example.com/kfc/fries1.jpg',1,1,100,1),(6,'蛋挞',8.00,'葡式蛋挞，香甜可口','https://example.com/kfc/tart1.jpg',1,1,100,1),(7,'可乐',9.00,'可口可乐，冰爽解渴','https://example.com/kfc/coke1.jpg',1,1,100,1),(8,'雪碧',9.00,'雪碧，清爽怡人','https://example.com/kfc/sprite1.jpg',1,1,100,1),(9,'巨无霸',24.00,'巨无霸，双层牛肉，满足感十足','https://example.com/mcd/burger1.jpg',1,2,100,1),(10,'麦辣鸡腿堡',19.00,'麦辣鸡腿堡，香辣过瘾','https://example.com/mcd/burger2.jpg',1,2,100,1),(11,'麦乐鸡',18.00,'麦乐鸡，外酥里嫩','https://example.com/mcd/nuggets1.jpg',1,2,100,1),(12,'薯条（中）',10.00,'薯条（中），金黄酥脆','https://example.com/mcd/fries1.jpg',0,2,100,1),(13,'麦旋风',15.00,'麦旋风，香浓美味','https://example.com/mcd/shake1.jpg',1,2,100,1),(14,'可乐',9.00,'可口可乐，冰爽解渴','/common/download?name=89809835-7d76-4ecf-bb84-e395bbe4525e.jpg',0,2,100,1),(15,'拿铁',19.90,'拿铁，香浓咖啡与丝滑牛奶的完美融合','/common/download?name=https://example.com/sb/latte1.jpg',0,3,100,1),(16,'美式咖啡',8.90,'美式咖啡，纯正咖啡香','/common/download?name=/common/download?name=https://example.com/sb/americano1.jpg',0,3,100,1),(17,'卡布奇诺',19.90,'卡布奇诺，经典意式咖啡','/common/download?name=https://example.com/sb/cappuccino1.jpg',0,3,100,1),(18,'抹茶星冰乐',19.90,'抹茶星冰乐，清爽冰爽','/common/download?name=https://example.com/sb/matcha1.jpg',0,3,100,1),(19,'芒果西番莲果茶',14.90,'芒果西番莲果茶，果香浓郁','/common/download?name=https://example.com/sb/fruittea1.jpg',0,3,100,1),(20,'芝士蛋糕',19.90,'芝士蛋糕，香甜可口','/common/download?name=/common/download?name=https://example.com/sb/cake1.jpg',0,3,100,1),(21,'可颂',9.90,'可颂，酥脆可口','/common/download?name=/common/download?name=/common/download?name=https://example.com/sb/croissant1.jpg',0,3,100,1),(22,'超级至尊披萨',89.00,'超级至尊披萨，多种配料，丰富美味','https://example.com/ph/pizza1.jpg',1,4,100,1),(23,'夏威夷风情披萨',79.00,'夏威夷风情披萨，清爽果香','https://example.com/ph/pizza2.jpg',1,4,100,1),(24,'意大利肉酱面',45.00,'意大利肉酱面，经典意式风味','https://example.com/ph/pasta1.jpg',1,4,100,1),(25,'奶油蘑菇汤',18.00,'奶油蘑菇汤，香浓美味','https://example.com/ph/soup1.jpg',1,4,100,1),(26,'炸鸡翅',28.00,'炸鸡翅，外酥里嫩','https://example.com/ph/wing1.jpg',1,4,100,1),(27,'提拉米苏',32.00,'提拉米苏，经典意式甜点','https://example.com/ph/tiramisu1.jpg',1,4,100,1),(28,'芝芝莓莓',28.00,'芝芝莓莓，新鲜草莓与芝士的完美结合','https://example.com/ht/milktea1.jpg',1,5,100,1),(29,'多肉葡萄',28.00,'多肉葡萄，果肉饱满，口感丰富','https://example.com/ht/milktea2.jpg',1,5,100,1),(30,'满杯水果茶',32.00,'满杯水果茶，多种水果，清爽解渴','https://example.com/ht/fruittea1.jpg',1,5,100,1),(31,'满杯红柚茶',28.00,'满杯红柚茶，清新果香','https://example.com/ht/fruittea2.jpg',1,5,100,1),(32,'纯绿茶',18.00,'纯绿茶，清香淡雅','https://example.com/ht/greentea1.jpg',1,5,100,1),(33,'珍珠奶茶',22.00,'珍珠奶茶，经典港式风味','https://example.com/ht/bobatea1.jpg',1,5,100,1),(34,'蛋挞',12.00,'葡式蛋挞，香甜可口','https://example.com/ht/tart1.jpg',1,5,100,1),(35,'蛋糕',18.00,'蛋糕，松软香甜','https://example.com/ht/cake1.jpg',1,5,100,1),(36,'芝芝芒芒',29.00,'芝芝芒芒，新鲜芒果与芝士的完美结合','https://example.com/ht/milktea3.jpg',1,5,100,1),(37,'芝芝桃桃',28.00,'芝芝桃桃，新鲜桃子与芝士的完美结合','https://example.com/ht/milktea4.jpg',1,5,100,1),(38,'黑糖珍珠奶茶',24.00,'黑糖珍珠奶茶，经典台式风味','https://example.com/ht/milktea5.jpg',1,5,100,1),(39,'抹茶奶茶',26.00,'抹茶奶茶，日式抹茶风味','https://example.com/ht/milktea6.jpg',1,5,100,1),(40,'焦糖奶茶',24.00,'焦糖奶茶，香甜可口','https://example.com/ht/milktea7.jpg',1,5,100,1),(41,'燕麦奶茶',25.00,'燕麦奶茶，健康营养','https://example.com/ht/milktea8.jpg',1,5,100,1),(42,'红豆奶茶',23.00,'红豆奶茶，软糯香甜','https://example.com/ht/milktea9.jpg',1,5,100,1),(43,'芋泥奶茶',25.00,'芋泥奶茶，细腻绵密','https://example.com/ht/milktea10.jpg',1,5,100,1),(44,'满杯橙子茶',26.00,'满杯橙子茶，清新果香','https://example.com/ht/fruittea3.jpg',1,5,100,1),(45,'满杯蓝莓茶',28.00,'满杯蓝莓茶，抗氧化','https://example.com/ht/fruittea4.jpg',1,5,100,1),(46,'满杯猕猴桃茶',27.00,'满杯猕猴桃茶，维C丰富','https://example.com/ht/fruittea5.jpg',1,5,100,1),(47,'满杯菠萝茶',25.00,'满杯菠萝茶，热带风情','https://example.com/ht/fruittea6.jpg',1,5,100,1),(48,'满杯草莓茶',27.00,'满杯草莓茶，香甜可口','https://example.com/ht/fruittea7.jpg',1,5,100,1),(49,'满杯西瓜茶',24.00,'满杯西瓜茶，清爽解渴','https://example.com/ht/fruittea8.jpg',1,5,100,1),(50,'茉莉花茶',16.00,'茉莉花茶，清香淡雅','https://example.com/ht/greentea2.jpg',1,5,100,1),(51,'乌龙茶',18.00,'乌龙茶，香气四溢','https://example.com/ht/greentea3.jpg',1,5,100,1),(52,'红茶',16.00,'红茶，醇厚香甜','https://example.com/ht/greentea4.jpg',1,5,100,1),(53,'普洱茶',20.00,'普洱茶，醇厚回甘','https://example.com/ht/greentea5.jpg',1,5,100,1),(54,'Chicken Nuggets',1.00,'Crispy outside, tender inside','/common/download?name=test.jpg',0,5,100,1),(55,'薯条',12.00,'薯条，金黄酥脆','https://example.com/ht/snack2.jpg',1,5,100,1),(56,'鸡翅',18.00,'鸡翅，香辣可口','https://example.com/ht/snack3.jpg',1,5,100,1),(57,'鸡柳',15.00,'鸡柳，鲜嫩多汁','https://example.com/ht/snack4.jpg',1,5,100,1),(58,'洋葱圈',10.00,'洋葱圈，酥脆可口','https://example.com/ht/snack5.jpg',1,5,100,1),(59,'上校鸡块',12.00,'上校鸡块，经典美味','https://example.com/ht/snack6.jpg',1,5,100,1),(660,'kfc111',1111.00,'1','https://example.com/ht/greentea3.jpg',1,NULL,100,1),(661,'kfc2',2.00,'','https://example.com/ht/greentea3.jpg',1,1,100,1),(663,'双层吉士堡',12.00,'','https://example.com/ht/greentea3.jpg',1,2,100,1),(664,'店铺3新建菜品',333.00,'','https://example.com/ht/greentea3.jpg',1,3,100,1);
/*!40000 ALTER TABLE `dish` ENABLE KEYS */;
UNLOCK TABLES;
/*!50003 SET @saved_cs_client      = @@character_set_client */ ;
/*!50003 SET @saved_cs_results     = @@character_set_results */ ;
/*!50003 SET @saved_col_connection = @@collation_connection */ ;
/*!50003 SET character_set_client  = gbk */ ;
/*!50003 SET character_set_results = gbk */ ;
/*!50003 SET collation_connection  = gbk_chinese_ci */ ;
/*!50003 SET @saved_sql_mode       = @@sql_mode */ ;
/*!50003 SET sql_mode              = 'ONLY_FULL_GROUP_BY,STRICT_TRANS_TABLES,NO_ZERO_IN_DATE,NO_ZERO_DATE,ERROR_FOR_DIVISION_BY_ZERO,NO_ENGINE_SUBSTITUTION' */ ;
DELIMITER ;;
/*!50003 CREATE*/ /*!50017 DEFINER=`root`@`localhost`*/ /*!50003 TRIGGER `trg_dish_stock_status` BEFORE UPDATE ON `dish` FOR EACH ROW BEGIN
    IF NEW.stock <= 0 THEN
        SET NEW.stock_status = 0;
    ELSEIF NEW.stock <= 10 THEN
        SET NEW.stock_status = 2;
    ELSE
        SET NEW.stock_status = 1;
    END IF;
END */;;
DELIMITER ;
/*!50003 SET sql_mode              = @saved_sql_mode */ ;
/*!50003 SET character_set_client  = @saved_cs_client */ ;
/*!50003 SET character_set_results = @saved_cs_results */ ;
/*!50003 SET collation_connection  = @saved_col_connection */ ;

--
-- Table structure for table `order_detail`
--

DROP TABLE IF EXISTS `order_detail`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `order_detail` (
  `id` bigint NOT NULL AUTO_INCREMENT COMMENT '主键',
  `name` varchar(50) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT NULL COMMENT '名称',
  `order_id` bigint NOT NULL COMMENT '订单ID',
  `dish_id` bigint DEFAULT NULL COMMENT '菜品ID',
  `number` int DEFAULT NULL COMMENT '数量',
  `amount` decimal(10,2) DEFAULT NULL COMMENT '金额',
  `image` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT NULL COMMENT '菜品图片',
  PRIMARY KEY (`id`),
  KEY `idx_order_id` (`order_id`),
  KEY `idx_dish_id` (`dish_id`),
  CONSTRAINT `fk_order_detail_dish` FOREIGN KEY (`dish_id`) REFERENCES `dish` (`id`) ON DELETE SET NULL ON UPDATE CASCADE,
  CONSTRAINT `fk_order_detail_order` FOREIGN KEY (`order_id`) REFERENCES `orders` (`id`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=247 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='订单详情表';
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `order_detail`
--

LOCK TABLES `order_detail` WRITE;
/*!40000 ALTER TABLE `order_detail` DISABLE KEYS */;
INSERT INTO `order_detail` VALUES (1,'香辣鸡腿堡',1,1,1,19.00,NULL),(2,'薯条（大）',1,5,1,12.00,NULL),(3,'可乐',1,7,1,9.00,NULL),(4,'巨无霸',2,9,1,24.00,NULL),(5,'薯条（中）',2,11,1,10.00,NULL),(6,'可乐',2,14,1,9.00,NULL),(7,'拿铁',3,15,1,32.00,NULL),(8,'超级至尊披萨',4,22,1,89.00,NULL),(9,'芝芝莓莓',5,29,2,56.00,NULL),(10,'香辣鸡腿堡',6,1,2,38.00,NULL),(11,'奥尔良烤鸡腿堡',6,2,1,20.00,NULL),(12,'可乐',6,7,2,18.00,NULL),(13,'麦辣鸡腿堡',7,10,2,38.00,NULL),(14,'薯条（中）',7,11,1,10.00,NULL),(15,'可乐',7,14,1,9.00,NULL),(16,'拿铁',8,15,2,64.00,NULL),(17,'多肉葡萄',9,30,1,28.00,NULL),(18,'珍珠奶茶',9,34,1,22.00,NULL),(19,'夏威夷风情披萨',10,23,1,79.00,NULL),(20,'香辣鸡腿堡',11,1,1,19.00,NULL),(21,'原味鸡',11,3,1,12.00,NULL),(22,'可乐',11,7,1,9.00,NULL),(23,'拿铁',12,15,1,32.00,NULL),(24,'可颂',12,20,1,18.00,NULL),(25,'芝芝莓莓',13,29,2,56.00,NULL),(26,'超级至尊披萨',14,22,1,89.00,NULL),(27,'意大利肉酱面',14,24,1,45.00,NULL),(28,'巨无霸',15,9,2,48.00,NULL),(29,'可乐',15,14,1,9.00,NULL),(30,'奥尔良烤鸡腿堡',16,2,1,20.00,NULL),(31,'香辣鸡翅',16,4,1,13.00,NULL),(32,'芝芝莓莓',17,29,1,28.00,NULL),(33,'拿铁',18,15,1,32.00,NULL),(34,'可颂',18,20,1,18.00,NULL),(35,'巨无霸',19,9,1,24.00,NULL),(36,'薯条（中）',19,11,1,10.00,NULL),(37,'可乐',19,14,1,9.00,NULL),(38,'夏威夷风情披萨',20,23,1,79.00,NULL),(39,'香辣鸡腿堡',21,1,1,19.00,NULL),(40,'原味鸡',21,3,1,12.00,NULL),(41,'可乐',21,7,1,9.00,NULL),(42,'满杯水果茶',22,31,1,32.00,NULL),(43,'珍珠奶茶',22,34,1,22.00,NULL),(44,'拿铁',23,15,1,32.00,NULL),(45,'巨无霸',24,9,2,48.00,NULL),(46,'可乐',24,14,1,9.00,NULL),(47,'夏威夷风情披萨',25,23,1,79.00,NULL),(48,'香辣鸡腿堡',26,1,1,19.00,NULL),(49,'薯条（大）',26,5,1,12.00,NULL),(50,'可乐',26,7,1,9.00,NULL),(51,'拿铁',27,15,1,32.00,NULL),(52,'可颂',27,20,1,18.00,NULL),(53,'芝芝莓莓',28,29,2,56.00,NULL),(54,'巨无霸',29,9,1,24.00,NULL),(55,'薯条（中）',29,11,1,10.00,NULL),(56,'可乐',29,14,1,9.00,NULL),(57,'超级至尊披萨',30,22,1,89.00,NULL),(58,'意大利肉酱面',30,24,1,45.00,NULL),(59,'香辣鸡腿堡',31,1,1,19.00,NULL),(60,'原味鸡',31,3,1,12.00,NULL),(61,'可乐',31,7,1,9.00,NULL),(62,'多肉葡萄',32,30,1,28.00,NULL),(63,'珍珠奶茶',32,34,1,22.00,NULL),(64,'拿铁',33,15,1,32.00,NULL),(65,'巨无霸',34,9,2,48.00,NULL),(66,'可乐',34,14,1,9.00,NULL),(67,'夏威夷风情披萨',35,23,1,79.00,NULL),(68,'茉莉花茶',36,NULL,1,NULL,'https://example.com/ht/greentea2.jpg'),(69,'巨无霸',37,NULL,1,NULL,'https://example.com/mcd/burger1.jpg'),(70,'麦辣鸡腿堡',37,NULL,1,NULL,'https://example.com/mcd/burger2.jpg'),(71,'麦乐鸡',37,NULL,1,NULL,'https://example.com/mcd/nuggets1.jpg'),(72,'薯条（中）',37,NULL,1,NULL,'https://example.com/mcd/fries1.jpg'),(73,'麦旋风',37,NULL,1,NULL,'https://example.com/mcd/shake1.jpg'),(74,'可乐',37,NULL,1,NULL,'https://example.com/mcd/coke1.jpg'),(75,'超级至尊披萨',38,22,1,89.00,'https://example.com/ph/pizza1.jpg'),(76,'可颂',39,21,1,18.00,'https://example.com/sb/croissant1.jpg'),(77,'美式咖啡',39,16,1,25.00,'https://example.com/sb/americano1.jpg'),(78,'芝士蛋糕',39,20,1,28.00,'https://example.com/sb/cake1.jpg'),(79,'芒果西番莲果茶',39,19,1,30.00,'https://example.com/sb/fruittea1.jpg'),(80,'拿铁',39,15,1,32.00,'https://example.com/sb/latte1.jpg'),(81,'卡布奇诺',39,17,1,32.00,'https://example.com/sb/cappuccino1.jpg'),(82,'抹茶星冰乐',39,18,1,35.00,'https://example.com/sb/matcha1.jpg'),(83,'芝士蛋糕',40,20,1,28.00,'https://example.com/sb/cake1.jpg'),(84,'可颂',41,21,2,18.00,'https://example.com/sb/croissant1.jpg'),(85,'美式咖啡',41,16,1,25.00,'https://example.com/sb/americano1.jpg'),(86,'芝士蛋糕',41,20,1,28.00,'https://example.com/sb/cake1.jpg'),(87,'芒果西番莲果茶',41,19,1,30.00,'https://example.com/sb/fruittea1.jpg'),(88,'拿铁',41,15,1,32.00,'https://example.com/sb/latte1.jpg'),(89,'卡布奇诺',41,17,1,32.00,'https://example.com/sb/cappuccino1.jpg'),(90,'抹茶星冰乐',41,18,1,35.00,'https://example.com/sb/matcha1.jpg'),(91,'拿铁',42,15,2,32.00,'https://example.com/sb/latte1.jpg'),(92,'芒果西番莲果茶',42,19,5,30.00,'https://example.com/sb/fruittea1.jpg'),(93,'美式咖啡',43,16,1,25.00,'https://example.com/sb/americano1.jpg'),(94,'可颂',44,21,1,18.00,'https://example.com/sb/croissant1.jpg'),(95,'美式咖啡',44,16,1,25.00,'https://example.com/sb/americano1.jpg'),(96,'卡布奇诺',44,17,1,32.00,'https://example.com/sb/cappuccino1.jpg'),(97,'抹茶星冰乐',44,18,1,35.00,'https://example.com/sb/matcha1.jpg'),(98,'可颂',45,21,1,18.00,'https://example.com/sb/croissant1.jpg'),(99,'美式咖啡',45,16,1,25.00,'https://example.com/sb/americano1.jpg'),(100,'芝士蛋糕',45,20,1,28.00,'https://example.com/sb/cake1.jpg'),(101,'芒果西番莲果茶',45,19,1,30.00,'https://example.com/sb/fruittea1.jpg'),(102,'卡布奇诺',45,17,1,32.00,'https://example.com/sb/cappuccino1.jpg'),(103,'蛋挞',46,6,1,8.00,'https://example.com/kfc/tart1.jpg'),(104,'巨无霸',47,9,1,24.00,'https://example.com/mcd/burger1.jpg'),(105,'麦辣鸡腿堡',47,10,1,19.00,'https://example.com/mcd/burger2.jpg'),(106,'麦乐鸡',48,11,1,18.00,'https://example.com/mcd/nuggets1.jpg'),(107,'巨无霸',48,9,1,24.00,'https://example.com/mcd/burger1.jpg'),(108,'麦旋风',49,13,1,15.00,'https://example.com/mcd/shake1.jpg'),(109,'可乐',49,14,1,9.00,'https://example.com/mcd/coke1.jpg'),(110,'可乐',50,14,1,9.00,'https://example.com/mcd/coke1.jpg'),(111,'薯条（中）',50,12,1,10.00,'https://example.com/mcd/fries1.jpg'),(112,'可乐',51,14,3,9.00,'https://example.com/mcd/coke1.jpg'),(113,'薯条（中）',51,12,4,10.00,'https://example.com/mcd/fries1.jpg'),(114,'麦旋风',51,13,3,15.00,'https://example.com/mcd/shake1.jpg'),(115,'麦乐鸡',51,11,2,18.00,'https://example.com/mcd/nuggets1.jpg'),(116,'麦辣鸡腿堡',51,10,1,19.00,'https://example.com/mcd/burger2.jpg'),(117,'巨无霸',51,9,11,24.00,'https://example.com/mcd/burger1.jpg'),(118,'可颂',52,21,1,18.00,'https://example.com/sb/croissant1.jpg'),(119,'芒果西番莲果茶',53,19,1,30.00,'https://example.com/sb/fruittea1.jpg'),(120,'拿铁',53,15,1,32.00,'https://example.com/sb/latte1.jpg'),(121,'蛋挞',54,6,1,8.00,'https://example.com/kfc/tart1.jpg'),(122,'可乐',54,7,1,9.00,'https://example.com/kfc/coke1.jpg'),(123,'雪碧',54,8,1,9.00,'https://example.com/kfc/sprite1.jpg'),(124,'洋葱圈',54,58,1,10.00,'https://example.com/ht/snack5.jpg'),(125,'原味鸡',54,3,1,12.00,'https://example.com/kfc/chicken1.jpg'),(126,'洋葱圈',55,58,11,10.00,'https://example.com/ht/snack5.jpg'),(127,'可颂',55,21,13,18.00,'https://example.com/sb/croissant1.jpg'),(128,'美式咖啡',55,16,12,25.00,'https://example.com/sb/americano1.jpg'),(129,'芝士蛋糕',55,20,6,28.00,'https://example.com/sb/cake1.jpg'),(130,'芒果西番莲果茶',55,19,16,30.00,'https://example.com/sb/fruittea1.jpg'),(131,'拿铁',55,15,3,32.00,'https://example.com/sb/latte1.jpg'),(132,'卡布奇诺',55,17,3,32.00,'https://example.com/sb/cappuccino1.jpg'),(133,'抹茶星冰乐',55,18,1,35.00,'https://example.com/sb/matcha1.jpg'),(134,'蛋挞',56,6,104,8.00,'https://example.com/kfc/tart1.jpg'),(135,'可乐',56,7,45,9.00,'https://example.com/kfc/coke1.jpg'),(136,'雪碧',56,8,24,9.00,'https://example.com/kfc/sprite1.jpg'),(137,'洋葱圈',56,58,32,10.00,'https://example.com/ht/snack5.jpg'),(138,'原味鸡',56,3,36,12.00,'https://example.com/kfc/chicken1.jpg'),(139,'薯条（大）',56,5,55,12.00,'https://example.com/kfc/fries1.jpg'),(140,'蛋挞',56,34,33,12.00,'https://example.com/ht/tart1.jpg'),(141,'薯条',56,55,23,12.00,'https://example.com/ht/snack2.jpg'),(142,'上校鸡块',56,59,22,12.00,'https://example.com/ht/snack6.jpg'),(143,'香辣鸡翅',56,4,14,13.00,'https://example.com/kfc/wing1.jpg'),(144,'鸡米花',56,54,17,15.00,'https://example.com/ht/snack1.jpg'),(145,'鸡柳',56,57,8,15.00,'https://example.com/ht/snack4.jpg'),(146,'蛋糕',56,35,7,18.00,'https://example.com/ht/cake1.jpg'),(147,'鸡翅',56,56,2,18.00,'https://example.com/ht/snack3.jpg'),(148,'香辣鸡腿堡',56,1,1,19.00,'https://example.com/kfc/burger1.jpg'),(149,'奥尔良烤鸡腿堡',56,2,13,20.00,'https://example.com/kfc/burger2.jpg'),(150,'蛋挞',57,6,1,8.00,'https://example.com/kfc/tart1.jpg'),(151,'可乐',57,7,1,9.00,'https://example.com/kfc/coke1.jpg'),(152,'奥尔良烤鸡腿堡',58,2,1,20.00,'https://example.com/kfc/burger2.jpg'),(153,'香辣鸡腿堡',58,1,1,19.00,'https://example.com/kfc/burger1.jpg'),(154,'无上至尊豪华皇帝披萨套餐',59,NULL,1,888.00,'https://example.com/ht/greentea3.jpg'),(155,'炸鸡翅',60,26,9,28.00,'https://example.com/ph/wing1.jpg'),(156,'提拉米苏',60,27,3,32.00,'https://example.com/ph/tiramisu1.jpg'),(157,'意大利肉酱面',60,24,3,45.00,'https://example.com/ph/pasta1.jpg'),(158,'夏威夷风情披萨',60,23,2,79.00,'https://example.com/ph/pizza2.jpg'),(159,'超级至尊披萨',60,22,2,89.00,'https://example.com/ph/pizza1.jpg'),(160,'无上至尊豪华皇帝披萨套餐',60,NULL,3,888.00,'https://example.com/ht/greentea3.jpg'),(161,'蛋挞',61,34,576,12.00,'https://example.com/ht/tart1.jpg'),(162,'蛋糕',61,35,62,18.00,'https://example.com/ht/cake1.jpg'),(163,'鸡米花',61,54,155,15.00,'https://example.com/ht/snack1.jpg'),(164,'薯条',61,55,301,12.00,'https://example.com/ht/snack2.jpg'),(165,'鸡翅',61,56,5,18.00,'https://example.com/ht/snack3.jpg'),(166,'鸡柳',61,57,38,15.00,'https://example.com/ht/snack4.jpg'),(167,'洋葱圈',61,58,530,10.00,'https://example.com/ht/snack5.jpg'),(168,'上校鸡块',61,59,255,12.00,'https://example.com/ht/snack6.jpg'),(169,'全量购买套餐',62,NULL,1,9999.00,'https://example.com/ht/greentea3.jpg'),(170,'1+1随心选',63,NULL,1,13.90,'https://example.com/ht/greentea3.jpg'),(171,'店铺3新建菜品',64,664,15,333.00,'https://example.com/ht/greentea3.jpg'),(172,'店铺3新建菜品',65,664,99,333.00,'https://example.com/ht/greentea3.jpg'),(173,'可乐',66,14,1,9.00,'https://example.com/mcd/coke1.jpg'),(174,'薯条（中）',67,12,1,10.00,'https://example.com/mcd/fries1.jpg'),(175,'双层吉士堡',67,663,7,12.00,'https://example.com/ht/greentea3.jpg'),(176,'巨无霸',67,9,2,24.00,'https://example.com/mcd/burger1.jpg'),(177,'麦辣鸡腿堡',67,10,3,19.00,'https://example.com/mcd/burger2.jpg'),(178,'麦乐鸡',67,11,2,18.00,'https://example.com/mcd/nuggets1.jpg'),(179,'1+1随心选',67,NULL,2,13.90,'https://example.com/ht/greentea3.jpg'),(180,'可乐',68,14,3,9.00,'https://example.com/mcd/coke1.jpg'),(181,'巨无霸',68,9,2,24.00,'https://example.com/mcd/burger1.jpg'),(182,'麦辣鸡腿堡',68,10,2,19.00,'https://example.com/mcd/burger2.jpg'),(183,'麦乐鸡',68,11,3,18.00,'https://example.com/mcd/nuggets1.jpg'),(184,'麦旋风',68,13,2,15.00,'https://example.com/mcd/shake1.jpg'),(185,'可乐',69,14,19,9.00,'https://example.com/mcd/coke1.jpg'),(186,'薯条（中）',69,12,53,10.00,'https://example.com/mcd/fries1.jpg'),(187,'双层吉士堡',69,663,67,12.00,'https://example.com/ht/greentea3.jpg'),(188,'双层吉士堡',69,663,1,12.00,'https://example.com/ht/greentea3.jpg'),(189,'麦旋风',69,13,43,15.00,'https://example.com/mcd/shake1.jpg'),(190,'麦乐鸡',69,11,43,18.00,'https://example.com/mcd/nuggets1.jpg'),(191,'麦辣鸡腿堡',69,10,64,19.00,'https://example.com/mcd/burger2.jpg'),(192,'巨无霸',69,9,88,24.00,'https://example.com/mcd/burger1.jpg'),(193,'薯条（中）',70,12,188,10.00,'https://example.com/mcd/fries1.jpg'),(194,'麦旋风',71,13,3,15.00,'https://example.com/mcd/shake1.jpg'),(195,'薯条（中）',72,12,3,10.00,'https://example.com/mcd/fries1.jpg'),(196,'薯条（中）',73,12,5,10.00,'https://example.com/mcd/fries1.jpg'),(197,'薯条（中）',74,12,1,10.00,'https://example.com/mcd/fries1.jpg'),(198,'麦旋风',74,13,1,15.00,'https://example.com/mcd/shake1.jpg'),(199,'可乐',74,14,1,9.00,'https://example.com/mcd/coke1.jpg'),(200,'双层吉士堡',74,663,1,12.00,'https://example.com/ht/greentea3.jpg'),(201,'可乐',75,14,2,9.00,'/common/download?name=89809835-7d76-4ecf-bb84-e395bbe4525e.jpg'),(202,'薯条（中）',75,12,2,10.00,'https://example.com/mcd/fries1.jpg'),(203,'双层吉士堡',75,663,2,12.00,'https://example.com/ht/greentea3.jpg'),(204,'巨无霸',75,9,2,24.00,'https://example.com/mcd/burger1.jpg'),(205,'奶油蘑菇汤',76,25,1,18.00,'https://example.com/ph/soup1.jpg'),(206,'炸鸡翅',76,26,1,28.00,'https://example.com/ph/wing1.jpg'),(207,'洋葱圈',77,58,2,10.00,'https://example.com/ht/snack5.jpg'),(208,'上校鸡块',77,59,2,12.00,'https://example.com/ht/snack6.jpg'),(209,'Chicken Nuggets',78,54,1,1.00,'/common/download?name=test.jpg'),(210,'洋葱圈',78,58,1,10.00,'https://example.com/ht/snack5.jpg'),(211,'上校鸡块',78,59,1,12.00,'https://example.com/ht/snack6.jpg'),(212,'薯条',78,55,1,12.00,'https://example.com/ht/snack2.jpg'),(213,'蛋挞',78,34,1,12.00,'https://example.com/ht/tart1.jpg'),(214,'鸡柳',78,57,1,15.00,'https://example.com/ht/snack4.jpg'),(215,'茉莉花茶',78,50,1,16.00,'https://example.com/ht/greentea2.jpg'),(216,'红茶',78,52,1,16.00,'https://example.com/ht/greentea4.jpg'),(217,'纯绿茶',78,32,1,18.00,'https://example.com/ht/greentea1.jpg'),(218,'蛋糕',78,35,1,18.00,'https://example.com/ht/cake1.jpg'),(219,'鸡翅',78,56,1,18.00,'https://example.com/ht/snack3.jpg'),(220,'乌龙茶',78,51,1,18.00,'https://example.com/ht/greentea3.jpg'),(221,'普洱茶',78,53,1,20.00,'https://example.com/ht/greentea5.jpg'),(222,'珍珠奶茶',78,33,1,22.00,'https://example.com/ht/bobatea1.jpg'),(223,'红豆奶茶',78,42,1,23.00,'https://example.com/ht/milktea9.jpg'),(224,'满杯西瓜茶',78,49,1,24.00,'https://example.com/ht/fruittea8.jpg'),(225,'焦糖奶茶',78,40,1,24.00,'https://example.com/ht/milktea7.jpg'),(226,'黑糖珍珠奶茶',78,38,1,24.00,'https://example.com/ht/milktea5.jpg'),(227,'芋泥奶茶',78,43,1,25.00,'https://example.com/ht/milktea10.jpg'),(228,'燕麦奶茶',78,41,1,25.00,'https://example.com/ht/milktea8.jpg'),(229,'满杯菠萝茶',78,47,1,25.00,'https://example.com/ht/fruittea6.jpg'),(230,'满杯橙子茶',78,44,1,26.00,'https://example.com/ht/fruittea3.jpg'),(231,'抹茶奶茶',78,39,1,26.00,'https://example.com/ht/milktea6.jpg'),(232,'满杯草莓茶',78,48,1,27.00,'https://example.com/ht/fruittea7.jpg'),(233,'满杯猕猴桃茶',78,46,1,27.00,'https://example.com/ht/fruittea5.jpg'),(234,'满杯蓝莓茶',78,45,1,28.00,'https://example.com/ht/fruittea4.jpg'),(235,'芝芝莓莓',78,28,1,28.00,'https://example.com/ht/milktea1.jpg'),(236,'芝芝桃桃',78,37,1,28.00,'https://example.com/ht/milktea4.jpg'),(237,'满杯红柚茶',78,31,1,28.00,'https://example.com/ht/fruittea2.jpg'),(238,'多肉葡萄',78,29,1,28.00,'https://example.com/ht/milktea2.jpg'),(239,'芝芝芒芒',78,36,1,29.00,'https://example.com/ht/milktea3.jpg'),(240,'满杯水果茶',78,30,1,32.00,'https://example.com/ht/fruittea1.jpg'),(241,'蛋挞',79,34,12,12.00,'https://example.com/ht/tart1.jpg'),(242,'Chicken Nuggets',79,54,406,1.00,'/common/download?name=test.jpg'),(243,'薯条',79,55,11,12.00,'https://example.com/ht/snack2.jpg'),(244,'鸡柳',79,57,3,15.00,'https://example.com/ht/snack4.jpg'),(245,'洋葱圈',79,58,106,10.00,'https://example.com/ht/snack5.jpg'),(246,'上校鸡块',79,59,166,12.00,'https://example.com/ht/snack6.jpg');
/*!40000 ALTER TABLE `order_detail` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `orders`
--

DROP TABLE IF EXISTS `orders`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `orders` (
  `id` bigint NOT NULL AUTO_INCREMENT COMMENT '主键',
  `number` varchar(50) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL COMMENT '订单编号',
  `status` tinyint DEFAULT '0',
  `user_id` bigint NOT NULL COMMENT '用户ID',
  `user_name` varchar(50) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT NULL COMMENT '用户名',
  `store_id` bigint NOT NULL COMMENT '店铺ID',
  `address_book_id` bigint DEFAULT NULL COMMENT '地址簿ID',
  `order_time` datetime DEFAULT NULL COMMENT '下单时间',
  `checkout_time` datetime DEFAULT NULL COMMENT '结账时间',
  `pay_time` datetime DEFAULT NULL COMMENT '付款时间',
  `store_name` varchar(100) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT NULL COMMENT '店铺名称',
  `amount` decimal(10,2) NOT NULL COMMENT '订单金额',
  `pay_method` tinyint DEFAULT NULL COMMENT '支付方式（1-微信，2-支付宝）',
  `pay_status` tinyint DEFAULT '0' COMMENT '支付状态（0-未支付，1-已支付）',
  `receiver` varchar(50) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT NULL COMMENT '收货人',
  `address` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT NULL COMMENT '收货地址',
  `phone` varchar(20) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT NULL COMMENT '联系电话',
  `remark` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT NULL COMMENT '备注',
  `create_time` datetime DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `update_time` datetime DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  `rating` tinyint DEFAULT NULL COMMENT '店铺评分（1-5星）',
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_number` (`number`),
  KEY `idx_user_id` (`user_id`),
  KEY `idx_store_id` (`store_id`),
  KEY `idx_status` (`status`),
  KEY `idx_create_time` (`create_time`),
  CONSTRAINT `fk_orders_store` FOREIGN KEY (`store_id`) REFERENCES `store` (`id`) ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT `fk_orders_user` FOREIGN KEY (`user_id`) REFERENCES `user` (`id`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=80 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='订单表';
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `orders`
--

LOCK TABLES `orders` WRITE;
/*!40000 ALTER TABLE `orders` DISABLE KEYS */;
INSERT INTO `orders` VALUES (1,'2026021400001',5,1,'测试用户1',1,1,'2026-02-14 11:30:00','2026-02-14 11:35:00','2026-02-14 11:32:00','肯德基',38.00,1,1,'张三','北京市北京市东城区建国路88号1号楼101室','13900139001','不要辣','2026-02-14 11:30:00','2026-03-04 15:46:11',4),(2,'2026021400002',5,2,'测试用户2',2,NULL,'2026-02-14 12:15:00','2026-02-14 12:20:00','2026-02-14 12:17:00','麦当劳',43.00,2,1,'测试用户2','北京市北京市东城区建国路99号2号楼202室','13900139002','多加冰','2026-02-14 12:15:00','2026-03-04 15:46:11',3),(3,'2026021400003',5,3,'测试用户3',3,NULL,'2026-02-14 14:30:00','2026-02-14 14:32:00','2026-02-14 14:31:00','星巴克',32.00,1,1,'测试用户3','北京市北京市东城区建国路100号3号楼303室','13900139003','少糖','2026-02-14 14:30:00','2026-03-04 15:46:11',3),(4,'2026021400004',5,1,'测试用户1',4,NULL,'2026-02-14 18:45:00','2026-02-14 18:50:00','2026-02-14 18:47:00','必胜客',89.00,2,1,'张三','北京市北京市东城区建国路88号1号楼101室','13900139001','','2026-02-14 18:45:00','2026-03-04 15:46:11',5),(5,'2026021400005',5,2,'测试用户2',5,NULL,'2026-02-14 20:00:00','2026-02-14 20:02:00','2026-02-14 20:01:00','喜茶',56.00,1,1,'测试用户2','北京市北京市东城区建国路99号2号楼202室','13900139002','常温','2026-02-14 20:00:00','2026-03-04 15:46:11',4),(6,'2026021500001',5,1,'测试用户1',1,1,'2026-02-15 10:30:00','2026-02-15 10:35:00','2026-02-15 10:32:00','肯德基',68.00,1,1,'张三','北京市北京市东城区建国路88号1号楼101室','13900139001','','2026-02-15 10:30:00','2026-03-04 15:46:11',4),(7,'2026021500002',5,3,'测试用户3',2,NULL,'2026-02-15 12:00:00','2026-02-15 12:05:00','2026-02-15 12:02:00','麦当劳',52.00,2,1,'测试用户3','北京市北京市东城区建国路100号3号楼303室','13900139003','','2026-02-15 12:00:00','2026-03-04 15:46:11',5),(8,'2026021500003',5,2,'测试用户2',3,NULL,'2026-02-15 15:30:00','2026-02-15 15:32:00','2026-02-15 15:31:00','星巴克',64.00,1,1,'测试用户2','北京市北京市东城区建国路99号2号楼202室','13900139002','两杯少糖','2026-02-15 15:30:00','2026-03-04 15:46:11',3),(9,'2026021500004',5,1,'测试用户1',5,NULL,'2026-02-15 16:45:00','2026-02-15 16:47:00','2026-02-15 16:46:00','喜茶',44.00,2,1,'张三','北京市北京市东城区建国路88号1号楼101室','13900139001','去冰','2026-02-15 16:45:00','2026-03-04 15:46:11',5),(10,'2026021500005',5,3,'测试用户3',4,NULL,'2026-02-15 19:00:00','2026-02-15 19:05:00','2026-02-15 19:02:00','必胜客',73.00,1,1,'测试用户3','北京市北京市东城区建国路100号3号楼303室','13900139003','','2026-02-15 19:00:00','2026-03-04 15:46:11',5),(11,'2026021600001',5,2,'测试用户2',1,NULL,'2026-02-16 11:00:00','2026-02-16 11:05:00','2026-02-16 11:02:00','肯德基',44.00,2,1,'测试用户2','北京市北京市东城区建国路99号2号楼202室','13900139002','不要辣','2026-02-16 11:00:00','2026-03-04 15:46:11',5),(12,'2026021600002',5,1,'测试用户1',3,1,'2026-02-16 14:15:00','2026-02-16 14:17:00','2026-02-16 14:16:00','星巴克',50.00,1,1,'张三','北京市北京市东城区建国路88号1号楼101室','13900139001','少糖','2026-02-16 14:15:00','2026-03-04 15:46:11',5),(13,'2026021600003',5,3,'测试用户3',5,NULL,'2026-02-16 15:30:00','2026-02-16 15:32:00','2026-02-16 15:31:00','喜茶',56.00,2,1,'测试用户3','北京市北京市东城区建国路100号3号楼303室','13900139003','常温','2026-02-16 15:30:00','2026-03-04 15:46:11',4),(14,'2026021600004',5,2,'测试用户2',4,NULL,'2026-02-16 18:00:00','2026-02-16 18:05:00','2026-02-16 18:02:00','必胜客',128.00,1,1,'测试用户2','北京市北京市东城区建国路99号2号楼202室','13900139002','','2026-02-16 18:00:00','2026-03-04 15:46:11',5),(15,'2026021600005',5,1,'测试用户1',2,1,'2026-02-16 20:30:00','2026-02-16 20:35:00','2026-02-16 20:32:00','麦当劳',52.00,2,1,'张三','北京市北京市东城区建国路88号1号楼101室','13900139001','','2026-02-16 20:30:00','2026-03-04 15:46:11',4),(16,'2026021700001',5,3,'测试用户3',1,NULL,'2026-02-17 12:00:00','2026-02-17 12:05:00','2026-02-17 12:02:00','肯德基',33.00,1,1,'测试用户3','北京市北京市东城区建国路100号3号楼303室','13900139003','','2026-02-17 12:00:00','2026-03-04 15:46:11',4),(17,'2026021700002',5,1,'测试用户1',5,1,'2026-02-17 15:00:00','2026-02-17 15:02:00','2026-02-17 15:01:00','喜茶',28.00,2,1,'张三','北京市北京市东城区建国路88号1号楼101室','13900139001','去冰','2026-02-17 15:00:00','2026-03-04 15:46:11',5),(18,'2026021700003',5,2,'测试用户2',3,NULL,'2026-02-17 16:30:00','2026-02-17 16:32:00','2026-02-17 16:31:00','星巴克',50.00,1,1,'测试用户2','北京市北京市东城区建国路99号2号楼202室','13900139002','少糖','2026-02-17 16:30:00','2026-03-04 15:46:11',5),(19,'2026021700004',5,3,'测试用户3',2,NULL,'2026-02-17 18:45:00','2026-02-17 18:50:00','2026-02-17 18:47:00','麦当劳',43.00,2,1,'测试用户3','北京市北京市东城区建国路100号3号楼303室','13900139003','','2026-02-17 18:45:00','2026-03-04 15:46:11',3),(20,'2026021700005',5,1,'测试用户1',4,1,'2026-02-17 19:30:00','2026-02-17 19:35:00','2026-02-17 19:32:00','必胜客',79.00,1,1,'张三','北京市北京市东城区建国路88号1号楼101室','13900139001','','2026-02-17 19:30:00','2026-03-04 15:46:11',3),(21,'2026021800001',5,1,'测试用户1',1,1,'2026-02-18 11:30:00','2026-02-18 11:35:00','2026-02-18 11:32:00','肯德基',44.00,1,1,'张三','北京市北京市东城区建国路88号1号楼101室','13900139001','不要辣','2026-02-18 11:30:00','2026-03-04 15:46:11',4),(22,'2026021800002',5,2,'测试用户2',5,NULL,'2026-02-18 14:00:00','2026-02-18 14:02:00','2026-02-18 14:01:00','喜茶',60.00,2,1,'测试用户2','北京市北京市东城区建国路99号2号楼202室','13900139002','去冰','2026-02-18 14:00:00','2026-03-04 15:46:11',4),(23,'2026021800003',5,3,'测试用户3',3,NULL,'2026-02-18 15:45:00','2026-02-18 15:47:00','2026-02-18 15:46:00','星巴克',32.00,1,1,'测试用户3','北京市北京市东城区建国路100号3号楼303室','13900139003','少糖','2026-02-18 15:45:00','2026-03-04 15:46:11',3),(24,'2026021800004',5,1,'测试用户1',2,1,'2026-02-18 18:00:00','2026-02-18 18:05:00','2026-02-18 18:02:00','麦当劳',52.00,2,1,'张三','北京市北京市东城区建国路88号1号楼101室','13900139001','','2026-02-18 18:00:00','2026-03-04 15:46:11',4),(25,'2026021800005',5,2,'测试用户2',4,NULL,'2026-02-18 19:30:00','2026-02-18 19:35:00','2026-02-18 19:32:00','必胜客',73.00,1,1,'测试用户2','北京市北京市东城区建国路99号2号楼202室','13900139002','','2026-02-18 19:30:00','2026-03-04 15:46:11',5),(26,'2026021900001',5,3,'测试用户3',1,NULL,'2026-02-19 12:15:00','2026-02-19 12:20:00','2026-02-19 12:17:00','肯德基',38.00,2,1,'测试用户3','北京市北京市东城区建国路100号3号楼303室','13900139003','','2026-02-19 12:15:00','2026-03-04 15:46:11',3),(27,'2026021900002',5,1,'测试用户1',3,1,'2026-02-19 14:30:00','2026-02-19 14:32:00','2026-02-19 14:31:00','星巴克',50.00,1,1,'张三','北京市北京市东城区建国路88号1号楼101室','13900139001','少糖','2026-02-19 14:30:00','2026-03-04 15:46:11',5),(28,'2026021900003',5,2,'测试用户2',5,NULL,'2026-02-19 15:15:00','2026-02-19 15:17:00','2026-02-19 15:16:00','喜茶',56.00,2,1,'测试用户2','北京市北京市东城区建国路99号2号楼202室','13900139002','常温','2026-02-19 15:15:00','2026-03-04 15:46:11',5),(29,'2026021900004',5,3,'测试用户3',2,NULL,'2026-02-19 18:30:00','2026-02-19 18:35:00','2026-02-19 18:32:00','麦当劳',43.00,1,1,'测试用户3','北京市北京市东城区建国路100号3号楼303室','13900139003','','2026-02-19 18:30:00','2026-03-04 15:46:11',4),(30,'2026021900005',5,1,'测试用户1',4,1,'2026-02-19 20:00:00','2026-02-19 20:05:00','2026-02-19 20:02:00','必胜客',128.00,2,1,'张三','北京市北京市东城区建国路88号1号楼101室','13900139001','','2026-02-19 20:00:00','2026-03-04 15:46:11',5),(31,'2026022000001',5,2,'测试用户2',1,NULL,'2026-02-20 11:00:00','2026-02-20 11:05:00','2026-02-20 11:02:00','肯德基',44.00,1,1,'测试用户2','北京市北京市东城区建国路99号2号楼202室','13900139002','不要辣','2026-02-20 11:00:00','2026-03-04 15:46:11',3),(32,'2026022000002',5,3,'测试用户3',5,NULL,'2026-02-20 14:45:00','2026-02-20 14:47:00','2026-02-20 14:46:00','喜茶',44.00,2,1,'测试用户3','北京市北京市东城区建国路100号3号楼303室','13900139003','去冰','2026-02-20 14:45:00','2026-03-04 15:46:11',4),(33,'2026022000003',5,1,'测试用户1',3,1,'2026-02-20 16:00:00','2026-02-20 16:02:00','2026-02-20 16:01:00','星巴克',32.00,1,1,'张三','北京市北京市东城区建国路88号1号楼101室','13900139001','少糖','2026-02-20 16:00:00','2026-03-04 15:46:11',4),(34,'2026022000004',5,2,'测试用户2',2,NULL,'2026-02-20 18:15:00','2026-02-20 18:20:00','2026-02-20 18:17:00','麦当劳',52.00,2,1,'测试用户2','北京市北京市东城区建国路99号2号楼202室','13900139002','','2026-02-20 18:15:00','2026-03-04 15:46:11',5),(35,'2026022000005',5,3,'测试用户3',4,NULL,'2026-02-20 19:45:00','2026-02-20 19:50:00','2026-02-20 19:47:00','必胜客',79.00,1,1,'测试用户3','北京市北京市东城区建国路100号3号楼303室','13900139003','','2026-02-20 19:45:00','2026-03-04 15:46:11',4),(36,'1771865939989',5,1,NULL,5,NULL,NULL,NULL,NULL,'喜茶',16.00,NULL,0,'张test1','建国路88号1号楼test1室','13900139001',NULL,'2026-02-24 00:59:00','2026-03-04 15:46:11',4),(37,'1771905034019',5,2,NULL,2,NULL,NULL,NULL,NULL,'麦当劳',95.00,NULL,0,'李四','test2路','13900139002',NULL,'2026-02-24 11:50:34','2026-03-04 15:46:11',4),(38,'1771913280353',5,1,NULL,4,NULL,NULL,NULL,NULL,'必胜客',89.00,NULL,0,'张test1','建国路88号1号楼test1室','13900139001',NULL,'2026-02-24 14:08:00','2026-03-04 15:46:11',3),(39,'1771919288672',6,3,NULL,3,NULL,NULL,NULL,NULL,'星巴克',200.00,NULL,0,'王五','test3大道test3街test3号test3户','13900139003',NULL,'2026-02-24 15:48:09','2026-03-04 15:46:11',4),(40,'1771920379062',5,3,NULL,3,NULL,NULL,NULL,NULL,'星巴克',28.00,2,1,'王五','test3大道test3街test3号test3户','13900139003',NULL,'2026-02-24 16:06:19','2026-03-04 15:46:11',3),(41,'1771921884365',5,3,NULL,3,NULL,NULL,NULL,NULL,'星巴克',218.00,1,1,'王五','test3大道test3街test3号test3户','13900139003',NULL,'2026-02-24 16:31:24','2026-03-04 15:46:11',3),(42,'1771922323232',5,1,NULL,3,NULL,NULL,NULL,NULL,'星巴克',214.00,2,1,'张test1','建国路88号1号楼test1室','13900139001',NULL,'2026-02-24 16:38:43','2026-03-04 15:46:11',4),(43,'1771922345266',5,3,NULL,3,NULL,NULL,NULL,NULL,'星巴克',25.00,2,1,'王五','test3大道test3街test3号test3户','13900139003',NULL,'2026-02-24 16:39:05','2026-03-04 15:46:11',3),(44,'1771922403248',5,1,NULL,3,NULL,NULL,NULL,NULL,'星巴克',110.00,1,1,'张test1','建国路88号1号楼test1室','13900139001',NULL,'2026-02-24 16:40:03','2026-03-04 15:46:11',3),(45,'1771922738872',5,1,NULL,3,NULL,NULL,NULL,NULL,'星巴克',133.00,2,1,'张test1','建国路88号1号楼test1室','13900139001',NULL,'2026-02-24 16:45:39','2026-03-04 15:46:11',4),(46,'1771923561931',5,2,NULL,1,NULL,NULL,NULL,NULL,'肯德基',8.00,2,1,'李四','test2路','13900139002',NULL,'2026-02-24 16:59:22','2026-03-04 15:46:11',4),(47,'1771923620119',5,2,NULL,2,NULL,NULL,NULL,NULL,'麦当劳',43.00,2,1,'李四','test2路','13900139002',NULL,'2026-02-24 17:00:20','2026-03-04 15:46:11',4),(48,'1771924061584',5,2,NULL,2,NULL,NULL,NULL,NULL,'麦当劳',42.00,2,1,'李四','test2路','13900139002',NULL,'2026-02-24 17:07:42','2026-03-04 15:46:11',3),(49,'1771924173768',5,2,NULL,2,NULL,NULL,NULL,NULL,'麦当劳',24.00,2,1,'李四','test2路','13900139002',NULL,'2026-02-24 17:09:34','2026-03-04 15:46:11',5),(50,'1771924201985',6,2,NULL,2,NULL,NULL,NULL,NULL,'麦当劳',19.00,NULL,0,'李四','test2路','13900139002',NULL,'2026-02-24 17:10:02','2026-03-04 15:46:11',4),(51,'1771924289370',5,3,NULL,2,NULL,NULL,NULL,NULL,'麦当劳',431.00,2,1,'王五','test3大道test3街test3号test3户','13900139003',NULL,'2026-02-24 17:11:29','2026-03-04 15:46:11',3),(52,'1771932517252',5,2,NULL,3,NULL,NULL,NULL,NULL,'星巴克',18.00,2,1,'李四','test2路','13900139002',NULL,'2026-02-24 19:28:37','2026-03-04 15:46:11',3),(53,'1771934337329',5,2,NULL,3,NULL,NULL,NULL,NULL,'星巴克',62.00,2,1,'李四','test2路','13900139002',NULL,'2026-02-24 19:58:57','2026-03-04 15:46:11',4),(54,'1772007260158',5,2,NULL,1,NULL,NULL,NULL,NULL,'肯德基',48.00,2,1,'李四','test2路','13900139002',NULL,'2026-02-25 16:14:20','2026-03-04 15:46:11',3),(55,'1772009788977',5,2,NULL,3,NULL,NULL,NULL,NULL,'星巴克',1519.00,2,1,'李四','test2路','13900139002',NULL,'2026-02-25 16:56:29','2026-03-04 15:46:11',3),(56,'1772027031129',5,3,NULL,1,NULL,NULL,NULL,NULL,'肯德基',4799.00,2,1,'王五','test3大道test3街test3号test3户','13900139003',NULL,'2026-02-25 21:43:51','2026-03-04 15:46:11',3),(57,'1772088712046',5,1,NULL,1,NULL,NULL,NULL,NULL,'肯德基',17.00,2,1,'张test1','建国路88号1号楼test1室','13900139001',NULL,'2026-02-26 14:51:52','2026-03-04 15:46:11',5),(58,'1772532638334',5,2,NULL,1,NULL,NULL,NULL,NULL,'肯德基',39.00,2,1,'李四','test2路','13900139002',NULL,'2026-03-03 18:10:38','2026-03-04 15:46:11',4),(59,'1772544349530',5,2,NULL,4,NULL,NULL,NULL,NULL,'必胜客',888.00,2,1,'李四','test2路','13900139002',NULL,'2026-03-03 21:25:50','2026-03-04 15:46:11',5),(60,'1772552472058',5,2,NULL,4,NULL,NULL,NULL,NULL,'必胜客',3483.00,2,1,'李四','test2路','13900139002',NULL,'2026-03-03 23:41:12','2026-03-04 15:46:11',4),(61,'1772554898551',5,3,NULL,5,NULL,NULL,NULL,NULL,'喜茶',22985.00,2,1,'王五','test3大道test3街test3号test3户','13900139003',NULL,'2026-03-04 00:21:39','2026-03-04 15:46:11',5),(62,'1772555231097',5,3,NULL,5,NULL,NULL,NULL,NULL,'喜茶',9999.00,1,1,'王五','test3大道test3街test3号test3户','13900139003',NULL,'2026-03-04 00:27:11','2026-03-04 15:46:11',3),(63,'1772556893137',5,2,NULL,2,NULL,NULL,NULL,NULL,'麦当劳',13.90,2,1,'李四','test2路','13900139002',NULL,'2026-03-04 00:54:53','2026-03-04 15:46:11',4),(64,'1772606736261',5,1,NULL,3,NULL,NULL,NULL,NULL,'星巴克',4995.00,2,1,'张test1','建国路88号1号楼test1室','13900139001',NULL,'2026-03-04 14:45:36','2026-03-04 15:46:11',5),(65,'1772607538337',5,3,NULL,3,NULL,NULL,NULL,NULL,'星巴克',32967.00,1,1,'王五','test3大道test3街test3号test3户','13900139003',NULL,'2026-03-04 14:58:58','2026-03-04 15:46:11',5),(66,'1772718262212',0,2,NULL,2,NULL,NULL,NULL,NULL,'麦当劳',9.00,NULL,0,'李四','test2路','13900139002',NULL,'2026-03-05 21:44:22','2026-03-05 21:44:22',NULL),(67,'1772729303775',5,3,NULL,2,NULL,NULL,NULL,NULL,'麦当劳17',262.80,2,1,'王五','test3大道test3街test3号test3户','13900139003',NULL,'2026-03-06 00:48:24','2026-03-08 22:42:45',NULL),(68,'1773505532976',5,1,NULL,2,NULL,NULL,NULL,NULL,'麦当劳17',197.00,2,1,'张test1','建国路88号1号楼test1室','13900139001',NULL,'2026-03-15 00:25:33','2026-03-15 00:25:40',NULL),(69,'1773506248595',5,1,NULL,2,NULL,NULL,NULL,NULL,'麦当劳17',6264.00,2,1,'张test1','建国路88号1号楼test1室','13900139001',NULL,'2026-03-15 00:37:29','2026-03-15 00:37:42',NULL),(70,'1773507048105',5,1,NULL,2,NULL,NULL,NULL,NULL,'麦当劳17',1880.00,2,1,'张test1','建国路88号1号楼test1室','13900139001',NULL,'2026-03-15 00:50:48','2026-03-15 00:51:16',NULL),(71,'1773507055457',5,1,NULL,2,NULL,NULL,NULL,NULL,'麦当劳17',45.00,2,1,'张test1','建国路88号1号楼test1室','13900139001',NULL,'2026-03-15 00:50:55','2026-03-15 00:51:15',NULL),(72,'1773507065739',5,1,NULL,2,NULL,NULL,NULL,NULL,'麦当劳17',30.00,2,1,'张test1','建国路88号1号楼test1室','13900139001',NULL,'2026-03-15 00:51:06','2026-03-15 00:51:12',NULL),(73,'1773507278980',5,3,NULL,2,NULL,NULL,NULL,NULL,'麦当劳17',50.00,2,1,'王五','test3大道test3街test3号test3户','13900139003',NULL,'2026-03-15 00:54:39','2026-03-15 00:54:56',NULL),(74,'1773734244993',5,4,NULL,2,NULL,NULL,NULL,NULL,NULL,46.00,2,1,'19012341234','19012341234的地址','19012341234',NULL,'2026-03-17 15:57:25','2026-03-17 15:58:06',NULL),(75,'1773841175926',5,2,NULL,2,NULL,NULL,NULL,NULL,NULL,110.00,2,1,'lishi444test2','test2账户的第二个地址捏','13422222222',NULL,'2026-03-18 21:39:36','2026-03-18 21:39:52',NULL),(76,'1773845528786',2,3,NULL,4,NULL,NULL,NULL,NULL,NULL,46.00,2,1,'王五','test3大道test3街test3号test3户','13900139003',NULL,'2026-03-18 22:52:09','2026-03-18 22:52:14',NULL),(77,'1773845577716',5,3,NULL,5,NULL,NULL,NULL,NULL,NULL,44.00,2,1,'王五','test3大道test3街test3号test3户','13900139003',NULL,'2026-03-18 22:52:58','2026-03-18 22:53:14',NULL),(78,'1773849565674',5,3,NULL,5,NULL,NULL,NULL,NULL,NULL,685.00,2,1,'王五','test3大道test3街test3号test3户','13900139003',NULL,'2026-03-18 23:59:26','2026-03-19 00:00:18',NULL),(79,'1773850151247',5,5,NULL,5,NULL,NULL,NULL,NULL,NULL,3779.00,2,1,'17012345678','17012345678的地址','17012345678',NULL,'2026-03-19 00:09:11','2026-03-19 00:09:30',NULL);
/*!40000 ALTER TABLE `orders` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `shopping_cart`
--

DROP TABLE IF EXISTS `shopping_cart`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `shopping_cart` (
  `id` bigint NOT NULL AUTO_INCREMENT COMMENT '主键',
  `name` varchar(50) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT NULL COMMENT '名称',
  `image` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT NULL COMMENT '图片',
  `user_id` bigint NOT NULL COMMENT '用户ID',
  `store_id` bigint DEFAULT NULL,
  `store_name` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT NULL COMMENT '店铺名称',
  `dish_id` bigint DEFAULT NULL COMMENT '菜品ID',
  `number` int NOT NULL COMMENT '数量',
  `amount` decimal(10,2) NOT NULL COMMENT '金额',
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_shopping_cart_user_dish` (`user_id`,`dish_id`,`store_id`),
  KEY `idx_user_id` (`user_id`),
  KEY `idx_dish_id` (`dish_id`),
  KEY `idx_store_id` (`store_id`),
  CONSTRAINT `fk_shopping_cart_dish` FOREIGN KEY (`dish_id`) REFERENCES `dish` (`id`) ON DELETE SET NULL ON UPDATE CASCADE,
  CONSTRAINT `fk_shopping_cart_user` FOREIGN KEY (`user_id`) REFERENCES `user` (`id`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=496 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='购物车表';
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `shopping_cart`
--

LOCK TABLES `shopping_cart` WRITE;
/*!40000 ALTER TABLE `shopping_cart` DISABLE KEYS */;
/*!40000 ALTER TABLE `shopping_cart` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `store`
--

DROP TABLE IF EXISTS `store`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `store` (
  `id` bigint NOT NULL AUTO_INCREMENT COMMENT '主键',
  `name` varchar(100) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL COMMENT '店铺名称',
  `address` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT NULL COMMENT '店铺地址',
  `phone` varchar(20) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT NULL COMMENT '联系电话',
  `description` text CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci COMMENT '店铺简介',
  `image` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT NULL COMMENT '店铺图片',
  `status` tinyint DEFAULT '1' COMMENT '营业状态（0-打烊，1-营业中）',
  `category_id` bigint DEFAULT NULL COMMENT '分类ID',
  `open_time` varchar(10) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT NULL COMMENT '营业开始时间',
  `close_time` varchar(10) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT NULL COMMENT '营业结束时间',
  `delivery_fee` decimal(10,2) DEFAULT '0.00' COMMENT '配送费',
  `min_order_amount` decimal(10,2) DEFAULT '0.00' COMMENT '起送金额',
  `create_time` datetime DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `update_time` datetime DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  `sales` int DEFAULT '0' COMMENT '月销量',
  `rating` decimal(2,1) DEFAULT '5.0' COMMENT '店铺评分',
  PRIMARY KEY (`id`),
  KEY `idx_status` (`status`),
  KEY `idx_category_id` (`category_id`)
) ENGINE=InnoDB AUTO_INCREMENT=8 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='店铺表';
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `store`
--

LOCK TABLES `store` WRITE;
/*!40000 ALTER TABLE `store` DISABLE KEYS */;
INSERT INTO `store` VALUES (1,'肯德基','北京市朝阳区建国路88号','400-823-8230','肯德基（KFC），全球知名快餐连锁品牌，主营炸鸡、汉堡等西式快餐','https://example.com/images/kfc.jpg',1,1,'06:00','23:00',5.00,20.00,'2026-02-13 00:55:47','2026-03-14 17:17:35',138,4.8),(2,'麦当劳17','北京市朝阳区建国路99号','400-920-0205','麦当劳（McDonald\'s），全球最大快餐连锁企业，主营汉堡、薯条等','/common/download?name=22b264b9-b5a3-43ec-acde-9bf4ad5e4602.jpg',1,1,'06:00','23:00',5.00,20.00,'2026-02-13 00:55:47','2026-03-18 00:08:59',221,4.1),(3,'星巴克','北京市朝阳区建国路100号','400-820-6988','星巴克（Starbucks），全球知名咖啡连锁品牌，主营咖啡、茶饮等','https://example.com/images/starbucks.jpg',1,2,'07:00','22:00',3.00,15.00,'2026-02-13 00:55:47','2026-03-15 11:24:50',1056,4.6),(4,'必胜客1','北京市朝阳区建国路101号','400-812-3123','必胜客（Pizza Hut），全球知名披萨连锁品牌，主营披萨、意面等','https://example.com/images/pizzahut.jpg',1,1,'10:00','22:00',6.00,30.00,'2026-02-13 00:55:47','2026-03-06 00:14:15',187,4.7),(5,'喜茶16','北京市朝阳区建国路102号','400-888-8888','喜茶（HEYTEA），中国知名新式茶饮品牌，主营奶茶、果茶等','/common/download?name=b7f080fc-2823-48c0-94e9-c17c52980fa9.jpg',1,2,'09:00','22:00',4.00,10.00,'2026-02-13 00:55:47','2026-03-18 00:15:30',152,4.3),(6,'沙县','北京建国路22号','13722223333','沙县店铺描述','',1,NULL,'09:00','22:00',6.00,6.00,'2026-03-05 09:46:03','2026-03-05 20:10:25',0,5.0),(7,'兰州拉面','北京路3号','400-8888-8888','兰州拉面 牛肉面 凉面 牛肉干饺 牛肉炒饭 大盘鸡','https://example.com/images/kfc.jpg',1,NULL,'10:00','23:00',0.00,0.00,'2026-03-06 01:53:11','2026-03-15 11:24:45',0,5.0);
/*!40000 ALTER TABLE `store` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `store_balance`
--

DROP TABLE IF EXISTS `store_balance`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `store_balance` (
  `id` bigint NOT NULL AUTO_INCREMENT COMMENT '主键ID',
  `store_id` bigint NOT NULL COMMENT '店铺ID',
  `balance` decimal(10,2) NOT NULL DEFAULT '0.00' COMMENT '可提现金额',
  `total_revenue` decimal(10,2) NOT NULL DEFAULT '0.00' COMMENT '总营收',
  `withdrawn_amount` decimal(10,2) NOT NULL DEFAULT '0.00' COMMENT '已提现金额',
  `last_update_time` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '最后更新时间',
  `create_time` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_store_id` (`store_id`),
  CONSTRAINT `fk_store_balance_store` FOREIGN KEY (`store_id`) REFERENCES `store` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=6 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='店铺余额表';
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `store_balance`
--

LOCK TABLES `store_balance` WRITE;
/*!40000 ALTER TABLE `store_balance` DISABLE KEYS */;
INSERT INTO `store_balance` VALUES (1,1,39.00,4855.00,5816.00,'2026-02-25 17:09:39','2026-02-25 16:27:58'),(2,2,206.00,8898.70,10692.70,'2026-02-25 17:09:39','2026-02-25 16:27:58'),(3,3,42481.00,39481.00,0.00,'2026-02-25 17:11:18','2026-02-25 16:27:58'),(4,4,8371.00,4371.00,0.00,'2026-02-25 17:09:39','2026-02-25 16:27:58'),(5,5,4508.00,37492.00,37984.00,'2026-02-25 17:09:39','2026-02-25 16:27:58');
/*!40000 ALTER TABLE `store_balance` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `user`
--

DROP TABLE IF EXISTS `user`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `user` (
  `id` bigint NOT NULL AUTO_INCREMENT COMMENT '主键',
  `username` varchar(50) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT NULL COMMENT '用户名',
  `password` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL COMMENT '密码（BCrypt加密）',
  `name` varchar(50) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT NULL COMMENT '姓名',
  `phone` varchar(20) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL COMMENT '手机号',
  `email` varchar(100) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT NULL COMMENT '邮箱',
  `sex` tinyint DEFAULT NULL COMMENT '性别（0-女，1-男）',
  `id_number` varchar(18) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT NULL COMMENT '身份证号',
  `avatar` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT NULL COMMENT '头像',
  `status` tinyint DEFAULT '1' COMMENT '状态（0-禁用，1-正常）',
  `create_time` datetime DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `update_time` datetime DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_phone` (`phone`),
  KEY `idx_username` (`username`),
  KEY `idx_status` (`status`)
) ENGINE=InnoDB AUTO_INCREMENT=7 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='前端用户表';
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `user`
--

LOCK TABLES `user` WRITE;
/*!40000 ALTER TABLE `user` DISABLE KEYS */;
INSERT INTO `user` VALUES (1,'test1改名','$2a$10$zpa1eO0TOMZQDNarKvRkfOgSfRL5Xbz3qsRF/dmnyQfAMSAdz6bKG','测试用户1','13412341234','test1@example.com',0,'110101199001011234','https://example.com/avatar1.jpg',1,'2026-02-13 00:55:47','2026-03-04 02:09:50'),(2,'test2','$2a$10$O7Q92jKP87GAB3TrEHIqeus211/DnbFEkL4EF6cC8h7i2azNCDpT2','测试用户2','13900139002','test2@example.com',0,'110101199002022345','https://example.com/avatar2.jpg',1,'2026-02-13 00:55:47','2026-03-18 21:01:51'),(3,'test3','$2a$10$mCypajnG86Xm/4/ZWDLGt.IXdu.2qo/LB457.UozU.A2Um1MNXozy','测试用户3','13900139003','test3@example.com',1,'110101199003033456','https://example.com/avatar3.jpg',1,'2026-02-13 00:55:47','2026-02-19 15:40:14'),(4,'李4','$2a$10$mmefTYNqymoZLNFUV8JdheyeZiDNVL.5jpqxVcB7sI92AFBIovhai','','19012341234','lifour@example.com',0,NULL,NULL,1,'2026-03-04 16:25:35','2026-03-04 16:47:56'),(5,NULL,'$2a$10$XF0.mQjtfolfR63cOskC.uG.STlA4np7eUFXjk73F04NdSgV7HsD2',NULL,'17012345678',NULL,NULL,NULL,NULL,1,'2026-03-04 16:49:13','2026-03-04 16:49:13'),(6,NULL,'$2a$10$REFQCkKCvrE.4NOeoY3THeesd24U5E6hN0U.t7DD7twpGKQvw19ki',NULL,'13800138000',NULL,NULL,NULL,NULL,1,'2026-03-18 22:29:41','2026-03-18 22:29:41');
/*!40000 ALTER TABLE `user` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `user_addresses`
--

DROP TABLE IF EXISTS `user_addresses`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `user_addresses` (
  `id` bigint NOT NULL AUTO_INCREMENT COMMENT '主键',
  `user_id` bigint NOT NULL COMMENT '用户ID',
  `consignee` varchar(50) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL COMMENT '收货人姓名',
  `phone` varchar(20) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL COMMENT '手机号',
  `detail` varchar(200) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT NULL COMMENT '详细地址',
  `is_default` tinyint DEFAULT '0' COMMENT '是否默认（0-否，1-是）',
  `create_time` datetime DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `update_time` datetime DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  PRIMARY KEY (`id`),
  KEY `idx_user_id` (`user_id`),
  KEY `idx_is_default` (`is_default`),
  CONSTRAINT `fk_address_book_user` FOREIGN KEY (`user_id`) REFERENCES `user` (`id`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=9 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='地址簿表';
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `user_addresses`
--

LOCK TABLES `user_addresses` WRITE;
/*!40000 ALTER TABLE `user_addresses` DISABLE KEYS */;
INSERT INTO `user_addresses` VALUES (1,1,'张test1','13900139001','建国路88号1号楼test1室',1,'2026-02-13 00:55:47','2026-02-24 00:58:04'),(2,1,'张三','13900139001','建国路99号2号楼202室',0,'2026-02-13 00:55:47','2026-02-20 21:05:07'),(3,2,'李四','13900139002','test2路',0,'2026-02-24 11:44:29','2026-03-18 13:39:19'),(4,3,'王五','13900139003','test3大道test3街test3号test3户',1,'2026-02-24 14:30:03','2026-02-24 14:30:03'),(5,4,'19012341234','19012341234','19012341234的地址',1,'2026-03-17 07:57:12','2026-03-17 07:57:12'),(6,2,'lishi444test2','13422222222','test2账户的第二个地址捏',1,'2026-03-18 13:39:12','2026-03-18 13:39:12'),(8,5,'17012345678','17012345678','17012345678的地址',1,'2026-03-18 16:09:03','2026-03-18 16:09:03');
/*!40000 ALTER TABLE `user_addresses` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `withdrawal_record`
--

DROP TABLE IF EXISTS `withdrawal_record`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `withdrawal_record` (
  `id` bigint NOT NULL AUTO_INCREMENT COMMENT '主键ID',
  `store_id` bigint NOT NULL COMMENT '店铺ID',
  `amount` decimal(10,2) NOT NULL COMMENT '提现金额',
  `status` tinyint NOT NULL DEFAULT '0' COMMENT '提现状态：0-申请中，1-已通过，2-已拒绝',
  `bank_name` varchar(100) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT NULL COMMENT '银行名称',
  `bank_account` varchar(100) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT NULL COMMENT '银行账号',
  `account_name` varchar(100) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT NULL COMMENT '账户名称',
  `apply_time` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '申请时间',
  `process_time` datetime DEFAULT NULL COMMENT '处理时间',
  `remark` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT NULL COMMENT '备注',
  PRIMARY KEY (`id`),
  KEY `idx_store_id` (`store_id`),
  KEY `idx_status` (`status`),
  CONSTRAINT `fk_withdrawal_store` FOREIGN KEY (`store_id`) REFERENCES `store` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=11 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='提现记录表';
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `withdrawal_record`
--

LOCK TABLES `withdrawal_record` WRITE;
/*!40000 ALTER TABLE `withdrawal_record` DISABLE KEYS */;
INSERT INTO `withdrawal_record` VALUES (1,1,5816.00,1,'中国银行','6222021234567890123','测试账户','2026-02-26 15:00:51','2026-02-26 15:00:51',NULL),(8,5,37984.00,1,'中国银行','6222021234567890123','测试账户','2026-03-08 22:28:22','2026-03-08 22:28:22',NULL),(9,2,2276.70,1,'中国银行','6222021234567890123','测试账户','2026-03-08 22:42:52','2026-03-08 22:42:52',NULL),(10,2,8416.00,1,NULL,NULL,NULL,'2026-03-15 00:51:27','2026-03-15 00:51:27',NULL);
/*!40000 ALTER TABLE `withdrawal_record` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Dumping routines for database 'takeout'
--

--
-- Current Database: `takeout_system`
--

CREATE DATABASE /*!32312 IF NOT EXISTS*/ `takeout_system` /*!40100 DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci */ /*!80016 DEFAULT ENCRYPTION='N' */;

USE `takeout_system`;

--
-- Table structure for table `address_book`
--

DROP TABLE IF EXISTS `address_book`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `address_book` (
  `id` bigint NOT NULL AUTO_INCREMENT COMMENT '主键',
  `user_id` bigint NOT NULL COMMENT '用户ID',
  `consignee` varchar(50) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL COMMENT '收货人姓名',
  `phone` varchar(20) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL COMMENT '手机号',
  `detail` varchar(200) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT NULL COMMENT '详细地址',
  `is_default` tinyint DEFAULT '0' COMMENT '是否默认（0-否，1-是）',
  `create_time` datetime DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `update_time` datetime DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  PRIMARY KEY (`id`),
  KEY `idx_user_id` (`user_id`),
  KEY `idx_is_default` (`is_default`),
  CONSTRAINT `fk_address_book_user` FOREIGN KEY (`user_id`) REFERENCES `user` (`id`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=9 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='地址簿表';
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `address_book`
--

LOCK TABLES `address_book` WRITE;
/*!40000 ALTER TABLE `address_book` DISABLE KEYS */;
INSERT INTO `address_book` VALUES (1,1,'张test1','13900139001','建国路88号1号楼test1室',1,'2026-02-13 00:55:47','2026-02-24 00:58:04'),(2,1,'张三','13900139001','建国路99号2号楼202室',0,'2026-02-13 00:55:47','2026-02-20 21:05:07'),(3,2,'李四','13900139002','test2路',1,'2026-02-24 11:44:29','2026-02-24 11:44:29'),(4,3,'王五','13900139003','test3大道test3街test3号test3户',1,'2026-02-24 14:30:03','2026-02-24 14:30:03'),(5,4,'19012341234','19012341234','19012341234的地址',1,'2026-03-17 07:57:12','2026-03-17 07:57:12'),(6,3,'23324234','18233334444','1242141242142133333帆帆帆帆帆帆帆帆帆帆',0,'2026-04-02 19:31:52','2026-04-02 19:31:52'),(7,4,'222','13344445555','2332日发',0,'2026-04-02 23:45:50','2026-04-02 23:45:50'),(8,2,'赵七','17788889999','赵七赵七地址',0,'2026-04-03 00:10:03','2026-04-03 00:10:03');
/*!40000 ALTER TABLE `address_book` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `dish`
--

DROP TABLE IF EXISTS `dish`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `dish` (
  `id` bigint NOT NULL AUTO_INCREMENT COMMENT '主键',
  `name` varchar(50) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL COMMENT '菜品名称',
  `price` decimal(10,2) NOT NULL COMMENT '价格',
  `description` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT NULL COMMENT '描述',
  `image` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT NULL COMMENT '图片',
  `status` tinyint DEFAULT '1' COMMENT '状态（0-停售，1-起售）',
  `store_id` bigint DEFAULT NULL COMMENT '所属店铺ID',
  `stock` int DEFAULT '100',
  `stock_status` int DEFAULT '1',
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_dish_name_store` (`name`,`store_id`),
  KEY `idx_status` (`status`),
  KEY `idx_store_id` (`store_id`),
  CONSTRAINT `fk_dish_store` FOREIGN KEY (`store_id`) REFERENCES `store` (`id`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=668 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='菜品表';
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `dish`
--

LOCK TABLES `dish` WRITE;
/*!40000 ALTER TABLE `dish` DISABLE KEYS */;
INSERT INTO `dish` VALUES (1,'香辣鸡腿堡',19.00,'香辣鸡腿堡，外酥里嫩，香辣可口','https://example.com/kfc/burger1.jpg',1,1,100,1),(2,'奥尔良烤鸡腿堡',20.00,'奥尔良烤鸡腿堡，鲜嫩多汁','https://example.com/kfc/burger2.jpg',1,1,100,1),(3,'原味鸡',12.00,'原味鸡，经典美味','https://example.com/kfc/chicken1.jpg',1,1,100,1),(4,'香辣鸡翅',13.00,'香辣鸡翅，外酥里嫩','https://example.com/kfc/wing1.jpg',1,1,100,1),(5,'薯条（大）',12.00,'薯条（大），金黄酥脆','https://example.com/kfc/fries1.jpg',1,1,100,1),(6,'蛋挞',8.00,'葡式蛋挞，香甜可口','https://example.com/kfc/tart1.jpg',1,1,100,1),(7,'可乐',9.00,'可口可乐，冰爽解渴','https://example.com/kfc/coke1.jpg',1,1,100,1),(8,'雪碧',9.00,'雪碧，清爽怡人','https://example.com/kfc/sprite1.jpg',1,1,100,1),(9,'巨无霸',24.00,'巨无霸，双层牛肉，满足感十足','https://example.com/mcd/burger1.jpg',1,2,100,1),(10,'麦辣鸡腿堡',19.00,'麦辣鸡腿堡，香辣过瘾','https://example.com/mcd/burger2.jpg',1,2,100,1),(11,'麦乐鸡',18.00,'麦乐鸡，外酥里嫩','/common/download?name=5390a896-bac8-447f-ac18-14215991ec7a.webp',0,2,100,1),(12,'薯条（中）',10.00,'薯条（中），金黄酥脆','/common/download?name=6537dc3c-cd8a-491a-a3c1-4049a97882ba.webp',0,2,100,1),(13,'麦旋风',15.00,'麦旋风，香浓美味','/common/download?name=db7d6ef9-7876-4834-b9d0-4d6c93724454.webp',0,2,100,1),(14,'可乐',9.00,'可口可乐，冰爽解渴','/common/download?name=0342e5f3-3b1d-4fa1-87f4-56773739b1b9.webp',0,2,100,1),(15,'拿铁',19.90,'拿铁，香浓咖啡与丝滑牛奶的完美融合','/common/download?name=https://example.com/sb/latte1.jpg',0,3,100,1),(16,'美式咖啡',8.90,'美式咖啡，纯正咖啡香','/common/download?name=/common/download?name=https://example.com/sb/americano1.jpg',0,3,100,1),(17,'卡布奇诺',19.90,'卡布奇诺，经典意式咖啡','/common/download?name=https://example.com/sb/cappuccino1.jpg',0,3,100,1),(18,'抹茶星冰乐',19.90,'抹茶星冰乐，清爽冰爽','/common/download?name=https://example.com/sb/matcha1.jpg',0,3,100,1),(19,'芒果西番莲果茶',14.90,'芒果西番莲果茶，果香浓郁','/common/download?name=https://example.com/sb/fruittea1.jpg',0,3,100,1),(20,'芝士蛋糕',19.90,'芝士蛋糕，香甜可口','/common/download?name=/common/download?name=https://example.com/sb/cake1.jpg',0,3,100,1),(21,'可颂',9.90,'可颂，酥脆可口','/common/download?name=/common/download?name=/common/download?name=https://example.com/sb/croissant1.jpg',0,3,100,1),(22,'超级至尊披萨',89.00,'超级至尊披萨，多种配料，丰富美味','https://example.com/ph/pizza1.jpg',1,4,100,1),(23,'夏威夷风情披萨',79.00,'夏威夷风情披萨，清爽果香','https://example.com/ph/pizza2.jpg',1,4,100,1),(24,'意大利肉酱面',45.00,'意大利肉酱面，经典意式风味','https://example.com/ph/pasta1.jpg',1,4,100,1),(25,'奶油蘑菇汤',18.00,'奶油蘑菇汤，香浓美味','https://example.com/ph/soup1.jpg',1,4,100,1),(26,'炸鸡翅',28.00,'炸鸡翅，外酥里嫩','https://example.com/ph/wing1.jpg',1,4,100,1),(27,'提拉米苏',32.00,'提拉米苏，经典意式甜点','https://example.com/ph/tiramisu1.jpg',1,4,100,1),(28,'芝芝莓莓',28.00,'芝芝莓莓，新鲜草莓与芝士的完美结合','https://example.com/ht/milktea1.jpg',1,5,100,1),(29,'多肉葡萄',28.00,'多肉葡萄，果肉饱满，口感丰富','https://example.com/ht/milktea2.jpg',1,5,100,1),(30,'满杯水果茶',32.00,'满杯水果茶，多种水果，清爽解渴','https://example.com/ht/fruittea1.jpg',1,5,100,1),(31,'满杯红柚茶',28.00,'满杯红柚茶，清新果香','https://example.com/ht/fruittea2.jpg',1,5,100,1),(32,'纯绿茶',18.00,'纯绿茶，清香淡雅','https://example.com/ht/greentea1.jpg',1,5,100,1),(33,'珍珠奶茶',22.00,'珍珠奶茶，经典港式风味','https://example.com/ht/bobatea1.jpg',1,5,100,1),(35,'蛋糕',18.00,'蛋糕，松软香甜','https://example.com/ht/cake1.jpg',1,5,100,1),(36,'芝芝芒芒',29.00,'芝芝芒芒，新鲜芒果与芝士的完美结合','https://example.com/ht/milktea3.jpg',1,5,100,1),(37,'芝芝桃桃',28.00,'芝芝桃桃，新鲜桃子与芝士的完美结合','https://example.com/ht/milktea4.jpg',1,5,100,1),(38,'黑糖珍珠奶茶',24.00,'黑糖珍珠奶茶，经典台式风味','https://example.com/ht/milktea5.jpg',1,5,100,1),(39,'抹茶奶茶',26.00,'抹茶奶茶，日式抹茶风味','https://example.com/ht/milktea6.jpg',1,5,100,1),(40,'焦糖奶茶',24.00,'焦糖奶茶，香甜可口','https://example.com/ht/milktea7.jpg',1,5,100,1),(41,'燕麦奶茶',25.00,'燕麦奶茶，健康营养','https://example.com/ht/milktea8.jpg',1,5,100,1),(42,'红豆奶茶',23.00,'红豆奶茶，软糯香甜','https://example.com/ht/milktea9.jpg',1,5,100,1),(43,'芋泥奶茶',25.00,'芋泥奶茶，细腻绵密','https://example.com/ht/milktea10.jpg',1,5,100,1),(44,'满杯橙子茶',26.00,'满杯橙子茶，清新果香','https://example.com/ht/fruittea3.jpg',1,5,100,1),(45,'满杯蓝莓茶',28.00,'满杯蓝莓茶，抗氧化','https://example.com/ht/fruittea4.jpg',1,5,100,1),(46,'满杯猕猴桃茶',27.00,'满杯猕猴桃茶，维C丰富','https://example.com/ht/fruittea5.jpg',1,5,100,1),(47,'满杯菠萝茶',25.00,'满杯菠萝茶，热带风情','https://example.com/ht/fruittea6.jpg',1,5,100,1),(48,'满杯草莓茶',27.00,'满杯草莓茶，香甜可口','https://example.com/ht/fruittea7.jpg',1,5,100,1),(49,'满杯西瓜茶',24.00,'满杯西瓜茶，清爽解渴','https://example.com/ht/fruittea8.jpg',1,5,100,1),(51,'乌龙茶',18.00,'乌龙茶，香气四溢','https://example.com/ht/greentea3.jpg',1,5,100,1),(53,'普洱茶',20.00,'普洱茶，醇厚回甘','https://example.com/ht/greentea5.jpg',1,5,100,1),(56,'鸡翅',18.00,'鸡翅，香辣可口','https://example.com/ht/snack3.jpg',1,5,100,1),(660,'kfc111',1111.00,'1','https://example.com/ht/greentea3.jpg',1,NULL,100,1),(661,'kfc2',2.00,'','https://example.com/ht/greentea3.jpg',1,1,100,1),(663,'双层吉士堡',12.00,'','/common/download?name=5add245b-d6d9-4c22-b85e-b63ab1cd4a21.webp',0,2,100,1),(664,'店铺3新建菜品',333.00,'','https://example.com/ht/greentea3.jpg',1,3,100,1),(665,'星巴克',22.00,'','/common/download?name=efdd924c-52e7-4a66-be52-b123772492e7.webp',0,7,100,1),(666,'必胜客',11.00,'','/common/download?name=1cab0df0-e25e-4e70-b7ee-75cadadca76c.webp',1,7,100,1),(667,'真功夫',2323.00,'','/common/download?name=6d6a44e6-eb6e-4d1b-9e6f-7994774f5622.webp',1,7,100,1);
/*!40000 ALTER TABLE `dish` ENABLE KEYS */;
UNLOCK TABLES;
/*!50003 SET @saved_cs_client      = @@character_set_client */ ;
/*!50003 SET @saved_cs_results     = @@character_set_results */ ;
/*!50003 SET @saved_col_connection = @@collation_connection */ ;
/*!50003 SET character_set_client  = gbk */ ;
/*!50003 SET character_set_results = gbk */ ;
/*!50003 SET collation_connection  = gbk_chinese_ci */ ;
/*!50003 SET @saved_sql_mode       = @@sql_mode */ ;
/*!50003 SET sql_mode              = 'ONLY_FULL_GROUP_BY,STRICT_TRANS_TABLES,NO_ZERO_IN_DATE,NO_ZERO_DATE,ERROR_FOR_DIVISION_BY_ZERO,NO_ENGINE_SUBSTITUTION' */ ;
DELIMITER ;;
/*!50003 CREATE*/ /*!50017 DEFINER=`root`@`localhost`*/ /*!50003 TRIGGER `trg_dish_stock_status` BEFORE UPDATE ON `dish` FOR EACH ROW BEGIN
    IF NEW.stock <= 0 THEN
        SET NEW.stock_status = 0;
    ELSEIF NEW.stock <= 10 THEN
        SET NEW.stock_status = 2;
    ELSE
        SET NEW.stock_status = 1;
    END IF;
END */;;
DELIMITER ;
/*!50003 SET sql_mode              = @saved_sql_mode */ ;
/*!50003 SET character_set_client  = @saved_cs_client */ ;
/*!50003 SET character_set_results = @saved_cs_results */ ;
/*!50003 SET collation_connection  = @saved_col_connection */ ;

--
-- Table structure for table `employee`
--

DROP TABLE IF EXISTS `employee`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `employee` (
  `id` bigint NOT NULL AUTO_INCREMENT COMMENT '主键',
  `username` varchar(50) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL COMMENT '用户名',
  `password` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL COMMENT '密码（BCrypt加密）',
  `role` tinyint NOT NULL DEFAULT '2' COMMENT '角色（1-平台管理员，2-商家管理员）',
  `store_id` bigint DEFAULT NULL COMMENT '关联店铺ID（商家管理员必填）',
  `status` tinyint DEFAULT '1' COMMENT '状态（0-禁用，1-正常）',
  `created_at` datetime DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `updated_at` datetime DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_username` (`username`),
  UNIQUE KEY `uk_employee_username_store` (`username`,`store_id`),
  KEY `idx_role` (`role`),
  KEY `idx_store_id` (`store_id`),
  KEY `idx_status` (`status`),
  CONSTRAINT `fk_employee_store` FOREIGN KEY (`store_id`) REFERENCES `store` (`id`) ON DELETE SET NULL ON UPDATE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=2029616225982582787 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='员工表（商家管理员和平台管理员）';
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `employee`
--

LOCK TABLES `employee` WRITE;
/*!40000 ALTER TABLE `employee` DISABLE KEYS */;
INSERT INTO `employee` VALUES (1,'admin','$2a$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcfl7p92ldGxad68LJZdL17lhWy',1,NULL,1,'2026-02-13 00:55:47','2026-02-13 00:55:47'),(2,'shop_admin1','$2a$10$vOntSFCJwS/ObxLQ375rmu7WFj6XlLCW8n8iTK.oW0Yqex/Re1v7S',2,1,1,'2026-02-13 00:55:47','2026-02-20 10:29:21'),(3,'shop_admin2','$2a$10$twCeIosAUMxEqSum/74jNeRief7fPFdIGrqzml.kPer/fd744P1eG',2,2,1,'2026-02-13 00:55:47','2026-03-06 00:31:44'),(4,'shop_admin3','$2a$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi',2,3,1,'2026-02-13 00:55:47','2026-02-13 00:55:47'),(5,'shop_admin4','$2a$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi',2,4,1,'2026-02-13 00:55:47','2026-02-13 00:55:47'),(6,'shop_admin5','$2a$10$BYSnFOuBb86zlD5sREkEu.mCdsgWD/J2thz8hCmds/A8KDh84.p8G',2,5,1,'2026-02-13 00:55:47','2026-03-06 00:23:59'),(2029616225982582786,'shop_admin6','$2a$10$AIeMonEAhpix3uGkE4M/AeJicdVCmtkYLIGCzVWtaICN49rlMxSX6',2,7,1,'2026-03-06 01:53:11','2026-04-04 15:16:59');
/*!40000 ALTER TABLE `employee` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `order_detail`
--

DROP TABLE IF EXISTS `order_detail`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `order_detail` (
  `id` bigint NOT NULL AUTO_INCREMENT COMMENT '主键',
  `name` varchar(50) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT NULL COMMENT '名称',
  `order_id` bigint NOT NULL COMMENT '订单ID',
  `dish_id` bigint DEFAULT NULL COMMENT '菜品ID',
  `number` int DEFAULT NULL COMMENT '数量',
  `amount` decimal(10,2) DEFAULT NULL COMMENT '金额',
  `image` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT NULL COMMENT '菜品图片',
  PRIMARY KEY (`id`),
  KEY `idx_order_id` (`order_id`),
  KEY `idx_dish_id` (`dish_id`),
  CONSTRAINT `fk_order_detail_dish` FOREIGN KEY (`dish_id`) REFERENCES `dish` (`id`) ON DELETE SET NULL ON UPDATE CASCADE,
  CONSTRAINT `fk_order_detail_order` FOREIGN KEY (`order_id`) REFERENCES `orders` (`id`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=220 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='订单详情表';
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `order_detail`
--

LOCK TABLES `order_detail` WRITE;
/*!40000 ALTER TABLE `order_detail` DISABLE KEYS */;
INSERT INTO `order_detail` VALUES (1,'香辣鸡腿堡',1,1,1,19.00,NULL),(2,'薯条（大）',1,5,1,12.00,NULL),(3,'可乐',1,7,1,9.00,NULL),(4,'巨无霸',2,9,1,24.00,NULL),(5,'薯条（中）',2,11,1,10.00,NULL),(6,'可乐',2,14,1,9.00,NULL),(7,'拿铁',3,15,1,32.00,NULL),(8,'超级至尊披萨',4,22,1,89.00,NULL),(9,'芝芝莓莓',5,29,2,56.00,NULL),(10,'香辣鸡腿堡',6,1,2,38.00,NULL),(11,'奥尔良烤鸡腿堡',6,2,1,20.00,NULL),(12,'可乐',6,7,2,18.00,NULL),(13,'麦辣鸡腿堡',7,10,2,38.00,NULL),(14,'薯条（中）',7,11,1,10.00,NULL),(15,'可乐',7,14,1,9.00,NULL),(16,'拿铁',8,15,2,64.00,NULL),(17,'多肉葡萄',9,30,1,28.00,NULL),(18,'珍珠奶茶',9,NULL,1,22.00,NULL),(19,'夏威夷风情披萨',10,23,1,79.00,NULL),(20,'香辣鸡腿堡',11,1,1,19.00,NULL),(21,'原味鸡',11,3,1,12.00,NULL),(22,'可乐',11,7,1,9.00,NULL),(23,'拿铁',12,15,1,32.00,NULL),(24,'可颂',12,20,1,18.00,NULL),(25,'芝芝莓莓',13,29,2,56.00,NULL),(26,'超级至尊披萨',14,22,1,89.00,NULL),(27,'意大利肉酱面',14,24,1,45.00,NULL),(28,'巨无霸',15,9,2,48.00,NULL),(29,'可乐',15,14,1,9.00,NULL),(30,'奥尔良烤鸡腿堡',16,2,1,20.00,NULL),(31,'香辣鸡翅',16,4,1,13.00,NULL),(32,'芝芝莓莓',17,29,1,28.00,NULL),(33,'拿铁',18,15,1,32.00,NULL),(34,'可颂',18,20,1,18.00,NULL),(35,'巨无霸',19,9,1,24.00,NULL),(36,'薯条（中）',19,11,1,10.00,NULL),(37,'可乐',19,14,1,9.00,NULL),(38,'夏威夷风情披萨',20,23,1,79.00,NULL),(39,'香辣鸡腿堡',21,1,1,19.00,NULL),(40,'原味鸡',21,3,1,12.00,NULL),(41,'可乐',21,7,1,9.00,NULL),(42,'满杯水果茶',22,31,1,32.00,NULL),(43,'珍珠奶茶',22,NULL,1,22.00,NULL),(44,'拿铁',23,15,1,32.00,NULL),(45,'巨无霸',24,9,2,48.00,NULL),(46,'可乐',24,14,1,9.00,NULL),(47,'夏威夷风情披萨',25,23,1,79.00,NULL),(48,'香辣鸡腿堡',26,1,1,19.00,NULL),(49,'薯条（大）',26,5,1,12.00,NULL),(50,'可乐',26,7,1,9.00,NULL),(51,'拿铁',27,15,1,32.00,NULL),(52,'可颂',27,20,1,18.00,NULL),(53,'芝芝莓莓',28,29,2,56.00,NULL),(54,'巨无霸',29,9,1,24.00,NULL),(55,'薯条（中）',29,11,1,10.00,NULL),(56,'可乐',29,14,1,9.00,NULL),(57,'超级至尊披萨',30,22,1,89.00,NULL),(58,'意大利肉酱面',30,24,1,45.00,NULL),(59,'香辣鸡腿堡',31,1,1,19.00,NULL),(60,'原味鸡',31,3,1,12.00,NULL),(61,'可乐',31,7,1,9.00,NULL),(62,'多肉葡萄',32,30,1,28.00,NULL),(63,'珍珠奶茶',32,NULL,1,22.00,NULL),(64,'拿铁',33,15,1,32.00,NULL),(65,'巨无霸',34,9,2,48.00,NULL),(66,'可乐',34,14,1,9.00,NULL),(67,'夏威夷风情披萨',35,23,1,79.00,NULL),(68,'茉莉花茶',36,NULL,1,NULL,'https://example.com/ht/greentea2.jpg'),(69,'巨无霸',37,NULL,1,NULL,'https://example.com/mcd/burger1.jpg'),(70,'麦辣鸡腿堡',37,NULL,1,NULL,'https://example.com/mcd/burger2.jpg'),(71,'麦乐鸡',37,NULL,1,NULL,'https://example.com/mcd/nuggets1.jpg'),(72,'薯条（中）',37,NULL,1,NULL,'https://example.com/mcd/fries1.jpg'),(73,'麦旋风',37,NULL,1,NULL,'https://example.com/mcd/shake1.jpg'),(74,'可乐',37,NULL,1,NULL,'https://example.com/mcd/coke1.jpg'),(75,'超级至尊披萨',38,22,1,89.00,'https://example.com/ph/pizza1.jpg'),(76,'可颂',39,21,1,18.00,'https://example.com/sb/croissant1.jpg'),(77,'美式咖啡',39,16,1,25.00,'https://example.com/sb/americano1.jpg'),(78,'芝士蛋糕',39,20,1,28.00,'https://example.com/sb/cake1.jpg'),(79,'芒果西番莲果茶',39,19,1,30.00,'https://example.com/sb/fruittea1.jpg'),(80,'拿铁',39,15,1,32.00,'https://example.com/sb/latte1.jpg'),(81,'卡布奇诺',39,17,1,32.00,'https://example.com/sb/cappuccino1.jpg'),(82,'抹茶星冰乐',39,18,1,35.00,'https://example.com/sb/matcha1.jpg'),(83,'芝士蛋糕',40,20,1,28.00,'https://example.com/sb/cake1.jpg'),(84,'可颂',41,21,2,18.00,'https://example.com/sb/croissant1.jpg'),(85,'美式咖啡',41,16,1,25.00,'https://example.com/sb/americano1.jpg'),(86,'芝士蛋糕',41,20,1,28.00,'https://example.com/sb/cake1.jpg'),(87,'芒果西番莲果茶',41,19,1,30.00,'https://example.com/sb/fruittea1.jpg'),(88,'拿铁',41,15,1,32.00,'https://example.com/sb/latte1.jpg'),(89,'卡布奇诺',41,17,1,32.00,'https://example.com/sb/cappuccino1.jpg'),(90,'抹茶星冰乐',41,18,1,35.00,'https://example.com/sb/matcha1.jpg'),(91,'拿铁',42,15,2,32.00,'https://example.com/sb/latte1.jpg'),(92,'芒果西番莲果茶',42,19,5,30.00,'https://example.com/sb/fruittea1.jpg'),(93,'美式咖啡',43,16,1,25.00,'https://example.com/sb/americano1.jpg'),(94,'可颂',44,21,1,18.00,'https://example.com/sb/croissant1.jpg'),(95,'美式咖啡',44,16,1,25.00,'https://example.com/sb/americano1.jpg'),(96,'卡布奇诺',44,17,1,32.00,'https://example.com/sb/cappuccino1.jpg'),(97,'抹茶星冰乐',44,18,1,35.00,'https://example.com/sb/matcha1.jpg'),(98,'可颂',45,21,1,18.00,'https://example.com/sb/croissant1.jpg'),(99,'美式咖啡',45,16,1,25.00,'https://example.com/sb/americano1.jpg'),(100,'芝士蛋糕',45,20,1,28.00,'https://example.com/sb/cake1.jpg'),(101,'芒果西番莲果茶',45,19,1,30.00,'https://example.com/sb/fruittea1.jpg'),(102,'卡布奇诺',45,17,1,32.00,'https://example.com/sb/cappuccino1.jpg'),(103,'蛋挞',46,6,1,8.00,'https://example.com/kfc/tart1.jpg'),(104,'巨无霸',47,9,1,24.00,'https://example.com/mcd/burger1.jpg'),(105,'麦辣鸡腿堡',47,10,1,19.00,'https://example.com/mcd/burger2.jpg'),(106,'麦乐鸡',48,11,1,18.00,'https://example.com/mcd/nuggets1.jpg'),(107,'巨无霸',48,9,1,24.00,'https://example.com/mcd/burger1.jpg'),(108,'麦旋风',49,13,1,15.00,'https://example.com/mcd/shake1.jpg'),(109,'可乐',49,14,1,9.00,'https://example.com/mcd/coke1.jpg'),(110,'可乐',50,14,1,9.00,'https://example.com/mcd/coke1.jpg'),(111,'薯条（中）',50,12,1,10.00,'https://example.com/mcd/fries1.jpg'),(112,'可乐',51,14,3,9.00,'https://example.com/mcd/coke1.jpg'),(113,'薯条（中）',51,12,4,10.00,'https://example.com/mcd/fries1.jpg'),(114,'麦旋风',51,13,3,15.00,'https://example.com/mcd/shake1.jpg'),(115,'麦乐鸡',51,11,2,18.00,'https://example.com/mcd/nuggets1.jpg'),(116,'麦辣鸡腿堡',51,10,1,19.00,'https://example.com/mcd/burger2.jpg'),(117,'巨无霸',51,9,11,24.00,'https://example.com/mcd/burger1.jpg'),(118,'可颂',52,21,1,18.00,'https://example.com/sb/croissant1.jpg'),(119,'芒果西番莲果茶',53,19,1,30.00,'https://example.com/sb/fruittea1.jpg'),(120,'拿铁',53,15,1,32.00,'https://example.com/sb/latte1.jpg'),(121,'蛋挞',54,6,1,8.00,'https://example.com/kfc/tart1.jpg'),(122,'可乐',54,7,1,9.00,'https://example.com/kfc/coke1.jpg'),(123,'雪碧',54,8,1,9.00,'https://example.com/kfc/sprite1.jpg'),(124,'洋葱圈',54,NULL,1,10.00,'https://example.com/ht/snack5.jpg'),(125,'原味鸡',54,3,1,12.00,'https://example.com/kfc/chicken1.jpg'),(126,'洋葱圈',55,NULL,11,10.00,'https://example.com/ht/snack5.jpg'),(127,'可颂',55,21,13,18.00,'https://example.com/sb/croissant1.jpg'),(128,'美式咖啡',55,16,12,25.00,'https://example.com/sb/americano1.jpg'),(129,'芝士蛋糕',55,20,6,28.00,'https://example.com/sb/cake1.jpg'),(130,'芒果西番莲果茶',55,19,16,30.00,'https://example.com/sb/fruittea1.jpg'),(131,'拿铁',55,15,3,32.00,'https://example.com/sb/latte1.jpg'),(132,'卡布奇诺',55,17,3,32.00,'https://example.com/sb/cappuccino1.jpg'),(133,'抹茶星冰乐',55,18,1,35.00,'https://example.com/sb/matcha1.jpg'),(134,'蛋挞',56,6,104,8.00,'https://example.com/kfc/tart1.jpg'),(135,'可乐',56,7,45,9.00,'https://example.com/kfc/coke1.jpg'),(136,'雪碧',56,8,24,9.00,'https://example.com/kfc/sprite1.jpg'),(137,'洋葱圈',56,NULL,32,10.00,'https://example.com/ht/snack5.jpg'),(138,'原味鸡',56,3,36,12.00,'https://example.com/kfc/chicken1.jpg'),(139,'薯条（大）',56,5,55,12.00,'https://example.com/kfc/fries1.jpg'),(140,'蛋挞',56,NULL,33,12.00,'https://example.com/ht/tart1.jpg'),(141,'薯条',56,NULL,23,12.00,'https://example.com/ht/snack2.jpg'),(142,'上校鸡块',56,NULL,22,12.00,'https://example.com/ht/snack6.jpg'),(143,'香辣鸡翅',56,4,14,13.00,'https://example.com/kfc/wing1.jpg'),(144,'鸡米花',56,NULL,17,15.00,'https://example.com/ht/snack1.jpg'),(145,'鸡柳',56,NULL,8,15.00,'https://example.com/ht/snack4.jpg'),(146,'蛋糕',56,35,7,18.00,'https://example.com/ht/cake1.jpg'),(147,'鸡翅',56,56,2,18.00,'https://example.com/ht/snack3.jpg'),(148,'香辣鸡腿堡',56,1,1,19.00,'https://example.com/kfc/burger1.jpg'),(149,'奥尔良烤鸡腿堡',56,2,13,20.00,'https://example.com/kfc/burger2.jpg'),(150,'蛋挞',57,6,1,8.00,'https://example.com/kfc/tart1.jpg'),(151,'可乐',57,7,1,9.00,'https://example.com/kfc/coke1.jpg'),(152,'奥尔良烤鸡腿堡',58,2,1,20.00,'https://example.com/kfc/burger2.jpg'),(153,'香辣鸡腿堡',58,1,1,19.00,'https://example.com/kfc/burger1.jpg'),(154,'无上至尊豪华皇帝披萨套餐',59,NULL,1,888.00,'https://example.com/ht/greentea3.jpg'),(155,'炸鸡翅',60,26,9,28.00,'https://example.com/ph/wing1.jpg'),(156,'提拉米苏',60,27,3,32.00,'https://example.com/ph/tiramisu1.jpg'),(157,'意大利肉酱面',60,24,3,45.00,'https://example.com/ph/pasta1.jpg'),(158,'夏威夷风情披萨',60,23,2,79.00,'https://example.com/ph/pizza2.jpg'),(159,'超级至尊披萨',60,22,2,89.00,'https://example.com/ph/pizza1.jpg'),(160,'无上至尊豪华皇帝披萨套餐',60,NULL,3,888.00,'https://example.com/ht/greentea3.jpg'),(161,'蛋挞',61,NULL,576,12.00,'https://example.com/ht/tart1.jpg'),(162,'蛋糕',61,35,62,18.00,'https://example.com/ht/cake1.jpg'),(163,'鸡米花',61,NULL,155,15.00,'https://example.com/ht/snack1.jpg'),(164,'薯条',61,NULL,301,12.00,'https://example.com/ht/snack2.jpg'),(165,'鸡翅',61,56,5,18.00,'https://example.com/ht/snack3.jpg'),(166,'鸡柳',61,NULL,38,15.00,'https://example.com/ht/snack4.jpg'),(167,'洋葱圈',61,NULL,530,10.00,'https://example.com/ht/snack5.jpg'),(168,'上校鸡块',61,NULL,255,12.00,'https://example.com/ht/snack6.jpg'),(169,'全量购买套餐',62,NULL,1,9999.00,'https://example.com/ht/greentea3.jpg'),(170,'1+1随心选',63,NULL,1,13.90,'https://example.com/ht/greentea3.jpg'),(171,'店铺3新建菜品',64,664,15,333.00,'https://example.com/ht/greentea3.jpg'),(172,'店铺3新建菜品',65,664,99,333.00,'https://example.com/ht/greentea3.jpg'),(173,'可乐',66,14,1,9.00,'https://example.com/mcd/coke1.jpg'),(174,'薯条（中）',67,12,1,10.00,'https://example.com/mcd/fries1.jpg'),(175,'双层吉士堡',67,663,7,12.00,'https://example.com/ht/greentea3.jpg'),(176,'巨无霸',67,9,2,24.00,'https://example.com/mcd/burger1.jpg'),(177,'麦辣鸡腿堡',67,10,3,19.00,'https://example.com/mcd/burger2.jpg'),(178,'麦乐鸡',67,11,2,18.00,'https://example.com/mcd/nuggets1.jpg'),(179,'1+1随心选',67,NULL,2,13.90,'https://example.com/ht/greentea3.jpg'),(180,'可乐',68,14,3,9.00,'https://example.com/mcd/coke1.jpg'),(181,'巨无霸',68,9,2,24.00,'https://example.com/mcd/burger1.jpg'),(182,'麦辣鸡腿堡',68,10,2,19.00,'https://example.com/mcd/burger2.jpg'),(183,'麦乐鸡',68,11,3,18.00,'https://example.com/mcd/nuggets1.jpg'),(184,'麦旋风',68,13,2,15.00,'https://example.com/mcd/shake1.jpg'),(185,'可乐',69,14,19,9.00,'https://example.com/mcd/coke1.jpg'),(186,'薯条（中）',69,12,53,10.00,'https://example.com/mcd/fries1.jpg'),(187,'双层吉士堡',69,663,67,12.00,'https://example.com/ht/greentea3.jpg'),(188,'双层吉士堡',69,663,1,12.00,'https://example.com/ht/greentea3.jpg'),(189,'麦旋风',69,13,43,15.00,'https://example.com/mcd/shake1.jpg'),(190,'麦乐鸡',69,11,43,18.00,'https://example.com/mcd/nuggets1.jpg'),(191,'麦辣鸡腿堡',69,10,64,19.00,'https://example.com/mcd/burger2.jpg'),(192,'巨无霸',69,9,88,24.00,'https://example.com/mcd/burger1.jpg'),(193,'薯条（中）',70,12,188,10.00,'https://example.com/mcd/fries1.jpg'),(194,'麦旋风',71,13,3,15.00,'https://example.com/mcd/shake1.jpg'),(195,'薯条（中）',72,12,3,10.00,'https://example.com/mcd/fries1.jpg'),(196,'薯条（中）',73,12,5,10.00,'https://example.com/mcd/fries1.jpg'),(197,'薯条（中）',74,12,1,10.00,'https://example.com/mcd/fries1.jpg'),(198,'麦旋风',74,13,1,15.00,'https://example.com/mcd/shake1.jpg'),(199,'可乐',74,14,1,9.00,'https://example.com/mcd/coke1.jpg'),(200,'双层吉士堡',74,663,1,12.00,'https://example.com/ht/greentea3.jpg'),(201,'蛋挞',75,6,1,8.00,'https://example.com/kfc/tart1.jpg'),(202,'超级至尊披萨',76,22,1,89.00,'https://example.com/ph/pizza1.jpg'),(203,'夏威夷风情披萨',76,23,3,79.00,'https://example.com/ph/pizza2.jpg'),(204,'洋葱圈',77,NULL,1,10.00,'https://example.com/ht/snack5.jpg'),(205,'麦乐鸡',78,11,1,18.00,'https://example.com/mcd/nuggets1.jpg'),(206,'麦旋风',78,13,1,15.00,'https://example.com/mcd/shake1.jpg'),(207,'可乐',79,7,1,9.00,'https://example.com/kfc/coke1.jpg'),(208,'双层吉士堡',79,663,1,12.00,'https://example.com/ht/greentea3.jpg'),(209,'可乐',80,7,1,9.00,'https://example.com/kfc/coke1.jpg'),(210,'麦旋风',80,13,1,15.00,'https://example.com/mcd/shake1.jpg'),(211,'可乐',81,14,1,9.00,'/common/download?name=0342e5f3-3b1d-4fa1-87f4-56773739b1b9.webp'),(212,'可乐',81,14,1,9.00,'/common/download?name=0342e5f3-3b1d-4fa1-87f4-56773739b1b9.webp'),(213,'薯条（中）',81,12,4,10.00,'/common/download?name=6537dc3c-cd8a-491a-a3c1-4049a97882ba.webp'),(214,'双层吉士堡',81,663,4,12.00,'/common/download?name=5add245b-d6d9-4c22-b85e-b63ab1cd4a21.webp'),(215,'麦旋风',81,13,8,15.00,'/common/download?name=db7d6ef9-7876-4834-b9d0-4d6c93724454.webp'),(216,'麦乐鸡',81,11,4,18.00,'/common/download?name=5390a896-bac8-447f-ac18-14215991ec7a.webp'),(217,'双层吉士堡',82,663,1,12.00,'/common/download?name=5add245b-d6d9-4c22-b85e-b63ab1cd4a21.webp'),(218,'麦旋风',83,13,1,15.00,'/common/download?name=db7d6ef9-7876-4834-b9d0-4d6c93724454.webp'),(219,'双层吉士堡',83,663,1,12.00,'/common/download?name=5add245b-d6d9-4c22-b85e-b63ab1cd4a21.webp');
/*!40000 ALTER TABLE `order_detail` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `orders`
--

DROP TABLE IF EXISTS `orders`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `orders` (
  `id` bigint NOT NULL AUTO_INCREMENT COMMENT '主键',
  `number` varchar(50) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL COMMENT '订单编号',
  `status` tinyint DEFAULT '0',
  `user_id` bigint NOT NULL COMMENT '用户ID',
  `store_id` bigint NOT NULL COMMENT '店铺ID',
  `amount` decimal(10,2) NOT NULL COMMENT '订单金额',
  `pay_method` tinyint DEFAULT NULL COMMENT '支付方式（1-微信，2-支付宝）',
  `pay_status` tinyint DEFAULT '0' COMMENT '支付状态（0-未支付，1-已支付）',
  `receiver` varchar(50) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT NULL COMMENT '收货人',
  `address` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT NULL COMMENT '收货地址',
  `phone` varchar(20) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT NULL COMMENT '联系电话',
  `create_time` datetime DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `update_time` datetime DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_number` (`number`),
  KEY `idx_user_id` (`user_id`),
  KEY `idx_store_id` (`store_id`),
  KEY `idx_status` (`status`),
  KEY `idx_create_time` (`create_time`),
  CONSTRAINT `fk_orders_store` FOREIGN KEY (`store_id`) REFERENCES `store` (`id`) ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT `fk_orders_user` FOREIGN KEY (`user_id`) REFERENCES `user` (`id`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=84 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='订单表';
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `orders`
--

LOCK TABLES `orders` WRITE;
/*!40000 ALTER TABLE `orders` DISABLE KEYS */;
INSERT INTO `orders` VALUES (1,'2026021400001',5,1,1,38.00,1,1,'张三','北京市北京市东城区建国路88号1号楼101室','13900139001','2026-02-14 11:30:00','2026-03-04 15:46:11'),(2,'2026021400002',5,2,2,43.00,2,1,'测试用户2','北京市北京市东城区建国路99号2号楼202室','13900139002','2026-02-14 12:15:00','2026-03-04 15:46:11'),(3,'2026021400003',5,3,3,32.00,1,1,'测试用户3','北京市北京市东城区建国路100号3号楼303室','13900139003','2026-02-14 14:30:00','2026-03-04 15:46:11'),(4,'2026021400004',5,1,4,89.00,2,1,'张三','北京市北京市东城区建国路88号1号楼101室','13900139001','2026-02-14 18:45:00','2026-03-04 15:46:11'),(5,'2026021400005',5,2,5,56.00,1,1,'测试用户2','北京市北京市东城区建国路99号2号楼202室','13900139002','2026-02-14 20:00:00','2026-03-04 15:46:11'),(6,'2026021500001',5,1,1,68.00,1,1,'张三','北京市北京市东城区建国路88号1号楼101室','13900139001','2026-02-15 10:30:00','2026-03-04 15:46:11'),(7,'2026021500002',5,3,2,52.00,2,1,'测试用户3','北京市北京市东城区建国路100号3号楼303室','13900139003','2026-02-15 12:00:00','2026-03-04 15:46:11'),(8,'2026021500003',5,2,3,64.00,1,1,'测试用户2','北京市北京市东城区建国路99号2号楼202室','13900139002','2026-02-15 15:30:00','2026-03-04 15:46:11'),(9,'2026021500004',5,1,5,44.00,2,1,'张三','北京市北京市东城区建国路88号1号楼101室','13900139001','2026-02-15 16:45:00','2026-03-04 15:46:11'),(10,'2026021500005',5,3,4,73.00,1,1,'测试用户3','北京市北京市东城区建国路100号3号楼303室','13900139003','2026-02-15 19:00:00','2026-03-04 15:46:11'),(11,'2026021600001',5,2,1,44.00,2,1,'测试用户2','北京市北京市东城区建国路99号2号楼202室','13900139002','2026-02-16 11:00:00','2026-03-04 15:46:11'),(12,'2026021600002',5,1,3,50.00,1,1,'张三','北京市北京市东城区建国路88号1号楼101室','13900139001','2026-02-16 14:15:00','2026-03-04 15:46:11'),(13,'2026021600003',5,3,5,56.00,2,1,'测试用户3','北京市北京市东城区建国路100号3号楼303室','13900139003','2026-02-16 15:30:00','2026-03-04 15:46:11'),(14,'2026021600004',5,2,4,128.00,1,1,'测试用户2','北京市北京市东城区建国路99号2号楼202室','13900139002','2026-02-16 18:00:00','2026-03-04 15:46:11'),(15,'2026021600005',5,1,2,52.00,2,1,'张三','北京市北京市东城区建国路88号1号楼101室','13900139001','2026-02-16 20:30:00','2026-03-04 15:46:11'),(16,'2026021700001',5,3,1,33.00,1,1,'测试用户3','北京市北京市东城区建国路100号3号楼303室','13900139003','2026-02-17 12:00:00','2026-03-04 15:46:11'),(17,'2026021700002',5,1,5,28.00,2,1,'张三','北京市北京市东城区建国路88号1号楼101室','13900139001','2026-02-17 15:00:00','2026-03-04 15:46:11'),(18,'2026021700003',5,2,3,50.00,1,1,'测试用户2','北京市北京市东城区建国路99号2号楼202室','13900139002','2026-02-17 16:30:00','2026-03-04 15:46:11'),(19,'2026021700004',5,3,2,43.00,2,1,'测试用户3','北京市北京市东城区建国路100号3号楼303室','13900139003','2026-02-17 18:45:00','2026-03-04 15:46:11'),(20,'2026021700005',5,1,4,79.00,1,1,'张三','北京市北京市东城区建国路88号1号楼101室','13900139001','2026-02-17 19:30:00','2026-03-04 15:46:11'),(21,'2026021800001',5,1,1,44.00,1,1,'张三','北京市北京市东城区建国路88号1号楼101室','13900139001','2026-02-18 11:30:00','2026-03-04 15:46:11'),(22,'2026021800002',5,2,5,60.00,2,1,'测试用户2','北京市北京市东城区建国路99号2号楼202室','13900139002','2026-02-18 14:00:00','2026-03-04 15:46:11'),(23,'2026021800003',5,3,3,32.00,1,1,'测试用户3','北京市北京市东城区建国路100号3号楼303室','13900139003','2026-02-18 15:45:00','2026-03-04 15:46:11'),(24,'2026021800004',5,1,2,52.00,2,1,'张三','北京市北京市东城区建国路88号1号楼101室','13900139001','2026-02-18 18:00:00','2026-03-04 15:46:11'),(25,'2026021800005',5,2,4,73.00,1,1,'测试用户2','北京市北京市东城区建国路99号2号楼202室','13900139002','2026-02-18 19:30:00','2026-03-04 15:46:11'),(26,'2026021900001',5,3,1,38.00,2,1,'测试用户3','北京市北京市东城区建国路100号3号楼303室','13900139003','2026-02-19 12:15:00','2026-03-04 15:46:11'),(27,'2026021900002',5,1,3,50.00,1,1,'张三','北京市北京市东城区建国路88号1号楼101室','13900139001','2026-02-19 14:30:00','2026-03-04 15:46:11'),(28,'2026021900003',5,2,5,56.00,2,1,'测试用户2','北京市北京市东城区建国路99号2号楼202室','13900139002','2026-02-19 15:15:00','2026-03-04 15:46:11'),(29,'2026021900004',5,3,2,43.00,1,1,'测试用户3','北京市北京市东城区建国路100号3号楼303室','13900139003','2026-02-19 18:30:00','2026-03-04 15:46:11'),(30,'2026021900005',5,1,4,128.00,2,1,'张三','北京市北京市东城区建国路88号1号楼101室','13900139001','2026-02-19 20:00:00','2026-03-04 15:46:11'),(31,'2026022000001',5,2,1,44.00,1,1,'测试用户2','北京市北京市东城区建国路99号2号楼202室','13900139002','2026-02-20 11:00:00','2026-03-04 15:46:11'),(32,'2026022000002',5,3,5,44.00,2,1,'测试用户3','北京市北京市东城区建国路100号3号楼303室','13900139003','2026-02-20 14:45:00','2026-03-04 15:46:11'),(33,'2026022000003',5,1,3,32.00,1,1,'张三','北京市北京市东城区建国路88号1号楼101室','13900139001','2026-02-20 16:00:00','2026-03-04 15:46:11'),(34,'2026022000004',5,2,2,52.00,2,1,'测试用户2','北京市北京市东城区建国路99号2号楼202室','13900139002','2026-02-20 18:15:00','2026-03-04 15:46:11'),(35,'2026022000005',5,3,4,79.00,1,1,'测试用户3','北京市北京市东城区建国路100号3号楼303室','13900139003','2026-02-20 19:45:00','2026-03-04 15:46:11'),(36,'1771865939989',5,1,5,16.00,NULL,0,'张test1','建国路88号1号楼test1室','13900139001','2026-02-24 00:59:00','2026-03-04 15:46:11'),(37,'1771905034019',5,2,2,95.00,NULL,0,'李四','test2路','13900139002','2026-02-24 11:50:34','2026-03-04 15:46:11'),(38,'1771913280353',5,1,4,89.00,NULL,0,'张test1','建国路88号1号楼test1室','13900139001','2026-02-24 14:08:00','2026-03-04 15:46:11'),(39,'1771919288672',6,3,3,200.00,NULL,0,'王五','test3大道test3街test3号test3户','13900139003','2026-02-24 15:48:09','2026-03-04 15:46:11'),(40,'1771920379062',5,3,3,28.00,2,1,'王五','test3大道test3街test3号test3户','13900139003','2026-02-24 16:06:19','2026-03-04 15:46:11'),(41,'1771921884365',5,3,3,218.00,1,1,'王五','test3大道test3街test3号test3户','13900139003','2026-02-24 16:31:24','2026-03-04 15:46:11'),(42,'1771922323232',5,1,3,214.00,2,1,'张test1','建国路88号1号楼test1室','13900139001','2026-02-24 16:38:43','2026-03-04 15:46:11'),(43,'1771922345266',5,3,3,25.00,2,1,'王五','test3大道test3街test3号test3户','13900139003','2026-02-24 16:39:05','2026-03-04 15:46:11'),(44,'1771922403248',5,1,3,110.00,1,1,'张test1','建国路88号1号楼test1室','13900139001','2026-02-24 16:40:03','2026-03-04 15:46:11'),(45,'1771922738872',5,1,3,133.00,2,1,'张test1','建国路88号1号楼test1室','13900139001','2026-02-24 16:45:39','2026-03-04 15:46:11'),(46,'1771923561931',5,2,1,8.00,2,1,'李四','test2路','13900139002','2026-02-24 16:59:22','2026-03-04 15:46:11'),(47,'1771923620119',5,2,2,43.00,2,1,'李四','test2路','13900139002','2026-02-24 17:00:20','2026-03-04 15:46:11'),(48,'1771924061584',5,2,2,42.00,2,1,'李四','test2路','13900139002','2026-02-24 17:07:42','2026-03-04 15:46:11'),(49,'1771924173768',5,2,2,24.00,2,1,'李四','test2路','13900139002','2026-02-24 17:09:34','2026-03-04 15:46:11'),(50,'1771924201985',6,2,2,19.00,NULL,0,'李四','test2路','13900139002','2026-02-24 17:10:02','2026-03-04 15:46:11'),(51,'1771924289370',5,3,2,431.00,2,1,'王五','test3大道test3街test3号test3户','13900139003','2026-02-24 17:11:29','2026-03-04 15:46:11'),(52,'1771932517252',5,2,3,18.00,2,1,'李四','test2路','13900139002','2026-02-24 19:28:37','2026-03-04 15:46:11'),(53,'1771934337329',5,2,3,62.00,2,1,'李四','test2路','13900139002','2026-02-24 19:58:57','2026-03-04 15:46:11'),(54,'1772007260158',5,2,1,48.00,2,1,'李四','test2路','13900139002','2026-02-25 16:14:20','2026-03-04 15:46:11'),(55,'1772009788977',5,2,3,1519.00,2,1,'李四','test2路','13900139002','2026-02-25 16:56:29','2026-03-04 15:46:11'),(56,'1772027031129',5,3,1,4799.00,2,1,'王五','test3大道test3街test3号test3户','13900139003','2026-02-25 21:43:51','2026-03-04 15:46:11'),(57,'1772088712046',5,1,1,17.00,2,1,'张test1','建国路88号1号楼test1室','13900139001','2026-02-26 14:51:52','2026-03-04 15:46:11'),(58,'1772532638334',5,2,1,39.00,2,1,'李四','test2路','13900139002','2026-03-03 18:10:38','2026-03-04 15:46:11'),(59,'1772544349530',5,2,4,888.00,2,1,'李四','test2路','13900139002','2026-03-03 21:25:50','2026-03-04 15:46:11'),(60,'1772552472058',5,2,4,3483.00,2,1,'李四','test2路','13900139002','2026-03-03 23:41:12','2026-03-04 15:46:11'),(61,'1772554898551',5,3,5,22985.00,2,1,'王五','test3大道test3街test3号test3户','13900139003','2026-03-04 00:21:39','2026-03-04 15:46:11'),(62,'1772555231097',5,3,5,9999.00,1,1,'王五','test3大道test3街test3号test3户','13900139003','2026-03-04 00:27:11','2026-03-04 15:46:11'),(63,'1772556893137',5,2,2,13.90,2,1,'李四','test2路','13900139002','2026-03-04 00:54:53','2026-03-04 15:46:11'),(64,'1772606736261',5,1,3,4995.00,2,1,'张test1','建国路88号1号楼test1室','13900139001','2026-03-04 14:45:36','2026-03-04 15:46:11'),(65,'1772607538337',5,3,3,32967.00,1,1,'王五','test3大道test3街test3号test3户','13900139003','2026-03-04 14:58:58','2026-03-04 15:46:11'),(66,'1772718262212',6,2,2,9.00,NULL,0,'李四','test2路','13900139002','2026-03-05 21:44:22','2026-04-04 15:24:56'),(67,'1772729303775',5,3,2,262.80,2,1,'王五','test3大道test3街test3号test3户','13900139003','2026-03-06 00:48:24','2026-03-08 22:42:45'),(68,'1773505532976',5,1,2,197.00,2,1,'张test1','建国路88号1号楼test1室','13900139001','2026-03-15 00:25:33','2026-03-15 00:25:40'),(69,'1773506248595',5,1,2,6264.00,2,1,'张test1','建国路88号1号楼test1室','13900139001','2026-03-15 00:37:29','2026-03-15 00:37:42'),(70,'1773507048105',5,1,2,1880.00,2,1,'张test1','建国路88号1号楼test1室','13900139001','2026-03-15 00:50:48','2026-03-15 00:51:16'),(71,'1773507055457',5,1,2,45.00,2,1,'张test1','建国路88号1号楼test1室','13900139001','2026-03-15 00:50:55','2026-03-15 00:51:15'),(72,'1773507065739',5,1,2,30.00,2,1,'张test1','建国路88号1号楼test1室','13900139001','2026-03-15 00:51:06','2026-03-15 00:51:12'),(73,'1773507278980',5,3,2,50.00,2,1,'王五','test3大道test3街test3号test3户','13900139003','2026-03-15 00:54:39','2026-03-15 00:54:56'),(74,'1773734244993',5,4,2,46.00,2,1,'19012341234','19012341234的地址','19012341234','2026-03-17 15:57:25','2026-03-17 15:58:06'),(75,'1775129459004',0,3,1,8.00,NULL,0,'王五','test3大道test3街test3号test3户','13900139003','2026-04-02 19:30:59','2026-04-02 19:30:59'),(76,'1775129459337',0,3,4,326.00,NULL,0,'王五','test3大道test3街test3号test3户','13900139003','2026-04-02 19:30:59','2026-04-02 19:30:59'),(77,'1775144650357',0,4,5,10.00,NULL,0,'19012341234','19012341234的地址','19012341234','2026-04-02 23:44:10','2026-04-02 23:44:10'),(78,'1775146122738',5,2,2,33.00,2,1,'李四','test2路','13900139002','2026-04-03 00:08:43','2026-04-04 15:24:53'),(79,'1775148907781',5,3,2,21.00,2,1,'王五','test3大道test3街test3号test3户','13900139003','2026-04-03 00:55:08','2026-04-04 15:24:50'),(80,'1775148915400',6,3,2,24.00,NULL,0,'王五','test3大道test3街test3号test3户','13900139003','2026-04-03 00:55:15','2026-04-04 15:24:59'),(81,'1775287836908',5,1,2,298.00,2,1,'张test1','建国路88号1号楼test1室','13900139001','2026-04-04 15:30:37','2026-04-04 15:31:09'),(82,'1775287882127',2,1,2,12.00,2,1,'张test1','建国路88号1号楼test1室','13900139001','2026-04-04 15:31:22','2026-04-04 15:31:24'),(83,'1775288000437',0,1,2,27.00,NULL,0,'张test1','建国路88号1号楼test1室','13900139001','2026-04-04 15:33:20','2026-04-04 15:33:20');
/*!40000 ALTER TABLE `orders` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `shopping_cart`
--

DROP TABLE IF EXISTS `shopping_cart`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `shopping_cart` (
  `id` bigint NOT NULL AUTO_INCREMENT COMMENT '主键',
  `name` varchar(50) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT NULL COMMENT '名称',
  `image` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT NULL COMMENT '图片',
  `user_id` bigint NOT NULL COMMENT '用户ID',
  `store_id` bigint DEFAULT NULL,
  `dish_id` bigint DEFAULT NULL COMMENT '菜品ID',
  `number` int NOT NULL COMMENT '数量',
  `amount` decimal(10,2) NOT NULL COMMENT '金额',
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_shopping_cart_user_dish` (`user_id`,`dish_id`,`store_id`),
  KEY `idx_user_id` (`user_id`),
  KEY `idx_dish_id` (`dish_id`),
  KEY `idx_store_id` (`store_id`),
  CONSTRAINT `fk_shopping_cart_dish` FOREIGN KEY (`dish_id`) REFERENCES `dish` (`id`) ON DELETE SET NULL ON UPDATE CASCADE,
  CONSTRAINT `fk_shopping_cart_user` FOREIGN KEY (`user_id`) REFERENCES `user` (`id`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=473 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='购物车表';
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `shopping_cart`
--

LOCK TABLES `shopping_cart` WRITE;
/*!40000 ALTER TABLE `shopping_cart` DISABLE KEYS */;
INSERT INTO `shopping_cart` VALUES (454,'双层吉士堡','https://example.com/ht/greentea3.jpg',4,2,663,1,12.00),(455,'可颂','/common/download?name=/common/download?name=/common/download?name=https://example.com/sb/croissant1.jpg',4,3,21,1,9.90),(458,'可乐','https://example.com/kfc/coke1.jpg',3,1,7,1,9.00);
/*!40000 ALTER TABLE `shopping_cart` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `store`
--

DROP TABLE IF EXISTS `store`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `store` (
  `id` bigint NOT NULL AUTO_INCREMENT COMMENT '主键',
  `name` varchar(100) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL COMMENT '店铺名称',
  `address` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT NULL COMMENT '店铺地址',
  `phone` varchar(20) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT NULL COMMENT '联系电话',
  `image` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT NULL COMMENT '店铺图片',
  `status` tinyint DEFAULT '1' COMMENT '营业状态（0-打烊，1-营业中）',
  `create_time` datetime DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `update_time` datetime DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  PRIMARY KEY (`id`),
  KEY `idx_status` (`status`)
) ENGINE=InnoDB AUTO_INCREMENT=8 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='店铺表';
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `store`
--

LOCK TABLES `store` WRITE;
/*!40000 ALTER TABLE `store` DISABLE KEYS */;
INSERT INTO `store` VALUES (1,'肯德基','北京市朝阳区建国路88号','400-823-8230','/common/download?name=696c0e0d-3392-4ed7-bb71-8e6e4745333d.webp',1,'2026-02-13 00:55:47','2026-04-04 15:13:06'),(2,'麦当劳17','北京市朝阳区建国路99号','400-920-0205','/common/download?name=19f6d7d3-6475-49c4-9c8a-5387fc206bac.webp',1,'2026-02-13 00:55:47','2026-04-04 15:07:13'),(3,'星巴克','北京市朝阳区建国路100号','400-820-6988','/common/download?name=efdd924c-52e7-4a66-be52-b123772492e7.webp',1,'2026-02-13 00:55:47','2026-04-04 15:26:40'),(4,'必胜客1','北京市朝阳区建国路101号','400-812-3123','/common/download?name=1cab0df0-e25e-4e70-b7ee-75cadadca76c.webp',1,'2026-02-13 00:55:47','2026-04-04 15:27:00'),(5,'喜茶16','北京市朝阳区建国路102号','400-888-8888','/common/download?name=6fd279f3-77ad-4b55-af50-b1163b968dd1.webp',1,'2026-02-13 00:55:47','2026-04-04 15:28:17'),(6,'沙县','北京建国路22号','13722223333','/common/download?name=76e13835-bda8-4632-b48a-f7061da84133.webp',1,'2026-03-05 09:46:03','2026-04-04 15:27:20'),(7,'兰州拉面','北京路3号','400-8888-8888','/common/download?name=7b89c19d-c956-4645-b241-2963eccc2399.webp',1,'2026-03-06 01:53:11','2026-04-04 15:19:50');
/*!40000 ALTER TABLE `store` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `store_balance`
--

DROP TABLE IF EXISTS `store_balance`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `store_balance` (
  `id` bigint NOT NULL AUTO_INCREMENT COMMENT '主键ID',
  `store_id` bigint NOT NULL COMMENT '店铺ID',
  `balance` decimal(10,2) NOT NULL DEFAULT '0.00' COMMENT '可提现金额',
  `total_revenue` decimal(10,2) NOT NULL DEFAULT '0.00' COMMENT '总营收',
  `withdrawn_amount` decimal(10,2) NOT NULL DEFAULT '0.00' COMMENT '已提现金额',
  `last_update_time` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '最后更新时间',
  `create_time` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_store_id` (`store_id`),
  CONSTRAINT `fk_store_balance_store` FOREIGN KEY (`store_id`) REFERENCES `store` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=7 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='店铺余额表';
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `store_balance`
--

LOCK TABLES `store_balance` WRITE;
/*!40000 ALTER TABLE `store_balance` DISABLE KEYS */;
INSERT INTO `store_balance` VALUES (1,1,39.00,4855.00,5816.00,'2026-02-25 17:09:39','2026-02-25 16:27:58'),(2,2,448.00,9140.70,10692.70,'2026-02-25 17:09:39','2026-02-25 16:27:58'),(3,3,42481.00,39481.00,0.00,'2026-02-25 17:11:18','2026-02-25 16:27:58'),(4,4,8371.00,4371.00,0.00,'2026-02-25 17:09:39','2026-02-25 16:27:58'),(5,5,0.00,32984.00,37984.00,'2026-02-25 17:09:39','2026-02-25 16:27:58'),(6,7,0.00,0.00,0.00,'2026-04-04 15:19:10','2026-04-04 15:19:10');
/*!40000 ALTER TABLE `store_balance` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `user`
--

DROP TABLE IF EXISTS `user`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `user` (
  `id` bigint NOT NULL AUTO_INCREMENT COMMENT '主键',
  `username` varchar(50) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT NULL COMMENT '用户名',
  `password` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL COMMENT '密码（BCrypt加密）',
  `phone` varchar(20) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL COMMENT '手机号',
  `status` tinyint DEFAULT '1' COMMENT '状态（0-禁用，1-正常）',
  `create_time` datetime DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `update_time` datetime DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_phone` (`phone`),
  KEY `idx_username` (`username`),
  KEY `idx_status` (`status`)
) ENGINE=InnoDB AUTO_INCREMENT=6 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='前端用户表';
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `user`
--

LOCK TABLES `user` WRITE;
/*!40000 ALTER TABLE `user` DISABLE KEYS */;
INSERT INTO `user` VALUES (1,'test1改名','$2a$10$zpa1eO0TOMZQDNarKvRkfOgSfRL5Xbz3qsRF/dmnyQfAMSAdz6bKG','13412341234',1,'2026-02-13 00:55:47','2026-03-04 02:09:50'),(2,'test2','$2a$10$mCypajnG86Xm/4/ZWDLGt.IXdu.2qo/LB457.UozU.A2Um1MNXozy','13900139002',1,'2026-02-13 00:55:47','2026-03-04 13:24:03'),(3,'test3','$2a$10$mCypajnG86Xm/4/ZWDLGt.IXdu.2qo/LB457.UozU.A2Um1MNXozy','13900139003',1,'2026-02-13 00:55:47','2026-02-19 15:40:14'),(4,'李4','$2a$10$mmefTYNqymoZLNFUV8JdheyeZiDNVL.5jpqxVcB7sI92AFBIovhai','19012341234',1,'2026-03-04 16:25:35','2026-04-02 23:46:22'),(5,NULL,'$2a$10$XF0.mQjtfolfR63cOskC.uG.STlA4np7eUFXjk73F04NdSgV7HsD2','17012345678',1,'2026-03-04 16:49:13','2026-03-04 16:49:13');
/*!40000 ALTER TABLE `user` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `withdrawal_record`
--

DROP TABLE IF EXISTS `withdrawal_record`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `withdrawal_record` (
  `id` bigint NOT NULL AUTO_INCREMENT COMMENT '主键ID',
  `store_id` bigint NOT NULL COMMENT '店铺ID',
  `amount` decimal(10,2) NOT NULL COMMENT '提现金额',
  `status` tinyint NOT NULL DEFAULT '0' COMMENT '提现状态：0-申请中，1-已通过，2-已拒绝',
  `apply_time` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '申请时间',
  `process_time` datetime DEFAULT NULL COMMENT '处理时间',
  PRIMARY KEY (`id`),
  KEY `idx_store_id` (`store_id`),
  KEY `idx_status` (`status`),
  CONSTRAINT `fk_withdrawal_store` FOREIGN KEY (`store_id`) REFERENCES `store` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=11 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='提现记录表';
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `withdrawal_record`
--

LOCK TABLES `withdrawal_record` WRITE;
/*!40000 ALTER TABLE `withdrawal_record` DISABLE KEYS */;
INSERT INTO `withdrawal_record` VALUES (1,1,5816.00,1,'2026-02-26 15:00:51','2026-02-26 15:00:51'),(8,5,37984.00,1,'2026-03-08 22:28:22','2026-03-08 22:28:22'),(9,2,2276.70,1,'2026-03-08 22:42:52','2026-03-08 22:42:52'),(10,2,8416.00,1,'2026-03-15 00:51:27','2026-03-15 00:51:27');
/*!40000 ALTER TABLE `withdrawal_record` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Dumping routines for database 'takeout_system'
--

--
-- Current Database: `vhr`
--

CREATE DATABASE /*!32312 IF NOT EXISTS*/ `vhr` /*!40100 DEFAULT CHARACTER SET utf8mb3 */ /*!80016 DEFAULT ENCRYPTION='N' */;

USE `vhr`;

--
-- Table structure for table `adjustsalary`
--

DROP TABLE IF EXISTS `adjustsalary`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `adjustsalary` (
  `id` int NOT NULL AUTO_INCREMENT,
  `eid` int DEFAULT NULL,
  `asDate` date DEFAULT NULL COMMENT '调薪日期',
  `beforeSalary` int DEFAULT NULL COMMENT '调前薪资',
  `afterSalary` int DEFAULT NULL COMMENT '调后薪资',
  `reason` varchar(255) DEFAULT NULL COMMENT '调薪原因',
  `remark` varchar(255) DEFAULT NULL COMMENT '备注',
  PRIMARY KEY (`id`),
  KEY `pid` (`eid`),
  CONSTRAINT `adjustsalary_ibfk_1` FOREIGN KEY (`eid`) REFERENCES `employee` (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb3;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `adjustsalary`
--

LOCK TABLES `adjustsalary` WRITE;
/*!40000 ALTER TABLE `adjustsalary` DISABLE KEYS */;
/*!40000 ALTER TABLE `adjustsalary` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `appraise`
--

DROP TABLE IF EXISTS `appraise`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `appraise` (
  `id` int NOT NULL AUTO_INCREMENT,
  `eid` int DEFAULT NULL,
  `appDate` date DEFAULT NULL COMMENT '考评日期',
  `appResult` varchar(32) DEFAULT NULL COMMENT '考评结果',
  `appContent` varchar(255) DEFAULT NULL COMMENT '考评内容',
  `remark` varchar(255) DEFAULT NULL COMMENT '备注',
  PRIMARY KEY (`id`),
  KEY `pid` (`eid`),
  CONSTRAINT `appraise_ibfk_1` FOREIGN KEY (`eid`) REFERENCES `employee` (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb3;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `appraise`
--

LOCK TABLES `appraise` WRITE;
/*!40000 ALTER TABLE `appraise` DISABLE KEYS */;
/*!40000 ALTER TABLE `appraise` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `department`
--

DROP TABLE IF EXISTS `department`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `department` (
  `id` int NOT NULL AUTO_INCREMENT,
  `name` varchar(32) DEFAULT NULL COMMENT '部门名称',
  `parentId` int DEFAULT NULL,
  `depPath` varchar(255) DEFAULT NULL,
  `enabled` tinyint(1) DEFAULT '1',
  `isParent` tinyint(1) DEFAULT '0',
  PRIMARY KEY (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=107 DEFAULT CHARSET=utf8mb3;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `department`
--

LOCK TABLES `department` WRITE;
/*!40000 ALTER TABLE `department` DISABLE KEYS */;
INSERT INTO `department` VALUES (1,'股东会',-1,'.1',1,1),(4,'董事会',1,'.1.4',1,1),(5,'总办',4,'.1.4.5',1,1),(8,'财务部',5,'.1.4.5.8',1,0),(78,'市场部',5,'.1.4.5.78',1,1),(81,'华北市场部',78,'.1.4.5.78.81',1,1),(82,'华南市场部',78,'.1.4.5.78.82',1,0),(85,'石家庄市场部',81,'.1.4.5.78.81.85',1,0),(86,'西北市场部',78,'.1.4.5.78.86',1,1),(87,'西安市场',86,'.1.4.5.78.86.87',1,1),(89,'莲湖区市场',87,'.1.4.5.78.86.87.89',1,0),(91,'技术部',5,'.1.4.5.91',1,0),(92,'运维部',5,'.1.4.5.92',1,1),(93,'运维1部',92,'.1.4.5.92.93',1,0),(94,'运维2部',92,'.1.4.5.92.94',1,0),(96,'bbb',1,'.1.96',1,1),(104,'111',96,'.1.96.104',1,0),(105,'',1,'.1.105',1,0),(106,'wr',1,'.1.106',1,0);
/*!40000 ALTER TABLE `department` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `employee`
--

DROP TABLE IF EXISTS `employee`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `employee` (
  `id` int NOT NULL AUTO_INCREMENT COMMENT '员工编号',
  `name` varchar(10) DEFAULT NULL COMMENT '员工姓名',
  `gender` char(4) DEFAULT NULL COMMENT '性别',
  `birthday` date DEFAULT NULL COMMENT '出生日期',
  `idCard` char(18) DEFAULT NULL COMMENT '身份证号',
  `wedlock` enum('已婚','未婚','离异') DEFAULT NULL COMMENT '婚姻状况',
  `nationId` int DEFAULT NULL COMMENT '民族',
  `nativePlace` varchar(20) DEFAULT NULL COMMENT '籍贯',
  `politicId` int DEFAULT NULL COMMENT '政治面貌',
  `email` varchar(20) DEFAULT NULL COMMENT '邮箱',
  `phone` varchar(11) DEFAULT NULL COMMENT '电话号码',
  `address` varchar(64) DEFAULT NULL COMMENT '联系地址',
  `departmentId` int DEFAULT NULL COMMENT '所属部门',
  `jobLevelId` int DEFAULT NULL COMMENT '职称ID',
  `posId` int DEFAULT NULL COMMENT '职位ID',
  `engageForm` varchar(8) DEFAULT NULL COMMENT '聘用形式',
  `tiptopDegree` enum('博士','硕士','本科','大专','高中','初中','小学','其他') DEFAULT NULL COMMENT '最高学历',
  `specialty` varchar(32) DEFAULT NULL COMMENT '所属专业',
  `school` varchar(32) DEFAULT NULL COMMENT '毕业院校',
  `beginDate` date DEFAULT NULL COMMENT '入职日期',
  `workState` enum('在职','离职') DEFAULT '在职' COMMENT '在职状态',
  `workID` char(8) DEFAULT NULL COMMENT '工号',
  `contractTerm` double DEFAULT NULL COMMENT '合同期限',
  `conversionTime` date DEFAULT NULL COMMENT '转正日期',
  `notWorkDate` date DEFAULT NULL COMMENT '离职日期',
  `beginContract` date DEFAULT NULL COMMENT '合同起始日期',
  `endContract` date DEFAULT NULL COMMENT '合同终止日期',
  `workAge` int DEFAULT NULL COMMENT '工龄',
  PRIMARY KEY (`id`),
  KEY `departmentId` (`departmentId`),
  KEY `jobId` (`jobLevelId`),
  KEY `dutyId` (`posId`),
  KEY `nationId` (`nationId`),
  KEY `politicId` (`politicId`),
  KEY `workID_key` (`workID`),
  CONSTRAINT `employee_ibfk_1` FOREIGN KEY (`departmentId`) REFERENCES `department` (`id`),
  CONSTRAINT `employee_ibfk_2` FOREIGN KEY (`jobLevelId`) REFERENCES `joblevel` (`id`),
  CONSTRAINT `employee_ibfk_3` FOREIGN KEY (`posId`) REFERENCES `position` (`id`),
  CONSTRAINT `employee_ibfk_4` FOREIGN KEY (`nationId`) REFERENCES `nation` (`id`),
  CONSTRAINT `employee_ibfk_5` FOREIGN KEY (`politicId`) REFERENCES `politicsstatus` (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=1942 DEFAULT CHARSET=utf8mb3;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `employee`
--

LOCK TABLES `employee` WRITE;
/*!40000 ALTER TABLE `employee` DISABLE KEYS */;
INSERT INTO `employee` VALUES (1,'江南一点雨','男','1990-01-01','610122199001011256','已婚',1,'陕西',13,'laowang@qq.com','18565558897','深圳市南山区',5,9,29,'劳务合同','本科','信息管理与信息系统','深圳大学','2018-01-01','在职','00000001',2,'2018-04-01',NULL,'2018-01-01','2020-01-01',NULL),(2,'陈静','女','1989-02-01','421288198902011234','已婚',1,'海南',1,'chenjing@qq.com','18795556693','海南省海口市美兰区',91,12,29,'劳动合同','高中','市场营销','武汉大学','2015-06-09','在职','00000002',3,'2015-09-10',NULL,'2015-06-09','2018-06-08',NULL),(3,'赵琳浩','男','1993-03-04','610122199303041456','未婚',1,'陕西',3,'zhao@qq.com','15698887795','陕西省西安市莲湖区',91,12,33,'劳动合同','博士','电子工程','哈尔滨理工大学','2018-01-01','在职','00000003',3.5,'2018-04-01',NULL,'2018-01-01','2021-07-14',NULL),(4,'鹿存亮','男','1990-01-03','610122199001031456','已婚',1,'陕西',3,'zhao@qq.com','15612347795','陕西省西安市莲湖区',91,12,34,'劳动合同','高中','电子工程','哈尔滨理工大学','2018-01-01','在职','00000004',3.5,'2018-04-01',NULL,'2018-01-30','2021-07-14',NULL),(5,'姚森','男','1991-02-05','610122199102058952','已婚',1,'河南',3,'yaosen@qq.com','14785559936','河南洛阳人民大道58号',92,15,34,'劳动合同','硕士','室内装修设计','西北大学','2017-01-02','在职','00000005',7,'2017-04-02',NULL,'2017-01-02','2024-01-17',NULL),(6,'云星','女','1993-01-05','610122199301054789','已婚',1,'陕西西安',1,'yunxing@qq.com','15644442252','陕西西安新城区',92,16,34,'劳务合同','硕士','通信工程','西安电子科技学校','2018-01-01','在职','00000006',5.25,'2018-04-01',NULL,'2018-01-01','2023-04-13',NULL),(7,'贾旭明','男','1993-11-11','610122199311111234','已婚',1,'广东广州',4,'jiaxuming@qq.com','15644441234','广东省广州市天河区冼村路',78,15,33,'劳务合同','初中','通信工程','西北大学','2018-01-01','在职','00000007',5.25,'2018-04-01',NULL,'2018-01-01','2023-04-13',NULL),(8,'张黎明','男','1991-02-01','610144199102014569','已婚',1,'广东',6,'zhangliming@qq.com','18979994478','广东珠海',91,15,33,'劳动合同','高中','考古','清华大学','2018-01-01','在职','00000008',7,'2018-04-01',NULL,'2018-01-01','2025-01-30',NULL),(9,'薛磊','男','1992-07-01','610144199207017895','已婚',1,'陕西西安',13,'xuelei@qq.com','15648887741','西安市雁塔区',92,14,34,'劳动合同','初中','无','华胥中学','2018-01-01','在职','00000009',6,'2018-04-01',NULL,'2018-01-01','2024-01-17',NULL),(10,'张洁','女','1990-10-09','420177199010093652','未婚',1,'海南',5,'zhangjie@qq.com','13695557742','海口市美兰区',92,16,34,'劳动合同','高中','无','海南侨中','2018-01-01','在职','00000010',1,'2018-01-31',NULL,'2018-01-01','2019-01-01',NULL),(11,'江南一点雨2','男','1990-01-01','610122199001011256','已婚',1,'陕西',13,'laowang@qq.com','18565558897','深圳市南山区',91,9,29,'劳动合同','本科','信息管理与信息系统','深圳大学','2018-01-01','在职','00000011',1,'2018-04-01',NULL,'2018-01-01','2019-01-01',NULL),(12,'陈静2','女','1989-02-01','421288198902011234','已婚',1,'海南',1,'chenjing@qq.com','18795556693','海南省海口市美兰区',82,12,30,'劳动合同','高中','市场营销','武汉大学','2015-06-09','在职','00000012',3,'2015-09-10',NULL,'2015-06-09','2018-06-08',NULL),(13,'赵琳浩2','男','1993-03-04','610122199303041456','未婚',1,'陕西',3,'zhao@qq.com','15698887795','陕西省西安市莲湖区',91,12,33,'劳动合同','博士','电子工程','哈尔滨理工大学','2018-01-01','在职','00000013',3.5,'2018-04-01',NULL,'2018-01-01','2021-07-14',NULL),(14,'鹿存亮2','男','1990-01-03','610122199001031456','已婚',1,'陕西',3,'zhao@qq.com','15612347795','陕西省西安市莲湖区',92,12,34,'劳动合同','高中','电子工程','哈尔滨理工大学','2018-01-01','在职','00000014',3.5,'2018-04-01',NULL,'2018-01-01','2021-07-14',NULL),(15,'姚森2','男','1991-02-05','610122199102058952','已婚',1,'河南',3,'yaosen@qq.com','14785559936','河南洛阳人民大道58号',92,15,34,'劳动合同','初中','室内装修设计','西北大学','2017-01-02','在职','00000015',7,'2017-04-02',NULL,'2017-01-02','2024-01-17',NULL),(16,'云星2','女','1993-01-05','610122199301054789','已婚',1,'陕西西安',1,'yunxing@qq.com','15644442252','陕西西安新城区',92,16,34,'劳务合同','硕士','通信工程','西安电子科技学校','2018-01-01','在职','00000016',5.25,'2018-04-01',NULL,'2018-01-01','2023-04-13',NULL),(17,'贾旭明2','男','1993-11-11','610122199311111234','已婚',1,'广东广州',4,'jiaxuming@qq.com','15644441234','广东省广州市天河区冼村路',78,15,33,'劳务合同','初中','通信工程','西北大学','2018-01-01','在职','00000017',5.25,'2018-04-01',NULL,'2018-01-01','2023-04-13',NULL),(18,'王一亭','男','1991-02-01','610144199102014569','已婚',1,'广东',6,'zhangliming@qq.com','18979994478','广东珠海',91,15,33,'劳动合同','高中','考古','清华大学','2018-01-01','在职','00000018',7,'2018-04-01',NULL,'2018-01-01','2025-01-30',NULL),(19,'薛磊2','男','1992-07-01','610144199207017895','已婚',1,'陕西西安',13,'xuelei@qq.com','15648887741','西安市雁塔区',92,14,34,'劳动合同','初中','无','华胥中学','2018-01-01','在职','00000019',1,'2018-04-01',NULL,'2018-01-01','2019-01-01',NULL),(20,'张洁2','女','1990-10-09','420177199010093652','未婚',1,'海南',5,'zhangjie@qq.com','13695557742','海口市美兰区',92,16,34,'劳动合同','高中','无','海南侨中','2018-01-01','在职','00000020',1,'2018-01-31',NULL,'2018-01-01','2019-01-01',NULL),(21,'江南一点雨3','男','1990-01-01','610122199001011256','已婚',1,'陕西',13,'laowang@qq.com','18565558897','深圳市南山区',8,9,29,'劳动合同','本科','信息管理与信息系统','深圳大学','2018-01-01','在职','00000021',1,'2018-04-01',NULL,'2018-01-01','2019-01-01',NULL),(22,'陈静3','女','1989-02-01','421288198902011234','已婚',1,'海南',1,'chenjing@qq.com','18795556693','海南省海口市美兰区',82,12,30,'劳动合同','高中','市场营销','武汉大学','2015-06-09','在职','00000022',3,'2015-09-10',NULL,'2015-06-09','2018-06-08',NULL),(24,'鹿存亮3','男','1990-01-03','610122199001031456','已婚',1,'陕西',3,'zhao@qq.com','15612347795','陕西省西安市莲湖区',92,12,34,'劳动合同','高中','电子工程','哈尔滨理工大学','2018-01-01','在职','00000024',3.5,'2018-04-01',NULL,'2018-01-01','2021-07-14',NULL),(25,'姚森3','男','1991-02-05','610122199102058952','已婚',1,'河南',3,'yaosen@qq.com','14785559936','河南洛阳人民大道58号',92,15,34,'劳动合同','初中','室内装修设计','西北大学','2017-01-02','在职','00000025',7,'2017-04-02',NULL,'2017-01-02','2024-01-17',NULL),(26,'云星3','女','1993-01-05','610122199301054789','已婚',1,'陕西西安',1,'yunxing@qq.com','15644442252','陕西西安新城区',92,16,34,'劳务合同','硕士','通信工程','西安电子科技学校','2018-01-01','在职','00000026',5.25,'2018-04-01',NULL,'2018-01-01','2023-04-13',NULL),(27,'贾旭明3','男','1993-11-11','610122199311111234','已婚',1,'广东广州',4,'jiaxuming@qq.com','15644441234','广东省广州市天河区冼村路',78,15,33,'劳务合同','初中','通信工程','西北大学','2018-01-01','在职','00000027',5.25,'2018-04-01',NULL,'2018-01-01','2023-04-13',NULL),(28,'张黎明3','男','1991-02-01','610144199102014569','已婚',1,'广东',6,'zhangliming@qq.com','18979994478','广东珠海',91,15,33,'劳动合同','高中','考古','清华大学','2018-01-01','在职','00000028',7,'2018-04-01',NULL,'2018-01-01','2025-01-30',NULL),(29,'薛磊3','男','1992-07-01','610144199207017895','已婚',1,'陕西西安',13,'xuelei@qq.com','15648887741','西安市雁塔区',92,14,34,'劳动合同','初中','无','华胥中学','2018-01-01','在职','00000029',6,'2018-04-01',NULL,'2018-01-01','2024-01-17',NULL),(31,'江南一点雨4','男','1990-01-01','610122199001011256','已婚',1,'陕西',13,'laowang@qq.com','18565558897','深圳市南山区',8,9,29,'劳动合同','本科','信息管理与信息系统','深圳大学','2018-01-01','在职','00000031',1,'2018-04-01',NULL,'2018-01-01','2019-01-01',NULL),(32,'陈静4','女','1989-02-01','421288198902011234','已婚',1,'海南',1,'chenjing@qq.com','18795556693','海南省海口市美兰区',82,12,30,'劳动合同','高中','市场营销','武汉大学','2015-06-09','在职','00000032',3,'2015-09-10',NULL,'2015-06-09','2018-06-08',NULL),(33,'赵琳浩4','男','1993-03-04','610122199303041456','未婚',1,'陕西',3,'zhao@qq.com','15698887795','陕西省西安市莲湖区',91,12,33,'劳动合同','博士','电子工程','哈尔滨理工大学','2018-01-01','在职','00000033',3.5,'2018-04-01',NULL,'2018-01-01','2021-07-14',NULL),(34,'鹿存亮4','男','1990-01-03','610122199001031456','已婚',1,'陕西',3,'zhao@qq.com','15612347795','陕西省西安市莲湖区',92,12,34,'劳动合同','高中','电子工程','哈尔滨理工大学','2018-01-01','在职','00000034',3.5,'2018-04-01',NULL,'2018-01-01','2021-07-14',NULL),(35,'姚森4','男','1991-02-05','610122199102058952','已婚',1,'河南',3,'yaosen@qq.com','14785559936','河南洛阳人民大道58号',92,15,34,'劳动合同','初中','室内装修设计','西北大学','2017-01-02','在职','00000035',7,'2017-04-02',NULL,'2017-01-02','2024-01-17',NULL),(36,'云星4','女','1993-01-05','610122199301054789','已婚',1,'陕西西安',1,'yunxing@qq.com','15644442252','陕西西安新城区',92,16,34,'劳务合同','硕士','通信工程','西安电子科技学校','2018-01-01','在职','00000036',5.25,'2018-04-01',NULL,'2018-01-01','2023-04-13',NULL),(37,'贾旭明4','男','1993-11-11','610122199311111234','已婚',1,'广东广州',4,'jiaxuming@qq.com','15644441234','广东省广州市天河区冼村路',78,15,33,'劳务合同','初中','通信工程','西北大学','2018-01-01','在职','00000037',5.25,'2018-04-01',NULL,'2018-01-01','2023-04-13',NULL),(38,'张黎明2','男','1991-02-01','610144199102014569','已婚',1,'广东',6,'zhangliming@qq.com','18979994478','广东珠海',91,15,33,'劳动合同','高中','考古','清华大学','2018-01-01','在职','00000038',7,'2018-04-01',NULL,'2018-01-01','2025-01-30',NULL),(39,'薛磊4','男','1992-07-01','610144199207017895','已婚',1,'陕西西安',13,'xuelei@qq.com','15648887741','西安市雁塔区',92,14,34,'劳动合同','初中','无','华胥中学','2018-01-01','在职','00000039',6,'2018-04-01',NULL,'2018-01-01','2024-01-17',NULL),(40,'张洁4','女','1990-10-09','420177199010093652','未婚',1,'海南',5,'zhangjie@qq.com','13695557742','海口市美兰区',92,16,34,'劳动合同','高中','无','海南侨中','2018-01-01','在职','00000040',1,'2018-01-31',NULL,'2018-01-01','2019-01-01',NULL),(41,'江南一点雨5','男','1990-01-01','610122199001011256','已婚',1,'陕西',13,'laowang@qq.com','18565558897','深圳市南山区',8,9,29,'劳动合同','本科','信息管理与信息系统','深圳大学','2018-01-01','在职','00000041',1,'2018-04-01',NULL,'2018-01-01','2019-01-01',NULL),(42,'陈静5','女','1989-02-01','421288198902011234','已婚',1,'海南',1,'chenjing@qq.com','18795556693','海南省海口市美兰区',82,12,30,'劳动合同','高中','市场营销','武汉大学','2015-06-09','在职','00000042',3,'2015-09-10',NULL,'2015-06-09','2018-06-08',NULL),(43,'赵琳浩5','男','1993-03-04','610122199303041456','未婚',1,'陕西',3,'zhao@qq.com','15698887795','陕西省西安市莲湖区',91,12,33,'劳动合同','博士','电子工程','哈尔滨理工大学','2018-01-01','在职','00000043',3.5,'2018-04-01',NULL,'2018-01-01','2021-07-14',NULL),(44,'鹿存亮5','男','1990-01-03','610122199001031456','已婚',1,'陕西',3,'zhao@qq.com','15612347795','陕西省西安市莲湖区',92,12,34,'劳动合同','高中','电子工程','哈尔滨理工大学','2018-01-01','在职','00000044',3.5,'2018-04-01',NULL,'2018-01-01','2021-07-14',NULL),(45,'姚森5','男','1991-02-05','610122199102058952','已婚',1,'河南',3,'yaosen@qq.com','14785559936','河南洛阳人民大道58号',92,15,34,'劳动合同','初中','室内装修设计','西北大学','2017-01-02','在职','00000045',7,'2017-04-02',NULL,'2017-01-02','2024-01-17',NULL),(46,'云星5','女','1993-01-05','610122199301054789','已婚',1,'陕西西安',1,'yunxing@qq.com','15644442252','陕西西安新城区',92,16,34,'劳务合同','硕士','通信工程','西安电子科技学校','2018-01-01','在职','00000046',5.25,'2018-04-01',NULL,'2018-01-01','2023-04-13',NULL),(47,'贾旭明5','男','1993-11-11','610122199311111234','已婚',1,'广东广州',4,'jiaxuming@qq.com','15644441234','广东省广州市天河区冼村路',78,15,33,'劳务合同','初中','通信工程','西北大学','2018-01-01','在职','00000047',5.25,'2018-04-01',NULL,'2018-01-01','2023-04-13',NULL),(48,'张黎明5','男','1991-02-01','610144199102014569','已婚',1,'广东',6,'zhangliming@qq.com','18979994478','广东珠海',91,15,33,'劳动合同','高中','考古','清华大学','2018-01-01','在职','00000048',7,'2018-04-01',NULL,'2018-01-01','2025-01-30',NULL),(49,'薛磊5','男','1992-07-01','610144199207017895','已婚',1,'陕西西安',13,'xuelei@qq.com','15648887741','西安市雁塔区',92,14,34,'劳动合同','初中','无','华胥中学','2018-01-01','在职','00000049',6,'2018-04-01',NULL,'2018-01-01','2024-01-17',NULL),(50,'张洁5','女','1990-10-09','420177199010093652','未婚',1,'海南',5,'zhangjie@qq.com','13695557742','海口市美兰区',92,16,34,'劳动合同','高中','无','海南侨中','2018-01-01','在职','00000050',1,'2018-01-31',NULL,'2018-01-01','2019-01-01',NULL),(51,'江南一点雨6','男','1990-01-01','610122199001011256','已婚',1,'陕西',13,'laowang@qq.com','18565558897','深圳市南山区',8,9,29,'劳动合同','本科','信息管理与信息系统','深圳大学','2018-01-01','在职','00000051',1,'2018-04-01',NULL,'2018-01-01','2019-01-01',NULL),(52,'陈静6','女','1989-02-01','421288198902011234','已婚',1,'海南',1,'chenjing@qq.com','18795556693','海南省海口市美兰区',82,12,30,'劳动合同','高中','市场营销','武汉大学','2015-06-09','在职','00000052',3,'2015-09-10',NULL,'2015-06-09','2018-06-08',NULL),(53,'赵琳浩6','男','1993-03-04','610122199303041456','未婚',1,'陕西',3,'zhao@qq.com','15698887795','陕西省西安市莲湖区',91,12,33,'劳动合同','博士','电子工程','哈尔滨理工大学','2018-01-01','在职','00000053',3.5,'2018-04-01',NULL,'2018-01-01','2021-07-14',NULL),(54,'鹿存亮6','男','1990-01-03','610122199001031456','已婚',1,'陕西',3,'zhao@qq.com','15612347795','陕西省西安市莲湖区',92,12,34,'劳动合同','高中','电子工程','哈尔滨理工大学','2018-01-01','在职','00000054',3.5,'2018-04-01',NULL,'2018-01-01','2021-07-14',NULL),(55,'姚森6','男','1991-02-05','610122199102058952','已婚',1,'河南',3,'yaosen@qq.com','14785559936','河南洛阳人民大道58号',92,15,34,'劳动合同','初中','室内装修设计','西北大学','2017-01-02','在职','00000055',7,'2017-04-02',NULL,'2017-01-02','2024-01-17',NULL),(56,'云星6','女','1993-01-05','610122199301054789','已婚',1,'陕西西安',1,'yunxing@qq.com','15644442252','陕西西安新城区',92,16,34,'劳务合同','硕士','通信工程','西安电子科技学校','2018-01-01','在职','00000056',5.25,'2018-04-01',NULL,'2018-01-01','2023-04-13',NULL),(1351,'江南一点雨','男','1990-01-01','610122199001011256','已婚',1,'陕西',13,'laowang@qq.com','18565558897','深圳市南山区',8,9,29,'劳动合同','本科','信息管理与信息系统','深圳大学','2018-01-01','在职','00000001',1,NULL,NULL,'2018-01-01','2019-01-01',NULL),(1352,'陈静','女','1989-02-01','421288198902011234','已婚',1,'海南',1,'chenjing@qq.com','18795556693','海南省海口市美兰区',82,12,30,'劳动合同','高中','市场营销','武汉大学','2015-06-09','在职','00000002',3,NULL,NULL,'2015-06-09','2018-06-08',NULL),(1353,'赵琳浩','男','1993-03-04','610122199303041456','未婚',1,'陕西',3,'zhao@qq.com','15698887795','陕西省西安市莲湖区',91,12,33,'劳动合同','博士','电子工程','哈尔滨理工大学','2018-01-01','在职','00000003',3.5,NULL,NULL,'2018-01-01','2021-07-14',NULL),(1354,'鹿存亮','男','1990-01-03','610122199001031456','已婚',1,'陕西',3,'zhao@qq.com','15612347795','陕西省西安市莲湖区',92,12,34,'劳动合同','高中','电子工程','哈尔滨理工大学','2018-01-01','在职','00000004',3.5,NULL,NULL,'2018-01-01','2021-07-14',NULL),(1355,'姚森','男','1991-02-05','610122199102058952','已婚',1,'河南',3,'yaosen@qq.com','14785559936','河南洛阳人民大道58号',92,15,34,'劳动合同','初中','室内装修设计','西北大学','2017-01-02','在职','00000005',7,NULL,NULL,'2017-01-02','2024-01-17',NULL),(1357,'贾旭明','男','1993-11-11','610122199311111234','已婚',1,'广东广州',4,'jiaxuming@qq.com','15644441234','广东省广州市天河区冼村路',78,15,33,'劳务合同','初中','通信工程','西北大学','2018-01-01','在职','00000007',5.25,NULL,NULL,'2018-01-01','2023-04-13',NULL),(1358,'张黎明','男','1991-02-01','610144199102014569','已婚',1,'广东',6,'zhangliming@qq.com','18979994478','广东珠海',91,15,33,'劳动合同','高中','考古','清华大学','2018-01-01','在职','00000008',7,NULL,NULL,'2018-01-01','2025-01-30',NULL),(1359,'薛磊','男','1992-07-01','610144199207017895','已婚',1,'陕西西安',13,'xuelei@qq.com','15648887741','西安市雁塔区',92,14,34,'劳动合同','初中','无','华胥中学','2018-01-01','在职','00000009',6,NULL,NULL,'2018-01-01','2024-01-17',NULL),(1360,'张洁','女','1990-10-09','420177199010093652','未婚',1,'海南',5,'zhangjie@qq.com','13695557742','海口市美兰区',92,16,34,'劳动合同','高中','无','海南侨中','2018-01-01','在职','00000010',1,NULL,NULL,'2018-01-01','2019-01-01',NULL),(1361,'江南一点雨2','男','1990-01-01','610122199001011256','已婚',1,'陕西',13,'laowang@qq.com','18565558897','深圳市南山区',8,9,29,'劳动合同','本科','信息管理与信息系统','深圳大学','2018-01-01','在职','00000011',1,NULL,NULL,'2018-01-01','2019-01-01',NULL),(1362,'陈静2','女','1989-02-01','421288198902011234','已婚',1,'海南',1,'chenjing@qq.com','18795556693','海南省海口市美兰区',82,12,30,'劳动合同','高中','市场营销','武汉大学','2015-06-09','在职','00000012',3,NULL,NULL,'2015-06-09','2018-06-08',NULL),(1363,'赵琳浩2','男','1993-03-04','610122199303041456','未婚',1,'陕西',3,'zhao@qq.com','15698887795','陕西省西安市莲湖区',91,12,33,'劳动合同','博士','电子工程','哈尔滨理工大学','2018-01-01','在职','00000013',3.5,NULL,NULL,'2018-01-01','2021-07-14',NULL),(1364,'鹿存亮2','男','1990-01-03','610122199001031456','已婚',1,'陕西',3,'zhao@qq.com','15612347795','陕西省西安市莲湖区',92,12,34,'劳动合同','高中','电子工程','哈尔滨理工大学','2018-01-01','在职','00000014',3.5,NULL,NULL,'2018-01-01','2021-07-14',NULL),(1365,'姚森2','男','1991-02-05','610122199102058952','已婚',1,'河南',3,'yaosen@qq.com','14785559936','河南洛阳人民大道58号',92,15,34,'劳动合同','初中','室内装修设计','西北大学','2017-01-02','在职','00000015',7,NULL,NULL,'2017-01-02','2024-01-17',NULL),(1366,'云星2','女','1993-01-05','610122199301054789','已婚',1,'陕西西安',1,'yunxing@qq.com','15644442252','陕西西安新城区',92,16,34,'劳务合同','硕士','通信工程','西安电子科技学校','2018-01-01','在职','00000016',5.25,NULL,NULL,'2018-01-01','2023-04-13',NULL),(1367,'贾旭明2','男','1993-11-11','610122199311111234','已婚',1,'广东广州',4,'jiaxuming@qq.com','15644441234','广东省广州市天河区冼村路',78,15,33,'劳务合同','初中','通信工程','西北大学','2018-01-01','在职','00000017',5.25,NULL,NULL,'2018-01-01','2023-04-13',NULL),(1368,'王一亭','男','1991-02-01','610144199102014569','已婚',1,'广东',6,'zhangliming@qq.com','18979994478','广东珠海',91,15,33,'劳动合同','高中','考古','清华大学','2018-01-01','在职','00000018',7,NULL,NULL,'2018-01-01','2025-01-30',NULL),(1369,'薛磊2','男','1992-07-01','610144199207017895','已婚',1,'陕西西安',13,'xuelei@qq.com','15648887741','西安市雁塔区',92,14,34,'劳动合同','初中','无','华胥中学','2018-01-01','在职','00000019',1,NULL,NULL,'2018-01-01','2019-01-01',NULL),(1370,'张洁2','女','1990-10-09','420177199010093652','未婚',1,'海南',5,'zhangjie@qq.com','13695557742','海口市美兰区',92,16,34,'劳动合同','高中','无','海南侨中','2018-01-01','在职','00000020',1,NULL,NULL,'2018-01-01','2019-01-01',NULL),(1371,'江南一点雨3','男','1990-01-01','610122199001011256','已婚',1,'陕西',13,'laowang@qq.com','18565558897','深圳市南山区',8,9,29,'劳动合同','本科','信息管理与信息系统','深圳大学','2018-01-01','在职','00000021',1,NULL,NULL,'2018-01-01','2019-01-01',NULL),(1372,'陈静3','女','1989-02-01','421288198902011234','已婚',1,'海南',1,'chenjing@qq.com','18795556693','海南省海口市美兰区',82,12,30,'劳动合同','高中','市场营销','武汉大学','2015-06-09','在职','00000022',3,NULL,NULL,'2015-06-09','2018-06-08',NULL),(1373,'鹿存亮3','男','1990-01-03','610122199001031456','已婚',1,'陕西',3,'zhao@qq.com','15612347795','陕西省西安市莲湖区',92,12,34,'劳动合同','高中','电子工程','哈尔滨理工大学','2018-01-01','在职','00000024',3.5,NULL,NULL,'2018-01-01','2021-07-14',NULL),(1374,'姚森3','男','1991-02-05','610122199102058952','已婚',1,'河南',3,'yaosen@qq.com','14785559936','河南洛阳人民大道58号',92,15,34,'劳动合同','初中','室内装修设计','西北大学','2017-01-02','在职','00000025',7,NULL,NULL,'2017-01-02','2024-01-17',NULL),(1375,'云星3','女','1993-01-05','610122199301054789','已婚',1,'陕西西安',1,'yunxing@qq.com','15644442252','陕西西安新城区',92,16,34,'劳务合同','硕士','通信工程','西安电子科技学校','2018-01-01','在职','00000026',5.25,NULL,NULL,'2018-01-01','2023-04-13',NULL),(1376,'贾旭明3','男','1993-11-11','610122199311111234','已婚',1,'广东广州',4,'jiaxuming@qq.com','15644441234','广东省广州市天河区冼村路',78,15,33,'劳务合同','初中','通信工程','西北大学','2018-01-01','在职','00000027',5.25,NULL,NULL,'2018-01-01','2023-04-13',NULL),(1377,'张黎明3','男','1991-02-01','610144199102014569','已婚',1,'广东',6,'zhangliming@qq.com','18979994478','广东珠海',91,15,33,'劳动合同','高中','考古','清华大学','2018-01-01','在职','00000028',7,NULL,NULL,'2018-01-01','2025-01-30',NULL),(1378,'薛磊3','男','1992-07-01','610144199207017895','已婚',1,'陕西西安',13,'xuelei@qq.com','15648887741','西安市雁塔区',92,14,34,'劳动合同','初中','无','华胥中学','2018-01-01','在职','00000029',6,NULL,NULL,'2018-01-01','2024-01-17',NULL),(1379,'江南一点雨4','男','1990-01-01','610122199001011256','已婚',1,'陕西',13,'laowang@qq.com','18565558897','深圳市南山区',8,9,29,'劳动合同','本科','信息管理与信息系统','深圳大学','2018-01-01','在职','00000031',1,NULL,NULL,'2018-01-01','2019-01-01',NULL),(1380,'陈静4','女','1989-02-01','421288198902011234','已婚',1,'海南',1,'chenjing@qq.com','18795556693','海南省海口市美兰区',82,12,30,'劳动合同','高中','市场营销','武汉大学','2015-06-09','在职','00000032',3,NULL,NULL,'2015-06-09','2018-06-08',NULL),(1381,'赵琳浩4','男','1993-03-04','610122199303041456','未婚',1,'陕西',3,'zhao@qq.com','15698887795','陕西省西安市莲湖区',91,12,33,'劳动合同','博士','电子工程','哈尔滨理工大学','2018-01-01','在职','00000033',3.5,NULL,NULL,'2018-01-01','2021-07-14',NULL),(1382,'鹿存亮4','男','1990-01-03','610122199001031456','已婚',1,'陕西',3,'zhao@qq.com','15612347795','陕西省西安市莲湖区',92,12,34,'劳动合同','高中','电子工程','哈尔滨理工大学','2018-01-01','在职','00000034',3.5,NULL,NULL,'2018-01-01','2021-07-14',NULL),(1383,'姚森4','男','1991-02-05','610122199102058952','已婚',1,'河南',3,'yaosen@qq.com','14785559936','河南洛阳人民大道58号',92,15,34,'劳动合同','初中','室内装修设计','西北大学','2017-01-02','在职','00000035',7,NULL,NULL,'2017-01-02','2024-01-17',NULL),(1384,'云星4','女','1993-01-05','610122199301054789','已婚',1,'陕西西安',1,'yunxing@qq.com','15644442252','陕西西安新城区',92,16,34,'劳务合同','硕士','通信工程','西安电子科技学校','2018-01-01','在职','00000036',5.25,NULL,NULL,'2018-01-01','2023-04-13',NULL),(1385,'贾旭明4','男','1993-11-11','610122199311111234','已婚',1,'广东广州',4,'jiaxuming@qq.com','15644441234','广东省广州市天河区冼村路',78,15,33,'劳务合同','初中','通信工程','西北大学','2018-01-01','在职','00000037',5.25,NULL,NULL,'2018-01-01','2023-04-13',NULL),(1411,'谢工','女','1970-01-01','618177197001011234','离异',1,'江苏',1,'584991843@qq.com','18558887788','北京',91,12,29,'劳动合同','本科','计算机软件','南华大学','2018-01-01','在职','00000038',5,'2019-01-01',NULL,'2018-01-01','2023-01-01',NULL),(1412,'林昭亮','男','1990-01-01','610122199809091234','已婚',1,'广东',13,'584991843@qq.com','16767776654','广东深圳',91,15,33,'劳动合同','大专','计算机软件','广东职业技术学院','2018-01-01','在职','00000039',5,'2018-04-01',NULL,'2018-01-01','2023-01-01',NULL),(1413,'11','男','2018-01-01','610122201801011234','已婚',1,'1',1,'584991843@qq.com','111','1',89,9,29,'劳动合同','本科','1','1','2018-01-01','在职','00000040',4,'2018-04-01',NULL,'2018-01-01','2022-01-26',NULL),(1414,'1','男','2018-01-01','610188199809091234','已婚',1,'1',1,'584991843@qq.com','1','1',89,9,29,'劳动合同','大专','1','1','2018-01-31','在职','00000041',1,'2018-01-31',NULL,'2018-01-31','2019-01-31',NULL),(1415,'1','男','2018-01-01','610122199909090000','已婚',1,'1',1,'584991843@qq.com','1','1',78,9,29,'劳动合同','大专','1','1','2018-01-31','在职','00000042',1,'2018-01-31',NULL,'2018-01-31','2019-01-31',NULL),(1416,'1','男','2018-01-01','610122199909090000','已婚',1,'1',1,'584991843@qq.com','1','1',81,9,29,'劳动合同','大专','1','1','2018-01-31','在职','00000043',0,'2018-01-31',NULL,'2018-01-31','2018-01-31',NULL),(1417,'1','男','2018-01-01','610122199909099999','已婚',1,'1',1,'584991843@qq.com','1','1',87,9,29,'劳动合同','大专','1','1','2018-01-01','在职','00000044',0,'2018-01-01',NULL,'2018-01-01','2018-01-31',NULL),(1418,'1','男','2018-01-01','610122199909099999','已婚',1,'1',1,'584991843@qq.com','1','1',78,9,29,'劳动合同','大专','1','1','2018-01-01','在职','00000045',0,'2018-01-01',NULL,'2018-01-01','2018-01-31',NULL),(1419,'林伯渠','男','2018-01-01','610122199909099999','未婚',1,'1',1,'584991843@qq.com','1','1',8,9,29,'劳动合同','大专','1','1','2018-01-31','在职','00000046',0,'2018-01-31',NULL,'2018-01-31','2018-01-31',NULL),(1420,'1','男','2018-01-01','610122199909091234','已婚',1,'1',1,'584991843@qq.com','1','1',8,9,29,'劳动合同','大专','1','1','2018-01-31','在职','00000047',0,'2018-01-31',NULL,'2018-01-31','2018-01-31',NULL),(1421,'江南一点雨','男','1990-01-01','610122199001011256','已婚',1,'陕西',13,'laowang@qq.com','18565558897','深圳市南山区',5,9,29,'劳务合同','本科','信息管理与信息系统','深圳大学','2018-01-01','在职','00000001',2,NULL,NULL,'2018-01-01','2020-01-01',NULL),(1422,'陈静','女','1989-02-01','421288198902011234','已婚',1,'海南',1,'chenjing@qq.com','18795556693','海南省海口市美兰区',8,12,30,'劳动合同','高中','市场营销','武汉大学','2015-06-09','在职','00000002',3,NULL,NULL,'2015-06-09','2018-06-08',NULL),(1423,'赵琳浩','男','1993-03-04','610122199303041456','未婚',1,'陕西',3,'zhao@qq.com','15698887795','陕西省西安市莲湖区',91,12,33,'劳动合同','博士','电子工程','哈尔滨理工大学','2018-01-01','在职','00000003',3.5,NULL,NULL,'2018-01-01','2021-07-14',NULL),(1424,'鹿存亮','男','1990-01-03','610122199001031456','已婚',1,'陕西',3,'zhao@qq.com','15612347795','陕西省西安市莲湖区',92,12,34,'劳动合同','高中','电子工程','哈尔滨理工大学','2018-01-01','在职','00000004',3.5,NULL,NULL,'2018-01-01','2021-07-14',NULL),(1425,'姚森','男','1991-02-05','610122199102058952','已婚',1,'河南',3,'yaosen@qq.com','14785559936','河南洛阳人民大道58号',92,15,34,'劳动合同','硕士','室内装修设计','西北大学','2017-01-02','在职','00000005',7,NULL,NULL,'2017-01-02','2024-01-17',NULL),(1426,'云星','女','1993-01-05','610122199301054789','已婚',1,'陕西西安',1,'yunxing@qq.com','15644442252','陕西西安新城区',92,16,34,'劳务合同','硕士','通信工程','西安电子科技学校','2018-01-01','在职','00000006',5.25,NULL,NULL,'2018-01-01','2023-04-13',NULL),(1427,'贾旭明','男','1993-11-11','610122199311111234','已婚',1,'广东广州',4,'jiaxuming@qq.com','15644441234','广东省广州市天河区冼村路',78,15,33,'劳务合同','初中','通信工程','西北大学','2018-01-01','在职','00000007',5.25,NULL,NULL,'2018-01-01','2023-04-13',NULL),(1428,'张黎明','男','1991-02-01','610144199102014569','已婚',1,'广东',6,'zhangliming@qq.com','18979994478','广东珠海',91,15,33,'劳动合同','高中','考古','清华大学','2018-01-01','在职','00000008',7,NULL,NULL,'2018-01-01','2025-01-30',NULL),(1429,'薛磊','男','1992-07-01','610144199207017895','已婚',1,'陕西西安',13,'xuelei@qq.com','15648887741','西安市雁塔区',92,14,34,'劳动合同','初中','无','华胥中学','2018-01-01','在职','00000009',6,NULL,NULL,'2018-01-01','2024-01-17',NULL),(1430,'张洁','女','1990-10-09','420177199010093652','未婚',1,'海南',5,'zhangjie@qq.com','13695557742','海口市美兰区',92,16,34,'劳动合同','高中','无','海南侨中','2018-01-01','在职','00000010',1,NULL,NULL,'2018-01-01','2019-01-01',NULL),(1431,'江南一点雨2','男','1990-01-01','610122199001011256','已婚',1,'陕西',13,'laowang@qq.com','18565558897','深圳市南山区',91,9,29,'劳动合同','本科','信息管理与信息系统','深圳大学','2018-01-01','在职','00000011',1,NULL,NULL,'2018-01-01','2019-01-01',NULL),(1432,'陈静2','女','1989-02-01','421288198902011234','已婚',1,'海南',1,'chenjing@qq.com','18795556693','海南省海口市美兰区',82,12,30,'劳动合同','高中','市场营销','武汉大学','2015-06-09','在职','00000012',3,NULL,NULL,'2015-06-09','2018-06-08',NULL),(1433,'赵琳浩2','男','1993-03-04','610122199303041456','未婚',1,'陕西',3,'zhao@qq.com','15698887795','陕西省西安市莲湖区',91,12,33,'劳动合同','博士','电子工程','哈尔滨理工大学','2018-01-01','在职','00000013',3.5,NULL,NULL,'2018-01-01','2021-07-14',NULL),(1434,'鹿存亮2','男','1990-01-03','610122199001031456','已婚',1,'陕西',3,'zhao@qq.com','15612347795','陕西省西安市莲湖区',92,12,34,'劳动合同','高中','电子工程','哈尔滨理工大学','2018-01-01','在职','00000014',3.5,NULL,NULL,'2018-01-01','2021-07-14',NULL),(1435,'姚森2','男','1991-02-05','610122199102058952','已婚',1,'河南',3,'yaosen@qq.com','14785559936','河南洛阳人民大道58号',92,15,34,'劳动合同','初中','室内装修设计','西北大学','2017-01-02','在职','00000015',7,NULL,NULL,'2017-01-02','2024-01-17',NULL),(1436,'云星2','女','1993-01-05','610122199301054789','已婚',1,'陕西西安',1,'yunxing@qq.com','15644442252','陕西西安新城区',92,16,34,'劳务合同','硕士','通信工程','西安电子科技学校','2018-01-01','在职','00000016',5.25,NULL,NULL,'2018-01-01','2023-04-13',NULL),(1437,'贾旭明2','男','1993-11-11','610122199311111234','已婚',1,'广东广州',4,'jiaxuming@qq.com','15644441234','广东省广州市天河区冼村路',78,15,33,'劳务合同','初中','通信工程','西北大学','2018-01-01','在职','00000017',5.25,NULL,NULL,'2018-01-01','2023-04-13',NULL),(1438,'王一亭','男','1991-02-01','610144199102014569','已婚',1,'广东',6,'zhangliming@qq.com','18979994478','广东珠海',91,15,33,'劳动合同','高中','考古','清华大学','2018-01-01','在职','00000018',7,NULL,NULL,'2018-01-01','2025-01-30',NULL),(1439,'薛磊2','男','1992-07-01','610144199207017895','已婚',1,'陕西西安',13,'xuelei@qq.com','15648887741','西安市雁塔区',92,14,34,'劳动合同','初中','无','华胥中学','2018-01-01','在职','00000019',1,NULL,NULL,'2018-01-01','2019-01-01',NULL),(1440,'张洁2','女','1990-10-09','420177199010093652','未婚',1,'海南',5,'zhangjie@qq.com','13695557742','海口市美兰区',92,16,34,'劳动合同','高中','无','海南侨中','2018-01-01','在职','00000020',1,NULL,NULL,'2018-01-01','2019-01-01',NULL),(1441,'江南一点雨3','男','1990-01-01','610122199001011256','已婚',1,'陕西',13,'laowang@qq.com','18565558897','深圳市南山区',8,9,29,'劳动合同','本科','信息管理与信息系统','深圳大学','2018-01-01','在职','00000021',1,NULL,NULL,'2018-01-01','2019-01-01',NULL),(1442,'陈静3','女','1989-02-01','421288198902011234','已婚',1,'海南',1,'chenjing@qq.com','18795556693','海南省海口市美兰区',82,12,30,'劳动合同','高中','市场营销','武汉大学','2015-06-09','在职','00000022',3,NULL,NULL,'2015-06-09','2018-06-08',NULL),(1443,'鹿存亮3','男','1990-01-03','610122199001031456','已婚',1,'陕西',3,'zhao@qq.com','15612347795','陕西省西安市莲湖区',92,12,34,'劳动合同','高中','电子工程','哈尔滨理工大学','2018-01-01','在职','00000024',3.5,NULL,NULL,'2018-01-01','2021-07-14',NULL),(1444,'姚森3','男','1991-02-05','610122199102058952','已婚',1,'河南',3,'yaosen@qq.com','14785559936','河南洛阳人民大道58号',92,15,34,'劳动合同','初中','室内装修设计','西北大学','2017-01-02','在职','00000025',7,NULL,NULL,'2017-01-02','2024-01-17',NULL),(1445,'云星3','女','1993-01-05','610122199301054789','已婚',1,'陕西西安',1,'yunxing@qq.com','15644442252','陕西西安新城区',92,16,34,'劳务合同','硕士','通信工程','西安电子科技学校','2018-01-01','在职','00000026',5.25,NULL,NULL,'2018-01-01','2023-04-13',NULL),(1446,'贾旭明3','男','1993-11-11','610122199311111234','已婚',1,'广东广州',4,'jiaxuming@qq.com','15644441234','广东省广州市天河区冼村路',78,15,33,'劳务合同','初中','通信工程','西北大学','2018-01-01','在职','00000027',5.25,NULL,NULL,'2018-01-01','2023-04-13',NULL),(1447,'张黎明3','男','1991-02-01','610144199102014569','已婚',1,'广东',6,'zhangliming@qq.com','18979994478','广东珠海',91,15,33,'劳动合同','高中','考古','清华大学','2018-01-01','在职','00000028',7,NULL,NULL,'2018-01-01','2025-01-30',NULL),(1448,'薛磊3','男','1992-07-01','610144199207017895','已婚',1,'陕西西安',13,'xuelei@qq.com','15648887741','西安市雁塔区',92,14,34,'劳动合同','初中','无','华胥中学','2018-01-01','在职','00000029',6,NULL,NULL,'2018-01-01','2024-01-17',NULL),(1449,'江南一点雨4','男','1990-01-01','610122199001011256','已婚',1,'陕西',13,'laowang@qq.com','18565558897','深圳市南山区',8,9,29,'劳动合同','本科','信息管理与信息系统','深圳大学','2018-01-01','在职','00000031',1,NULL,NULL,'2018-01-01','2019-01-01',NULL),(1450,'陈静4','女','1989-02-01','421288198902011234','已婚',1,'海南',1,'chenjing@qq.com','18795556693','海南省海口市美兰区',82,12,30,'劳动合同','高中','市场营销','武汉大学','2015-06-09','在职','00000032',3,NULL,NULL,'2015-06-09','2018-06-08',NULL),(1451,'赵琳浩4','男','1993-03-04','610122199303041456','未婚',1,'陕西',3,'zhao@qq.com','15698887795','陕西省西安市莲湖区',91,12,33,'劳动合同','博士','电子工程','哈尔滨理工大学','2018-01-01','在职','00000033',3.5,NULL,NULL,'2018-01-01','2021-07-14',NULL),(1452,'鹿存亮4','男','1990-01-03','610122199001031456','已婚',1,'陕西',3,'zhao@qq.com','15612347795','陕西省西安市莲湖区',92,12,34,'劳动合同','高中','电子工程','哈尔滨理工大学','2018-01-01','在职','00000034',3.5,NULL,NULL,'2018-01-01','2021-07-14',NULL),(1453,'姚森4','男','1991-02-05','610122199102058952','已婚',1,'河南',3,'yaosen@qq.com','14785559936','河南洛阳人民大道58号',92,15,34,'劳动合同','初中','室内装修设计','西北大学','2017-01-02','在职','00000035',7,NULL,NULL,'2017-01-02','2024-01-17',NULL),(1454,'云星4','女','1993-01-05','610122199301054789','已婚',1,'陕西西安',1,'yunxing@qq.com','15644442252','陕西西安新城区',92,16,34,'劳务合同','硕士','通信工程','西安电子科技学校','2018-01-01','在职','00000036',5.25,NULL,NULL,'2018-01-01','2023-04-13',NULL),(1455,'贾旭明4','男','1993-11-11','610122199311111234','已婚',1,'广东广州',4,'jiaxuming@qq.com','15644441234','广东省广州市天河区冼村路',78,15,33,'劳务合同','初中','通信工程','西北大学','2018-01-01','在职','00000037',5.25,NULL,NULL,'2018-01-01','2023-04-13',NULL),(1456,'张黎明2','男','1991-02-01','610144199102014569','已婚',1,'广东',6,'zhangliming@qq.com','18979994478','广东珠海',91,15,33,'劳动合同','高中','考古','清华大学','2018-01-01','在职','00000038',7,NULL,NULL,'2018-01-01','2025-01-30',NULL),(1457,'薛磊4','男','1992-07-01','610144199207017895','已婚',1,'陕西西安',13,'xuelei@qq.com','15648887741','西安市雁塔区',92,14,34,'劳动合同','初中','无','华胥中学','2018-01-01','在职','00000039',6,NULL,NULL,'2018-01-01','2024-01-17',NULL),(1458,'张洁4','女','1990-10-09','420177199010093652','未婚',1,'海南',5,'zhangjie@qq.com','13695557742','海口市美兰区',92,16,34,'劳动合同','高中','无','海南侨中','2018-01-01','在职','00000040',1,NULL,NULL,'2018-01-01','2019-01-01',NULL),(1459,'江南一点雨5','男','1990-01-01','610122199001011256','已婚',1,'陕西',13,'laowang@qq.com','18565558897','深圳市南山区',8,9,29,'劳动合同','本科','信息管理与信息系统','深圳大学','2018-01-01','在职','00000041',1,NULL,NULL,'2018-01-01','2019-01-01',NULL),(1460,'陈静5','女','1989-02-01','421288198902011234','已婚',1,'海南',1,'chenjing@qq.com','18795556693','海南省海口市美兰区',82,12,30,'劳动合同','高中','市场营销','武汉大学','2015-06-09','在职','00000042',3,NULL,NULL,'2015-06-09','2018-06-08',NULL),(1461,'赵琳浩5','男','1993-03-04','610122199303041456','未婚',1,'陕西',3,'zhao@qq.com','15698887795','陕西省西安市莲湖区',91,12,33,'劳动合同','博士','电子工程','哈尔滨理工大学','2018-01-01','在职','00000043',3.5,NULL,NULL,'2018-01-01','2021-07-14',NULL),(1462,'鹿存亮5','男','1990-01-03','610122199001031456','已婚',1,'陕西',3,'zhao@qq.com','15612347795','陕西省西安市莲湖区',92,12,34,'劳动合同','高中','电子工程','哈尔滨理工大学','2018-01-01','在职','00000044',3.5,NULL,NULL,'2018-01-01','2021-07-14',NULL),(1463,'姚森5','男','1991-02-05','610122199102058952','已婚',1,'河南',3,'yaosen@qq.com','14785559936','河南洛阳人民大道58号',92,15,34,'劳动合同','初中','室内装修设计','西北大学','2017-01-02','在职','00000045',7,NULL,NULL,'2017-01-02','2024-01-17',NULL),(1464,'云星5','女','1993-01-05','610122199301054789','已婚',1,'陕西西安',1,'yunxing@qq.com','15644442252','陕西西安新城区',92,16,34,'劳务合同','硕士','通信工程','西安电子科技学校','2018-01-01','在职','00000046',5.25,NULL,NULL,'2018-01-01','2023-04-13',NULL),(1465,'贾旭明5','男','1993-11-11','610122199311111234','已婚',1,'广东广州',4,'jiaxuming@qq.com','15644441234','广东省广州市天河区冼村路',78,15,33,'劳务合同','初中','通信工程','西北大学','2018-01-01','在职','00000047',5.25,NULL,NULL,'2018-01-01','2023-04-13',NULL),(1466,'张黎明5','男','1991-02-01','610144199102014569','已婚',1,'广东',6,'zhangliming@qq.com','18979994478','广东珠海',91,15,33,'劳动合同','高中','考古','清华大学','2018-01-01','在职','00000048',7,NULL,NULL,'2018-01-01','2025-01-30',NULL),(1467,'薛磊5','男','1992-07-01','610144199207017895','已婚',1,'陕西西安',13,'xuelei@qq.com','15648887741','西安市雁塔区',92,14,34,'劳动合同','初中','无','华胥中学','2018-01-01','在职','00000049',6,NULL,NULL,'2018-01-01','2024-01-17',NULL),(1468,'张洁5','女','1990-10-09','420177199010093652','未婚',1,'海南',5,'zhangjie@qq.com','13695557742','海口市美兰区',92,16,34,'劳动合同','高中','无','海南侨中','2018-01-01','在职','00000050',1,NULL,NULL,'2018-01-01','2019-01-01',NULL),(1469,'江南一点雨6','男','1990-01-01','610122199001011256','已婚',1,'陕西',13,'laowang@qq.com','18565558897','深圳市南山区',8,9,29,'劳动合同','本科','信息管理与信息系统','深圳大学','2018-01-01','在职','00000051',1,NULL,NULL,'2018-01-01','2019-01-01',NULL),(1470,'陈静6','女','1989-02-01','421288198902011234','已婚',1,'海南',1,'chenjing@qq.com','18795556693','海南省海口市美兰区',82,12,30,'劳动合同','高中','市场营销','武汉大学','2015-06-09','在职','00000052',3,NULL,NULL,'2015-06-09','2018-06-08',NULL),(1471,'赵琳浩6','男','1993-03-04','610122199303041456','未婚',1,'陕西',3,'zhao@qq.com','15698887795','陕西省西安市莲湖区',91,12,33,'劳动合同','博士','电子工程','哈尔滨理工大学','2018-01-01','在职','00000053',3.5,NULL,NULL,'2018-01-01','2021-07-14',NULL),(1472,'鹿存亮6','男','1990-01-03','610122199001031456','已婚',1,'陕西',3,'zhao@qq.com','15612347795','陕西省西安市莲湖区',92,12,34,'劳动合同','高中','电子工程','哈尔滨理工大学','2018-01-01','在职','00000054',3.5,NULL,NULL,'2018-01-01','2021-07-14',NULL),(1473,'姚森6','男','1991-02-05','610122199102058952','已婚',1,'河南',3,'yaosen@qq.com','14785559936','河南洛阳人民大道58号',92,15,34,'劳动合同','初中','室内装修设计','西北大学','2017-01-02','在职','00000055',7,NULL,NULL,'2017-01-02','2024-01-17',NULL),(1474,'云星6','女','1993-01-05','610122199301054789','已婚',1,'陕西西安',1,'yunxing@qq.com','15644442252','陕西西安新城区',92,16,34,'劳务合同','硕士','通信工程','西安电子科技学校','2018-01-01','在职','00000056',5.25,NULL,NULL,'2018-01-01','2023-04-13',NULL),(1475,'江南一点雨','男','1990-01-01','610122199001011256','已婚',1,'陕西',13,'laowang@qq.com','18565558897','深圳市南山区',8,9,29,'劳动合同','本科','信息管理与信息系统','深圳大学','2018-01-01','在职','00000001',1,NULL,NULL,'2018-01-01','2019-01-01',NULL),(1476,'陈静','女','1989-02-01','421288198902011234','已婚',1,'海南',1,'chenjing@qq.com','18795556693','海南省海口市美兰区',82,12,30,'劳动合同','高中','市场营销','武汉大学','2015-06-09','在职','00000002',3,NULL,NULL,'2015-06-09','2018-06-08',NULL),(1477,'赵琳浩','男','1993-03-04','610122199303041456','未婚',1,'陕西',3,'zhao@qq.com','15698887795','陕西省西安市莲湖区',91,12,33,'劳动合同','博士','电子工程','哈尔滨理工大学','2018-01-01','在职','00000003',3.5,NULL,NULL,'2018-01-01','2021-07-14',NULL),(1478,'鹿存亮','男','1990-01-03','610122199001031456','已婚',1,'陕西',3,'zhao@qq.com','15612347795','陕西省西安市莲湖区',92,12,34,'劳动合同','高中','电子工程','哈尔滨理工大学','2018-01-01','在职','00000004',3.5,NULL,NULL,'2018-01-01','2021-07-14',NULL),(1479,'姚森','男','1991-02-05','610122199102058952','已婚',1,'河南',3,'yaosen@qq.com','14785559936','河南洛阳人民大道58号',92,15,34,'劳动合同','初中','室内装修设计','西北大学','2017-01-02','在职','00000005',7,NULL,NULL,'2017-01-02','2024-01-17',NULL),(1480,'贾旭明','男','1993-11-11','610122199311111234','已婚',1,'广东广州',4,'jiaxuming@qq.com','15644441234','广东省广州市天河区冼村路',78,15,33,'劳务合同','初中','通信工程','西北大学','2018-01-01','在职','00000007',5.25,NULL,NULL,'2018-01-01','2023-04-13',NULL),(1481,'张黎明','男','1991-02-01','610144199102014569','已婚',1,'广东',6,'zhangliming@qq.com','18979994478','广东珠海',91,15,33,'劳动合同','高中','考古','清华大学','2018-01-01','在职','00000008',7,NULL,NULL,'2018-01-01','2025-01-30',NULL),(1482,'薛磊','男','1992-07-01','610144199207017895','已婚',1,'陕西西安',13,'xuelei@qq.com','15648887741','西安市雁塔区',92,14,34,'劳动合同','初中','无','华胥中学','2018-01-01','在职','00000009',6,NULL,NULL,'2018-01-01','2024-01-17',NULL),(1483,'张洁','女','1990-10-09','420177199010093652','未婚',1,'海南',5,'zhangjie@qq.com','13695557742','海口市美兰区',92,16,34,'劳动合同','高中','无','海南侨中','2018-01-01','在职','00000010',1,NULL,NULL,'2018-01-01','2019-01-01',NULL),(1484,'江南一点雨2','男','1990-01-01','610122199001011256','已婚',1,'陕西',13,'laowang@qq.com','18565558897','深圳市南山区',8,9,29,'劳动合同','本科','信息管理与信息系统','深圳大学','2018-01-01','在职','00000011',1,NULL,NULL,'2018-01-01','2019-01-01',NULL),(1485,'陈静2','女','1989-02-01','421288198902011234','已婚',1,'海南',1,'chenjing@qq.com','18795556693','海南省海口市美兰区',82,12,30,'劳动合同','高中','市场营销','武汉大学','2015-06-09','在职','00000012',3,NULL,NULL,'2015-06-09','2018-06-08',NULL),(1486,'赵琳浩2','男','1993-03-04','610122199303041456','未婚',1,'陕西',3,'zhao@qq.com','15698887795','陕西省西安市莲湖区',91,12,33,'劳动合同','博士','电子工程','哈尔滨理工大学','2018-01-01','在职','00000013',3.5,NULL,NULL,'2018-01-01','2021-07-14',NULL),(1487,'鹿存亮2','男','1990-01-03','610122199001031456','已婚',1,'陕西',3,'zhao@qq.com','15612347795','陕西省西安市莲湖区',92,12,34,'劳动合同','高中','电子工程','哈尔滨理工大学','2018-01-01','在职','00000014',3.5,NULL,NULL,'2018-01-01','2021-07-14',NULL),(1488,'姚森2','男','1991-02-05','610122199102058952','已婚',1,'河南',3,'yaosen@qq.com','14785559936','河南洛阳人民大道58号',92,15,34,'劳动合同','初中','室内装修设计','西北大学','2017-01-02','在职','00000015',7,NULL,NULL,'2017-01-02','2024-01-17',NULL),(1489,'云星2','女','1993-01-05','610122199301054789','已婚',1,'陕西西安',1,'yunxing@qq.com','15644442252','陕西西安新城区',92,16,34,'劳务合同','硕士','通信工程','西安电子科技学校','2018-01-01','在职','00000016',5.25,NULL,NULL,'2018-01-01','2023-04-13',NULL),(1490,'贾旭明2','男','1993-11-11','610122199311111234','已婚',1,'广东广州',4,'jiaxuming@qq.com','15644441234','广东省广州市天河区冼村路',78,15,33,'劳务合同','初中','通信工程','西北大学','2018-01-01','在职','00000017',5.25,NULL,NULL,'2018-01-01','2023-04-13',NULL),(1491,'王一亭','男','1991-02-01','610144199102014569','已婚',1,'广东',6,'zhangliming@qq.com','18979994478','广东珠海',91,15,33,'劳动合同','高中','考古','清华大学','2018-01-01','在职','00000018',7,NULL,NULL,'2018-01-01','2025-01-30',NULL),(1492,'薛磊2','男','1992-07-01','610144199207017895','已婚',1,'陕西西安',13,'xuelei@qq.com','15648887741','西安市雁塔区',92,14,34,'劳动合同','初中','无','华胥中学','2018-01-01','在职','00000019',1,NULL,NULL,'2018-01-01','2019-01-01',NULL),(1493,'张洁2','女','1990-10-09','420177199010093652','未婚',1,'海南',5,'zhangjie@qq.com','13695557742','海口市美兰区',92,16,34,'劳动合同','高中','无','海南侨中','2018-01-01','在职','00000020',1,NULL,NULL,'2018-01-01','2019-01-01',NULL),(1494,'江南一点雨3','男','1990-01-01','610122199001011256','已婚',1,'陕西',13,'laowang@qq.com','18565558897','深圳市南山区',8,9,29,'劳动合同','本科','信息管理与信息系统','深圳大学','2018-01-01','在职','00000021',1,NULL,NULL,'2018-01-01','2019-01-01',NULL),(1495,'陈静3','女','1989-02-01','421288198902011234','已婚',1,'海南',1,'chenjing@qq.com','18795556693','海南省海口市美兰区',82,12,30,'劳动合同','高中','市场营销','武汉大学','2015-06-09','在职','00000022',3,NULL,NULL,'2015-06-09','2018-06-08',NULL),(1496,'鹿存亮3','男','1990-01-03','610122199001031456','已婚',1,'陕西',3,'zhao@qq.com','15612347795','陕西省西安市莲湖区',92,12,34,'劳动合同','高中','电子工程','哈尔滨理工大学','2018-01-01','在职','00000024',3.5,NULL,NULL,'2018-01-01','2021-07-14',NULL),(1497,'姚森3','男','1991-02-05','610122199102058952','已婚',1,'河南',3,'yaosen@qq.com','14785559936','河南洛阳人民大道58号',92,15,34,'劳动合同','初中','室内装修设计','西北大学','2017-01-02','在职','00000025',7,NULL,NULL,'2017-01-02','2024-01-17',NULL),(1498,'云星3','女','1993-01-05','610122199301054789','已婚',1,'陕西西安',1,'yunxing@qq.com','15644442252','陕西西安新城区',92,16,34,'劳务合同','硕士','通信工程','西安电子科技学校','2018-01-01','在职','00000026',5.25,NULL,NULL,'2018-01-01','2023-04-13',NULL),(1499,'贾旭明3','男','1993-11-11','610122199311111234','已婚',1,'广东广州',4,'jiaxuming@qq.com','15644441234','广东省广州市天河区冼村路',78,15,33,'劳务合同','初中','通信工程','西北大学','2018-01-01','在职','00000027',5.25,NULL,NULL,'2018-01-01','2023-04-13',NULL),(1500,'张黎明3','男','1991-02-01','610144199102014569','已婚',1,'广东',6,'zhangliming@qq.com','18979994478','广东珠海',91,15,33,'劳动合同','高中','考古','清华大学','2018-01-01','在职','00000028',7,NULL,NULL,'2018-01-01','2025-01-30',NULL),(1501,'薛磊3','男','1992-07-01','610144199207017895','已婚',1,'陕西西安',13,'xuelei@qq.com','15648887741','西安市雁塔区',92,14,34,'劳动合同','初中','无','华胥中学','2018-01-01','在职','00000029',6,NULL,NULL,'2018-01-01','2024-01-17',NULL),(1502,'江南一点雨4','男','1990-01-01','610122199001011256','已婚',1,'陕西',13,'laowang@qq.com','18565558897','深圳市南山区',8,9,29,'劳动合同','本科','信息管理与信息系统','深圳大学','2018-01-01','在职','00000031',1,NULL,NULL,'2018-01-01','2019-01-01',NULL),(1503,'陈静4','女','1989-02-01','421288198902011234','已婚',1,'海南',1,'chenjing@qq.com','18795556693','海南省海口市美兰区',82,12,30,'劳动合同','高中','市场营销','武汉大学','2015-06-09','在职','00000032',3,NULL,NULL,'2015-06-09','2018-06-08',NULL),(1504,'赵琳浩4','男','1993-03-04','610122199303041456','未婚',1,'陕西',3,'zhao@qq.com','15698887795','陕西省西安市莲湖区',91,12,33,'劳动合同','博士','电子工程','哈尔滨理工大学','2018-01-01','在职','00000033',3.5,NULL,NULL,'2018-01-01','2021-07-14',NULL),(1505,'鹿存亮4','男','1990-01-03','610122199001031456','已婚',1,'陕西',3,'zhao@qq.com','15612347795','陕西省西安市莲湖区',92,12,34,'劳动合同','高中','电子工程','哈尔滨理工大学','2018-01-01','在职','00000034',3.5,NULL,NULL,'2018-01-01','2021-07-14',NULL),(1506,'姚森4','男','1991-02-05','610122199102058952','已婚',1,'河南',3,'yaosen@qq.com','14785559936','河南洛阳人民大道58号',92,15,34,'劳动合同','初中','室内装修设计','西北大学','2017-01-02','在职','00000035',7,NULL,NULL,'2017-01-02','2024-01-17',NULL),(1507,'云星4','女','1993-01-05','610122199301054789','已婚',1,'陕西西安',1,'yunxing@qq.com','15644442252','陕西西安新城区',92,16,34,'劳务合同','硕士','通信工程','西安电子科技学校','2018-01-01','在职','00000036',5.25,NULL,NULL,'2018-01-01','2023-04-13',NULL),(1508,'贾旭明4','男','1993-11-11','610122199311111234','已婚',1,'广东广州',4,'jiaxuming@qq.com','15644441234','广东省广州市天河区冼村路',78,15,33,'劳务合同','初中','通信工程','西北大学','2018-01-01','在职','00000037',5.25,NULL,NULL,'2018-01-01','2023-04-13',NULL),(1509,'谢工','女','1970-01-01','618177197001011234','离异',1,'江苏',1,'584991843@qq.com','18558887788','北京',91,12,29,'劳动合同','本科','计算机软件','南华大学','2018-01-01','在职','00000038',5,NULL,NULL,'2018-01-01','2023-01-01',NULL),(1510,'林昭亮','男','1990-01-01','610122199809091234','已婚',1,'广东',13,'584991843@qq.com','16767776654','广东深圳',91,15,33,'劳动合同','大专','计算机软件','广东职业技术学院','2018-01-01','在职','00000039',5,NULL,NULL,'2018-01-01','2023-01-01',NULL),(1511,'11','男','2018-01-01','610122201801011234','已婚',1,'1',1,'584991843@qq.com','111','1',89,9,29,'劳动合同','本科','1','1','2018-01-01','在职','00000040',4,NULL,NULL,'2018-01-01','2022-01-26',NULL),(1512,'1','男','2018-01-01','610188199809091234','已婚',1,'1',1,'584991843@qq.com','1','1',89,9,29,'劳动合同','大专','1','1','2018-01-31','在职','00000041',1,NULL,NULL,'2018-01-31','2019-01-31',NULL),(1513,'1','男','2018-01-01','610122199909090000','已婚',1,'1',1,'584991843@qq.com','1','1',78,9,29,'劳动合同','大专','1','1','2018-01-31','在职','00000042',1,NULL,NULL,'2018-01-31','2019-01-31',NULL),(1514,'1','男','2018-01-01','610122199909090000','已婚',1,'1',1,'584991843@qq.com','1','1',81,9,29,'劳动合同','大专','1','1','2018-01-31','在职','00000043',0,NULL,NULL,'2018-01-31','2018-01-31',NULL),(1515,'1','男','2018-01-01','610122199909099999','已婚',1,'1',1,'584991843@qq.com','1','1',87,9,29,'劳动合同','大专','1','1','2018-01-01','在职','00000044',0,NULL,NULL,'2018-01-01','2018-01-31',NULL),(1516,'1','男','2018-01-01','610122199909099999','已婚',1,'1',1,'584991843@qq.com','1','1',78,9,29,'劳动合同','大专','1','1','2018-01-01','在职','00000045',0,NULL,NULL,'2018-01-01','2018-01-31',NULL),(1517,'林伯渠','男','2018-01-01','610122199909099999','未婚',1,'1',1,'584991843@qq.com','1','1',8,9,29,'劳动合同','大专','1','1','2018-01-31','在职','00000046',0,NULL,NULL,'2018-01-31','2018-01-31',NULL),(1518,'1','男','2018-01-01','610122199909091234','已婚',1,'1',1,'584991843@qq.com','1','1',8,9,29,'劳动合同','大专','1','1','2018-01-31','在职','00000047',0,NULL,NULL,'2018-01-31','2018-01-31',NULL),(1519,'javaboy','男','1989-12-31','610122199001011256','已婚',1,'陕西',13,'laowang@qq.com','18565558897','深圳市南山区',5,9,29,'劳务合同','本科','信息管理与信息系统','深圳大学','2017-12-31','在职','00000057',2,'2018-03-31',NULL,'2017-12-31','2019-12-31',NULL),(1520,'javaboy','男','1989-12-31','610122199001011256','已婚',1,'陕西',13,'laowang@qq.com','18565558897','深圳市南山区',93,9,29,'劳务合同','本科','信息管理与信息系统','深圳大学','2019-11-05','在职','00000058',2,'2018-03-31',NULL,'2017-12-31','2019-12-31',NULL),(1521,'javaboy','男','1989-12-31','610122199001011256','已婚',1,'',13,'laowang@qq.com','18565558897','深圳市南山区',93,9,29,'劳务合同','本科','信息管理与信息系统','深圳大学','2019-11-05','在职','00000059',2,'2018-03-31',NULL,'2017-12-31','2019-12-31',NULL),(1522,'javaboy','男','1989-12-31','610122199001011256','已婚',1,'陕西',13,'laowan@123.com','18565558897','深圳市南山区',5,9,29,'劳务合同','本科','信息管理与信息系统','深圳大学','2017-12-31','在职','00000060',2,'2018-03-31',NULL,'2017-12-31','2019-12-31',NULL),(1523,'javaboy','男','1989-12-31','610122199001011256','已婚',1,'陕西',13,'laowan@123.com','18565558897','深圳市南山区',5,9,29,'劳务合同','本科','信息管理与信息系统','深圳大学','2017-12-31','在职','00000060',2,'2018-03-31',NULL,'2017-12-31','2019-12-31',NULL),(1526,'javaboy','男','1989-12-31','610122199001011256','已婚',1,'陕西',13,'laowang@qq.com','18565558897','深圳市南山区',91,9,29,'劳务合同','本科','信息管理与信息系统','深圳大学','2017-12-31','在职','00000061',2,'2018-03-31',NULL,'2017-12-31','2019-12-31',NULL),(1527,'javaboy','男','1989-12-31','610122199001011256','已婚',1,'陕西',13,'laowang@qq.com','18565558897','深圳市南山区',91,9,29,'劳务合同','本科','信息管理与信息系统','深圳大学','2017-12-31','在职','00000062',6.17,'2018-03-31',NULL,'2017-12-31','2024-02-29',NULL),(1528,'javaboy666','男','2019-11-10','610122199911111111','已婚',1,'广东',13,'123@qq.com','12345678901','广东深圳',78,9,29,'劳动合同','本科','信管','深圳大学','2019-11-10','在职','00000063',3.25,'2020-02-10',NULL,'2019-11-10','2023-02-22',NULL),(1529,'javaboy666','男','2019-11-10','610122199911111111','已婚',1,'广东',13,'123@qq.com','12345678901','广东深圳',78,9,29,'劳动合同','本科','信管','深圳大学','2019-11-10','在职','00000063',3.25,'2020-02-10',NULL,'2019-11-10','2023-02-22',NULL),(1530,'江南一点雨','男','1990-01-01','610122199001011256','已婚',1,'陕西',13,'laowang@qq.com','18565558897','深圳市南山区',5,9,29,'劳务合同','本科','信息管理与信息系统','深圳大学','2018-01-01','在职','00000001',2,'2018-04-01',NULL,'2018-01-01','2020-01-01',NULL),(1531,'陈静','女','1989-02-01','421288198902011234','已婚',1,'海南',1,'chenjing@qq.com','18795556693','海南省海口市美兰区',91,12,29,'劳动合同','高中','市场营销','武汉大学','2015-06-09','在职','00000002',3,'2015-09-10',NULL,'2015-06-09','2018-06-08',NULL),(1532,'赵琳浩','男','1993-03-04','610122199303041456','未婚',1,'陕西',3,'zhao@qq.com','15698887795','陕西省西安市莲湖区',91,12,33,'劳动合同','博士','电子工程','哈尔滨理工大学','2018-01-01','在职','00000003',3.5,'2018-04-01',NULL,'2018-01-01','2021-07-14',NULL),(1533,'鹿存亮','男','1990-01-03','610122199001031456','已婚',1,'陕西',3,'zhao@qq.com','15612347795','陕西省西安市莲湖区',92,12,34,'劳动合同','高中','电子工程','哈尔滨理工大学','2018-01-01','在职','00000004',3.5,'2018-04-01',NULL,'2018-01-01','2021-07-14',NULL),(1534,'姚森','男','1991-02-05','610122199102058952','已婚',1,'河南',3,'yaosen@qq.com','14785559936','河南洛阳人民大道58号',92,15,34,'劳动合同','硕士','室内装修设计','西北大学','2017-01-02','在职','00000005',7,'2017-04-02',NULL,'2017-01-02','2024-01-17',NULL),(1535,'云星','女','1993-01-05','610122199301054789','已婚',1,'陕西西安',1,'yunxing@qq.com','15644442252','陕西西安新城区',92,16,34,'劳务合同','硕士','通信工程','西安电子科技学校','2018-01-01','在职','00000006',5.25,'2018-04-01',NULL,'2018-01-01','2023-04-13',NULL),(1536,'贾旭明','男','1993-11-11','610122199311111234','已婚',1,'广东广州',4,'jiaxuming@qq.com','15644441234','广东省广州市天河区冼村路',78,15,33,'劳务合同','初中','通信工程','西北大学','2018-01-01','在职','00000007',5.25,'2018-04-01',NULL,'2018-01-01','2023-04-13',NULL),(1537,'张黎明','男','1991-02-01','610144199102014569','已婚',1,'广东',6,'zhangliming@qq.com','18979994478','广东珠海',91,15,33,'劳动合同','高中','考古','清华大学','2018-01-01','在职','00000008',7,'2018-04-01',NULL,'2018-01-01','2025-01-30',NULL),(1538,'薛磊','男','1992-07-01','610144199207017895','已婚',1,'陕西西安',13,'xuelei@qq.com','15648887741','西安市雁塔区',92,14,34,'劳动合同','初中','无','华胥中学','2018-01-01','在职','00000009',6,'2018-04-01',NULL,'2018-01-01','2024-01-17',NULL),(1539,'张洁','女','1990-10-09','420177199010093652','未婚',1,'海南',5,'zhangjie@qq.com','13695557742','海口市美兰区',92,16,34,'劳动合同','高中','无','海南侨中','2018-01-01','在职','00000010',1,'2018-01-31',NULL,'2018-01-01','2019-01-01',NULL),(1540,'江南一点雨2','男','1990-01-01','610122199001011256','已婚',1,'陕西',13,'laowang@qq.com','18565558897','深圳市南山区',91,9,29,'劳动合同','本科','信息管理与信息系统','深圳大学','2018-01-01','在职','00000011',1,'2018-04-01',NULL,'2018-01-01','2019-01-01',NULL),(1541,'陈静2','女','1989-02-01','421288198902011234','已婚',1,'海南',1,'chenjing@qq.com','18795556693','海南省海口市美兰区',82,12,30,'劳动合同','高中','市场营销','武汉大学','2015-06-09','在职','00000012',3,'2015-09-10',NULL,'2015-06-09','2018-06-08',NULL),(1542,'赵琳浩2','男','1993-03-04','610122199303041456','未婚',1,'陕西',3,'zhao@qq.com','15698887795','陕西省西安市莲湖区',91,12,33,'劳动合同','博士','电子工程','哈尔滨理工大学','2018-01-01','在职','00000013',3.5,'2018-04-01',NULL,'2018-01-01','2021-07-14',NULL),(1543,'鹿存亮2','男','1990-01-03','610122199001031456','已婚',1,'陕西',3,'zhao@qq.com','15612347795','陕西省西安市莲湖区',92,12,34,'劳动合同','高中','电子工程','哈尔滨理工大学','2018-01-01','在职','00000014',3.5,'2018-04-01',NULL,'2018-01-01','2021-07-14',NULL),(1544,'姚森2','男','1991-02-05','610122199102058952','已婚',1,'河南',3,'yaosen@qq.com','14785559936','河南洛阳人民大道58号',92,15,34,'劳动合同','初中','室内装修设计','西北大学','2017-01-02','在职','00000015',7,'2017-04-02',NULL,'2017-01-02','2024-01-17',NULL),(1545,'云星2','女','1993-01-05','610122199301054789','已婚',1,'陕西西安',1,'yunxing@qq.com','15644442252','陕西西安新城区',92,16,34,'劳务合同','硕士','通信工程','西安电子科技学校','2018-01-01','在职','00000016',5.25,'2018-04-01',NULL,'2018-01-01','2023-04-13',NULL),(1546,'贾旭明2','男','1993-11-11','610122199311111234','已婚',1,'广东广州',4,'jiaxuming@qq.com','15644441234','广东省广州市天河区冼村路',78,15,33,'劳务合同','初中','通信工程','西北大学','2018-01-01','在职','00000017',5.25,'2018-04-01',NULL,'2018-01-01','2023-04-13',NULL),(1547,'王一亭','男','1991-02-01','610144199102014569','已婚',1,'广东',6,'zhangliming@qq.com','18979994478','广东珠海',91,15,33,'劳动合同','高中','考古','清华大学','2018-01-01','在职','00000018',7,'2018-04-01',NULL,'2018-01-01','2025-01-30',NULL),(1548,'薛磊2','男','1992-07-01','610144199207017895','已婚',1,'陕西西安',13,'xuelei@qq.com','15648887741','西安市雁塔区',92,14,34,'劳动合同','初中','无','华胥中学','2018-01-01','在职','00000019',1,'2018-04-01',NULL,'2018-01-01','2019-01-01',NULL),(1549,'张洁2','女','1990-10-09','420177199010093652','未婚',1,'海南',5,'zhangjie@qq.com','13695557742','海口市美兰区',92,16,34,'劳动合同','高中','无','海南侨中','2018-01-01','在职','00000020',1,'2018-01-31',NULL,'2018-01-01','2019-01-01',NULL),(1550,'江南一点雨3','男','1990-01-01','610122199001011256','已婚',1,'陕西',13,'laowang@qq.com','18565558897','深圳市南山区',8,9,29,'劳动合同','本科','信息管理与信息系统','深圳大学','2018-01-01','在职','00000021',1,'2018-04-01',NULL,'2018-01-01','2019-01-01',NULL),(1551,'陈静3','女','1989-02-01','421288198902011234','已婚',1,'海南',1,'chenjing@qq.com','18795556693','海南省海口市美兰区',82,12,30,'劳动合同','高中','市场营销','武汉大学','2015-06-09','在职','00000022',3,'2015-09-10',NULL,'2015-06-09','2018-06-08',NULL),(1552,'鹿存亮3','男','1990-01-03','610122199001031456','已婚',1,'陕西',3,'zhao@qq.com','15612347795','陕西省西安市莲湖区',92,12,34,'劳动合同','高中','电子工程','哈尔滨理工大学','2018-01-01','在职','00000024',3.5,'2018-04-01',NULL,'2018-01-01','2021-07-14',NULL),(1553,'姚森3','男','1991-02-05','610122199102058952','已婚',1,'河南',3,'yaosen@qq.com','14785559936','河南洛阳人民大道58号',92,15,34,'劳动合同','初中','室内装修设计','西北大学','2017-01-02','在职','00000025',7,'2017-04-02',NULL,'2017-01-02','2024-01-17',NULL),(1554,'云星3','女','1993-01-05','610122199301054789','已婚',1,'陕西西安',1,'yunxing@qq.com','15644442252','陕西西安新城区',92,16,34,'劳务合同','硕士','通信工程','西安电子科技学校','2018-01-01','在职','00000026',5.25,'2018-04-01',NULL,'2018-01-01','2023-04-13',NULL),(1555,'贾旭明3','男','1993-11-11','610122199311111234','已婚',1,'广东广州',4,'jiaxuming@qq.com','15644441234','广东省广州市天河区冼村路',78,15,33,'劳务合同','初中','通信工程','西北大学','2018-01-01','在职','00000027',5.25,'2018-04-01',NULL,'2018-01-01','2023-04-13',NULL),(1556,'张黎明3','男','1991-02-01','610144199102014569','已婚',1,'广东',6,'zhangliming@qq.com','18979994478','广东珠海',91,15,33,'劳动合同','高中','考古','清华大学','2018-01-01','在职','00000028',7,'2018-04-01',NULL,'2018-01-01','2025-01-30',NULL),(1557,'薛磊3','男','1992-07-01','610144199207017895','已婚',1,'陕西西安',13,'xuelei@qq.com','15648887741','西安市雁塔区',92,14,34,'劳动合同','初中','无','华胥中学','2018-01-01','在职','00000029',6,'2018-04-01',NULL,'2018-01-01','2024-01-17',NULL),(1558,'江南一点雨4','男','1990-01-01','610122199001011256','已婚',1,'陕西',13,'laowang@qq.com','18565558897','深圳市南山区',8,9,29,'劳动合同','本科','信息管理与信息系统','深圳大学','2018-01-01','在职','00000031',1,'2018-04-01',NULL,'2018-01-01','2019-01-01',NULL),(1559,'陈静4','女','1989-02-01','421288198902011234','已婚',1,'海南',1,'chenjing@qq.com','18795556693','海南省海口市美兰区',82,12,30,'劳动合同','高中','市场营销','武汉大学','2015-06-09','在职','00000032',3,'2015-09-10',NULL,'2015-06-09','2018-06-08',NULL),(1560,'赵琳浩4','男','1993-03-04','610122199303041456','未婚',1,'陕西',3,'zhao@qq.com','15698887795','陕西省西安市莲湖区',91,12,33,'劳动合同','博士','电子工程','哈尔滨理工大学','2018-01-01','在职','00000033',3.5,'2018-04-01',NULL,'2018-01-01','2021-07-14',NULL),(1561,'鹿存亮4','男','1990-01-03','610122199001031456','已婚',1,'陕西',3,'zhao@qq.com','15612347795','陕西省西安市莲湖区',92,12,34,'劳动合同','高中','电子工程','哈尔滨理工大学','2018-01-01','在职','00000034',3.5,'2018-04-01',NULL,'2018-01-01','2021-07-14',NULL),(1562,'姚森4','男','1991-02-05','610122199102058952','已婚',1,'河南',3,'yaosen@qq.com','14785559936','河南洛阳人民大道58号',92,15,34,'劳动合同','初中','室内装修设计','西北大学','2017-01-02','在职','00000035',7,'2017-04-02',NULL,'2017-01-02','2024-01-17',NULL),(1563,'云星4','女','1993-01-05','610122199301054789','已婚',1,'陕西西安',1,'yunxing@qq.com','15644442252','陕西西安新城区',92,16,34,'劳务合同','硕士','通信工程','西安电子科技学校','2018-01-01','在职','00000036',5.25,'2018-04-01',NULL,'2018-01-01','2023-04-13',NULL),(1564,'贾旭明4','男','1993-11-11','610122199311111234','已婚',1,'广东广州',4,'jiaxuming@qq.com','15644441234','广东省广州市天河区冼村路',78,15,33,'劳务合同','初中','通信工程','西北大学','2018-01-01','在职','00000037',5.25,'2018-04-01',NULL,'2018-01-01','2023-04-13',NULL),(1565,'张黎明2','男','1991-02-01','610144199102014569','已婚',1,'广东',6,'zhangliming@qq.com','18979994478','广东珠海',91,15,33,'劳动合同','高中','考古','清华大学','2018-01-01','在职','00000038',7,'2018-04-01',NULL,'2018-01-01','2025-01-30',NULL),(1566,'薛磊4','男','1992-07-01','610144199207017895','已婚',1,'陕西西安',13,'xuelei@qq.com','15648887741','西安市雁塔区',92,14,34,'劳动合同','初中','无','华胥中学','2018-01-01','在职','00000039',6,'2018-04-01',NULL,'2018-01-01','2024-01-17',NULL),(1567,'张洁4','女','1990-10-09','420177199010093652','未婚',1,'海南',5,'zhangjie@qq.com','13695557742','海口市美兰区',92,16,34,'劳动合同','高中','无','海南侨中','2018-01-01','在职','00000040',1,'2018-01-31',NULL,'2018-01-01','2019-01-01',NULL),(1568,'江南一点雨5','男','1990-01-01','610122199001011256','已婚',1,'陕西',13,'laowang@qq.com','18565558897','深圳市南山区',8,9,29,'劳动合同','本科','信息管理与信息系统','深圳大学','2018-01-01','在职','00000041',1,'2018-04-01',NULL,'2018-01-01','2019-01-01',NULL),(1569,'陈静5','女','1989-02-01','421288198902011234','已婚',1,'海南',1,'chenjing@qq.com','18795556693','海南省海口市美兰区',82,12,30,'劳动合同','高中','市场营销','武汉大学','2015-06-09','在职','00000042',3,'2015-09-10',NULL,'2015-06-09','2018-06-08',NULL),(1570,'赵琳浩5','男','1993-03-04','610122199303041456','未婚',1,'陕西',3,'zhao@qq.com','15698887795','陕西省西安市莲湖区',91,12,33,'劳动合同','博士','电子工程','哈尔滨理工大学','2018-01-01','在职','00000043',3.5,'2018-04-01',NULL,'2018-01-01','2021-07-14',NULL),(1571,'鹿存亮5','男','1990-01-03','610122199001031456','已婚',1,'陕西',3,'zhao@qq.com','15612347795','陕西省西安市莲湖区',92,12,34,'劳动合同','高中','电子工程','哈尔滨理工大学','2018-01-01','在职','00000044',3.5,'2018-04-01',NULL,'2018-01-01','2021-07-14',NULL),(1572,'姚森5','男','1991-02-05','610122199102058952','已婚',1,'河南',3,'yaosen@qq.com','14785559936','河南洛阳人民大道58号',92,15,34,'劳动合同','初中','室内装修设计','西北大学','2017-01-02','在职','00000045',7,'2017-04-02',NULL,'2017-01-02','2024-01-17',NULL),(1573,'云星5','女','1993-01-05','610122199301054789','已婚',1,'陕西西安',1,'yunxing@qq.com','15644442252','陕西西安新城区',92,16,34,'劳务合同','硕士','通信工程','西安电子科技学校','2018-01-01','在职','00000046',5.25,'2018-04-01',NULL,'2018-01-01','2023-04-13',NULL),(1574,'贾旭明5','男','1993-11-11','610122199311111234','已婚',1,'广东广州',4,'jiaxuming@qq.com','15644441234','广东省广州市天河区冼村路',78,15,33,'劳务合同','初中','通信工程','西北大学','2018-01-01','在职','00000047',5.25,'2018-04-01',NULL,'2018-01-01','2023-04-13',NULL),(1575,'张黎明5','男','1991-02-01','610144199102014569','已婚',1,'广东',6,'zhangliming@qq.com','18979994478','广东珠海',91,15,33,'劳动合同','高中','考古','清华大学','2018-01-01','在职','00000048',7,'2018-04-01',NULL,'2018-01-01','2025-01-30',NULL),(1576,'薛磊5','男','1992-07-01','610144199207017895','已婚',1,'陕西西安',13,'xuelei@qq.com','15648887741','西安市雁塔区',92,14,34,'劳动合同','初中','无','华胥中学','2018-01-01','在职','00000049',6,'2018-04-01',NULL,'2018-01-01','2024-01-17',NULL),(1577,'张洁5','女','1990-10-09','420177199010093652','未婚',1,'海南',5,'zhangjie@qq.com','13695557742','海口市美兰区',92,16,34,'劳动合同','高中','无','海南侨中','2018-01-01','在职','00000050',1,'2018-01-31',NULL,'2018-01-01','2019-01-01',NULL),(1578,'江南一点雨6','男','1990-01-01','610122199001011256','已婚',1,'陕西',13,'laowang@qq.com','18565558897','深圳市南山区',8,9,29,'劳动合同','本科','信息管理与信息系统','深圳大学','2018-01-01','在职','00000051',1,'2018-04-01',NULL,'2018-01-01','2019-01-01',NULL),(1579,'陈静6','女','1989-02-01','421288198902011234','已婚',1,'海南',1,'chenjing@qq.com','18795556693','海南省海口市美兰区',82,12,30,'劳动合同','高中','市场营销','武汉大学','2015-06-09','在职','00000052',3,'2015-09-10',NULL,'2015-06-09','2018-06-08',NULL),(1580,'赵琳浩6','男','1993-03-04','610122199303041456','未婚',1,'陕西',3,'zhao@qq.com','15698887795','陕西省西安市莲湖区',91,12,33,'劳动合同','博士','电子工程','哈尔滨理工大学','2018-01-01','在职','00000053',3.5,'2018-04-01',NULL,'2018-01-01','2021-07-14',NULL),(1581,'鹿存亮6','男','1990-01-03','610122199001031456','已婚',1,'陕西',3,'zhao@qq.com','15612347795','陕西省西安市莲湖区',92,12,34,'劳动合同','高中','电子工程','哈尔滨理工大学','2018-01-01','在职','00000054',3.5,'2018-04-01',NULL,'2018-01-01','2021-07-14',NULL),(1582,'姚森6','男','1991-02-05','610122199102058952','已婚',1,'河南',3,'yaosen@qq.com','14785559936','河南洛阳人民大道58号',92,15,34,'劳动合同','初中','室内装修设计','西北大学','2017-01-02','在职','00000055',7,'2017-04-02',NULL,'2017-01-02','2024-01-17',NULL),(1583,'云星6','女','1993-01-05','610122199301054789','已婚',1,'陕西西安',1,'yunxing@qq.com','15644442252','陕西西安新城区',92,16,34,'劳务合同','硕士','通信工程','西安电子科技学校','2018-01-01','在职','00000056',5.25,'2018-04-01',NULL,'2018-01-01','2023-04-13',NULL),(1584,'江南一点雨','男','1990-01-01','610122199001011256','已婚',1,'陕西',13,'laowang@qq.com','18565558897','深圳市南山区',8,9,29,'劳动合同','本科','信息管理与信息系统','深圳大学','2018-01-01','在职','00000001',1,NULL,NULL,'2018-01-01','2019-01-01',NULL),(1585,'陈静','女','1989-02-01','421288198902011234','已婚',1,'海南',1,'chenjing@qq.com','18795556693','海南省海口市美兰区',82,12,30,'劳动合同','高中','市场营销','武汉大学','2015-06-09','在职','00000002',3,NULL,NULL,'2015-06-09','2018-06-08',NULL),(1586,'赵琳浩','男','1993-03-04','610122199303041456','未婚',1,'陕西',3,'zhao@qq.com','15698887795','陕西省西安市莲湖区',91,12,33,'劳动合同','博士','电子工程','哈尔滨理工大学','2018-01-01','在职','00000003',3.5,NULL,NULL,'2018-01-01','2021-07-14',NULL),(1587,'鹿存亮','男','1990-01-03','610122199001031456','已婚',1,'陕西',3,'zhao@qq.com','15612347795','陕西省西安市莲湖区',92,12,34,'劳动合同','高中','电子工程','哈尔滨理工大学','2018-01-01','在职','00000004',3.5,NULL,NULL,'2018-01-01','2021-07-14',NULL),(1588,'姚森','男','1991-02-05','610122199102058952','已婚',1,'河南',3,'yaosen@qq.com','14785559936','河南洛阳人民大道58号',92,15,34,'劳动合同','初中','室内装修设计','西北大学','2017-01-02','在职','00000005',7,NULL,NULL,'2017-01-02','2024-01-17',NULL),(1589,'贾旭明','男','1993-11-11','610122199311111234','已婚',1,'广东广州',4,'jiaxuming@qq.com','15644441234','广东省广州市天河区冼村路',78,15,33,'劳务合同','初中','通信工程','西北大学','2018-01-01','在职','00000007',5.25,NULL,NULL,'2018-01-01','2023-04-13',NULL),(1590,'张黎明','男','1991-02-01','610144199102014569','已婚',1,'广东',6,'zhangliming@qq.com','18979994478','广东珠海',91,15,33,'劳动合同','高中','考古','清华大学','2018-01-01','在职','00000008',7,NULL,NULL,'2018-01-01','2025-01-30',NULL),(1591,'薛磊','男','1992-07-01','610144199207017895','已婚',1,'陕西西安',13,'xuelei@qq.com','15648887741','西安市雁塔区',92,14,34,'劳动合同','初中','无','华胥中学','2018-01-01','在职','00000009',6,NULL,NULL,'2018-01-01','2024-01-17',NULL),(1592,'张洁','女','1990-10-09','420177199010093652','未婚',1,'海南',5,'zhangjie@qq.com','13695557742','海口市美兰区',92,16,34,'劳动合同','高中','无','海南侨中','2018-01-01','在职','00000010',1,NULL,NULL,'2018-01-01','2019-01-01',NULL),(1593,'江南一点雨2','男','1990-01-01','610122199001011256','已婚',1,'陕西',13,'laowang@qq.com','18565558897','深圳市南山区',8,9,29,'劳动合同','本科','信息管理与信息系统','深圳大学','2018-01-01','在职','00000011',1,NULL,NULL,'2018-01-01','2019-01-01',NULL),(1594,'陈静2','女','1989-02-01','421288198902011234','已婚',1,'海南',1,'chenjing@qq.com','18795556693','海南省海口市美兰区',82,12,30,'劳动合同','高中','市场营销','武汉大学','2015-06-09','在职','00000012',3,NULL,NULL,'2015-06-09','2018-06-08',NULL),(1595,'赵琳浩2','男','1993-03-04','610122199303041456','未婚',1,'陕西',3,'zhao@qq.com','15698887795','陕西省西安市莲湖区',91,12,33,'劳动合同','博士','电子工程','哈尔滨理工大学','2018-01-01','在职','00000013',3.5,NULL,NULL,'2018-01-01','2021-07-14',NULL),(1596,'鹿存亮2','男','1990-01-03','610122199001031456','已婚',1,'陕西',3,'zhao@qq.com','15612347795','陕西省西安市莲湖区',92,12,34,'劳动合同','高中','电子工程','哈尔滨理工大学','2018-01-01','在职','00000014',3.5,NULL,NULL,'2018-01-01','2021-07-14',NULL),(1597,'姚森2','男','1991-02-05','610122199102058952','已婚',1,'河南',3,'yaosen@qq.com','14785559936','河南洛阳人民大道58号',92,15,34,'劳动合同','初中','室内装修设计','西北大学','2017-01-02','在职','00000015',7,NULL,NULL,'2017-01-02','2024-01-17',NULL),(1598,'云星2','女','1993-01-05','610122199301054789','已婚',1,'陕西西安',1,'yunxing@qq.com','15644442252','陕西西安新城区',92,16,34,'劳务合同','硕士','通信工程','西安电子科技学校','2018-01-01','在职','00000016',5.25,NULL,NULL,'2018-01-01','2023-04-13',NULL),(1599,'贾旭明2','男','1993-11-11','610122199311111234','已婚',1,'广东广州',4,'jiaxuming@qq.com','15644441234','广东省广州市天河区冼村路',78,15,33,'劳务合同','初中','通信工程','西北大学','2018-01-01','在职','00000017',5.25,NULL,NULL,'2018-01-01','2023-04-13',NULL),(1600,'王一亭','男','1991-02-01','610144199102014569','已婚',1,'广东',6,'zhangliming@qq.com','18979994478','广东珠海',91,15,33,'劳动合同','高中','考古','清华大学','2018-01-01','在职','00000018',7,NULL,NULL,'2018-01-01','2025-01-30',NULL),(1601,'薛磊2','男','1992-07-01','610144199207017895','已婚',1,'陕西西安',13,'xuelei@qq.com','15648887741','西安市雁塔区',92,14,34,'劳动合同','初中','无','华胥中学','2018-01-01','在职','00000019',1,NULL,NULL,'2018-01-01','2019-01-01',NULL),(1602,'张洁2','女','1990-10-09','420177199010093652','未婚',1,'海南',5,'zhangjie@qq.com','13695557742','海口市美兰区',92,16,34,'劳动合同','高中','无','海南侨中','2018-01-01','在职','00000020',1,NULL,NULL,'2018-01-01','2019-01-01',NULL),(1603,'江南一点雨3','男','1990-01-01','610122199001011256','已婚',1,'陕西',13,'laowang@qq.com','18565558897','深圳市南山区',8,9,29,'劳动合同','本科','信息管理与信息系统','深圳大学','2018-01-01','在职','00000021',1,NULL,NULL,'2018-01-01','2019-01-01',NULL),(1604,'陈静3','女','1989-02-01','421288198902011234','已婚',1,'海南',1,'chenjing@qq.com','18795556693','海南省海口市美兰区',82,12,30,'劳动合同','高中','市场营销','武汉大学','2015-06-09','在职','00000022',3,NULL,NULL,'2015-06-09','2018-06-08',NULL),(1605,'鹿存亮3','男','1990-01-03','610122199001031456','已婚',1,'陕西',3,'zhao@qq.com','15612347795','陕西省西安市莲湖区',92,12,34,'劳动合同','高中','电子工程','哈尔滨理工大学','2018-01-01','在职','00000024',3.5,NULL,NULL,'2018-01-01','2021-07-14',NULL),(1606,'姚森3','男','1991-02-05','610122199102058952','已婚',1,'河南',3,'yaosen@qq.com','14785559936','河南洛阳人民大道58号',92,15,34,'劳动合同','初中','室内装修设计','西北大学','2017-01-02','在职','00000025',7,NULL,NULL,'2017-01-02','2024-01-17',NULL),(1607,'云星3','女','1993-01-05','610122199301054789','已婚',1,'陕西西安',1,'yunxing@qq.com','15644442252','陕西西安新城区',92,16,34,'劳务合同','硕士','通信工程','西安电子科技学校','2018-01-01','在职','00000026',5.25,NULL,NULL,'2018-01-01','2023-04-13',NULL),(1608,'贾旭明3','男','1993-11-11','610122199311111234','已婚',1,'广东广州',4,'jiaxuming@qq.com','15644441234','广东省广州市天河区冼村路',78,15,33,'劳务合同','初中','通信工程','西北大学','2018-01-01','在职','00000027',5.25,NULL,NULL,'2018-01-01','2023-04-13',NULL),(1609,'张黎明3','男','1991-02-01','610144199102014569','已婚',1,'广东',6,'zhangliming@qq.com','18979994478','广东珠海',91,15,33,'劳动合同','高中','考古','清华大学','2018-01-01','在职','00000028',7,NULL,NULL,'2018-01-01','2025-01-30',NULL),(1610,'薛磊3','男','1992-07-01','610144199207017895','已婚',1,'陕西西安',13,'xuelei@qq.com','15648887741','西安市雁塔区',92,14,34,'劳动合同','初中','无','华胥中学','2018-01-01','在职','00000029',6,NULL,NULL,'2018-01-01','2024-01-17',NULL),(1611,'江南一点雨4','男','1990-01-01','610122199001011256','已婚',1,'陕西',13,'laowang@qq.com','18565558897','深圳市南山区',8,9,29,'劳动合同','本科','信息管理与信息系统','深圳大学','2018-01-01','在职','00000031',1,NULL,NULL,'2018-01-01','2019-01-01',NULL),(1612,'陈静4','女','1989-02-01','421288198902011234','已婚',1,'海南',1,'chenjing@qq.com','18795556693','海南省海口市美兰区',82,12,30,'劳动合同','高中','市场营销','武汉大学','2015-06-09','在职','00000032',3,NULL,NULL,'2015-06-09','2018-06-08',NULL),(1613,'赵琳浩4','男','1993-03-04','610122199303041456','未婚',1,'陕西',3,'zhao@qq.com','15698887795','陕西省西安市莲湖区',91,12,33,'劳动合同','博士','电子工程','哈尔滨理工大学','2018-01-01','在职','00000033',3.5,NULL,NULL,'2018-01-01','2021-07-14',NULL),(1614,'鹿存亮4','男','1990-01-03','610122199001031456','已婚',1,'陕西',3,'zhao@qq.com','15612347795','陕西省西安市莲湖区',92,12,34,'劳动合同','高中','电子工程','哈尔滨理工大学','2018-01-01','在职','00000034',3.5,NULL,NULL,'2018-01-01','2021-07-14',NULL),(1615,'姚森4','男','1991-02-05','610122199102058952','已婚',1,'河南',3,'yaosen@qq.com','14785559936','河南洛阳人民大道58号',92,15,34,'劳动合同','初中','室内装修设计','西北大学','2017-01-02','在职','00000035',7,NULL,NULL,'2017-01-02','2024-01-17',NULL),(1616,'云星4','女','1993-01-05','610122199301054789','已婚',1,'陕西西安',1,'yunxing@qq.com','15644442252','陕西西安新城区',92,16,34,'劳务合同','硕士','通信工程','西安电子科技学校','2018-01-01','在职','00000036',5.25,NULL,NULL,'2018-01-01','2023-04-13',NULL),(1617,'贾旭明4','男','1993-11-11','610122199311111234','已婚',1,'广东广州',4,'jiaxuming@qq.com','15644441234','广东省广州市天河区冼村路',78,15,33,'劳务合同','初中','通信工程','西北大学','2018-01-01','在职','00000037',5.25,NULL,NULL,'2018-01-01','2023-04-13',NULL),(1618,'谢工','女','1970-01-01','618177197001011234','离异',1,'江苏',1,'584991843@qq.com','18558887788','北京',91,12,29,'劳动合同','本科','计算机软件','南华大学','2018-01-01','在职','00000038',5,'2019-01-01',NULL,'2018-01-01','2023-01-01',NULL),(1619,'林昭亮','男','1990-01-01','610122199809091234','已婚',1,'广东',13,'584991843@qq.com','16767776654','广东深圳',91,15,33,'劳动合同','大专','计算机软件','广东职业技术学院','2018-01-01','在职','00000039',5,'2018-04-01',NULL,'2018-01-01','2023-01-01',NULL),(1620,'11','男','2018-01-01','610122201801011234','已婚',1,'1',1,'584991843@qq.com','111','1',89,9,29,'劳动合同','本科','1','1','2018-01-01','在职','00000040',4,'2018-04-01',NULL,'2018-01-01','2022-01-26',NULL),(1621,'1','男','2018-01-01','610188199809091234','已婚',1,'1',1,'584991843@qq.com','1','1',89,9,29,'劳动合同','大专','1','1','2018-01-31','在职','00000041',1,'2018-01-31',NULL,'2018-01-31','2019-01-31',NULL),(1622,'1','男','2018-01-01','610122199909090000','已婚',1,'1',1,'584991843@qq.com','1','1',78,9,29,'劳动合同','大专','1','1','2018-01-31','在职','00000042',1,'2018-01-31',NULL,'2018-01-31','2019-01-31',NULL),(1623,'1','男','2018-01-01','610122199909090000','已婚',1,'1',1,'584991843@qq.com','1','1',81,9,29,'劳动合同','大专','1','1','2018-01-31','在职','00000043',0,'2018-01-31',NULL,'2018-01-31','2018-01-31',NULL),(1624,'1','男','2018-01-01','610122199909099999','已婚',1,'1',1,'584991843@qq.com','1','1',87,9,29,'劳动合同','大专','1','1','2018-01-01','在职','00000044',0,'2018-01-01',NULL,'2018-01-01','2018-01-31',NULL),(1625,'1','男','2018-01-01','610122199909099999','已婚',1,'1',1,'584991843@qq.com','1','1',78,9,29,'劳动合同','大专','1','1','2018-01-01','在职','00000045',0,'2018-01-01',NULL,'2018-01-01','2018-01-31',NULL),(1626,'林伯渠','男','2018-01-01','610122199909099999','未婚',1,'1',1,'584991843@qq.com','1','1',8,9,29,'劳动合同','大专','1','1','2018-01-31','在职','00000046',0,'2018-01-31',NULL,'2018-01-31','2018-01-31',NULL),(1627,'1','男','2018-01-01','610122199909091234','已婚',1,'1',1,'584991843@qq.com','1','1',8,9,29,'劳动合同','大专','1','1','2018-01-31','在职','00000047',0,'2018-01-31',NULL,'2018-01-31','2018-01-31',NULL),(1628,'江南一点雨','男','1990-01-01','610122199001011256','已婚',1,'陕西',13,'laowang@qq.com','18565558897','深圳市南山区',5,9,29,'劳务合同','本科','信息管理与信息系统','深圳大学','2018-01-01','在职','00000001',2,NULL,NULL,'2018-01-01','2020-01-01',NULL),(1629,'陈静','女','1989-02-01','421288198902011234','已婚',1,'海南',1,'chenjing@qq.com','18795556693','海南省海口市美兰区',8,12,30,'劳动合同','高中','市场营销','武汉大学','2015-06-09','在职','00000002',3,NULL,NULL,'2015-06-09','2018-06-08',NULL),(1630,'赵琳浩','男','1993-03-04','610122199303041456','未婚',1,'陕西',3,'zhao@qq.com','15698887795','陕西省西安市莲湖区',91,12,33,'劳动合同','博士','电子工程','哈尔滨理工大学','2018-01-01','在职','00000003',3.5,NULL,NULL,'2018-01-01','2021-07-14',NULL),(1631,'鹿存亮','男','1990-01-03','610122199001031456','已婚',1,'陕西',3,'zhao@qq.com','15612347795','陕西省西安市莲湖区',92,12,34,'劳动合同','高中','电子工程','哈尔滨理工大学','2018-01-01','在职','00000004',3.5,NULL,NULL,'2018-01-01','2021-07-14',NULL),(1632,'姚森','男','1991-02-05','610122199102058952','已婚',1,'河南',3,'yaosen@qq.com','14785559936','河南洛阳人民大道58号',92,15,34,'劳动合同','硕士','室内装修设计','西北大学','2017-01-02','在职','00000005',7,NULL,NULL,'2017-01-02','2024-01-17',NULL),(1633,'云星','女','1993-01-05','610122199301054789','已婚',1,'陕西西安',1,'yunxing@qq.com','15644442252','陕西西安新城区',92,16,34,'劳务合同','硕士','通信工程','西安电子科技学校','2018-01-01','在职','00000006',5.25,NULL,NULL,'2018-01-01','2023-04-13',NULL),(1634,'贾旭明','男','1993-11-11','610122199311111234','已婚',1,'广东广州',4,'jiaxuming@qq.com','15644441234','广东省广州市天河区冼村路',78,15,33,'劳务合同','初中','通信工程','西北大学','2018-01-01','在职','00000007',5.25,NULL,NULL,'2018-01-01','2023-04-13',NULL),(1635,'张黎明','男','1991-02-01','610144199102014569','已婚',1,'广东',6,'zhangliming@qq.com','18979994478','广东珠海',91,15,33,'劳动合同','高中','考古','清华大学','2018-01-01','在职','00000008',7,NULL,NULL,'2018-01-01','2025-01-30',NULL),(1636,'薛磊','男','1992-07-01','610144199207017895','已婚',1,'陕西西安',13,'xuelei@qq.com','15648887741','西安市雁塔区',92,14,34,'劳动合同','初中','无','华胥中学','2018-01-01','在职','00000009',6,NULL,NULL,'2018-01-01','2024-01-17',NULL),(1637,'张洁','女','1990-10-09','420177199010093652','未婚',1,'海南',5,'zhangjie@qq.com','13695557742','海口市美兰区',92,16,34,'劳动合同','高中','无','海南侨中','2018-01-01','在职','00000010',1,NULL,NULL,'2018-01-01','2019-01-01',NULL),(1638,'江南一点雨2','男','1990-01-01','610122199001011256','已婚',1,'陕西',13,'laowang@qq.com','18565558897','深圳市南山区',91,9,29,'劳动合同','本科','信息管理与信息系统','深圳大学','2018-01-01','在职','00000011',1,NULL,NULL,'2018-01-01','2019-01-01',NULL),(1639,'陈静2','女','1989-02-01','421288198902011234','已婚',1,'海南',1,'chenjing@qq.com','18795556693','海南省海口市美兰区',82,12,30,'劳动合同','高中','市场营销','武汉大学','2015-06-09','在职','00000012',3,NULL,NULL,'2015-06-09','2018-06-08',NULL),(1640,'赵琳浩2','男','1993-03-04','610122199303041456','未婚',1,'陕西',3,'zhao@qq.com','15698887795','陕西省西安市莲湖区',91,12,33,'劳动合同','博士','电子工程','哈尔滨理工大学','2018-01-01','在职','00000013',3.5,NULL,NULL,'2018-01-01','2021-07-14',NULL),(1641,'鹿存亮2','男','1990-01-03','610122199001031456','已婚',1,'陕西',3,'zhao@qq.com','15612347795','陕西省西安市莲湖区',92,12,34,'劳动合同','高中','电子工程','哈尔滨理工大学','2018-01-01','在职','00000014',3.5,NULL,NULL,'2018-01-01','2021-07-14',NULL),(1642,'姚森2','男','1991-02-05','610122199102058952','已婚',1,'河南',3,'yaosen@qq.com','14785559936','河南洛阳人民大道58号',92,15,34,'劳动合同','初中','室内装修设计','西北大学','2017-01-02','在职','00000015',7,NULL,NULL,'2017-01-02','2024-01-17',NULL),(1643,'云星2','女','1993-01-05','610122199301054789','已婚',1,'陕西西安',1,'yunxing@qq.com','15644442252','陕西西安新城区',92,16,34,'劳务合同','硕士','通信工程','西安电子科技学校','2018-01-01','在职','00000016',5.25,NULL,NULL,'2018-01-01','2023-04-13',NULL),(1644,'贾旭明2','男','1993-11-11','610122199311111234','已婚',1,'广东广州',4,'jiaxuming@qq.com','15644441234','广东省广州市天河区冼村路',78,15,33,'劳务合同','初中','通信工程','西北大学','2018-01-01','在职','00000017',5.25,NULL,NULL,'2018-01-01','2023-04-13',NULL),(1645,'王一亭','男','1991-02-01','610144199102014569','已婚',1,'广东',6,'zhangliming@qq.com','18979994478','广东珠海',91,15,33,'劳动合同','高中','考古','清华大学','2018-01-01','在职','00000018',7,NULL,NULL,'2018-01-01','2025-01-30',NULL),(1646,'薛磊2','男','1992-07-01','610144199207017895','已婚',1,'陕西西安',13,'xuelei@qq.com','15648887741','西安市雁塔区',92,14,34,'劳动合同','初中','无','华胥中学','2018-01-01','在职','00000019',1,NULL,NULL,'2018-01-01','2019-01-01',NULL),(1647,'张洁2','女','1990-10-09','420177199010093652','未婚',1,'海南',5,'zhangjie@qq.com','13695557742','海口市美兰区',92,16,34,'劳动合同','高中','无','海南侨中','2018-01-01','在职','00000020',1,NULL,NULL,'2018-01-01','2019-01-01',NULL),(1648,'江南一点雨3','男','1990-01-01','610122199001011256','已婚',1,'陕西',13,'laowang@qq.com','18565558897','深圳市南山区',8,9,29,'劳动合同','本科','信息管理与信息系统','深圳大学','2018-01-01','在职','00000021',1,NULL,NULL,'2018-01-01','2019-01-01',NULL),(1649,'陈静3','女','1989-02-01','421288198902011234','已婚',1,'海南',1,'chenjing@qq.com','18795556693','海南省海口市美兰区',82,12,30,'劳动合同','高中','市场营销','武汉大学','2015-06-09','在职','00000022',3,NULL,NULL,'2015-06-09','2018-06-08',NULL),(1650,'鹿存亮3','男','1990-01-03','610122199001031456','已婚',1,'陕西',3,'zhao@qq.com','15612347795','陕西省西安市莲湖区',92,12,34,'劳动合同','高中','电子工程','哈尔滨理工大学','2018-01-01','在职','00000024',3.5,NULL,NULL,'2018-01-01','2021-07-14',NULL),(1651,'姚森3','男','1991-02-05','610122199102058952','已婚',1,'河南',3,'yaosen@qq.com','14785559936','河南洛阳人民大道58号',92,15,34,'劳动合同','初中','室内装修设计','西北大学','2017-01-02','在职','00000025',7,NULL,NULL,'2017-01-02','2024-01-17',NULL),(1652,'云星3','女','1993-01-05','610122199301054789','已婚',1,'陕西西安',1,'yunxing@qq.com','15644442252','陕西西安新城区',92,16,34,'劳务合同','硕士','通信工程','西安电子科技学校','2018-01-01','在职','00000026',5.25,NULL,NULL,'2018-01-01','2023-04-13',NULL),(1653,'贾旭明3','男','1993-11-11','610122199311111234','已婚',1,'广东广州',4,'jiaxuming@qq.com','15644441234','广东省广州市天河区冼村路',78,15,33,'劳务合同','初中','通信工程','西北大学','2018-01-01','在职','00000027',5.25,NULL,NULL,'2018-01-01','2023-04-13',NULL),(1654,'张黎明3','男','1991-02-01','610144199102014569','已婚',1,'广东',6,'zhangliming@qq.com','18979994478','广东珠海',91,15,33,'劳动合同','高中','考古','清华大学','2018-01-01','在职','00000028',7,NULL,NULL,'2018-01-01','2025-01-30',NULL),(1655,'薛磊3','男','1992-07-01','610144199207017895','已婚',1,'陕西西安',13,'xuelei@qq.com','15648887741','西安市雁塔区',92,14,34,'劳动合同','初中','无','华胥中学','2018-01-01','在职','00000029',6,NULL,NULL,'2018-01-01','2024-01-17',NULL),(1656,'江南一点雨4','男','1990-01-01','610122199001011256','已婚',1,'陕西',13,'laowang@qq.com','18565558897','深圳市南山区',8,9,29,'劳动合同','本科','信息管理与信息系统','深圳大学','2018-01-01','在职','00000031',1,NULL,NULL,'2018-01-01','2019-01-01',NULL),(1657,'陈静4','女','1989-02-01','421288198902011234','已婚',1,'海南',1,'chenjing@qq.com','18795556693','海南省海口市美兰区',82,12,30,'劳动合同','高中','市场营销','武汉大学','2015-06-09','在职','00000032',3,NULL,NULL,'2015-06-09','2018-06-08',NULL),(1658,'赵琳浩4','男','1993-03-04','610122199303041456','未婚',1,'陕西',3,'zhao@qq.com','15698887795','陕西省西安市莲湖区',91,12,33,'劳动合同','博士','电子工程','哈尔滨理工大学','2018-01-01','在职','00000033',3.5,NULL,NULL,'2018-01-01','2021-07-14',NULL),(1659,'鹿存亮4','男','1990-01-03','610122199001031456','已婚',1,'陕西',3,'zhao@qq.com','15612347795','陕西省西安市莲湖区',92,12,34,'劳动合同','高中','电子工程','哈尔滨理工大学','2018-01-01','在职','00000034',3.5,NULL,NULL,'2018-01-01','2021-07-14',NULL),(1660,'姚森4','男','1991-02-05','610122199102058952','已婚',1,'河南',3,'yaosen@qq.com','14785559936','河南洛阳人民大道58号',92,15,34,'劳动合同','初中','室内装修设计','西北大学','2017-01-02','在职','00000035',7,NULL,NULL,'2017-01-02','2024-01-17',NULL),(1661,'云星4','女','1993-01-05','610122199301054789','已婚',1,'陕西西安',1,'yunxing@qq.com','15644442252','陕西西安新城区',92,16,34,'劳务合同','硕士','通信工程','西安电子科技学校','2018-01-01','在职','00000036',5.25,NULL,NULL,'2018-01-01','2023-04-13',NULL),(1662,'贾旭明4','男','1993-11-11','610122199311111234','已婚',1,'广东广州',4,'jiaxuming@qq.com','15644441234','广东省广州市天河区冼村路',78,15,33,'劳务合同','初中','通信工程','西北大学','2018-01-01','在职','00000037',5.25,NULL,NULL,'2018-01-01','2023-04-13',NULL),(1663,'张黎明2','男','1991-02-01','610144199102014569','已婚',1,'广东',6,'zhangliming@qq.com','18979994478','广东珠海',91,15,33,'劳动合同','高中','考古','清华大学','2018-01-01','在职','00000038',7,NULL,NULL,'2018-01-01','2025-01-30',NULL),(1664,'薛磊4','男','1992-07-01','610144199207017895','已婚',1,'陕西西安',13,'xuelei@qq.com','15648887741','西安市雁塔区',92,14,34,'劳动合同','初中','无','华胥中学','2018-01-01','在职','00000039',6,NULL,NULL,'2018-01-01','2024-01-17',NULL),(1665,'张洁4','女','1990-10-09','420177199010093652','未婚',1,'海南',5,'zhangjie@qq.com','13695557742','海口市美兰区',92,16,34,'劳动合同','高中','无','海南侨中','2018-01-01','在职','00000040',1,NULL,NULL,'2018-01-01','2019-01-01',NULL),(1666,'江南一点雨5','男','1990-01-01','610122199001011256','已婚',1,'陕西',13,'laowang@qq.com','18565558897','深圳市南山区',8,9,29,'劳动合同','本科','信息管理与信息系统','深圳大学','2018-01-01','在职','00000041',1,NULL,NULL,'2018-01-01','2019-01-01',NULL),(1667,'陈静5','女','1989-02-01','421288198902011234','已婚',1,'海南',1,'chenjing@qq.com','18795556693','海南省海口市美兰区',82,12,30,'劳动合同','高中','市场营销','武汉大学','2015-06-09','在职','00000042',3,NULL,NULL,'2015-06-09','2018-06-08',NULL),(1668,'赵琳浩5','男','1993-03-04','610122199303041456','未婚',1,'陕西',3,'zhao@qq.com','15698887795','陕西省西安市莲湖区',91,12,33,'劳动合同','博士','电子工程','哈尔滨理工大学','2018-01-01','在职','00000043',3.5,NULL,NULL,'2018-01-01','2021-07-14',NULL),(1669,'鹿存亮5','男','1990-01-03','610122199001031456','已婚',1,'陕西',3,'zhao@qq.com','15612347795','陕西省西安市莲湖区',92,12,34,'劳动合同','高中','电子工程','哈尔滨理工大学','2018-01-01','在职','00000044',3.5,NULL,NULL,'2018-01-01','2021-07-14',NULL),(1670,'姚森5','男','1991-02-05','610122199102058952','已婚',1,'河南',3,'yaosen@qq.com','14785559936','河南洛阳人民大道58号',92,15,34,'劳动合同','初中','室内装修设计','西北大学','2017-01-02','在职','00000045',7,NULL,NULL,'2017-01-02','2024-01-17',NULL),(1671,'云星5','女','1993-01-05','610122199301054789','已婚',1,'陕西西安',1,'yunxing@qq.com','15644442252','陕西西安新城区',92,16,34,'劳务合同','硕士','通信工程','西安电子科技学校','2018-01-01','在职','00000046',5.25,NULL,NULL,'2018-01-01','2023-04-13',NULL),(1672,'贾旭明5','男','1993-11-11','610122199311111234','已婚',1,'广东广州',4,'jiaxuming@qq.com','15644441234','广东省广州市天河区冼村路',78,15,33,'劳务合同','初中','通信工程','西北大学','2018-01-01','在职','00000047',5.25,NULL,NULL,'2018-01-01','2023-04-13',NULL),(1673,'张黎明5','男','1991-02-01','610144199102014569','已婚',1,'广东',6,'zhangliming@qq.com','18979994478','广东珠海',91,15,33,'劳动合同','高中','考古','清华大学','2018-01-01','在职','00000048',7,NULL,NULL,'2018-01-01','2025-01-30',NULL),(1674,'薛磊5','男','1992-07-01','610144199207017895','已婚',1,'陕西西安',13,'xuelei@qq.com','15648887741','西安市雁塔区',92,14,34,'劳动合同','初中','无','华胥中学','2018-01-01','在职','00000049',6,NULL,NULL,'2018-01-01','2024-01-17',NULL),(1675,'张洁5','女','1990-10-09','420177199010093652','未婚',1,'海南',5,'zhangjie@qq.com','13695557742','海口市美兰区',92,16,34,'劳动合同','高中','无','海南侨中','2018-01-01','在职','00000050',1,NULL,NULL,'2018-01-01','2019-01-01',NULL),(1676,'江南一点雨6','男','1990-01-01','610122199001011256','已婚',1,'陕西',13,'laowang@qq.com','18565558897','深圳市南山区',8,9,29,'劳动合同','本科','信息管理与信息系统','深圳大学','2018-01-01','在职','00000051',1,NULL,NULL,'2018-01-01','2019-01-01',NULL),(1677,'陈静6','女','1989-02-01','421288198902011234','已婚',1,'海南',1,'chenjing@qq.com','18795556693','海南省海口市美兰区',82,12,30,'劳动合同','高中','市场营销','武汉大学','2015-06-09','在职','00000052',3,NULL,NULL,'2015-06-09','2018-06-08',NULL),(1678,'赵琳浩6','男','1993-03-04','610122199303041456','未婚',1,'陕西',3,'zhao@qq.com','15698887795','陕西省西安市莲湖区',91,12,33,'劳动合同','博士','电子工程','哈尔滨理工大学','2018-01-01','在职','00000053',3.5,NULL,NULL,'2018-01-01','2021-07-14',NULL),(1679,'鹿存亮6','男','1990-01-03','610122199001031456','已婚',1,'陕西',3,'zhao@qq.com','15612347795','陕西省西安市莲湖区',92,12,34,'劳动合同','高中','电子工程','哈尔滨理工大学','2018-01-01','在职','00000054',3.5,NULL,NULL,'2018-01-01','2021-07-14',NULL),(1680,'姚森6','男','1991-02-05','610122199102058952','已婚',1,'河南',3,'yaosen@qq.com','14785559936','河南洛阳人民大道58号',92,15,34,'劳动合同','初中','室内装修设计','西北大学','2017-01-02','在职','00000055',7,NULL,NULL,'2017-01-02','2024-01-17',NULL),(1681,'云星6','女','1993-01-05','610122199301054789','已婚',1,'陕西西安',1,'yunxing@qq.com','15644442252','陕西西安新城区',92,16,34,'劳务合同','硕士','通信工程','西安电子科技学校','2018-01-01','在职','00000056',5.25,NULL,NULL,'2018-01-01','2023-04-13',NULL),(1682,'江南一点雨','男','1990-01-01','610122199001011256','已婚',1,'陕西',13,'laowang@qq.com','18565558897','深圳市南山区',8,9,29,'劳动合同','本科','信息管理与信息系统','深圳大学','2018-01-01','在职','00000001',1,NULL,NULL,'2018-01-01','2019-01-01',NULL),(1683,'陈静','女','1989-02-01','421288198902011234','已婚',1,'海南',1,'chenjing@qq.com','18795556693','海南省海口市美兰区',82,12,30,'劳动合同','高中','市场营销','武汉大学','2015-06-09','在职','00000002',3,NULL,NULL,'2015-06-09','2018-06-08',NULL),(1684,'赵琳浩','男','1993-03-04','610122199303041456','未婚',1,'陕西',3,'zhao@qq.com','15698887795','陕西省西安市莲湖区',91,12,33,'劳动合同','博士','电子工程','哈尔滨理工大学','2018-01-01','在职','00000003',3.5,NULL,NULL,'2018-01-01','2021-07-14',NULL),(1685,'鹿存亮','男','1990-01-03','610122199001031456','已婚',1,'陕西',3,'zhao@qq.com','15612347795','陕西省西安市莲湖区',92,12,34,'劳动合同','高中','电子工程','哈尔滨理工大学','2018-01-01','在职','00000004',3.5,NULL,NULL,'2018-01-01','2021-07-14',NULL),(1686,'姚森','男','1991-02-05','610122199102058952','已婚',1,'河南',3,'yaosen@qq.com','14785559936','河南洛阳人民大道58号',92,15,34,'劳动合同','初中','室内装修设计','西北大学','2017-01-02','在职','00000005',7,NULL,NULL,'2017-01-02','2024-01-17',NULL),(1687,'贾旭明','男','1993-11-11','610122199311111234','已婚',1,'广东广州',4,'jiaxuming@qq.com','15644441234','广东省广州市天河区冼村路',78,15,33,'劳务合同','初中','通信工程','西北大学','2018-01-01','在职','00000007',5.25,NULL,NULL,'2018-01-01','2023-04-13',NULL),(1688,'张黎明','男','1991-02-01','610144199102014569','已婚',1,'广东',6,'zhangliming@qq.com','18979994478','广东珠海',91,15,33,'劳动合同','高中','考古','清华大学','2018-01-01','在职','00000008',7,NULL,NULL,'2018-01-01','2025-01-30',NULL),(1689,'薛磊','男','1992-07-01','610144199207017895','已婚',1,'陕西西安',13,'xuelei@qq.com','15648887741','西安市雁塔区',92,14,34,'劳动合同','初中','无','华胥中学','2018-01-01','在职','00000009',6,NULL,NULL,'2018-01-01','2024-01-17',NULL),(1690,'张洁','女','1990-10-09','420177199010093652','未婚',1,'海南',5,'zhangjie@qq.com','13695557742','海口市美兰区',92,16,34,'劳动合同','高中','无','海南侨中','2018-01-01','在职','00000010',1,NULL,NULL,'2018-01-01','2019-01-01',NULL),(1691,'江南一点雨2','男','1990-01-01','610122199001011256','已婚',1,'陕西',13,'laowang@qq.com','18565558897','深圳市南山区',8,9,29,'劳动合同','本科','信息管理与信息系统','深圳大学','2018-01-01','在职','00000011',1,NULL,NULL,'2018-01-01','2019-01-01',NULL),(1692,'陈静2','女','1989-02-01','421288198902011234','已婚',1,'海南',1,'chenjing@qq.com','18795556693','海南省海口市美兰区',82,12,30,'劳动合同','高中','市场营销','武汉大学','2015-06-09','在职','00000012',3,NULL,NULL,'2015-06-09','2018-06-08',NULL),(1693,'赵琳浩2','男','1993-03-04','610122199303041456','未婚',1,'陕西',3,'zhao@qq.com','15698887795','陕西省西安市莲湖区',91,12,33,'劳动合同','博士','电子工程','哈尔滨理工大学','2018-01-01','在职','00000013',3.5,NULL,NULL,'2018-01-01','2021-07-14',NULL),(1694,'鹿存亮2','男','1990-01-03','610122199001031456','已婚',1,'陕西',3,'zhao@qq.com','15612347795','陕西省西安市莲湖区',92,12,34,'劳动合同','高中','电子工程','哈尔滨理工大学','2018-01-01','在职','00000014',3.5,NULL,NULL,'2018-01-01','2021-07-14',NULL),(1695,'姚森2','男','1991-02-05','610122199102058952','已婚',1,'河南',3,'yaosen@qq.com','14785559936','河南洛阳人民大道58号',92,15,34,'劳动合同','初中','室内装修设计','西北大学','2017-01-02','在职','00000015',7,NULL,NULL,'2017-01-02','2024-01-17',NULL),(1696,'云星2','女','1993-01-05','610122199301054789','已婚',1,'陕西西安',1,'yunxing@qq.com','15644442252','陕西西安新城区',92,16,34,'劳务合同','硕士','通信工程','西安电子科技学校','2018-01-01','在职','00000016',5.25,NULL,NULL,'2018-01-01','2023-04-13',NULL),(1697,'贾旭明2','男','1993-11-11','610122199311111234','已婚',1,'广东广州',4,'jiaxuming@qq.com','15644441234','广东省广州市天河区冼村路',78,15,33,'劳务合同','初中','通信工程','西北大学','2018-01-01','在职','00000017',5.25,NULL,NULL,'2018-01-01','2023-04-13',NULL),(1698,'王一亭','男','1991-02-01','610144199102014569','已婚',1,'广东',6,'zhangliming@qq.com','18979994478','广东珠海',91,15,33,'劳动合同','高中','考古','清华大学','2018-01-01','在职','00000018',7,NULL,NULL,'2018-01-01','2025-01-30',NULL),(1699,'薛磊2','男','1992-07-01','610144199207017895','已婚',1,'陕西西安',13,'xuelei@qq.com','15648887741','西安市雁塔区',92,14,34,'劳动合同','初中','无','华胥中学','2018-01-01','在职','00000019',1,NULL,NULL,'2018-01-01','2019-01-01',NULL),(1700,'张洁2','女','1990-10-09','420177199010093652','未婚',1,'海南',5,'zhangjie@qq.com','13695557742','海口市美兰区',92,16,34,'劳动合同','高中','无','海南侨中','2018-01-01','在职','00000020',1,NULL,NULL,'2018-01-01','2019-01-01',NULL),(1701,'江南一点雨3','男','1990-01-01','610122199001011256','已婚',1,'陕西',13,'laowang@qq.com','18565558897','深圳市南山区',8,9,29,'劳动合同','本科','信息管理与信息系统','深圳大学','2018-01-01','在职','00000021',1,NULL,NULL,'2018-01-01','2019-01-01',NULL),(1702,'陈静3','女','1989-02-01','421288198902011234','已婚',1,'海南',1,'chenjing@qq.com','18795556693','海南省海口市美兰区',82,12,30,'劳动合同','高中','市场营销','武汉大学','2015-06-09','在职','00000022',3,NULL,NULL,'2015-06-09','2018-06-08',NULL),(1703,'鹿存亮3','男','1990-01-03','610122199001031456','已婚',1,'陕西',3,'zhao@qq.com','15612347795','陕西省西安市莲湖区',92,12,34,'劳动合同','高中','电子工程','哈尔滨理工大学','2018-01-01','在职','00000024',3.5,NULL,NULL,'2018-01-01','2021-07-14',NULL),(1704,'姚森3','男','1991-02-05','610122199102058952','已婚',1,'河南',3,'yaosen@qq.com','14785559936','河南洛阳人民大道58号',92,15,34,'劳动合同','初中','室内装修设计','西北大学','2017-01-02','在职','00000025',7,NULL,NULL,'2017-01-02','2024-01-17',NULL),(1705,'云星3','女','1993-01-05','610122199301054789','已婚',1,'陕西西安',1,'yunxing@qq.com','15644442252','陕西西安新城区',92,16,34,'劳务合同','硕士','通信工程','西安电子科技学校','2018-01-01','在职','00000026',5.25,NULL,NULL,'2018-01-01','2023-04-13',NULL),(1706,'贾旭明3','男','1993-11-11','610122199311111234','已婚',1,'广东广州',4,'jiaxuming@qq.com','15644441234','广东省广州市天河区冼村路',78,15,33,'劳务合同','初中','通信工程','西北大学','2018-01-01','在职','00000027',5.25,NULL,NULL,'2018-01-01','2023-04-13',NULL),(1707,'张黎明3','男','1991-02-01','610144199102014569','已婚',1,'广东',6,'zhangliming@qq.com','18979994478','广东珠海',91,15,33,'劳动合同','高中','考古','清华大学','2018-01-01','在职','00000028',7,NULL,NULL,'2018-01-01','2025-01-30',NULL),(1708,'薛磊3','男','1992-07-01','610144199207017895','已婚',1,'陕西西安',13,'xuelei@qq.com','15648887741','西安市雁塔区',92,14,34,'劳动合同','初中','无','华胥中学','2018-01-01','在职','00000029',6,NULL,NULL,'2018-01-01','2024-01-17',NULL),(1709,'江南一点雨4','男','1990-01-01','610122199001011256','已婚',1,'陕西',13,'laowang@qq.com','18565558897','深圳市南山区',8,9,29,'劳动合同','本科','信息管理与信息系统','深圳大学','2018-01-01','在职','00000031',1,NULL,NULL,'2018-01-01','2019-01-01',NULL),(1710,'陈静4','女','1989-02-01','421288198902011234','已婚',1,'海南',1,'chenjing@qq.com','18795556693','海南省海口市美兰区',82,12,30,'劳动合同','高中','市场营销','武汉大学','2015-06-09','在职','00000032',3,NULL,NULL,'2015-06-09','2018-06-08',NULL),(1711,'赵琳浩4','男','1993-03-04','610122199303041456','未婚',1,'陕西',3,'zhao@qq.com','15698887795','陕西省西安市莲湖区',91,12,33,'劳动合同','博士','电子工程','哈尔滨理工大学','2018-01-01','在职','00000033',3.5,NULL,NULL,'2018-01-01','2021-07-14',NULL),(1712,'鹿存亮4','男','1990-01-03','610122199001031456','已婚',1,'陕西',3,'zhao@qq.com','15612347795','陕西省西安市莲湖区',92,12,34,'劳动合同','高中','电子工程','哈尔滨理工大学','2018-01-01','在职','00000034',3.5,NULL,NULL,'2018-01-01','2021-07-14',NULL),(1713,'姚森4','男','1991-02-05','610122199102058952','已婚',1,'河南',3,'yaosen@qq.com','14785559936','河南洛阳人民大道58号',92,15,34,'劳动合同','初中','室内装修设计','西北大学','2017-01-02','在职','00000035',7,NULL,NULL,'2017-01-02','2024-01-17',NULL),(1714,'云星4','女','1993-01-05','610122199301054789','已婚',1,'陕西西安',1,'yunxing@qq.com','15644442252','陕西西安新城区',92,16,34,'劳务合同','硕士','通信工程','西安电子科技学校','2018-01-01','在职','00000036',5.25,NULL,NULL,'2018-01-01','2023-04-13',NULL),(1715,'贾旭明4','男','1993-11-11','610122199311111234','已婚',1,'广东广州',4,'jiaxuming@qq.com','15644441234','广东省广州市天河区冼村路',78,15,33,'劳务合同','初中','通信工程','西北大学','2018-01-01','在职','00000037',5.25,NULL,NULL,'2018-01-01','2023-04-13',NULL),(1716,'谢工','女','1970-01-01','618177197001011234','离异',1,'江苏',1,'584991843@qq.com','18558887788','北京',91,12,29,'劳动合同','本科','计算机软件','南华大学','2018-01-01','在职','00000038',5,NULL,NULL,'2018-01-01','2023-01-01',NULL),(1717,'林昭亮','男','1990-01-01','610122199809091234','已婚',1,'广东',13,'584991843@qq.com','16767776654','广东深圳',91,15,33,'劳动合同','大专','计算机软件','广东职业技术学院','2018-01-01','在职','00000039',5,NULL,NULL,'2018-01-01','2023-01-01',NULL),(1718,'11','男','2018-01-01','610122201801011234','已婚',1,'1',1,'584991843@qq.com','111','1',89,9,29,'劳动合同','本科','1','1','2018-01-01','在职','00000040',4,NULL,NULL,'2018-01-01','2022-01-26',NULL),(1719,'1','男','2018-01-01','610188199809091234','已婚',1,'1',1,'584991843@qq.com','1','1',89,9,29,'劳动合同','大专','1','1','2018-01-31','在职','00000041',1,NULL,NULL,'2018-01-31','2019-01-31',NULL),(1720,'1','男','2018-01-01','610122199909090000','已婚',1,'1',1,'584991843@qq.com','1','1',78,9,29,'劳动合同','大专','1','1','2018-01-31','在职','00000042',1,NULL,NULL,'2018-01-31','2019-01-31',NULL),(1721,'1','男','2018-01-01','610122199909090000','已婚',1,'1',1,'584991843@qq.com','1','1',81,9,29,'劳动合同','大专','1','1','2018-01-31','在职','00000043',0,NULL,NULL,'2018-01-31','2018-01-31',NULL),(1722,'1','男','2018-01-01','610122199909099999','已婚',1,'1',1,'584991843@qq.com','1','1',87,9,29,'劳动合同','大专','1','1','2018-01-01','在职','00000044',0,NULL,NULL,'2018-01-01','2018-01-31',NULL),(1723,'1','男','2018-01-01','610122199909099999','已婚',1,'1',1,'584991843@qq.com','1','1',78,9,29,'劳动合同','大专','1','1','2018-01-01','在职','00000045',0,NULL,NULL,'2018-01-01','2018-01-31',NULL),(1724,'林伯渠','男','2018-01-01','610122199909099999','未婚',1,'1',1,'584991843@qq.com','1','1',8,9,29,'劳动合同','大专','1','1','2018-01-31','在职','00000046',0,NULL,NULL,'2018-01-31','2018-01-31',NULL),(1725,'1','男','2018-01-01','610122199909091234','已婚',1,'1',1,'584991843@qq.com','1','1',8,9,29,'劳动合同','大专','1','1','2018-01-31','在职','00000047',0,NULL,NULL,'2018-01-31','2018-01-31',NULL),(1726,'javaboy','男','1989-12-31','610122199001011256','已婚',1,'陕西',13,'laowang@qq.com','18565558897','深圳市南山区',5,9,29,'劳务合同','本科','信息管理与信息系统','深圳大学','2017-12-31','在职','00000057',2,'2018-03-31',NULL,'2017-12-31','2019-12-31',NULL),(1727,'javaboy','男','1989-12-31','610122199001011256','已婚',1,'陕西',13,'laowang@qq.com','18565558897','深圳市南山区',93,9,29,'劳务合同','本科','信息管理与信息系统','深圳大学','2019-11-05','在职','00000058',2,'2018-03-31',NULL,'2017-12-31','2019-12-31',NULL),(1728,'javaboy','男','1989-12-31','610122199001011256','已婚',1,'',13,'laowang@qq.com','18565558897','深圳市南山区',93,9,29,'劳务合同','本科','信息管理与信息系统','深圳大学','2019-11-05','在职','00000059',2,'2018-03-31',NULL,'2017-12-31','2019-12-31',NULL),(1729,'javaboy','男','1989-12-31','610122199001011256','已婚',1,'陕西',13,'laowan@123.com','18565558897','深圳市南山区',5,9,29,'劳务合同','本科','信息管理与信息系统','深圳大学','2017-12-31','在职','00000060',2,'2018-03-31',NULL,'2017-12-31','2019-12-31',NULL),(1730,'javaboy','男','1989-12-31','610122199001011256','已婚',1,'陕西',13,'laowan@123.com','18565558897','深圳市南山区',5,9,29,'劳务合同','本科','信息管理与信息系统','深圳大学','2017-12-31','在职','00000060',2,'2018-03-31',NULL,'2017-12-31','2019-12-31',NULL),(1731,'javaboy','男','1989-12-31','610122199001011256','已婚',1,'陕西',13,'laowang@qq.com','18565558897','深圳市南山区',91,9,29,'劳务合同','本科','信息管理与信息系统','深圳大学','2017-12-31','在职','00000061',2,'2018-03-31',NULL,'2017-12-31','2019-12-31',NULL),(1732,'javaboy','男','1989-12-31','610122199001011256','已婚',1,'陕西',13,'laowang@qq.com','18565558897','深圳市南山区',91,9,29,'劳务合同','本科','信息管理与信息系统','深圳大学','2017-12-31','在职','00000062',6.17,'2018-03-31',NULL,'2017-12-31','2024-02-29',NULL),(1733,'javaboy666','男','2019-11-10','610122199911111111','已婚',1,'广东',13,'123@qq.com','12345678901','广东深圳',78,9,29,'劳动合同','本科','信管','深圳大学','2019-11-10','在职','00000063',3.25,'2020-02-10',NULL,'2019-11-10','2023-02-22',NULL),(1734,'javaboy666','男','2019-11-10','610122199911111111','已婚',1,'广东',13,'123@qq.com','12345678901','广东深圳',78,9,29,'劳动合同','本科','信管','深圳大学','2019-11-10','在职','00000063',3.25,'2020-02-10',NULL,'2019-11-10','2023-02-22',NULL),(1735,'江南一点雨','男','1990-01-01','610122199001011256','已婚',1,'陕西',13,'laowang@qq.com','18565558897','深圳市南山区',5,9,29,'劳务合同','本科','信息管理与信息系统','深圳大学','2018-01-01','在职','00000001',2,'2018-04-01',NULL,'2018-01-01','2020-01-01',NULL),(1736,'陈静','女','1989-02-01','421288198902011234','已婚',1,'海南',1,'chenjing@qq.com','18795556693','海南省海口市美兰区',91,12,29,'劳动合同','高中','市场营销','武汉大学','2015-06-09','在职','00000002',3,'2015-09-10',NULL,'2015-06-09','2018-06-08',NULL),(1737,'赵琳浩','男','1993-03-04','610122199303041456','未婚',1,'陕西',3,'zhao@qq.com','15698887795','陕西省西安市莲湖区',91,12,33,'劳动合同','博士','电子工程','哈尔滨理工大学','2018-01-01','在职','00000003',3.5,'2018-04-01',NULL,'2018-01-01','2021-07-14',NULL),(1738,'鹿存亮','男','1990-01-03','610122199001031456','已婚',1,'陕西',3,'zhao@qq.com','15612347795','陕西省西安市莲湖区',92,12,34,'劳动合同','高中','电子工程','哈尔滨理工大学','2018-01-01','在职','00000004',3.5,'2018-04-01',NULL,'2018-01-01','2021-07-14',NULL),(1739,'姚森','男','1991-02-05','610122199102058952','已婚',1,'河南',3,'yaosen@qq.com','14785559936','河南洛阳人民大道58号',92,15,34,'劳动合同','硕士','室内装修设计','西北大学','2017-01-02','在职','00000005',7,'2017-04-02',NULL,'2017-01-02','2024-01-17',NULL),(1740,'云星','女','1993-01-05','610122199301054789','已婚',1,'陕西西安',1,'yunxing@qq.com','15644442252','陕西西安新城区',92,16,34,'劳务合同','硕士','通信工程','西安电子科技学校','2018-01-01','在职','00000006',5.25,'2018-04-01',NULL,'2018-01-01','2023-04-13',NULL),(1741,'贾旭明','男','1993-11-11','610122199311111234','已婚',1,'广东广州',4,'jiaxuming@qq.com','15644441234','广东省广州市天河区冼村路',78,15,33,'劳务合同','初中','通信工程','西北大学','2018-01-01','在职','00000007',5.25,'2018-04-01',NULL,'2018-01-01','2023-04-13',NULL),(1742,'张黎明','男','1991-02-01','610144199102014569','已婚',1,'广东',6,'zhangliming@qq.com','18979994478','广东珠海',91,15,33,'劳动合同','高中','考古','清华大学','2018-01-01','在职','00000008',7,'2018-04-01',NULL,'2018-01-01','2025-01-30',NULL),(1743,'薛磊','男','1992-07-01','610144199207017895','已婚',1,'陕西西安',13,'xuelei@qq.com','15648887741','西安市雁塔区',92,14,34,'劳动合同','初中','无','华胥中学','2018-01-01','在职','00000009',6,'2018-04-01',NULL,'2018-01-01','2024-01-17',NULL),(1744,'张洁','女','1990-10-09','420177199010093652','未婚',1,'海南',5,'zhangjie@qq.com','13695557742','海口市美兰区',92,16,34,'劳动合同','高中','无','海南侨中','2018-01-01','在职','00000010',1,'2018-01-31',NULL,'2018-01-01','2019-01-01',NULL),(1745,'江南一点雨2','男','1990-01-01','610122199001011256','已婚',1,'陕西',13,'laowang@qq.com','18565558897','深圳市南山区',91,9,29,'劳动合同','本科','信息管理与信息系统','深圳大学','2018-01-01','在职','00000011',1,'2018-04-01',NULL,'2018-01-01','2019-01-01',NULL),(1746,'陈静2','女','1989-02-01','421288198902011234','已婚',1,'海南',1,'chenjing@qq.com','18795556693','海南省海口市美兰区',82,12,30,'劳动合同','高中','市场营销','武汉大学','2015-06-09','在职','00000012',3,'2015-09-10',NULL,'2015-06-09','2018-06-08',NULL),(1747,'赵琳浩2','男','1993-03-04','610122199303041456','未婚',1,'陕西',3,'zhao@qq.com','15698887795','陕西省西安市莲湖区',91,12,33,'劳动合同','博士','电子工程','哈尔滨理工大学','2018-01-01','在职','00000013',3.5,'2018-04-01',NULL,'2018-01-01','2021-07-14',NULL),(1748,'鹿存亮2','男','1990-01-03','610122199001031456','已婚',1,'陕西',3,'zhao@qq.com','15612347795','陕西省西安市莲湖区',92,12,34,'劳动合同','高中','电子工程','哈尔滨理工大学','2018-01-01','在职','00000014',3.5,'2018-04-01',NULL,'2018-01-01','2021-07-14',NULL),(1749,'姚森2','男','1991-02-05','610122199102058952','已婚',1,'河南',3,'yaosen@qq.com','14785559936','河南洛阳人民大道58号',92,15,34,'劳动合同','初中','室内装修设计','西北大学','2017-01-02','在职','00000015',7,'2017-04-02',NULL,'2017-01-02','2024-01-17',NULL),(1750,'云星2','女','1993-01-05','610122199301054789','已婚',1,'陕西西安',1,'yunxing@qq.com','15644442252','陕西西安新城区',92,16,34,'劳务合同','硕士','通信工程','西安电子科技学校','2018-01-01','在职','00000016',5.25,'2018-04-01',NULL,'2018-01-01','2023-04-13',NULL),(1751,'贾旭明2','男','1993-11-11','610122199311111234','已婚',1,'广东广州',4,'jiaxuming@qq.com','15644441234','广东省广州市天河区冼村路',78,15,33,'劳务合同','初中','通信工程','西北大学','2018-01-01','在职','00000017',5.25,'2018-04-01',NULL,'2018-01-01','2023-04-13',NULL),(1752,'王一亭','男','1991-02-01','610144199102014569','已婚',1,'广东',6,'zhangliming@qq.com','18979994478','广东珠海',91,15,33,'劳动合同','高中','考古','清华大学','2018-01-01','在职','00000018',7,'2018-04-01',NULL,'2018-01-01','2025-01-30',NULL),(1753,'薛磊2','男','1992-07-01','610144199207017895','已婚',1,'陕西西安',13,'xuelei@qq.com','15648887741','西安市雁塔区',92,14,34,'劳动合同','初中','无','华胥中学','2018-01-01','在职','00000019',1,'2018-04-01',NULL,'2018-01-01','2019-01-01',NULL),(1754,'张洁2','女','1990-10-09','420177199010093652','未婚',1,'海南',5,'zhangjie@qq.com','13695557742','海口市美兰区',92,16,34,'劳动合同','高中','无','海南侨中','2018-01-01','在职','00000020',1,'2018-01-31',NULL,'2018-01-01','2019-01-01',NULL),(1755,'江南一点雨3','男','1990-01-01','610122199001011256','已婚',1,'陕西',13,'laowang@qq.com','18565558897','深圳市南山区',8,9,29,'劳动合同','本科','信息管理与信息系统','深圳大学','2018-01-01','在职','00000021',1,'2018-04-01',NULL,'2018-01-01','2019-01-01',NULL),(1756,'陈静3','女','1989-02-01','421288198902011234','已婚',1,'海南',1,'chenjing@qq.com','18795556693','海南省海口市美兰区',82,12,30,'劳动合同','高中','市场营销','武汉大学','2015-06-09','在职','00000022',3,'2015-09-10',NULL,'2015-06-09','2018-06-08',NULL),(1757,'鹿存亮3','男','1990-01-03','610122199001031456','已婚',1,'陕西',3,'zhao@qq.com','15612347795','陕西省西安市莲湖区',92,12,34,'劳动合同','高中','电子工程','哈尔滨理工大学','2018-01-01','在职','00000024',3.5,'2018-04-01',NULL,'2018-01-01','2021-07-14',NULL),(1758,'姚森3','男','1991-02-05','610122199102058952','已婚',1,'河南',3,'yaosen@qq.com','14785559936','河南洛阳人民大道58号',92,15,34,'劳动合同','初中','室内装修设计','西北大学','2017-01-02','在职','00000025',7,'2017-04-02',NULL,'2017-01-02','2024-01-17',NULL),(1759,'云星3','女','1993-01-05','610122199301054789','已婚',1,'陕西西安',1,'yunxing@qq.com','15644442252','陕西西安新城区',92,16,34,'劳务合同','硕士','通信工程','西安电子科技学校','2018-01-01','在职','00000026',5.25,'2018-04-01',NULL,'2018-01-01','2023-04-13',NULL),(1760,'贾旭明3','男','1993-11-11','610122199311111234','已婚',1,'广东广州',4,'jiaxuming@qq.com','15644441234','广东省广州市天河区冼村路',78,15,33,'劳务合同','初中','通信工程','西北大学','2018-01-01','在职','00000027',5.25,'2018-04-01',NULL,'2018-01-01','2023-04-13',NULL),(1761,'张黎明3','男','1991-02-01','610144199102014569','已婚',1,'广东',6,'zhangliming@qq.com','18979994478','广东珠海',91,15,33,'劳动合同','高中','考古','清华大学','2018-01-01','在职','00000028',7,'2018-04-01',NULL,'2018-01-01','2025-01-30',NULL),(1762,'薛磊3','男','1992-07-01','610144199207017895','已婚',1,'陕西西安',13,'xuelei@qq.com','15648887741','西安市雁塔区',92,14,34,'劳动合同','初中','无','华胥中学','2018-01-01','在职','00000029',6,'2018-04-01',NULL,'2018-01-01','2024-01-17',NULL),(1763,'江南一点雨4','男','1990-01-01','610122199001011256','已婚',1,'陕西',13,'laowang@qq.com','18565558897','深圳市南山区',8,9,29,'劳动合同','本科','信息管理与信息系统','深圳大学','2018-01-01','在职','00000031',1,'2018-04-01',NULL,'2018-01-01','2019-01-01',NULL),(1764,'陈静4','女','1989-02-01','421288198902011234','已婚',1,'海南',1,'chenjing@qq.com','18795556693','海南省海口市美兰区',82,12,30,'劳动合同','高中','市场营销','武汉大学','2015-06-09','在职','00000032',3,'2015-09-10',NULL,'2015-06-09','2018-06-08',NULL),(1765,'赵琳浩4','男','1993-03-04','610122199303041456','未婚',1,'陕西',3,'zhao@qq.com','15698887795','陕西省西安市莲湖区',91,12,33,'劳动合同','博士','电子工程','哈尔滨理工大学','2018-01-01','在职','00000033',3.5,'2018-04-01',NULL,'2018-01-01','2021-07-14',NULL),(1766,'鹿存亮4','男','1990-01-03','610122199001031456','已婚',1,'陕西',3,'zhao@qq.com','15612347795','陕西省西安市莲湖区',92,12,34,'劳动合同','高中','电子工程','哈尔滨理工大学','2018-01-01','在职','00000034',3.5,'2018-04-01',NULL,'2018-01-01','2021-07-14',NULL),(1767,'姚森4','男','1991-02-05','610122199102058952','已婚',1,'河南',3,'yaosen@qq.com','14785559936','河南洛阳人民大道58号',92,15,34,'劳动合同','初中','室内装修设计','西北大学','2017-01-02','在职','00000035',7,'2017-04-02',NULL,'2017-01-02','2024-01-17',NULL),(1768,'云星4','女','1993-01-05','610122199301054789','已婚',1,'陕西西安',1,'yunxing@qq.com','15644442252','陕西西安新城区',92,16,34,'劳务合同','硕士','通信工程','西安电子科技学校','2018-01-01','在职','00000036',5.25,'2018-04-01',NULL,'2018-01-01','2023-04-13',NULL),(1769,'贾旭明4','男','1993-11-11','610122199311111234','已婚',1,'广东广州',4,'jiaxuming@qq.com','15644441234','广东省广州市天河区冼村路',78,15,33,'劳务合同','初中','通信工程','西北大学','2018-01-01','在职','00000037',5.25,'2018-04-01',NULL,'2018-01-01','2023-04-13',NULL),(1770,'张黎明2','男','1991-02-01','610144199102014569','已婚',1,'广东',6,'zhangliming@qq.com','18979994478','广东珠海',91,15,33,'劳动合同','高中','考古','清华大学','2018-01-01','在职','00000038',7,'2018-04-01',NULL,'2018-01-01','2025-01-30',NULL),(1771,'薛磊4','男','1992-07-01','610144199207017895','已婚',1,'陕西西安',13,'xuelei@qq.com','15648887741','西安市雁塔区',92,14,34,'劳动合同','初中','无','华胥中学','2018-01-01','在职','00000039',6,'2018-04-01',NULL,'2018-01-01','2024-01-17',NULL),(1772,'张洁4','女','1990-10-09','420177199010093652','未婚',1,'海南',5,'zhangjie@qq.com','13695557742','海口市美兰区',92,16,34,'劳动合同','高中','无','海南侨中','2018-01-01','在职','00000040',1,'2018-01-31',NULL,'2018-01-01','2019-01-01',NULL),(1773,'江南一点雨5','男','1990-01-01','610122199001011256','已婚',1,'陕西',13,'laowang@qq.com','18565558897','深圳市南山区',8,9,29,'劳动合同','本科','信息管理与信息系统','深圳大学','2018-01-01','在职','00000041',1,'2018-04-01',NULL,'2018-01-01','2019-01-01',NULL),(1774,'陈静5','女','1989-02-01','421288198902011234','已婚',1,'海南',1,'chenjing@qq.com','18795556693','海南省海口市美兰区',82,12,30,'劳动合同','高中','市场营销','武汉大学','2015-06-09','在职','00000042',3,'2015-09-10',NULL,'2015-06-09','2018-06-08',NULL),(1775,'赵琳浩5','男','1993-03-04','610122199303041456','未婚',1,'陕西',3,'zhao@qq.com','15698887795','陕西省西安市莲湖区',91,12,33,'劳动合同','博士','电子工程','哈尔滨理工大学','2018-01-01','在职','00000043',3.5,'2018-04-01',NULL,'2018-01-01','2021-07-14',NULL),(1776,'鹿存亮5','男','1990-01-03','610122199001031456','已婚',1,'陕西',3,'zhao@qq.com','15612347795','陕西省西安市莲湖区',92,12,34,'劳动合同','高中','电子工程','哈尔滨理工大学','2018-01-01','在职','00000044',3.5,'2018-04-01',NULL,'2018-01-01','2021-07-14',NULL),(1777,'姚森5','男','1991-02-05','610122199102058952','已婚',1,'河南',3,'yaosen@qq.com','14785559936','河南洛阳人民大道58号',92,15,34,'劳动合同','初中','室内装修设计','西北大学','2017-01-02','在职','00000045',7,'2017-04-02',NULL,'2017-01-02','2024-01-17',NULL),(1778,'云星5','女','1993-01-05','610122199301054789','已婚',1,'陕西西安',1,'yunxing@qq.com','15644442252','陕西西安新城区',92,16,34,'劳务合同','硕士','通信工程','西安电子科技学校','2018-01-01','在职','00000046',5.25,'2018-04-01',NULL,'2018-01-01','2023-04-13',NULL),(1779,'贾旭明5','男','1993-11-11','610122199311111234','已婚',1,'广东广州',4,'jiaxuming@qq.com','15644441234','广东省广州市天河区冼村路',78,15,33,'劳务合同','初中','通信工程','西北大学','2018-01-01','在职','00000047',5.25,'2018-04-01',NULL,'2018-01-01','2023-04-13',NULL),(1780,'张黎明5','男','1991-02-01','610144199102014569','已婚',1,'广东',6,'zhangliming@qq.com','18979994478','广东珠海',91,15,33,'劳动合同','高中','考古','清华大学','2018-01-01','在职','00000048',7,'2018-04-01',NULL,'2018-01-01','2025-01-30',NULL),(1781,'薛磊5','男','1992-07-01','610144199207017895','已婚',1,'陕西西安',13,'xuelei@qq.com','15648887741','西安市雁塔区',92,14,34,'劳动合同','初中','无','华胥中学','2018-01-01','在职','00000049',6,'2018-04-01',NULL,'2018-01-01','2024-01-17',NULL),(1782,'张洁5','女','1990-10-09','420177199010093652','未婚',1,'海南',5,'zhangjie@qq.com','13695557742','海口市美兰区',92,16,34,'劳动合同','高中','无','海南侨中','2018-01-01','在职','00000050',1,'2018-01-31',NULL,'2018-01-01','2019-01-01',NULL),(1783,'江南一点雨6','男','1990-01-01','610122199001011256','已婚',1,'陕西',13,'laowang@qq.com','18565558897','深圳市南山区',8,9,29,'劳动合同','本科','信息管理与信息系统','深圳大学','2018-01-01','在职','00000051',1,'2018-04-01',NULL,'2018-01-01','2019-01-01',NULL),(1784,'陈静6','女','1989-02-01','421288198902011234','已婚',1,'海南',1,'chenjing@qq.com','18795556693','海南省海口市美兰区',82,12,30,'劳动合同','高中','市场营销','武汉大学','2015-06-09','在职','00000052',3,'2015-09-10',NULL,'2015-06-09','2018-06-08',NULL),(1785,'赵琳浩6','男','1993-03-04','610122199303041456','未婚',1,'陕西',3,'zhao@qq.com','15698887795','陕西省西安市莲湖区',91,12,33,'劳动合同','博士','电子工程','哈尔滨理工大学','2018-01-01','在职','00000053',3.5,'2018-04-01',NULL,'2018-01-01','2021-07-14',NULL),(1786,'鹿存亮6','男','1990-01-03','610122199001031456','已婚',1,'陕西',3,'zhao@qq.com','15612347795','陕西省西安市莲湖区',92,12,34,'劳动合同','高中','电子工程','哈尔滨理工大学','2018-01-01','在职','00000054',3.5,'2018-04-01',NULL,'2018-01-01','2021-07-14',NULL),(1787,'姚森6','男','1991-02-05','610122199102058952','已婚',1,'河南',3,'yaosen@qq.com','14785559936','河南洛阳人民大道58号',92,15,34,'劳动合同','初中','室内装修设计','西北大学','2017-01-02','在职','00000055',7,'2017-04-02',NULL,'2017-01-02','2024-01-17',NULL),(1788,'云星6','女','1993-01-05','610122199301054789','已婚',1,'陕西西安',1,'yunxing@qq.com','15644442252','陕西西安新城区',92,16,34,'劳务合同','硕士','通信工程','西安电子科技学校','2018-01-01','在职','00000056',5.25,'2018-04-01',NULL,'2018-01-01','2023-04-13',NULL),(1789,'江南一点雨','男','1990-01-01','610122199001011256','已婚',1,'陕西',13,'laowang@qq.com','18565558897','深圳市南山区',8,9,29,'劳动合同','本科','信息管理与信息系统','深圳大学','2018-01-01','在职','00000001',1,NULL,NULL,'2018-01-01','2019-01-01',NULL),(1790,'陈静','女','1989-02-01','421288198902011234','已婚',1,'海南',1,'chenjing@qq.com','18795556693','海南省海口市美兰区',82,12,30,'劳动合同','高中','市场营销','武汉大学','2015-06-09','在职','00000002',3,NULL,NULL,'2015-06-09','2018-06-08',NULL),(1791,'赵琳浩','男','1993-03-04','610122199303041456','未婚',1,'陕西',3,'zhao@qq.com','15698887795','陕西省西安市莲湖区',91,12,33,'劳动合同','博士','电子工程','哈尔滨理工大学','2018-01-01','在职','00000003',3.5,NULL,NULL,'2018-01-01','2021-07-14',NULL),(1792,'鹿存亮','男','1990-01-03','610122199001031456','已婚',1,'陕西',3,'zhao@qq.com','15612347795','陕西省西安市莲湖区',92,12,34,'劳动合同','高中','电子工程','哈尔滨理工大学','2018-01-01','在职','00000004',3.5,NULL,NULL,'2018-01-01','2021-07-14',NULL),(1793,'姚森','男','1991-02-05','610122199102058952','已婚',1,'河南',3,'yaosen@qq.com','14785559936','河南洛阳人民大道58号',92,15,34,'劳动合同','初中','室内装修设计','西北大学','2017-01-02','在职','00000005',7,NULL,NULL,'2017-01-02','2024-01-17',NULL),(1794,'贾旭明','男','1993-11-11','610122199311111234','已婚',1,'广东广州',4,'jiaxuming@qq.com','15644441234','广东省广州市天河区冼村路',78,15,33,'劳务合同','初中','通信工程','西北大学','2018-01-01','在职','00000007',5.25,NULL,NULL,'2018-01-01','2023-04-13',NULL),(1795,'张黎明','男','1991-02-01','610144199102014569','已婚',1,'广东',6,'zhangliming@qq.com','18979994478','广东珠海',91,15,33,'劳动合同','高中','考古','清华大学','2018-01-01','在职','00000008',7,NULL,NULL,'2018-01-01','2025-01-30',NULL),(1796,'薛磊','男','1992-07-01','610144199207017895','已婚',1,'陕西西安',13,'xuelei@qq.com','15648887741','西安市雁塔区',92,14,34,'劳动合同','初中','无','华胥中学','2018-01-01','在职','00000009',6,NULL,NULL,'2018-01-01','2024-01-17',NULL),(1797,'张洁','女','1990-10-09','420177199010093652','未婚',1,'海南',5,'zhangjie@qq.com','13695557742','海口市美兰区',92,16,34,'劳动合同','高中','无','海南侨中','2018-01-01','在职','00000010',1,NULL,NULL,'2018-01-01','2019-01-01',NULL),(1798,'江南一点雨2','男','1990-01-01','610122199001011256','已婚',1,'陕西',13,'laowang@qq.com','18565558897','深圳市南山区',8,9,29,'劳动合同','本科','信息管理与信息系统','深圳大学','2018-01-01','在职','00000011',1,NULL,NULL,'2018-01-01','2019-01-01',NULL),(1799,'陈静2','女','1989-02-01','421288198902011234','已婚',1,'海南',1,'chenjing@qq.com','18795556693','海南省海口市美兰区',82,12,30,'劳动合同','高中','市场营销','武汉大学','2015-06-09','在职','00000012',3,NULL,NULL,'2015-06-09','2018-06-08',NULL),(1800,'赵琳浩2','男','1993-03-04','610122199303041456','未婚',1,'陕西',3,'zhao@qq.com','15698887795','陕西省西安市莲湖区',91,12,33,'劳动合同','博士','电子工程','哈尔滨理工大学','2018-01-01','在职','00000013',3.5,NULL,NULL,'2018-01-01','2021-07-14',NULL),(1801,'鹿存亮2','男','1990-01-03','610122199001031456','已婚',1,'陕西',3,'zhao@qq.com','15612347795','陕西省西安市莲湖区',92,12,34,'劳动合同','高中','电子工程','哈尔滨理工大学','2018-01-01','在职','00000014',3.5,NULL,NULL,'2018-01-01','2021-07-14',NULL),(1802,'姚森2','男','1991-02-05','610122199102058952','已婚',1,'河南',3,'yaosen@qq.com','14785559936','河南洛阳人民大道58号',92,15,34,'劳动合同','初中','室内装修设计','西北大学','2017-01-02','在职','00000015',7,NULL,NULL,'2017-01-02','2024-01-17',NULL),(1803,'云星2','女','1993-01-05','610122199301054789','已婚',1,'陕西西安',1,'yunxing@qq.com','15644442252','陕西西安新城区',92,16,34,'劳务合同','硕士','通信工程','西安电子科技学校','2018-01-01','在职','00000016',5.25,NULL,NULL,'2018-01-01','2023-04-13',NULL),(1804,'贾旭明2','男','1993-11-11','610122199311111234','已婚',1,'广东广州',4,'jiaxuming@qq.com','15644441234','广东省广州市天河区冼村路',78,15,33,'劳务合同','初中','通信工程','西北大学','2018-01-01','在职','00000017',5.25,NULL,NULL,'2018-01-01','2023-04-13',NULL),(1805,'王一亭','男','1991-02-01','610144199102014569','已婚',1,'广东',6,'zhangliming@qq.com','18979994478','广东珠海',91,15,33,'劳动合同','高中','考古','清华大学','2018-01-01','在职','00000018',7,NULL,NULL,'2018-01-01','2025-01-30',NULL),(1806,'薛磊2','男','1992-07-01','610144199207017895','已婚',1,'陕西西安',13,'xuelei@qq.com','15648887741','西安市雁塔区',92,14,34,'劳动合同','初中','无','华胥中学','2018-01-01','在职','00000019',1,NULL,NULL,'2018-01-01','2019-01-01',NULL),(1807,'张洁2','女','1990-10-09','420177199010093652','未婚',1,'海南',5,'zhangjie@qq.com','13695557742','海口市美兰区',92,16,34,'劳动合同','高中','无','海南侨中','2018-01-01','在职','00000020',1,NULL,NULL,'2018-01-01','2019-01-01',NULL),(1808,'江南一点雨3','男','1990-01-01','610122199001011256','已婚',1,'陕西',13,'laowang@qq.com','18565558897','深圳市南山区',8,9,29,'劳动合同','本科','信息管理与信息系统','深圳大学','2018-01-01','在职','00000021',1,NULL,NULL,'2018-01-01','2019-01-01',NULL),(1809,'陈静3','女','1989-02-01','421288198902011234','已婚',1,'海南',1,'chenjing@qq.com','18795556693','海南省海口市美兰区',82,12,30,'劳动合同','高中','市场营销','武汉大学','2015-06-09','在职','00000022',3,NULL,NULL,'2015-06-09','2018-06-08',NULL),(1810,'鹿存亮3','男','1990-01-03','610122199001031456','已婚',1,'陕西',3,'zhao@qq.com','15612347795','陕西省西安市莲湖区',92,12,34,'劳动合同','高中','电子工程','哈尔滨理工大学','2018-01-01','在职','00000024',3.5,NULL,NULL,'2018-01-01','2021-07-14',NULL),(1811,'姚森3','男','1991-02-05','610122199102058952','已婚',1,'河南',3,'yaosen@qq.com','14785559936','河南洛阳人民大道58号',92,15,34,'劳动合同','初中','室内装修设计','西北大学','2017-01-02','在职','00000025',7,NULL,NULL,'2017-01-02','2024-01-17',NULL),(1812,'云星3','女','1993-01-05','610122199301054789','已婚',1,'陕西西安',1,'yunxing@qq.com','15644442252','陕西西安新城区',92,16,34,'劳务合同','硕士','通信工程','西安电子科技学校','2018-01-01','在职','00000026',5.25,NULL,NULL,'2018-01-01','2023-04-13',NULL),(1813,'贾旭明3','男','1993-11-11','610122199311111234','已婚',1,'广东广州',4,'jiaxuming@qq.com','15644441234','广东省广州市天河区冼村路',78,15,33,'劳务合同','初中','通信工程','西北大学','2018-01-01','在职','00000027',5.25,NULL,NULL,'2018-01-01','2023-04-13',NULL),(1814,'张黎明3','男','1991-02-01','610144199102014569','已婚',1,'广东',6,'zhangliming@qq.com','18979994478','广东珠海',91,15,33,'劳动合同','高中','考古','清华大学','2018-01-01','在职','00000028',7,NULL,NULL,'2018-01-01','2025-01-30',NULL),(1815,'薛磊3','男','1992-07-01','610144199207017895','已婚',1,'陕西西安',13,'xuelei@qq.com','15648887741','西安市雁塔区',92,14,34,'劳动合同','初中','无','华胥中学','2018-01-01','在职','00000029',6,NULL,NULL,'2018-01-01','2024-01-17',NULL),(1816,'江南一点雨4','男','1990-01-01','610122199001011256','已婚',1,'陕西',13,'laowang@qq.com','18565558897','深圳市南山区',8,9,29,'劳动合同','本科','信息管理与信息系统','深圳大学','2018-01-01','在职','00000031',1,NULL,NULL,'2018-01-01','2019-01-01',NULL),(1817,'陈静4','女','1989-02-01','421288198902011234','已婚',1,'海南',1,'chenjing@qq.com','18795556693','海南省海口市美兰区',82,12,30,'劳动合同','高中','市场营销','武汉大学','2015-06-09','在职','00000032',3,NULL,NULL,'2015-06-09','2018-06-08',NULL),(1818,'赵琳浩4','男','1993-03-04','610122199303041456','未婚',1,'陕西',3,'zhao@qq.com','15698887795','陕西省西安市莲湖区',91,12,33,'劳动合同','博士','电子工程','哈尔滨理工大学','2018-01-01','在职','00000033',3.5,NULL,NULL,'2018-01-01','2021-07-14',NULL),(1819,'鹿存亮4','男','1990-01-03','610122199001031456','已婚',1,'陕西',3,'zhao@qq.com','15612347795','陕西省西安市莲湖区',92,12,34,'劳动合同','高中','电子工程','哈尔滨理工大学','2018-01-01','在职','00000034',3.5,NULL,NULL,'2018-01-01','2021-07-14',NULL),(1820,'姚森4','男','1991-02-05','610122199102058952','已婚',1,'河南',3,'yaosen@qq.com','14785559936','河南洛阳人民大道58号',92,15,34,'劳动合同','初中','室内装修设计','西北大学','2017-01-02','在职','00000035',7,NULL,NULL,'2017-01-02','2024-01-17',NULL),(1821,'云星4','女','1993-01-05','610122199301054789','已婚',1,'陕西西安',1,'yunxing@qq.com','15644442252','陕西西安新城区',92,16,34,'劳务合同','硕士','通信工程','西安电子科技学校','2018-01-01','在职','00000036',5.25,NULL,NULL,'2018-01-01','2023-04-13',NULL),(1822,'贾旭明4','男','1993-11-11','610122199311111234','已婚',1,'广东广州',4,'jiaxuming@qq.com','15644441234','广东省广州市天河区冼村路',78,15,33,'劳务合同','初中','通信工程','西北大学','2018-01-01','在职','00000037',5.25,NULL,NULL,'2018-01-01','2023-04-13',NULL),(1823,'谢工','女','1970-01-01','618177197001011234','离异',1,'江苏',1,'584991843@qq.com','18558887788','北京',91,12,29,'劳动合同','本科','计算机软件','南华大学','2018-01-01','在职','00000038',5,'2019-01-01',NULL,'2018-01-01','2023-01-01',NULL),(1824,'林昭亮','男','1990-01-01','610122199809091234','已婚',1,'广东',13,'584991843@qq.com','16767776654','广东深圳',91,15,33,'劳动合同','大专','计算机软件','广东职业技术学院','2018-01-01','在职','00000039',5,'2018-04-01',NULL,'2018-01-01','2023-01-01',NULL),(1825,'11','男','2018-01-01','610122201801011234','已婚',1,'1',1,'584991843@qq.com','111','1',89,9,29,'劳动合同','本科','1','1','2018-01-01','在职','00000040',4,'2018-04-01',NULL,'2018-01-01','2022-01-26',NULL),(1826,'1','男','2018-01-01','610188199809091234','已婚',1,'1',1,'584991843@qq.com','1','1',89,9,29,'劳动合同','大专','1','1','2018-01-31','在职','00000041',1,'2018-01-31',NULL,'2018-01-31','2019-01-31',NULL),(1827,'1','男','2018-01-01','610122199909090000','已婚',1,'1',1,'584991843@qq.com','1','1',78,9,29,'劳动合同','大专','1','1','2018-01-31','在职','00000042',1,'2018-01-31',NULL,'2018-01-31','2019-01-31',NULL),(1828,'1','男','2018-01-01','610122199909090000','已婚',1,'1',1,'584991843@qq.com','1','1',81,9,29,'劳动合同','大专','1','1','2018-01-31','在职','00000043',0,'2018-01-31',NULL,'2018-01-31','2018-01-31',NULL),(1829,'1','男','2018-01-01','610122199909099999','已婚',1,'1',1,'584991843@qq.com','1','1',87,9,29,'劳动合同','大专','1','1','2018-01-01','在职','00000044',0,'2018-01-01',NULL,'2018-01-01','2018-01-31',NULL),(1830,'1','男','2018-01-01','610122199909099999','已婚',1,'1',1,'584991843@qq.com','1','1',78,9,29,'劳动合同','大专','1','1','2018-01-01','在职','00000045',0,'2018-01-01',NULL,'2018-01-01','2018-01-31',NULL),(1831,'林伯渠','男','2018-01-01','610122199909099999','未婚',1,'1',1,'584991843@qq.com','1','1',8,9,29,'劳动合同','大专','1','1','2018-01-31','在职','00000046',0,'2018-01-31',NULL,'2018-01-31','2018-01-31',NULL),(1832,'1','男','2018-01-01','610122199909091234','已婚',1,'1',1,'584991843@qq.com','1','1',8,9,29,'劳动合同','大专','1','1','2018-01-31','在职','00000047',0,'2018-01-31',NULL,'2018-01-31','2018-01-31',NULL),(1833,'江南一点雨','男','1990-01-01','610122199001011256','已婚',1,'陕西',13,'laowang@qq.com','18565558897','深圳市南山区',5,9,29,'劳务合同','本科','信息管理与信息系统','深圳大学','2018-01-01','在职','00000001',2,NULL,NULL,'2018-01-01','2020-01-01',NULL),(1834,'陈静','女','1989-02-01','421288198902011234','已婚',1,'海南',1,'chenjing@qq.com','18795556693','海南省海口市美兰区',8,12,30,'劳动合同','高中','市场营销','武汉大学','2015-06-09','在职','00000002',3,NULL,NULL,'2015-06-09','2018-06-08',NULL),(1835,'赵琳浩','男','1993-03-04','610122199303041456','未婚',1,'陕西',3,'zhao@qq.com','15698887795','陕西省西安市莲湖区',91,12,33,'劳动合同','博士','电子工程','哈尔滨理工大学','2018-01-01','在职','00000003',3.5,NULL,NULL,'2018-01-01','2021-07-14',NULL),(1836,'鹿存亮','男','1990-01-03','610122199001031456','已婚',1,'陕西',3,'zhao@qq.com','15612347795','陕西省西安市莲湖区',92,12,34,'劳动合同','高中','电子工程','哈尔滨理工大学','2018-01-01','在职','00000004',3.5,NULL,NULL,'2018-01-01','2021-07-14',NULL),(1837,'姚森','男','1991-02-05','610122199102058952','已婚',1,'河南',3,'yaosen@qq.com','14785559936','河南洛阳人民大道58号',92,15,34,'劳动合同','硕士','室内装修设计','西北大学','2017-01-02','在职','00000005',7,NULL,NULL,'2017-01-02','2024-01-17',NULL),(1838,'云星','女','1993-01-05','610122199301054789','已婚',1,'陕西西安',1,'yunxing@qq.com','15644442252','陕西西安新城区',92,16,34,'劳务合同','硕士','通信工程','西安电子科技学校','2018-01-01','在职','00000006',5.25,NULL,NULL,'2018-01-01','2023-04-13',NULL),(1839,'贾旭明','男','1993-11-11','610122199311111234','已婚',1,'广东广州',4,'jiaxuming@qq.com','15644441234','广东省广州市天河区冼村路',78,15,33,'劳务合同','初中','通信工程','西北大学','2018-01-01','在职','00000007',5.25,NULL,NULL,'2018-01-01','2023-04-13',NULL),(1840,'张黎明','男','1991-02-01','610144199102014569','已婚',1,'广东',6,'zhangliming@qq.com','18979994478','广东珠海',91,15,33,'劳动合同','高中','考古','清华大学','2018-01-01','在职','00000008',7,NULL,NULL,'2018-01-01','2025-01-30',NULL),(1841,'薛磊','男','1992-07-01','610144199207017895','已婚',1,'陕西西安',13,'xuelei@qq.com','15648887741','西安市雁塔区',92,14,34,'劳动合同','初中','无','华胥中学','2018-01-01','在职','00000009',6,NULL,NULL,'2018-01-01','2024-01-17',NULL),(1842,'张洁','女','1990-10-09','420177199010093652','未婚',1,'海南',5,'zhangjie@qq.com','13695557742','海口市美兰区',92,16,34,'劳动合同','高中','无','海南侨中','2018-01-01','在职','00000010',1,NULL,NULL,'2018-01-01','2019-01-01',NULL),(1843,'江南一点雨2','男','1990-01-01','610122199001011256','已婚',1,'陕西',13,'laowang@qq.com','18565558897','深圳市南山区',91,9,29,'劳动合同','本科','信息管理与信息系统','深圳大学','2018-01-01','在职','00000011',1,NULL,NULL,'2018-01-01','2019-01-01',NULL),(1844,'陈静2','女','1989-02-01','421288198902011234','已婚',1,'海南',1,'chenjing@qq.com','18795556693','海南省海口市美兰区',82,12,30,'劳动合同','高中','市场营销','武汉大学','2015-06-09','在职','00000012',3,NULL,NULL,'2015-06-09','2018-06-08',NULL),(1845,'赵琳浩2','男','1993-03-04','610122199303041456','未婚',1,'陕西',3,'zhao@qq.com','15698887795','陕西省西安市莲湖区',91,12,33,'劳动合同','博士','电子工程','哈尔滨理工大学','2018-01-01','在职','00000013',3.5,NULL,NULL,'2018-01-01','2021-07-14',NULL),(1846,'鹿存亮2','男','1990-01-03','610122199001031456','已婚',1,'陕西',3,'zhao@qq.com','15612347795','陕西省西安市莲湖区',92,12,34,'劳动合同','高中','电子工程','哈尔滨理工大学','2018-01-01','在职','00000014',3.5,NULL,NULL,'2018-01-01','2021-07-14',NULL),(1847,'姚森2','男','1991-02-05','610122199102058952','已婚',1,'河南',3,'yaosen@qq.com','14785559936','河南洛阳人民大道58号',92,15,34,'劳动合同','初中','室内装修设计','西北大学','2017-01-02','在职','00000015',7,NULL,NULL,'2017-01-02','2024-01-17',NULL),(1848,'云星2','女','1993-01-05','610122199301054789','已婚',1,'陕西西安',1,'yunxing@qq.com','15644442252','陕西西安新城区',92,16,34,'劳务合同','硕士','通信工程','西安电子科技学校','2018-01-01','在职','00000016',5.25,NULL,NULL,'2018-01-01','2023-04-13',NULL),(1849,'贾旭明2','男','1993-11-11','610122199311111234','已婚',1,'广东广州',4,'jiaxuming@qq.com','15644441234','广东省广州市天河区冼村路',78,15,33,'劳务合同','初中','通信工程','西北大学','2018-01-01','在职','00000017',5.25,NULL,NULL,'2018-01-01','2023-04-13',NULL),(1850,'王一亭','男','1991-02-01','610144199102014569','已婚',1,'广东',6,'zhangliming@qq.com','18979994478','广东珠海',91,15,33,'劳动合同','高中','考古','清华大学','2018-01-01','在职','00000018',7,NULL,NULL,'2018-01-01','2025-01-30',NULL),(1851,'薛磊2','男','1992-07-01','610144199207017895','已婚',1,'陕西西安',13,'xuelei@qq.com','15648887741','西安市雁塔区',92,14,34,'劳动合同','初中','无','华胥中学','2018-01-01','在职','00000019',1,NULL,NULL,'2018-01-01','2019-01-01',NULL),(1852,'张洁2','女','1990-10-09','420177199010093652','未婚',1,'海南',5,'zhangjie@qq.com','13695557742','海口市美兰区',92,16,34,'劳动合同','高中','无','海南侨中','2018-01-01','在职','00000020',1,NULL,NULL,'2018-01-01','2019-01-01',NULL),(1853,'江南一点雨3','男','1990-01-01','610122199001011256','已婚',1,'陕西',13,'laowang@qq.com','18565558897','深圳市南山区',8,9,29,'劳动合同','本科','信息管理与信息系统','深圳大学','2018-01-01','在职','00000021',1,NULL,NULL,'2018-01-01','2019-01-01',NULL),(1854,'陈静3','女','1989-02-01','421288198902011234','已婚',1,'海南',1,'chenjing@qq.com','18795556693','海南省海口市美兰区',82,12,30,'劳动合同','高中','市场营销','武汉大学','2015-06-09','在职','00000022',3,NULL,NULL,'2015-06-09','2018-06-08',NULL),(1855,'鹿存亮3','男','1990-01-03','610122199001031456','已婚',1,'陕西',3,'zhao@qq.com','15612347795','陕西省西安市莲湖区',92,12,34,'劳动合同','高中','电子工程','哈尔滨理工大学','2018-01-01','在职','00000024',3.5,NULL,NULL,'2018-01-01','2021-07-14',NULL),(1856,'姚森3','男','1991-02-05','610122199102058952','已婚',1,'河南',3,'yaosen@qq.com','14785559936','河南洛阳人民大道58号',92,15,34,'劳动合同','初中','室内装修设计','西北大学','2017-01-02','在职','00000025',7,NULL,NULL,'2017-01-02','2024-01-17',NULL),(1857,'云星3','女','1993-01-05','610122199301054789','已婚',1,'陕西西安',1,'yunxing@qq.com','15644442252','陕西西安新城区',92,16,34,'劳务合同','硕士','通信工程','西安电子科技学校','2018-01-01','在职','00000026',5.25,NULL,NULL,'2018-01-01','2023-04-13',NULL),(1858,'贾旭明3','男','1993-11-11','610122199311111234','已婚',1,'广东广州',4,'jiaxuming@qq.com','15644441234','广东省广州市天河区冼村路',78,15,33,'劳务合同','初中','通信工程','西北大学','2018-01-01','在职','00000027',5.25,NULL,NULL,'2018-01-01','2023-04-13',NULL),(1859,'张黎明3','男','1991-02-01','610144199102014569','已婚',1,'广东',6,'zhangliming@qq.com','18979994478','广东珠海',91,15,33,'劳动合同','高中','考古','清华大学','2018-01-01','在职','00000028',7,NULL,NULL,'2018-01-01','2025-01-30',NULL),(1860,'薛磊3','男','1992-07-01','610144199207017895','已婚',1,'陕西西安',13,'xuelei@qq.com','15648887741','西安市雁塔区',92,14,34,'劳动合同','初中','无','华胥中学','2018-01-01','在职','00000029',6,NULL,NULL,'2018-01-01','2024-01-17',NULL),(1861,'江南一点雨4','男','1990-01-01','610122199001011256','已婚',1,'陕西',13,'laowang@qq.com','18565558897','深圳市南山区',8,9,29,'劳动合同','本科','信息管理与信息系统','深圳大学','2018-01-01','在职','00000031',1,NULL,NULL,'2018-01-01','2019-01-01',NULL),(1862,'陈静4','女','1989-02-01','421288198902011234','已婚',1,'海南',1,'chenjing@qq.com','18795556693','海南省海口市美兰区',82,12,30,'劳动合同','高中','市场营销','武汉大学','2015-06-09','在职','00000032',3,NULL,NULL,'2015-06-09','2018-06-08',NULL),(1863,'赵琳浩4','男','1993-03-04','610122199303041456','未婚',1,'陕西',3,'zhao@qq.com','15698887795','陕西省西安市莲湖区',91,12,33,'劳动合同','博士','电子工程','哈尔滨理工大学','2018-01-01','在职','00000033',3.5,NULL,NULL,'2018-01-01','2021-07-14',NULL),(1864,'鹿存亮4','男','1990-01-03','610122199001031456','已婚',1,'陕西',3,'zhao@qq.com','15612347795','陕西省西安市莲湖区',92,12,34,'劳动合同','高中','电子工程','哈尔滨理工大学','2018-01-01','在职','00000034',3.5,NULL,NULL,'2018-01-01','2021-07-14',NULL),(1865,'姚森4','男','1991-02-05','610122199102058952','已婚',1,'河南',3,'yaosen@qq.com','14785559936','河南洛阳人民大道58号',92,15,34,'劳动合同','初中','室内装修设计','西北大学','2017-01-02','在职','00000035',7,NULL,NULL,'2017-01-02','2024-01-17',NULL),(1866,'云星4','女','1993-01-05','610122199301054789','已婚',1,'陕西西安',1,'yunxing@qq.com','15644442252','陕西西安新城区',92,16,34,'劳务合同','硕士','通信工程','西安电子科技学校','2018-01-01','在职','00000036',5.25,NULL,NULL,'2018-01-01','2023-04-13',NULL),(1867,'贾旭明4','男','1993-11-11','610122199311111234','已婚',1,'广东广州',4,'jiaxuming@qq.com','15644441234','广东省广州市天河区冼村路',78,15,33,'劳务合同','初中','通信工程','西北大学','2018-01-01','在职','00000037',5.25,NULL,NULL,'2018-01-01','2023-04-13',NULL),(1868,'张黎明2','男','1991-02-01','610144199102014569','已婚',1,'广东',6,'zhangliming@qq.com','18979994478','广东珠海',91,15,33,'劳动合同','高中','考古','清华大学','2018-01-01','在职','00000038',7,NULL,NULL,'2018-01-01','2025-01-30',NULL),(1869,'薛磊4','男','1992-07-01','610144199207017895','已婚',1,'陕西西安',13,'xuelei@qq.com','15648887741','西安市雁塔区',92,14,34,'劳动合同','初中','无','华胥中学','2018-01-01','在职','00000039',6,NULL,NULL,'2018-01-01','2024-01-17',NULL),(1870,'张洁4','女','1990-10-09','420177199010093652','未婚',1,'海南',5,'zhangjie@qq.com','13695557742','海口市美兰区',92,16,34,'劳动合同','高中','无','海南侨中','2018-01-01','在职','00000040',1,NULL,NULL,'2018-01-01','2019-01-01',NULL),(1871,'江南一点雨5','男','1990-01-01','610122199001011256','已婚',1,'陕西',13,'laowang@qq.com','18565558897','深圳市南山区',8,9,29,'劳动合同','本科','信息管理与信息系统','深圳大学','2018-01-01','在职','00000041',1,NULL,NULL,'2018-01-01','2019-01-01',NULL),(1872,'陈静5','女','1989-02-01','421288198902011234','已婚',1,'海南',1,'chenjing@qq.com','18795556693','海南省海口市美兰区',82,12,30,'劳动合同','高中','市场营销','武汉大学','2015-06-09','在职','00000042',3,NULL,NULL,'2015-06-09','2018-06-08',NULL),(1873,'赵琳浩5','男','1993-03-04','610122199303041456','未婚',1,'陕西',3,'zhao@qq.com','15698887795','陕西省西安市莲湖区',91,12,33,'劳动合同','博士','电子工程','哈尔滨理工大学','2018-01-01','在职','00000043',3.5,NULL,NULL,'2018-01-01','2021-07-14',NULL),(1874,'鹿存亮5','男','1990-01-03','610122199001031456','已婚',1,'陕西',3,'zhao@qq.com','15612347795','陕西省西安市莲湖区',92,12,34,'劳动合同','高中','电子工程','哈尔滨理工大学','2018-01-01','在职','00000044',3.5,NULL,NULL,'2018-01-01','2021-07-14',NULL),(1875,'姚森5','男','1991-02-05','610122199102058952','已婚',1,'河南',3,'yaosen@qq.com','14785559936','河南洛阳人民大道58号',92,15,34,'劳动合同','初中','室内装修设计','西北大学','2017-01-02','在职','00000045',7,NULL,NULL,'2017-01-02','2024-01-17',NULL),(1876,'云星5','女','1993-01-05','610122199301054789','已婚',1,'陕西西安',1,'yunxing@qq.com','15644442252','陕西西安新城区',92,16,34,'劳务合同','硕士','通信工程','西安电子科技学校','2018-01-01','在职','00000046',5.25,NULL,NULL,'2018-01-01','2023-04-13',NULL),(1877,'贾旭明5','男','1993-11-11','610122199311111234','已婚',1,'广东广州',4,'jiaxuming@qq.com','15644441234','广东省广州市天河区冼村路',78,15,33,'劳务合同','初中','通信工程','西北大学','2018-01-01','在职','00000047',5.25,NULL,NULL,'2018-01-01','2023-04-13',NULL),(1878,'张黎明5','男','1991-02-01','610144199102014569','已婚',1,'广东',6,'zhangliming@qq.com','18979994478','广东珠海',91,15,33,'劳动合同','高中','考古','清华大学','2018-01-01','在职','00000048',7,NULL,NULL,'2018-01-01','2025-01-30',NULL),(1879,'薛磊5','男','1992-07-01','610144199207017895','已婚',1,'陕西西安',13,'xuelei@qq.com','15648887741','西安市雁塔区',92,14,34,'劳动合同','初中','无','华胥中学','2018-01-01','在职','00000049',6,NULL,NULL,'2018-01-01','2024-01-17',NULL),(1880,'张洁5','女','1990-10-09','420177199010093652','未婚',1,'海南',5,'zhangjie@qq.com','13695557742','海口市美兰区',92,16,34,'劳动合同','高中','无','海南侨中','2018-01-01','在职','00000050',1,NULL,NULL,'2018-01-01','2019-01-01',NULL),(1881,'江南一点雨6','男','1990-01-01','610122199001011256','已婚',1,'陕西',13,'laowang@qq.com','18565558897','深圳市南山区',8,9,29,'劳动合同','本科','信息管理与信息系统','深圳大学','2018-01-01','在职','00000051',1,NULL,NULL,'2018-01-01','2019-01-01',NULL),(1882,'陈静6','女','1989-02-01','421288198902011234','已婚',1,'海南',1,'chenjing@qq.com','18795556693','海南省海口市美兰区',82,12,30,'劳动合同','高中','市场营销','武汉大学','2015-06-09','在职','00000052',3,NULL,NULL,'2015-06-09','2018-06-08',NULL),(1883,'赵琳浩6','男','1993-03-04','610122199303041456','未婚',1,'陕西',3,'zhao@qq.com','15698887795','陕西省西安市莲湖区',91,12,33,'劳动合同','博士','电子工程','哈尔滨理工大学','2018-01-01','在职','00000053',3.5,NULL,NULL,'2018-01-01','2021-07-14',NULL),(1884,'鹿存亮6','男','1990-01-03','610122199001031456','已婚',1,'陕西',3,'zhao@qq.com','15612347795','陕西省西安市莲湖区',92,12,34,'劳动合同','高中','电子工程','哈尔滨理工大学','2018-01-01','在职','00000054',3.5,NULL,NULL,'2018-01-01','2021-07-14',NULL),(1885,'姚森6','男','1991-02-05','610122199102058952','已婚',1,'河南',3,'yaosen@qq.com','14785559936','河南洛阳人民大道58号',92,15,34,'劳动合同','初中','室内装修设计','西北大学','2017-01-02','在职','00000055',7,NULL,NULL,'2017-01-02','2024-01-17',NULL),(1886,'云星6','女','1993-01-05','610122199301054789','已婚',1,'陕西西安',1,'yunxing@qq.com','15644442252','陕西西安新城区',92,16,34,'劳务合同','硕士','通信工程','西安电子科技学校','2018-01-01','在职','00000056',5.25,NULL,NULL,'2018-01-01','2023-04-13',NULL),(1887,'江南一点雨','男','1990-01-01','610122199001011256','已婚',1,'陕西',13,'laowang@qq.com','18565558897','深圳市南山区',8,9,29,'劳动合同','本科','信息管理与信息系统','深圳大学','2018-01-01','在职','00000001',1,NULL,NULL,'2018-01-01','2019-01-01',NULL),(1888,'陈静','女','1989-02-01','421288198902011234','已婚',1,'海南',1,'chenjing@qq.com','18795556693','海南省海口市美兰区',82,12,30,'劳动合同','高中','市场营销','武汉大学','2015-06-09','在职','00000002',3,NULL,NULL,'2015-06-09','2018-06-08',NULL),(1889,'赵琳浩','男','1993-03-04','610122199303041456','未婚',1,'陕西',3,'zhao@qq.com','15698887795','陕西省西安市莲湖区',91,12,33,'劳动合同','博士','电子工程','哈尔滨理工大学','2018-01-01','在职','00000003',3.5,NULL,NULL,'2018-01-01','2021-07-14',NULL),(1890,'鹿存亮','男','1990-01-03','610122199001031456','已婚',1,'陕西',3,'zhao@qq.com','15612347795','陕西省西安市莲湖区',92,12,34,'劳动合同','高中','电子工程','哈尔滨理工大学','2018-01-01','在职','00000004',3.5,NULL,NULL,'2018-01-01','2021-07-14',NULL),(1891,'姚森','男','1991-02-05','610122199102058952','已婚',1,'河南',3,'yaosen@qq.com','14785559936','河南洛阳人民大道58号',92,15,34,'劳动合同','初中','室内装修设计','西北大学','2017-01-02','在职','00000005',7,NULL,NULL,'2017-01-02','2024-01-17',NULL),(1892,'贾旭明','男','1993-11-11','610122199311111234','已婚',1,'广东广州',4,'jiaxuming@qq.com','15644441234','广东省广州市天河区冼村路',78,15,33,'劳务合同','初中','通信工程','西北大学','2018-01-01','在职','00000007',5.25,NULL,NULL,'2018-01-01','2023-04-13',NULL),(1893,'张黎明','男','1991-02-01','610144199102014569','已婚',1,'广东',6,'zhangliming@qq.com','18979994478','广东珠海',91,15,33,'劳动合同','高中','考古','清华大学','2018-01-01','在职','00000008',7,NULL,NULL,'2018-01-01','2025-01-30',NULL),(1894,'薛磊','男','1992-07-01','610144199207017895','已婚',1,'陕西西安',13,'xuelei@qq.com','15648887741','西安市雁塔区',92,14,34,'劳动合同','初中','无','华胥中学','2018-01-01','在职','00000009',6,NULL,NULL,'2018-01-01','2024-01-17',NULL),(1895,'张洁','女','1990-10-09','420177199010093652','未婚',1,'海南',5,'zhangjie@qq.com','13695557742','海口市美兰区',92,16,34,'劳动合同','高中','无','海南侨中','2018-01-01','在职','00000010',1,NULL,NULL,'2018-01-01','2019-01-01',NULL),(1896,'江南一点雨2','男','1990-01-01','610122199001011256','已婚',1,'陕西',13,'laowang@qq.com','18565558897','深圳市南山区',8,9,29,'劳动合同','本科','信息管理与信息系统','深圳大学','2018-01-01','在职','00000011',1,NULL,NULL,'2018-01-01','2019-01-01',NULL),(1897,'陈静2','女','1989-02-01','421288198902011234','已婚',1,'海南',1,'chenjing@qq.com','18795556693','海南省海口市美兰区',82,12,30,'劳动合同','高中','市场营销','武汉大学','2015-06-09','在职','00000012',3,NULL,NULL,'2015-06-09','2018-06-08',NULL),(1898,'赵琳浩2','男','1993-03-04','610122199303041456','未婚',1,'陕西',3,'zhao@qq.com','15698887795','陕西省西安市莲湖区',91,12,33,'劳动合同','博士','电子工程','哈尔滨理工大学','2018-01-01','在职','00000013',3.5,NULL,NULL,'2018-01-01','2021-07-14',NULL),(1899,'鹿存亮2','男','1990-01-03','610122199001031456','已婚',1,'陕西',3,'zhao@qq.com','15612347795','陕西省西安市莲湖区',92,12,34,'劳动合同','高中','电子工程','哈尔滨理工大学','2018-01-01','在职','00000014',3.5,NULL,NULL,'2018-01-01','2021-07-14',NULL),(1900,'姚森2','男','1991-02-05','610122199102058952','已婚',1,'河南',3,'yaosen@qq.com','14785559936','河南洛阳人民大道58号',92,15,34,'劳动合同','初中','室内装修设计','西北大学','2017-01-02','在职','00000015',7,NULL,NULL,'2017-01-02','2024-01-17',NULL),(1901,'云星2','女','1993-01-05','610122199301054789','已婚',1,'陕西西安',1,'yunxing@qq.com','15644442252','陕西西安新城区',92,16,34,'劳务合同','硕士','通信工程','西安电子科技学校','2018-01-01','在职','00000016',5.25,NULL,NULL,'2018-01-01','2023-04-13',NULL),(1902,'贾旭明2','男','1993-11-11','610122199311111234','已婚',1,'广东广州',4,'jiaxuming@qq.com','15644441234','广东省广州市天河区冼村路',78,15,33,'劳务合同','初中','通信工程','西北大学','2018-01-01','在职','00000017',5.25,NULL,NULL,'2018-01-01','2023-04-13',NULL),(1903,'王一亭','男','1991-02-01','610144199102014569','已婚',1,'广东',6,'zhangliming@qq.com','18979994478','广东珠海',91,15,33,'劳动合同','高中','考古','清华大学','2018-01-01','在职','00000018',7,NULL,NULL,'2018-01-01','2025-01-30',NULL),(1904,'薛磊2','男','1992-07-01','610144199207017895','已婚',1,'陕西西安',13,'xuelei@qq.com','15648887741','西安市雁塔区',92,14,34,'劳动合同','初中','无','华胥中学','2018-01-01','在职','00000019',1,NULL,NULL,'2018-01-01','2019-01-01',NULL),(1905,'张洁2','女','1990-10-09','420177199010093652','未婚',1,'海南',5,'zhangjie@qq.com','13695557742','海口市美兰区',92,16,34,'劳动合同','高中','无','海南侨中','2018-01-01','在职','00000020',1,NULL,NULL,'2018-01-01','2019-01-01',NULL),(1906,'江南一点雨3','男','1990-01-01','610122199001011256','已婚',1,'陕西',13,'laowang@qq.com','18565558897','深圳市南山区',8,9,29,'劳动合同','本科','信息管理与信息系统','深圳大学','2018-01-01','在职','00000021',1,NULL,NULL,'2018-01-01','2019-01-01',NULL),(1907,'陈静3','女','1989-02-01','421288198902011234','已婚',1,'海南',1,'chenjing@qq.com','18795556693','海南省海口市美兰区',82,12,30,'劳动合同','高中','市场营销','武汉大学','2015-06-09','在职','00000022',3,NULL,NULL,'2015-06-09','2018-06-08',NULL),(1908,'鹿存亮3','男','1990-01-03','610122199001031456','已婚',1,'陕西',3,'zhao@qq.com','15612347795','陕西省西安市莲湖区',92,12,34,'劳动合同','高中','电子工程','哈尔滨理工大学','2018-01-01','在职','00000024',3.5,NULL,NULL,'2018-01-01','2021-07-14',NULL),(1909,'姚森3','男','1991-02-05','610122199102058952','已婚',1,'河南',3,'yaosen@qq.com','14785559936','河南洛阳人民大道58号',92,15,34,'劳动合同','初中','室内装修设计','西北大学','2017-01-02','在职','00000025',7,NULL,NULL,'2017-01-02','2024-01-17',NULL),(1910,'云星3','女','1993-01-05','610122199301054789','已婚',1,'陕西西安',1,'yunxing@qq.com','15644442252','陕西西安新城区',92,16,34,'劳务合同','硕士','通信工程','西安电子科技学校','2018-01-01','在职','00000026',5.25,NULL,NULL,'2018-01-01','2023-04-13',NULL),(1911,'贾旭明3','男','1993-11-11','610122199311111234','已婚',1,'广东广州',4,'jiaxuming@qq.com','15644441234','广东省广州市天河区冼村路',78,15,33,'劳务合同','初中','通信工程','西北大学','2018-01-01','在职','00000027',5.25,NULL,NULL,'2018-01-01','2023-04-13',NULL),(1912,'张黎明3','男','1991-02-01','610144199102014569','已婚',1,'广东',6,'zhangliming@qq.com','18979994478','广东珠海',91,15,33,'劳动合同','高中','考古','清华大学','2018-01-01','在职','00000028',7,NULL,NULL,'2018-01-01','2025-01-30',NULL),(1913,'薛磊3','男','1992-07-01','610144199207017895','已婚',1,'陕西西安',13,'xuelei@qq.com','15648887741','西安市雁塔区',92,14,34,'劳动合同','初中','无','华胥中学','2018-01-01','在职','00000029',6,NULL,NULL,'2018-01-01','2024-01-17',NULL),(1914,'江南一点雨4','男','1990-01-01','610122199001011256','已婚',1,'陕西',13,'laowang@qq.com','18565558897','深圳市南山区',8,9,29,'劳动合同','本科','信息管理与信息系统','深圳大学','2018-01-01','在职','00000031',1,NULL,NULL,'2018-01-01','2019-01-01',NULL),(1915,'陈静4','女','1989-02-01','421288198902011234','已婚',1,'海南',1,'chenjing@qq.com','18795556693','海南省海口市美兰区',82,12,30,'劳动合同','高中','市场营销','武汉大学','2015-06-09','在职','00000032',3,NULL,NULL,'2015-06-09','2018-06-08',NULL),(1916,'赵琳浩4','男','1993-03-04','610122199303041456','未婚',1,'陕西',3,'zhao@qq.com','15698887795','陕西省西安市莲湖区',91,12,33,'劳动合同','博士','电子工程','哈尔滨理工大学','2018-01-01','在职','00000033',3.5,NULL,NULL,'2018-01-01','2021-07-14',NULL),(1917,'鹿存亮4','男','1990-01-03','610122199001031456','已婚',1,'陕西',3,'zhao@qq.com','15612347795','陕西省西安市莲湖区',92,12,34,'劳动合同','高中','电子工程','哈尔滨理工大学','2018-01-01','在职','00000034',3.5,NULL,NULL,'2018-01-01','2021-07-14',NULL),(1918,'姚森4','男','1991-02-05','610122199102058952','已婚',1,'河南',3,'yaosen@qq.com','14785559936','河南洛阳人民大道58号',92,15,34,'劳动合同','初中','室内装修设计','西北大学','2017-01-02','在职','00000035',7,NULL,NULL,'2017-01-02','2024-01-17',NULL),(1919,'云星4','女','1993-01-05','610122199301054789','已婚',1,'陕西西安',1,'yunxing@qq.com','15644442252','陕西西安新城区',92,16,34,'劳务合同','硕士','通信工程','西安电子科技学校','2018-01-01','在职','00000036',5.25,NULL,NULL,'2018-01-01','2023-04-13',NULL),(1920,'贾旭明4','男','1993-11-11','610122199311111234','已婚',1,'广东广州',4,'jiaxuming@qq.com','15644441234','广东省广州市天河区冼村路',78,15,33,'劳务合同','初中','通信工程','西北大学','2018-01-01','在职','00000037',5.25,NULL,NULL,'2018-01-01','2023-04-13',NULL),(1921,'谢工','女','1970-01-01','618177197001011234','离异',1,'江苏',1,'584991843@qq.com','18558887788','北京',91,12,29,'劳动合同','本科','计算机软件','南华大学','2018-01-01','在职','00000038',5,NULL,NULL,'2018-01-01','2023-01-01',NULL),(1922,'林昭亮','男','1990-01-01','610122199809091234','已婚',1,'广东',13,'584991843@qq.com','16767776654','广东深圳',91,15,33,'劳动合同','大专','计算机软件','广东职业技术学院','2018-01-01','在职','00000039',5,NULL,NULL,'2018-01-01','2023-01-01',NULL),(1923,'11','男','2018-01-01','610122201801011234','已婚',1,'1',1,'584991843@qq.com','111','1',89,9,29,'劳动合同','本科','1','1','2018-01-01','在职','00000040',4,NULL,NULL,'2018-01-01','2022-01-26',NULL),(1924,'1','男','2018-01-01','610188199809091234','已婚',1,'1',1,'584991843@qq.com','1','1',89,9,29,'劳动合同','大专','1','1','2018-01-31','在职','00000041',1,NULL,NULL,'2018-01-31','2019-01-31',NULL),(1925,'1','男','2018-01-01','610122199909090000','已婚',1,'1',1,'584991843@qq.com','1','1',78,9,29,'劳动合同','大专','1','1','2018-01-31','在职','00000042',1,NULL,NULL,'2018-01-31','2019-01-31',NULL),(1926,'1','男','2018-01-01','610122199909090000','已婚',1,'1',1,'584991843@qq.com','1','1',81,9,29,'劳动合同','大专','1','1','2018-01-31','在职','00000043',0,NULL,NULL,'2018-01-31','2018-01-31',NULL),(1927,'1','男','2018-01-01','610122199909099999','已婚',1,'1',1,'584991843@qq.com','1','1',87,9,29,'劳动合同','大专','1','1','2018-01-01','在职','00000044',0,NULL,NULL,'2018-01-01','2018-01-31',NULL),(1928,'1','男','2018-01-01','610122199909099999','已婚',1,'1',1,'584991843@qq.com','1','1',78,9,29,'劳动合同','大专','1','1','2018-01-01','在职','00000045',0,NULL,NULL,'2018-01-01','2018-01-31',NULL),(1929,'林伯渠','男','2018-01-01','610122199909099999','未婚',1,'1',1,'584991843@qq.com','1','1',8,9,29,'劳动合同','大专','1','1','2018-01-31','在职','00000046',0,NULL,NULL,'2018-01-31','2018-01-31',NULL),(1930,'1','男','2018-01-01','610122199909091234','已婚',1,'1',1,'584991843@qq.com','1','1',8,9,29,'劳动合同','大专','1','1','2018-01-31','在职','00000047',0,NULL,NULL,'2018-01-31','2018-01-31',NULL),(1931,'javaboy','男','1989-12-31','610122199001011256','已婚',1,'陕西',13,'laowang@qq.com','18565558897','深圳市南山区',5,9,29,'劳务合同','本科','信息管理与信息系统','深圳大学','2017-12-31','在职','00000057',2,'2018-03-31',NULL,'2017-12-31','2019-12-31',NULL),(1932,'javaboy','男','1989-12-31','610122199001011256','已婚',1,'陕西',13,'laowang@qq.com','18565558897','深圳市南山区',93,9,29,'劳务合同','本科','信息管理与信息系统','深圳大学','2019-11-05','在职','00000058',2,'2018-03-31',NULL,'2017-12-31','2019-12-31',NULL),(1933,'javaboy','男','1989-12-31','610122199001011256','已婚',1,'',13,'laowang@qq.com','18565558897','深圳市南山区',93,9,29,'劳务合同','本科','信息管理与信息系统','深圳大学','2019-11-05','在职','00000059',2,'2018-03-31',NULL,'2017-12-31','2019-12-31',NULL),(1934,'javaboy','男','1989-12-31','610122199001011256','已婚',1,'陕西',13,'laowan@123.com','18565558897','深圳市南山区',5,9,29,'劳务合同','本科','信息管理与信息系统','深圳大学','2017-12-31','在职','00000060',2,'2018-03-31',NULL,'2017-12-31','2019-12-31',NULL),(1935,'javaboy','男','1989-12-31','610122199001011256','已婚',1,'陕西',13,'laowan@123.com','18565558897','深圳市南山区',5,9,29,'劳务合同','本科','信息管理与信息系统','深圳大学','2017-12-31','在职','00000060',2,'2018-03-31',NULL,'2017-12-31','2019-12-31',NULL),(1936,'javaboy','男','1989-12-31','610122199001011256','已婚',1,'陕西',13,'laowang@qq.com','18565558897','深圳市南山区',91,9,29,'劳务合同','本科','信息管理与信息系统','深圳大学','2017-12-31','在职','00000061',2,'2018-03-31',NULL,'2017-12-31','2019-12-31',NULL),(1937,'javaboy','男','1989-12-31','610122199001011256','已婚',1,'陕西',13,'laowang@qq.com','18565558897','深圳市南山区',91,9,29,'劳务合同','本科','信息管理与信息系统','深圳大学','2017-12-31','在职','00000062',6.17,'2018-03-31',NULL,'2017-12-31','2024-02-29',NULL),(1938,'javaboy666','男','2019-11-10','610122199911111111','已婚',1,'广东',13,'123@qq.com','12345678901','广东深圳',78,9,29,'劳动合同','本科','信管','深圳大学','2019-11-10','在职','00000063',3.25,'2020-02-10',NULL,'2019-11-10','2023-02-22',NULL),(1939,'javaboy666','男','2019-11-10','610122199911111111','已婚',1,'广东',13,'123@qq.com','12345678901','广东深圳',78,9,29,'劳动合同','本科','信管','深圳大学','2019-11-10','在职','00000063',3.25,'2020-02-10',NULL,'2019-11-10','2023-02-22',NULL),(1940,'javaboy','男','2017-11-01','610144199905059999','已婚',1,'广东',13,'584991843@qq.com','18564447789','广东深圳',85,9,29,'劳动合同','本科','信息管理与信息系统','深圳大学','2019-11-24','在职','00000064',3,'2020-01-10',NULL,'2019-11-24','2022-11-27',NULL),(1941,'javaboy','男','2019-11-24','610144199905056666','已婚',1,'广东',13,'584991843@qq.com','18566667777','广东深圳',89,9,29,'劳动合同','本科','计算机科学','深圳大学','2019-11-24','在职','00000065',3,'2020-02-23',NULL,'2019-11-24','2022-11-27',NULL);
/*!40000 ALTER TABLE `employee` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `employeeec`
--

DROP TABLE IF EXISTS `employeeec`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `employeeec` (
  `id` int NOT NULL AUTO_INCREMENT,
  `eid` int DEFAULT NULL COMMENT '员工编号',
  `ecDate` date DEFAULT NULL COMMENT '奖罚日期',
  `ecReason` varchar(255) DEFAULT NULL COMMENT '奖罚原因',
  `ecPoint` int DEFAULT NULL COMMENT '奖罚分',
  `ecType` int DEFAULT NULL COMMENT '奖罚类别，0：奖，1：罚',
  `remark` varchar(255) DEFAULT NULL COMMENT '备注',
  PRIMARY KEY (`id`),
  KEY `pid` (`eid`),
  CONSTRAINT `employeeec_ibfk_1` FOREIGN KEY (`eid`) REFERENCES `employee` (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb3;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `employeeec`
--

LOCK TABLES `employeeec` WRITE;
/*!40000 ALTER TABLE `employeeec` DISABLE KEYS */;
/*!40000 ALTER TABLE `employeeec` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `employeeremove`
--

DROP TABLE IF EXISTS `employeeremove`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `employeeremove` (
  `id` int NOT NULL AUTO_INCREMENT,
  `eid` int DEFAULT NULL,
  `afterDepId` int DEFAULT NULL COMMENT '调动后部门',
  `afterJobId` int DEFAULT NULL COMMENT '调动后职位',
  `removeDate` date DEFAULT NULL COMMENT '调动日期',
  `reason` varchar(255) DEFAULT NULL COMMENT '调动原因',
  `remark` varchar(255) DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `pid` (`eid`),
  CONSTRAINT `employeeremove_ibfk_1` FOREIGN KEY (`eid`) REFERENCES `employee` (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb3;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `employeeremove`
--

LOCK TABLES `employeeremove` WRITE;
/*!40000 ALTER TABLE `employeeremove` DISABLE KEYS */;
/*!40000 ALTER TABLE `employeeremove` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `employeetrain`
--

DROP TABLE IF EXISTS `employeetrain`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `employeetrain` (
  `id` int NOT NULL AUTO_INCREMENT,
  `eid` int DEFAULT NULL COMMENT '员工编号',
  `trainDate` date DEFAULT NULL COMMENT '培训日期',
  `trainContent` varchar(255) DEFAULT NULL COMMENT '培训内容',
  `remark` varchar(255) DEFAULT NULL COMMENT '备注',
  PRIMARY KEY (`id`),
  KEY `pid` (`eid`),
  CONSTRAINT `employeetrain_ibfk_1` FOREIGN KEY (`eid`) REFERENCES `employee` (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb3;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `employeetrain`
--

LOCK TABLES `employeetrain` WRITE;
/*!40000 ALTER TABLE `employeetrain` DISABLE KEYS */;
/*!40000 ALTER TABLE `employeetrain` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `empsalary`
--

DROP TABLE IF EXISTS `empsalary`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `empsalary` (
  `id` int NOT NULL AUTO_INCREMENT,
  `eid` int DEFAULT NULL,
  `sid` int DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `eid` (`eid`),
  KEY `empsalary_ibfk_2` (`sid`),
  CONSTRAINT `empsalary_ibfk_1` FOREIGN KEY (`eid`) REFERENCES `employee` (`id`),
  CONSTRAINT `empsalary_ibfk_2` FOREIGN KEY (`sid`) REFERENCES `salary` (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=40 DEFAULT CHARSET=utf8mb3;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `empsalary`
--

LOCK TABLES `empsalary` WRITE;
/*!40000 ALTER TABLE `empsalary` DISABLE KEYS */;
INSERT INTO `empsalary` VALUES (6,4,10),(10,5,9),(11,6,13),(14,8,10),(15,9,10),(20,10,13),(21,11,9),(22,3,13),(24,2,9),(25,1,13),(26,33,10),(28,34,9),(29,44,10),(30,45,10),(31,43,10),(32,47,10),(33,52,13),(34,53,10),(35,54,10),(36,56,10),(38,21,9),(39,7,9);
/*!40000 ALTER TABLE `empsalary` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `flyway_schema_history`
--

DROP TABLE IF EXISTS `flyway_schema_history`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `flyway_schema_history` (
  `installed_rank` int NOT NULL,
  `version` varchar(50) DEFAULT NULL,
  `description` varchar(200) NOT NULL,
  `type` varchar(20) NOT NULL,
  `script` varchar(1000) NOT NULL,
  `checksum` int DEFAULT NULL,
  `installed_by` varchar(100) NOT NULL,
  `installed_on` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `execution_time` int NOT NULL,
  `success` tinyint(1) NOT NULL,
  PRIMARY KEY (`installed_rank`),
  KEY `flyway_schema_history_s_idx` (`success`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb3;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `flyway_schema_history`
--

LOCK TABLES `flyway_schema_history` WRITE;
/*!40000 ALTER TABLE `flyway_schema_history` DISABLE KEYS */;
INSERT INTO `flyway_schema_history` VALUES (1,'1','vhr','SQL','V1__vhr.sql',-1039138481,'root','2026-03-01 13:56:09',987,1);
/*!40000 ALTER TABLE `flyway_schema_history` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `hr`
--

DROP TABLE IF EXISTS `hr`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `hr` (
  `id` int NOT NULL AUTO_INCREMENT COMMENT 'hrID',
  `name` varchar(32) DEFAULT NULL COMMENT '姓名',
  `phone` char(11) DEFAULT NULL COMMENT '手机号码',
  `telephone` varchar(16) DEFAULT NULL COMMENT '住宅电话',
  `address` varchar(64) DEFAULT NULL COMMENT '联系地址',
  `enabled` tinyint(1) DEFAULT '1',
  `username` varchar(255) DEFAULT NULL COMMENT '用户名',
  `password` varchar(255) DEFAULT NULL COMMENT '密码',
  `userface` varchar(255) DEFAULT NULL,
  `remark` varchar(255) DEFAULT NULL,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=13 DEFAULT CHARSET=utf8mb3;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `hr`
--

LOCK TABLES `hr` WRITE;
/*!40000 ALTER TABLE `hr` DISABLE KEYS */;
INSERT INTO `hr` VALUES (3,'系统管理员','18568887789','029-82881234','深圳南山',1,'admin','$2a$10$ySG2lkvjFHY5O0./CPIE1OI8VJsuKYEzOYzqIa7AJR6sEgSzUFOAm','http://bpic.588ku.com/element_pic/01/40/00/64573ce2edc0728.jpg',NULL),(5,'李白','18568123489','029-82123434','海口美兰',0,'libai','$2a$10$oE39aG10kB/rFu2vQeCJTu/V/v4n6DRR0f8WyXRiAYvBpmadoOBE.','https://timgsa.baidu.com/timg?image&quality=80&size=b9999_10000&sec=1514093920321&di=913e88c23f382933ef430024afd9128a&imgtype=0&src=http%3A%2F%2Fp.3761.com%2Fpic%2F9771429316733.jpg',NULL),(10,'韩愈','18568123666','029-82111555','广州番禺',0,'hanyu','$2a$10$oE39aG10kB/rFu2vQeCJTu/V/v4n6DRR0f8WyXRiAYvBpmadoOBE.','https://timgsa.baidu.com/timg?image&quality=80&size=b9999_10000&sec=1517070040185&di=be0375e0c3db6c311b837b28c208f318&imgtype=0&src=http%3A%2F%2Fimg2.soyoung.com%2Fpost%2F20150213%2F6%2F20150213141918532.jpg',NULL),(11,'柳宗元','18568123377','029-82111333','广州天河',1,'liuzongyuan','$2a$10$oE39aG10kB/rFu2vQeCJTu/V/v4n6DRR0f8WyXRiAYvBpmadoOBE.','https://timgsa.baidu.com/timg?image&quality=80&size=b9999_10000&sec=1515233756&di=0856d923a0a37a87fd26604a2c871370&imgtype=jpg&er=1&src=http%3A%2F%2Fwww.qqzhi.com%2Fuploadpic%2F2014-09-27%2F041716704.jpg',NULL),(12,'曾巩','18568128888','029-82111222','广州越秀',1,'zenggong','$2a$10$oE39aG10kB/rFu2vQeCJTu/V/v4n6DRR0f8WyXRiAYvBpmadoOBE.','https://timgsa.baidu.com/timg?image&quality=80&size=b9999_10000&sec=1517070040185&di=be0375e0c3db6c311b837b28c208f318&imgtype=0&src=http%3A%2F%2Fimg2.soyoung.com%2Fpost%2F20150213%2F6%2F20150213141918532.jpg',NULL);
/*!40000 ALTER TABLE `hr` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `hr_role`
--

DROP TABLE IF EXISTS `hr_role`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `hr_role` (
  `id` int NOT NULL AUTO_INCREMENT,
  `hrid` int DEFAULT NULL,
  `rid` int DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `rid` (`rid`),
  KEY `hr_role_ibfk_1` (`hrid`),
  CONSTRAINT `hr_role_ibfk_1` FOREIGN KEY (`hrid`) REFERENCES `hr` (`id`) ON DELETE CASCADE,
  CONSTRAINT `hr_role_ibfk_2` FOREIGN KEY (`rid`) REFERENCES `role` (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=75 DEFAULT CHARSET=utf8mb3;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `hr_role`
--

LOCK TABLES `hr_role` WRITE;
/*!40000 ALTER TABLE `hr_role` DISABLE KEYS */;
INSERT INTO `hr_role` VALUES (1,3,6),(35,12,4),(36,12,3),(37,12,2),(43,11,3),(44,11,2),(45,11,4),(46,11,5),(48,10,3),(49,10,4),(72,5,1),(73,5,2),(74,5,3);
/*!40000 ALTER TABLE `hr_role` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `joblevel`
--

DROP TABLE IF EXISTS `joblevel`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `joblevel` (
  `id` int NOT NULL AUTO_INCREMENT,
  `name` varchar(32) DEFAULT NULL COMMENT '职称名称',
  `titleLevel` enum('正高级','副高级','中级','初级','员级') DEFAULT NULL,
  `createDate` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  `enabled` tinyint(1) DEFAULT '1',
  PRIMARY KEY (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=19 DEFAULT CHARSET=utf8mb3;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `joblevel`
--

LOCK TABLES `joblevel` WRITE;
/*!40000 ALTER TABLE `joblevel` DISABLE KEYS */;
INSERT INTO `joblevel` VALUES (9,'教授','正高级','2018-01-10 16:00:00',1),(10,'副教授','副高级','2018-01-11 13:19:20',1),(12,'助教','初级','2018-01-11 13:35:39',1),(13,'讲师','中级','2018-01-10 16:00:00',0),(14,'初级工程师','初级','2018-01-13 16:00:00',1),(15,'中级工程师66','中级','2018-01-13 16:00:00',1),(16,'高级工程师','副高级','2018-01-14 08:19:14',1),(17,'骨灰级工程师','正高级','2018-01-14 08:19:24',1),(18,'4','副高级','2026-03-01 16:19:33',1);
/*!40000 ALTER TABLE `joblevel` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `mail_send_log`
--

DROP TABLE IF EXISTS `mail_send_log`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `mail_send_log` (
  `msgId` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci DEFAULT NULL,
  `empId` int DEFAULT NULL,
  `status` int DEFAULT '0' COMMENT '0发送中，1发送成功，2发送失败',
  `routeKey` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci DEFAULT NULL,
  `exchange` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci DEFAULT NULL,
  `count` int DEFAULT NULL COMMENT '重试次数',
  `tryTime` date DEFAULT NULL COMMENT '第一次重试时间',
  `createTime` date DEFAULT NULL,
  `updateTime` date DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `mail_send_log`
--

LOCK TABLES `mail_send_log` WRITE;
/*!40000 ALTER TABLE `mail_send_log` DISABLE KEYS */;
/*!40000 ALTER TABLE `mail_send_log` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `menu`
--

DROP TABLE IF EXISTS `menu`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `menu` (
  `id` int NOT NULL AUTO_INCREMENT,
  `url` varchar(64) DEFAULT NULL,
  `path` varchar(64) DEFAULT NULL,
  `component` varchar(64) DEFAULT NULL,
  `name` varchar(64) DEFAULT NULL,
  `iconCls` varchar(64) DEFAULT NULL,
  `keepAlive` tinyint(1) DEFAULT NULL,
  `requireAuth` tinyint(1) DEFAULT NULL,
  `parentId` int DEFAULT NULL,
  `enabled` tinyint(1) DEFAULT '1',
  PRIMARY KEY (`id`),
  KEY `parentId` (`parentId`),
  CONSTRAINT `menu_ibfk_1` FOREIGN KEY (`parentId`) REFERENCES `menu` (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=29 DEFAULT CHARSET=utf8mb3;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `menu`
--

LOCK TABLES `menu` WRITE;
/*!40000 ALTER TABLE `menu` DISABLE KEYS */;
INSERT INTO `menu` VALUES (1,'/',NULL,NULL,'所有',NULL,NULL,NULL,NULL,1),(2,'/','/home','Home','员工资料','fa fa-user-circle-o',NULL,1,1,1),(3,'/','/home','Home','人事管理','fa fa-address-card-o',NULL,1,1,1),(4,'/','/home','Home','薪资管理','fa fa-money',NULL,1,1,1),(5,'/','/home','Home','统计管理','fa fa-bar-chart',NULL,1,1,1),(6,'/','/home','Home','系统管理','fa fa-windows',NULL,1,1,1),(7,'/employee/basic/**','/emp/basic','EmpBasic','基本资料',NULL,NULL,1,2,1),(8,'/employee/advanced/**','/emp/adv','EmpAdv','高级资料',NULL,NULL,1,2,1),(9,'/personnel/emp/**','/per/emp','PerEmp','员工资料',NULL,NULL,1,3,1),(10,'/personnel/ec/**','/per/ec','PerEc','员工奖惩',NULL,NULL,1,3,1),(11,'/personnel/train/**','/per/train','PerTrain','员工培训',NULL,NULL,1,3,1),(12,'/personnel/salary/**','/per/salary','PerSalary','员工调薪',NULL,NULL,1,3,1),(13,'/personnel/remove/**','/per/mv','PerMv','员工调动',NULL,NULL,1,3,1),(14,'/salary/sob/**','/sal/sob','SalSob','工资账套管理',NULL,NULL,1,4,1),(15,'/salary/sobcfg/**','/sal/sobcfg','SalSobCfg','员工账套设置',NULL,NULL,1,4,1),(16,'/salary/table/**','/sal/table','SalTable','工资表管理',NULL,NULL,1,4,1),(17,'/salary/month/**','/sal/month','SalMonth','月末处理',NULL,NULL,1,4,1),(18,'/salary/search/**','/sal/search','SalSearch','工资表查询',NULL,NULL,1,4,1),(19,'/statistics/all/**','/sta/all','StaAll','综合信息统计',NULL,NULL,1,5,1),(20,'/statistics/score/**','/sta/score','StaScore','员工积分统计',NULL,NULL,1,5,1),(21,'/statistics/personnel/**','/sta/pers','StaPers','人事信息统计',NULL,NULL,1,5,1),(22,'/statistics/recored/**','/sta/record','StaRecord','人事记录统计',NULL,NULL,1,5,1),(23,'/system/basic/**','/sys/basic','SysBasic','基础信息设置',NULL,NULL,1,6,1),(24,'/system/cfg/**','/sys/cfg','SysCfg','系统管理',NULL,NULL,1,6,1),(25,'/system/log/**','/sys/log','SysLog','操作日志管理',NULL,NULL,1,6,1),(26,'/system/hr/**','/sys/hr','SysHr','操作员管理',NULL,NULL,1,6,1),(27,'/system/data/**','/sys/data','SysData','备份恢复数据库',NULL,NULL,1,6,1),(28,'/system/init/**','/sys/init','SysInit','初始化数据库',NULL,NULL,1,6,1);
/*!40000 ALTER TABLE `menu` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `menu_role`
--

DROP TABLE IF EXISTS `menu_role`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `menu_role` (
  `id` int NOT NULL AUTO_INCREMENT,
  `mid` int DEFAULT NULL,
  `rid` int DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `mid` (`mid`),
  KEY `rid` (`rid`),
  CONSTRAINT `menu_role_ibfk_1` FOREIGN KEY (`mid`) REFERENCES `menu` (`id`),
  CONSTRAINT `menu_role_ibfk_2` FOREIGN KEY (`rid`) REFERENCES `role` (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=283 DEFAULT CHARSET=utf8mb3;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `menu_role`
--

LOCK TABLES `menu_role` WRITE;
/*!40000 ALTER TABLE `menu_role` DISABLE KEYS */;
INSERT INTO `menu_role` VALUES (161,7,3),(162,7,6),(163,9,6),(164,10,6),(165,11,6),(166,12,6),(167,13,6),(168,14,6),(169,15,6),(170,16,6),(171,17,6),(172,18,6),(173,19,6),(174,20,6),(175,21,6),(176,22,6),(177,23,6),(178,25,6),(179,26,6),(180,27,6),(181,28,6),(182,24,6),(247,7,4),(248,8,4),(249,11,4),(250,7,2),(251,8,2),(252,9,2),(253,10,2),(254,12,2),(255,13,2),(256,7,1),(257,8,1),(258,9,1),(259,10,1),(260,11,1),(261,12,1),(262,13,1),(263,14,1),(264,15,1),(265,16,1),(266,17,1),(267,18,1),(268,19,1),(269,20,1),(270,21,1),(271,22,1),(272,23,1),(273,24,1),(274,25,1),(275,26,1),(276,27,1),(277,28,1),(280,7,14),(281,8,14),(282,9,14);
/*!40000 ALTER TABLE `menu_role` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `msgcontent`
--

DROP TABLE IF EXISTS `msgcontent`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `msgcontent` (
  `id` int NOT NULL AUTO_INCREMENT,
  `title` varchar(64) DEFAULT NULL,
  `message` varchar(255) DEFAULT NULL,
  `createDate` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=19 DEFAULT CHARSET=utf8mb3;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `msgcontent`
--

LOCK TABLES `msgcontent` WRITE;
/*!40000 ALTER TABLE `msgcontent` DISABLE KEYS */;
INSERT INTO `msgcontent` VALUES (14,'2222222222','11111111111111111','2018-02-02 12:46:19'),(15,'22222222','3333333333333333333333','2018-02-02 13:45:57'),(16,'通知标题1','通知内容1','2018-02-03 03:41:39'),(17,'通知标题2','通知内容2','2018-02-03 03:52:37'),(18,'通知标题3','通知内容3','2018-02-03 04:19:41');
/*!40000 ALTER TABLE `msgcontent` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `nation`
--

DROP TABLE IF EXISTS `nation`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `nation` (
  `id` int NOT NULL AUTO_INCREMENT,
  `name` varchar(32) DEFAULT NULL,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=57 DEFAULT CHARSET=utf8mb3;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `nation`
--

LOCK TABLES `nation` WRITE;
/*!40000 ALTER TABLE `nation` DISABLE KEYS */;
INSERT INTO `nation` VALUES (1,'汉族'),(2,'蒙古族'),(3,'回族'),(4,'藏族'),(5,'维吾尔族'),(6,'苗族'),(7,'彝族'),(8,'壮族'),(9,'布依族'),(10,'朝鲜族'),(11,'满族'),(12,'侗族'),(13,'瑶族'),(14,'白族'),(15,'土家族'),(16,'哈尼族'),(17,'哈萨克族'),(18,'傣族'),(19,'黎族'),(20,'傈僳族'),(21,'佤族'),(22,'畲族'),(23,'高山族'),(24,'拉祜族'),(25,'水族'),(26,'东乡族'),(27,'纳西族'),(28,'景颇族'),(29,'柯尔克孜族'),(30,'土族'),(31,'达斡尔族'),(32,'仫佬族'),(33,'羌族'),(34,'布朗族'),(35,'撒拉族'),(36,'毛难族'),(37,'仡佬族'),(38,'锡伯族'),(39,'阿昌族'),(40,'普米族'),(41,'塔吉克族'),(42,'怒族'),(43,'乌孜别克族'),(44,'俄罗斯族'),(45,'鄂温克族'),(46,'崩龙族'),(47,'保安族'),(48,'裕固族'),(49,'京族'),(50,'塔塔尔族'),(51,'独龙族'),(52,'鄂伦春族'),(53,'赫哲族'),(54,'门巴族'),(55,'珞巴族'),(56,'基诺族');
/*!40000 ALTER TABLE `nation` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `oplog`
--

DROP TABLE IF EXISTS `oplog`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `oplog` (
  `id` int NOT NULL AUTO_INCREMENT,
  `addDate` date DEFAULT NULL COMMENT '添加日期',
  `operate` varchar(255) DEFAULT NULL COMMENT '操作内容',
  `hrid` int DEFAULT NULL COMMENT '操作员ID',
  PRIMARY KEY (`id`),
  KEY `hrid` (`hrid`),
  CONSTRAINT `oplog_ibfk_1` FOREIGN KEY (`hrid`) REFERENCES `hr` (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb3;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `oplog`
--

LOCK TABLES `oplog` WRITE;
/*!40000 ALTER TABLE `oplog` DISABLE KEYS */;
/*!40000 ALTER TABLE `oplog` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `politicsstatus`
--

DROP TABLE IF EXISTS `politicsstatus`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `politicsstatus` (
  `id` int NOT NULL AUTO_INCREMENT,
  `name` varchar(32) DEFAULT NULL,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=14 DEFAULT CHARSET=utf8mb3;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `politicsstatus`
--

LOCK TABLES `politicsstatus` WRITE;
/*!40000 ALTER TABLE `politicsstatus` DISABLE KEYS */;
INSERT INTO `politicsstatus` VALUES (1,'中共党员'),(2,'中共预备党员'),(3,'共青团员'),(4,'民革党员'),(5,'民盟盟员'),(6,'民建会员'),(7,'民进会员'),(8,'农工党党员'),(9,'致公党党员'),(10,'九三学社社员'),(11,'台盟盟员'),(12,'无党派民主人士'),(13,'普通公民');
/*!40000 ALTER TABLE `politicsstatus` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `position`
--

DROP TABLE IF EXISTS `position`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `position` (
  `id` int NOT NULL AUTO_INCREMENT,
  `name` varchar(32) DEFAULT NULL COMMENT '职位',
  `createDate` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  `enabled` tinyint(1) DEFAULT '1',
  PRIMARY KEY (`id`),
  UNIQUE KEY `name` (`name`)
) ENGINE=InnoDB AUTO_INCREMENT=38 DEFAULT CHARSET=utf8mb3;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `position`
--

LOCK TABLES `position` WRITE;
/*!40000 ALTER TABLE `position` DISABLE KEYS */;
INSERT INTO `position` VALUES (29,'技术总监','2018-01-11 13:13:42',1),(30,'运营总监','2018-01-11 13:13:48',1),(31,'市场总监','2018-01-10 16:00:00',1),(33,'研发工程师','2018-01-13 16:00:00',0),(34,'运维工程师','2018-01-14 08:11:41',1),(36,'Java研发经理','2019-09-30 16:00:00',1),(37,'yt','2026-03-01 16:19:36',1);
/*!40000 ALTER TABLE `position` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `role`
--

DROP TABLE IF EXISTS `role`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `role` (
  `id` int NOT NULL AUTO_INCREMENT,
  `name` varchar(64) DEFAULT NULL,
  `nameZh` varchar(64) DEFAULT NULL COMMENT '角色名称',
  PRIMARY KEY (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=23 DEFAULT CHARSET=utf8mb3;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `role`
--

LOCK TABLES `role` WRITE;
/*!40000 ALTER TABLE `role` DISABLE KEYS */;
INSERT INTO `role` VALUES (1,'ROLE_manager','部门经理'),(2,'ROLE_personnel','人事专员'),(3,'ROLE_recruiter','招聘主管'),(4,'ROLE_train','培训主管'),(5,'ROLE_performance','薪酬绩效主管'),(6,'ROLE_admin','系统管理员'),(13,'ROLE_test2','测试角色2'),(14,'ROLE_test1','测试角色1'),(17,'ROLE_test3','测试角色3'),(18,'ROLE_test4','测试角色4'),(19,'ROLE_test4','测试角色4'),(20,'ROLE_test5','测试角色5'),(21,'ROLE_test6','测试角色6'),(22,'ROLE_4','6');
/*!40000 ALTER TABLE `role` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `salary`
--

DROP TABLE IF EXISTS `salary`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `salary` (
  `id` int NOT NULL AUTO_INCREMENT,
  `basicSalary` int DEFAULT NULL COMMENT '基本工资',
  `bonus` int DEFAULT NULL COMMENT '奖金',
  `lunchSalary` int DEFAULT NULL COMMENT '午餐补助',
  `trafficSalary` int DEFAULT NULL COMMENT '交通补助',
  `allSalary` int DEFAULT NULL COMMENT '应发工资',
  `pensionBase` int DEFAULT NULL COMMENT '养老金基数',
  `pensionPer` float DEFAULT NULL COMMENT '养老金比率',
  `createDate` timestamp NULL DEFAULT NULL COMMENT '启用时间',
  `medicalBase` int DEFAULT NULL COMMENT '医疗基数',
  `medicalPer` float DEFAULT NULL COMMENT '医疗保险比率',
  `accumulationFundBase` int DEFAULT NULL COMMENT '公积金基数',
  `accumulationFundPer` float DEFAULT NULL COMMENT '公积金比率',
  `name` varchar(32) DEFAULT NULL,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=17 DEFAULT CHARSET=utf8mb3;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `salary`
--

LOCK TABLES `salary` WRITE;
/*!40000 ALTER TABLE `salary` DISABLE KEYS */;
INSERT INTO `salary` VALUES (9,9000,4000,800,500,NULL,2000,0.07,'2018-01-23 16:00:00',2000,0.07,2000,0.07,'市场部工资账套'),(10,2000,2000,400,1000,NULL,2000,0.07,'2017-12-31 16:00:00',2000,0.07,2000,0.07,'人事部工资账套'),(13,20000,3000,500,500,NULL,4000,0.07,'2018-01-24 16:00:00',4000,0.07,4000,0.07,'运维部工资账套'),(16,1111,555,444,111,NULL,5,555,'2026-03-01 16:20:38',55,55,55,5,'默认555名称');
/*!40000 ALTER TABLE `salary` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `sysmsg`
--

DROP TABLE IF EXISTS `sysmsg`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `sysmsg` (
  `id` int NOT NULL AUTO_INCREMENT,
  `mid` int DEFAULT NULL COMMENT '消息id',
  `type` int DEFAULT '0' COMMENT '0表示群发消息',
  `hrid` int DEFAULT NULL COMMENT '这条消息是给谁的',
  `state` int DEFAULT '0' COMMENT '0 未读 1 已读',
  PRIMARY KEY (`id`),
  KEY `hrid` (`hrid`),
  KEY `sysmsg_ibfk_1` (`mid`),
  CONSTRAINT `sysmsg_ibfk_1` FOREIGN KEY (`mid`) REFERENCES `msgcontent` (`id`),
  CONSTRAINT `sysmsg_ibfk_2` FOREIGN KEY (`hrid`) REFERENCES `hr` (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=82 DEFAULT CHARSET=utf8mb3;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `sysmsg`
--

LOCK TABLES `sysmsg` WRITE;
/*!40000 ALTER TABLE `sysmsg` DISABLE KEYS */;
INSERT INTO `sysmsg` VALUES (57,14,0,3,1),(58,14,0,5,1),(59,14,0,10,1),(60,14,0,11,0),(61,14,0,12,0),(62,15,0,3,1),(63,15,0,5,1),(64,15,0,10,1),(65,15,0,11,0),(66,15,0,12,0),(67,16,0,3,1),(68,16,0,5,1),(69,16,0,10,1),(70,16,0,11,0),(71,16,0,12,0),(72,17,0,3,1),(73,17,0,5,1),(74,17,0,10,1),(75,17,0,11,0),(76,17,0,12,0),(77,18,0,3,1),(78,18,0,5,0),(79,18,0,10,0),(80,18,0,11,0),(81,18,0,12,0);
/*!40000 ALTER TABLE `sysmsg` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Dumping routines for database 'vhr'
--
/*!50003 DROP PROCEDURE IF EXISTS `addDep` */;
/*!50003 SET @saved_cs_client      = @@character_set_client */ ;
/*!50003 SET @saved_cs_results     = @@character_set_results */ ;
/*!50003 SET @saved_col_connection = @@collation_connection */ ;
/*!50003 SET character_set_client  = utf8mb3 */ ;
/*!50003 SET character_set_results = utf8mb3 */ ;
/*!50003 SET collation_connection  = utf8mb3_general_ci */ ;
/*!50003 SET @saved_sql_mode       = @@sql_mode */ ;
/*!50003 SET sql_mode              = 'NO_AUTO_VALUE_ON_ZERO' */ ;
DELIMITER ;;
CREATE DEFINER=`root`@`localhost` PROCEDURE `addDep`(in depName varchar(32),in parentId int,in enabled boolean,out result int,out result2 int)
begin
  declare did int;
  declare pDepPath varchar(64);
  insert into department set name=depName,parentId=parentId,enabled=enabled;
  select row_count() into result;
  select last_insert_id() into did;
  set result2=did;
  select depPath into pDepPath from department where id=parentId;
  update department set depPath=concat(pDepPath,'.',did) where id=did;
  update department set isParent=true where id=parentId;
end ;;
DELIMITER ;
/*!50003 SET sql_mode              = @saved_sql_mode */ ;
/*!50003 SET character_set_client  = @saved_cs_client */ ;
/*!50003 SET character_set_results = @saved_cs_results */ ;
/*!50003 SET collation_connection  = @saved_col_connection */ ;
/*!50003 DROP PROCEDURE IF EXISTS `deleteDep` */;
/*!50003 SET @saved_cs_client      = @@character_set_client */ ;
/*!50003 SET @saved_cs_results     = @@character_set_results */ ;
/*!50003 SET @saved_col_connection = @@collation_connection */ ;
/*!50003 SET character_set_client  = utf8mb3 */ ;
/*!50003 SET character_set_results = utf8mb3 */ ;
/*!50003 SET collation_connection  = utf8mb3_general_ci */ ;
/*!50003 SET @saved_sql_mode       = @@sql_mode */ ;
/*!50003 SET sql_mode              = 'NO_AUTO_VALUE_ON_ZERO' */ ;
DELIMITER ;;
CREATE DEFINER=`root`@`localhost` PROCEDURE `deleteDep`(in did int,out result int)
begin
  declare ecount int;
  declare pid int;
  declare pcount int;
  declare a int;
  select count(*) into a from department where id=did and isParent=false;
  if a=0 then set result=-2;
  else
  select count(*) into ecount from employee where departmentId=did;
  if ecount>0 then set result=-1;
  else
  select parentId into pid from department where id=did;
  delete from department where id=did and isParent=false;
  select row_count() into result;
  select count(*) into pcount from department where parentId=pid;
  if pcount=0 then update department set isParent=false where id=pid;
  end if;
  end if;
  end if;
end ;;
DELIMITER ;
/*!50003 SET sql_mode              = @saved_sql_mode */ ;
/*!50003 SET character_set_client  = @saved_cs_client */ ;
/*!50003 SET character_set_results = @saved_cs_results */ ;
/*!50003 SET collation_connection  = @saved_col_connection */ ;

--
-- Current Database: `waimai`
--

CREATE DATABASE /*!32312 IF NOT EXISTS*/ `waimai` /*!40100 DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci */ /*!80016 DEFAULT ENCRYPTION='N' */;

USE `waimai`;

--
-- Table structure for table `admins`
--

DROP TABLE IF EXISTS `admins`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `admins` (
  `id` bigint NOT NULL AUTO_INCREMENT COMMENT '管理员ID',
  `username` varchar(50) COLLATE utf8mb4_unicode_ci NOT NULL COMMENT '用户名',
  `phone` varchar(20) COLLATE utf8mb4_unicode_ci NOT NULL COMMENT '手机号',
  `email` varchar(100) COLLATE utf8mb4_unicode_ci DEFAULT NULL COMMENT '邮箱',
  `password_hash` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL COMMENT '密码哈希',
  `real_name` varchar(50) COLLATE utf8mb4_unicode_ci DEFAULT NULL COMMENT '真实姓名',
  `avatar_url` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL COMMENT '头像URL',
  `role` enum('super_admin','admin','auditor') COLLATE utf8mb4_unicode_ci DEFAULT 'admin' COMMENT '角色：超级管理员、管理员、审核员',
  `status` tinyint DEFAULT '1' COMMENT '状态：0禁用，1正常',
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `updated_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  `last_login_at` timestamp NULL DEFAULT NULL COMMENT '最后登录时间',
  PRIMARY KEY (`id`),
  UNIQUE KEY `username` (`username`),
  UNIQUE KEY `phone` (`phone`),
  KEY `idx_admins_username` (`username`),
  KEY `idx_admins_phone` (`phone`),
  KEY `idx_admins_role` (`role`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='管理员表';
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `admins`
--

LOCK TABLES `admins` WRITE;
/*!40000 ALTER TABLE `admins` DISABLE KEYS */;
/*!40000 ALTER TABLE `admins` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `categories`
--

DROP TABLE IF EXISTS `categories`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `categories` (
  `id` bigint NOT NULL AUTO_INCREMENT COMMENT '分类ID',
  `parent_id` bigint DEFAULT '0' COMMENT '父分类ID，0表示顶级分类',
  `category_name` varchar(50) COLLATE utf8mb4_unicode_ci NOT NULL COMMENT '分类名称',
  `icon_url` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL COMMENT '图标URL',
  `sort_order` int DEFAULT '0' COMMENT '排序',
  `status` tinyint DEFAULT '1' COMMENT '状态：0禁用，1启用',
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `updated_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  PRIMARY KEY (`id`),
  KEY `idx_categories_parent_id` (`parent_id`),
  KEY `idx_categories_status` (`status`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='商品分类表';
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `categories`
--

LOCK TABLES `categories` WRITE;
/*!40000 ALTER TABLE `categories` DISABLE KEYS */;
/*!40000 ALTER TABLE `categories` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `comments`
--

DROP TABLE IF EXISTS `comments`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `comments` (
  `id` bigint NOT NULL AUTO_INCREMENT COMMENT '评价ID',
  `order_id` bigint NOT NULL COMMENT '订单ID',
  `user_id` bigint NOT NULL COMMENT '用户ID',
  `shop_id` bigint NOT NULL COMMENT '店铺ID',
  `rating` tinyint NOT NULL COMMENT '评分：1-5星',
  `content` text COLLATE utf8mb4_unicode_ci COMMENT '评价内容',
  `images` json DEFAULT NULL COMMENT '评价图片JSON数组',
  `is_anonymous` tinyint DEFAULT '0' COMMENT '是否匿名：0否，1是',
  `status` tinyint DEFAULT '1' COMMENT '状态：0待审核，1显示，2隐藏',
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `updated_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  PRIMARY KEY (`id`),
  KEY `idx_comments_order_id` (`order_id`),
  KEY `idx_comments_user_id` (`user_id`),
  KEY `idx_comments_shop_id` (`shop_id`),
  KEY `idx_comments_rating` (`rating`),
  KEY `idx_comments_status` (`status`),
  CONSTRAINT `comments_ibfk_1` FOREIGN KEY (`order_id`) REFERENCES `orders` (`id`) ON DELETE CASCADE,
  CONSTRAINT `comments_ibfk_2` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE,
  CONSTRAINT `comments_ibfk_3` FOREIGN KEY (`shop_id`) REFERENCES `shops` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='评价表';
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `comments`
--

LOCK TABLES `comments` WRITE;
/*!40000 ALTER TABLE `comments` DISABLE KEYS */;
/*!40000 ALTER TABLE `comments` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `foods`
--

DROP TABLE IF EXISTS `foods`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `foods` (
  `id` bigint NOT NULL AUTO_INCREMENT COMMENT '商品ID',
  `shop_id` bigint NOT NULL COMMENT '店铺ID',
  `category_id` bigint NOT NULL COMMENT '分类ID',
  `food_name` varchar(100) COLLATE utf8mb4_unicode_ci NOT NULL COMMENT '商品名称',
  `description` text COLLATE utf8mb4_unicode_ci COMMENT '商品描述',
  `image_url` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL COMMENT '商品图片',
  `price` decimal(10,2) NOT NULL COMMENT '价格',
  `original_price` decimal(10,2) DEFAULT NULL COMMENT '原价',
  `stock` int DEFAULT '9999' COMMENT '库存',
  `sales_count` int DEFAULT '0' COMMENT '销量',
  `status` tinyint DEFAULT '1' COMMENT '状态：0下架，1上架',
  `is_recommend` tinyint DEFAULT '0' COMMENT '是否推荐：0否，1是',
  `sort_order` int DEFAULT '0' COMMENT '排序',
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `updated_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  PRIMARY KEY (`id`),
  KEY `idx_foods_shop_id` (`shop_id`),
  KEY `idx_foods_category_id` (`category_id`),
  KEY `idx_foods_status` (`status`),
  KEY `idx_foods_recommend` (`is_recommend`),
  CONSTRAINT `foods_ibfk_1` FOREIGN KEY (`shop_id`) REFERENCES `shops` (`id`) ON DELETE CASCADE,
  CONSTRAINT `foods_ibfk_2` FOREIGN KEY (`category_id`) REFERENCES `categories` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='商品表';
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `foods`
--

LOCK TABLES `foods` WRITE;
/*!40000 ALTER TABLE `foods` DISABLE KEYS */;
/*!40000 ALTER TABLE `foods` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `merchants`
--

DROP TABLE IF EXISTS `merchants`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `merchants` (
  `id` bigint NOT NULL AUTO_INCREMENT COMMENT '商户ID',
  `merchant_name` varchar(100) COLLATE utf8mb4_unicode_ci NOT NULL COMMENT '商户名称',
  `phone` varchar(20) COLLATE utf8mb4_unicode_ci NOT NULL COMMENT '联系电话',
  `email` varchar(100) COLLATE utf8mb4_unicode_ci DEFAULT NULL COMMENT '邮箱',
  `password_hash` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL COMMENT '密码哈希',
  `business_license` varchar(100) COLLATE utf8mb4_unicode_ci DEFAULT NULL COMMENT '营业执照号',
  `legal_person` varchar(50) COLLATE utf8mb4_unicode_ci DEFAULT NULL COMMENT '法人代表',
  `id_card_front` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL COMMENT '身份证正面',
  `id_card_back` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL COMMENT '身份证反面',
  `business_license_img` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL COMMENT '营业执照图片',
  `status` tinyint DEFAULT '0' COMMENT '状态：0待审核，1正常，2禁用',
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `updated_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  `audited_at` timestamp NULL DEFAULT NULL COMMENT '审核时间',
  `auditor_id` bigint DEFAULT NULL COMMENT '审核员ID',
  PRIMARY KEY (`id`),
  UNIQUE KEY `phone` (`phone`),
  KEY `idx_merchants_phone` (`phone`),
  KEY `idx_merchants_status` (`status`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='商户表';
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `merchants`
--

LOCK TABLES `merchants` WRITE;
/*!40000 ALTER TABLE `merchants` DISABLE KEYS */;
/*!40000 ALTER TABLE `merchants` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `order_items`
--

DROP TABLE IF EXISTS `order_items`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `order_items` (
  `id` bigint NOT NULL AUTO_INCREMENT COMMENT '订单项ID',
  `order_id` bigint NOT NULL COMMENT '订单ID',
  `food_id` bigint NOT NULL COMMENT '商品ID',
  `food_name` varchar(100) COLLATE utf8mb4_unicode_ci NOT NULL COMMENT '商品名称',
  `food_image` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL COMMENT '商品图片',
  `quantity` int NOT NULL COMMENT '数量',
  `price` decimal(10,2) NOT NULL COMMENT '单价',
  `total_price` decimal(10,2) NOT NULL COMMENT '小计',
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  PRIMARY KEY (`id`),
  KEY `idx_order_items_order_id` (`order_id`),
  KEY `idx_order_items_food_id` (`food_id`),
  CONSTRAINT `order_items_ibfk_1` FOREIGN KEY (`order_id`) REFERENCES `orders` (`id`) ON DELETE CASCADE,
  CONSTRAINT `order_items_ibfk_2` FOREIGN KEY (`food_id`) REFERENCES `foods` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='订单项表';
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `order_items`
--

LOCK TABLES `order_items` WRITE;
/*!40000 ALTER TABLE `order_items` DISABLE KEYS */;
/*!40000 ALTER TABLE `order_items` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `orders`
--

DROP TABLE IF EXISTS `orders`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `orders` (
  `id` bigint NOT NULL AUTO_INCREMENT COMMENT '订单ID',
  `order_no` varchar(32) COLLATE utf8mb4_unicode_ci NOT NULL COMMENT '订单编号',
  `user_id` bigint NOT NULL COMMENT '用户ID',
  `shop_id` bigint NOT NULL COMMENT '店铺ID',
  `address_id` bigint NOT NULL COMMENT '地址ID',
  `contact_name` varchar(50) COLLATE utf8mb4_unicode_ci NOT NULL COMMENT '联系人姓名',
  `contact_phone` varchar(20) COLLATE utf8mb4_unicode_ci NOT NULL COMMENT '联系电话',
  `delivery_address` text COLLATE utf8mb4_unicode_ci NOT NULL COMMENT '配送地址',
  `total_amount` decimal(10,2) NOT NULL COMMENT '订单总金额',
  `delivery_fee` decimal(10,2) DEFAULT '0.00' COMMENT '配送费',
  `discount_amount` decimal(10,2) DEFAULT '0.00' COMMENT '优惠金额',
  `actual_amount` decimal(10,2) NOT NULL COMMENT '实际支付金额',
  `status` tinyint DEFAULT '0' COMMENT '订单状态：0待支付，1已支付，2配送中，3已完成，4已取消，5退款中，6已退款',
  `payment_method` tinyint DEFAULT NULL COMMENT '支付方式：1微信，2支付宝，3银行卡',
  `payment_time` timestamp NULL DEFAULT NULL COMMENT '支付时间',
  `delivery_time` timestamp NULL DEFAULT NULL COMMENT '配送时间',
  `completed_time` timestamp NULL DEFAULT NULL COMMENT '完成时间',
  `cancel_reason` varchar(200) COLLATE utf8mb4_unicode_ci DEFAULT NULL COMMENT '取消原因',
  `remark` text COLLATE utf8mb4_unicode_ci COMMENT '备注',
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `updated_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  PRIMARY KEY (`id`),
  UNIQUE KEY `order_no` (`order_no`),
  KEY `address_id` (`address_id`),
  KEY `idx_orders_order_no` (`order_no`),
  KEY `idx_orders_user_id` (`user_id`),
  KEY `idx_orders_shop_id` (`shop_id`),
  KEY `idx_orders_status` (`status`),
  KEY `idx_orders_created_at` (`created_at`),
  CONSTRAINT `orders_ibfk_1` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE,
  CONSTRAINT `orders_ibfk_2` FOREIGN KEY (`shop_id`) REFERENCES `shops` (`id`) ON DELETE CASCADE,
  CONSTRAINT `orders_ibfk_3` FOREIGN KEY (`address_id`) REFERENCES `user_addresses` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='订单表';
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `orders`
--

LOCK TABLES `orders` WRITE;
/*!40000 ALTER TABLE `orders` DISABLE KEYS */;
/*!40000 ALTER TABLE `orders` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `shop_applications`
--

DROP TABLE IF EXISTS `shop_applications`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `shop_applications` (
  `id` bigint NOT NULL AUTO_INCREMENT COMMENT '申请ID',
  `merchant_id` bigint NOT NULL COMMENT '商户ID',
  `shop_name` varchar(100) COLLATE utf8mb4_unicode_ci NOT NULL COMMENT '店铺名称',
  `category_id` bigint DEFAULT NULL COMMENT '分类ID',
  `province` varchar(50) COLLATE utf8mb4_unicode_ci NOT NULL COMMENT '省份',
  `city` varchar(50) COLLATE utf8mb4_unicode_ci NOT NULL COMMENT '城市',
  `district` varchar(50) COLLATE utf8mb4_unicode_ci NOT NULL COMMENT '区县',
  `address` varchar(200) COLLATE utf8mb4_unicode_ci NOT NULL COMMENT '详细地址',
  `phone` varchar(20) COLLATE utf8mb4_unicode_ci NOT NULL COMMENT '联系电话',
  `business_license` varchar(100) COLLATE utf8mb4_unicode_ci DEFAULT NULL COMMENT '营业执照号',
  `business_license_img` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL COMMENT '营业执照图片',
  `id_card_front` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL COMMENT '身份证正面',
  `id_card_back` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL COMMENT '身份证反面',
  `status` tinyint DEFAULT '0' COMMENT '状态：0待审核，1通过，2拒绝',
  `audit_opinion` text COLLATE utf8mb4_unicode_ci COMMENT '审核意见',
  `auditor_id` bigint DEFAULT NULL COMMENT '审核员ID',
  `audited_at` timestamp NULL DEFAULT NULL COMMENT '审核时间',
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `updated_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  PRIMARY KEY (`id`),
  KEY `idx_shop_applications_merchant_id` (`merchant_id`),
  KEY `idx_shop_applications_status` (`status`),
  CONSTRAINT `shop_applications_ibfk_1` FOREIGN KEY (`merchant_id`) REFERENCES `merchants` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='店铺申请表';
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `shop_applications`
--

LOCK TABLES `shop_applications` WRITE;
/*!40000 ALTER TABLE `shop_applications` DISABLE KEYS */;
/*!40000 ALTER TABLE `shop_applications` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `shops`
--

DROP TABLE IF EXISTS `shops`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `shops` (
  `id` bigint NOT NULL AUTO_INCREMENT COMMENT '店铺ID',
  `merchant_id` bigint NOT NULL COMMENT '商户ID',
  `shop_name` varchar(100) COLLATE utf8mb4_unicode_ci NOT NULL COMMENT '店铺名称',
  `logo_url` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL COMMENT '店铺logo',
  `cover_image` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL COMMENT '封面图片',
  `description` text COLLATE utf8mb4_unicode_ci COMMENT '店铺描述',
  `category_id` bigint DEFAULT NULL COMMENT '分类ID',
  `province` varchar(50) COLLATE utf8mb4_unicode_ci NOT NULL COMMENT '省份',
  `city` varchar(50) COLLATE utf8mb4_unicode_ci NOT NULL COMMENT '城市',
  `district` varchar(50) COLLATE utf8mb4_unicode_ci NOT NULL COMMENT '区县',
  `address` varchar(200) COLLATE utf8mb4_unicode_ci NOT NULL COMMENT '详细地址',
  `longitude` decimal(10,6) DEFAULT NULL COMMENT '经度',
  `latitude` decimal(10,6) DEFAULT NULL COMMENT '纬度',
  `phone` varchar(20) COLLATE utf8mb4_unicode_ci DEFAULT NULL COMMENT '联系电话',
  `business_hours` varchar(100) COLLATE utf8mb4_unicode_ci DEFAULT NULL COMMENT '营业时间',
  `delivery_fee` decimal(10,2) DEFAULT '0.00' COMMENT '配送费',
  `min_order_amount` decimal(10,2) DEFAULT '0.00' COMMENT '起送金额',
  `notice` text COLLATE utf8mb4_unicode_ci COMMENT '店铺公告',
  `status` tinyint DEFAULT '1' COMMENT '状态：0停业，1营业',
  `rating` decimal(3,2) DEFAULT '0.00' COMMENT '评分',
  `sales_count` int DEFAULT '0' COMMENT '销量',
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `updated_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  PRIMARY KEY (`id`),
  KEY `idx_shops_merchant_id` (`merchant_id`),
  KEY `idx_shops_category_id` (`category_id`),
  KEY `idx_shops_status` (`status`),
  KEY `idx_shops_location` (`longitude`,`latitude`),
  CONSTRAINT `shops_ibfk_1` FOREIGN KEY (`merchant_id`) REFERENCES `merchants` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='店铺表';
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `shops`
--

LOCK TABLES `shops` WRITE;
/*!40000 ALTER TABLE `shops` DISABLE KEYS */;
/*!40000 ALTER TABLE `shops` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `user_addresses`
--

DROP TABLE IF EXISTS `user_addresses`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `user_addresses` (
  `id` bigint NOT NULL AUTO_INCREMENT COMMENT '地址ID',
  `user_id` bigint NOT NULL COMMENT '用户ID',
  `contact_name` varchar(50) COLLATE utf8mb4_unicode_ci NOT NULL COMMENT '联系人姓名',
  `contact_phone` varchar(20) COLLATE utf8mb4_unicode_ci NOT NULL COMMENT '联系电话',
  `province` varchar(50) COLLATE utf8mb4_unicode_ci NOT NULL COMMENT '省份',
  `city` varchar(50) COLLATE utf8mb4_unicode_ci NOT NULL COMMENT '城市',
  `district` varchar(50) COLLATE utf8mb4_unicode_ci NOT NULL COMMENT '区县',
  `detail_address` varchar(200) COLLATE utf8mb4_unicode_ci NOT NULL COMMENT '详细地址',
  `longitude` decimal(10,6) DEFAULT NULL COMMENT '经度',
  `latitude` decimal(10,6) DEFAULT NULL COMMENT '纬度',
  `is_default` tinyint DEFAULT '0' COMMENT '是否默认地址：0否，1是',
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `updated_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  PRIMARY KEY (`id`),
  KEY `idx_user_addresses_user_id` (`user_id`),
  KEY `idx_user_addresses_default` (`user_id`,`is_default`),
  CONSTRAINT `user_addresses_ibfk_1` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='用户地址表';
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `user_addresses`
--

LOCK TABLES `user_addresses` WRITE;
/*!40000 ALTER TABLE `user_addresses` DISABLE KEYS */;
/*!40000 ALTER TABLE `user_addresses` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `users`
--

DROP TABLE IF EXISTS `users`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `users` (
  `id` bigint NOT NULL AUTO_INCREMENT COMMENT '用户ID',
  `username` varchar(50) COLLATE utf8mb4_unicode_ci NOT NULL COMMENT '用户名',
  `phone` varchar(20) COLLATE utf8mb4_unicode_ci NOT NULL COMMENT '手机号',
  `email` varchar(100) COLLATE utf8mb4_unicode_ci DEFAULT NULL COMMENT '邮箱',
  `password_hash` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL COMMENT '密码哈希',
  `nickname` varchar(50) COLLATE utf8mb4_unicode_ci DEFAULT NULL COMMENT '昵称',
  `avatar_url` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL COMMENT '头像URL',
  `gender` tinyint DEFAULT '0' COMMENT '性别：0未知，1男，2女',
  `birthday` date DEFAULT NULL COMMENT '生日',
  `status` tinyint DEFAULT '1' COMMENT '状态：0禁用，1正常',
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `updated_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  `last_login_at` timestamp NULL DEFAULT NULL COMMENT '最后登录时间',
  PRIMARY KEY (`id`),
  UNIQUE KEY `username` (`username`),
  UNIQUE KEY `phone` (`phone`),
  KEY `idx_users_phone` (`phone`),
  KEY `idx_users_status` (`status`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='用户表';
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `users`
--

LOCK TABLES `users` WRITE;
/*!40000 ALTER TABLE `users` DISABLE KEYS */;
/*!40000 ALTER TABLE `users` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Dumping routines for database 'waimai'
--

--
-- Current Database: `cg`
--

USE `cg`;

--
-- Final view structure for view `v_approval_stats`
--

/*!50001 DROP VIEW IF EXISTS `v_approval_stats`*/;
/*!50001 SET @saved_cs_client          = @@character_set_client */;
/*!50001 SET @saved_cs_results         = @@character_set_results */;
/*!50001 SET @saved_col_connection     = @@collation_connection */;
/*!50001 SET character_set_client      = utf8mb4 */;
/*!50001 SET character_set_results     = utf8mb4 */;
/*!50001 SET collation_connection      = utf8mb4_0900_ai_ci */;
/*!50001 CREATE ALGORITHM=UNDEFINED */
/*!50013 DEFINER=`root`@`localhost` SQL SECURITY DEFINER */
/*!50001 VIEW `v_approval_stats` AS select `oa_approval_instance`.`process_id` AS `process_id`,`oa_approval_instance`.`process_name` AS `process_name`,count(0) AS `total_count`,sum((case when (`oa_approval_instance`.`status` = 'pending') then 1 else 0 end)) AS `pending_count`,sum((case when (`oa_approval_instance`.`status` = 'approving') then 1 else 0 end)) AS `approving_count`,sum((case when (`oa_approval_instance`.`status` = 'approved') then 1 else 0 end)) AS `approved_count`,sum((case when (`oa_approval_instance`.`status` = 'rejected') then 1 else 0 end)) AS `rejected_count`,sum((case when (`oa_approval_instance`.`status` = 'revoked') then 1 else 0 end)) AS `revoked_count`,avg(timestampdiff(HOUR,`oa_approval_instance`.`created_at`,`oa_approval_instance`.`end_time`)) AS `avg_approval_hours` from `oa_approval_instance` group by `oa_approval_instance`.`process_id`,`oa_approval_instance`.`process_name` */;
/*!50001 SET character_set_client      = @saved_cs_client */;
/*!50001 SET character_set_results     = @saved_cs_results */;
/*!50001 SET collation_connection      = @saved_col_connection */;

--
-- Final view structure for view `v_meeting_room_stats`
--

/*!50001 DROP VIEW IF EXISTS `v_meeting_room_stats`*/;
/*!50001 SET @saved_cs_client          = @@character_set_client */;
/*!50001 SET @saved_cs_results         = @@character_set_results */;
/*!50001 SET @saved_col_connection     = @@collation_connection */;
/*!50001 SET character_set_client      = utf8mb4 */;
/*!50001 SET character_set_results     = utf8mb4 */;
/*!50001 SET collation_connection      = utf8mb4_0900_ai_ci */;
/*!50001 CREATE ALGORITHM=UNDEFINED */
/*!50013 DEFINER=`root`@`localhost` SQL SECURITY DEFINER */
/*!50001 VIEW `v_meeting_room_stats` AS select `r`.`id` AS `room_id`,`r`.`room_name` AS `room_name`,`r`.`room_code` AS `room_code`,count(`m`.`id`) AS `total_meetings`,sum((case when (`m`.`status` = 'completed') then 1 else 0 end)) AS `completed_meetings`,sum((case when (`m`.`status` = 'scheduled') then 1 else 0 end)) AS `scheduled_meetings`,sum(timestampdiff(HOUR,`m`.`start_time`,`m`.`end_time`)) AS `total_hours` from (`oa_meeting_room` `r` left join `oa_meeting` `m` on(((`r`.`id` = `m`.`meeting_room_id`) and (`m`.`status` <> 'cancelled')))) group by `r`.`id`,`r`.`room_name`,`r`.`room_code` */;
/*!50001 SET character_set_client      = @saved_cs_client */;
/*!50001 SET character_set_results     = @saved_cs_results */;
/*!50001 SET collation_connection      = @saved_col_connection */;

--
-- Final view structure for view `v_task_stats`
--

/*!50001 DROP VIEW IF EXISTS `v_task_stats`*/;
/*!50001 SET @saved_cs_client          = @@character_set_client */;
/*!50001 SET @saved_cs_results         = @@character_set_results */;
/*!50001 SET @saved_col_connection     = @@collation_connection */;
/*!50001 SET character_set_client      = utf8mb4 */;
/*!50001 SET character_set_results     = utf8mb4 */;
/*!50001 SET collation_connection      = utf8mb4_0900_ai_ci */;
/*!50001 CREATE ALGORITHM=UNDEFINED */
/*!50013 DEFINER=`root`@`localhost` SQL SECURITY DEFINER */
/*!50001 VIEW `v_task_stats` AS select `oa_task`.`owner_id` AS `owner_id`,`oa_task`.`owner_name` AS `owner_name`,count(0) AS `total_tasks`,sum((case when (`oa_task`.`status` = 'not_started') then 1 else 0 end)) AS `not_started_count`,sum((case when (`oa_task`.`status` = 'in_progress') then 1 else 0 end)) AS `in_progress_count`,sum((case when (`oa_task`.`status` = 'completed') then 1 else 0 end)) AS `completed_count`,sum((case when (`oa_task`.`status` = 'overdue') then 1 else 0 end)) AS `overdue_count`,avg(`oa_task`.`progress`) AS `avg_progress` from `oa_task` group by `oa_task`.`owner_id`,`oa_task`.`owner_name` */;
/*!50001 SET character_set_client      = @saved_cs_client */;
/*!50001 SET character_set_results     = @saved_cs_results */;
/*!50001 SET collation_connection      = @saved_col_connection */;

--
-- Current Database: `db_reggie`
--

USE `db_reggie`;

--
-- Current Database: `employee_management`
--

USE `employee_management`;

--
-- Current Database: `food_delivery`
--

USE `food_delivery`;

--
-- Current Database: `mmall`
--

USE `mmall`;

--
-- Current Database: `onlinetakeout`
--

USE `onlinetakeout`;

--
-- Current Database: `petshop`
--

USE `petshop`;

--
-- Current Database: `takeout`
--

USE `takeout`;

--
-- Current Database: `takeout_system`
--

USE `takeout_system`;

--
-- Current Database: `vhr`
--

USE `vhr`;

--
-- Current Database: `waimai`
--

USE `waimai`;
/*!40103 SET TIME_ZONE=@OLD_TIME_ZONE */;

/*!40101 SET SQL_MODE=@OLD_SQL_MODE */;
/*!40014 SET FOREIGN_KEY_CHECKS=@OLD_FOREIGN_KEY_CHECKS */;
/*!40014 SET UNIQUE_CHECKS=@OLD_UNIQUE_CHECKS */;
/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
/*!40111 SET SQL_NOTES=@OLD_SQL_NOTES */;

-- Dump completed on 2026-05-03 14:59:55
