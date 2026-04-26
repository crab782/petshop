package com.petshop.merchant.lifecycle.config;

import lombok.Data;
import org.springframework.boot.context.properties.ConfigurationProperties;
import org.springframework.stereotype.Component;

/**
 * 商户生命周期配置
 * 
 * @author PetShop
 * @since 2026-04-26
 */
@Data
@Component
@ConfigurationProperties(prefix = "merchant.lifecycle")
public class MerchantLifecycleConfig {
    
    /**
     * OCR 服务配置
     */
    private OcrConfig ocr = new OcrConfig();
    
    /**
     * 人脸识别服务配置
     */
    private FaceRecognitionConfig faceRecognition = new FaceRecognitionConfig();
    
    /**
     * 审核配置
     */
    private ReviewConfig review = new ReviewConfig();
    
    /**
     * 信用评分配置
     */
    private CreditConfig credit = new CreditConfig();
    
    /**
     * OCR 服务配置类
     */
    @Data
    public static class OcrConfig {
        
        /**
         * OCR 服务启用开关
         */
        private boolean enabled = false;
        
        /**
         * OCR 服务 API 地址
         */
        private String apiUrl;
        
        /**
         * OCR 服务 API 密钥
         */
        private String apiKey;
        
        /**
         * OCR 服务 API 密钥
         */
        private String apiSecret;
        
        /**
         * 超时时间（毫秒）
         */
        private long timeout = 5000;
    }
    
    /**
     * 人脸识别服务配置类
     */
    @Data
    public static class FaceRecognitionConfig {
        
        /**
         * 人脸识别服务启用开关
         */
        private boolean enabled = false;
        
        /**
         * 人脸识别服务 API 地址
         */
        private String apiUrl;
        
        /**
         * 人脸识别服务 API 密钥
         */
        private String apiKey;
        
        /**
         * 人脸识别服务 API 密钥
         */
        private String apiSecret;
        
        /**
         * 超时时间（毫秒）
         */
        private long timeout = 5000;
        
        /**
         * 相似度阈值
         */
        private double similarityThreshold = 0.8;
    }
    
    /**
     * 审核配置类
     */
    @Data
    public static class ReviewConfig {
        
        /**
         * 自动审核启用开关
         */
        private boolean autoReviewEnabled = false;
        
        /**
         * 自动审核通过分数阈值
         */
        private int autoReviewPassScore = 80;
        
        /**
         * 审核超时时间（小时）
         */
        private int reviewTimeoutHours = 48;
        
        /**
         * 需要人工审核的资质类型列表
         */
        private String[] manualReviewQualificationTypes = {"ANIMAL_TREATMENT_LICENSE"};
    }
    
    /**
     * 信用评分配置类
     */
    @Data
    public static class CreditConfig {
        
        /**
         * 初始信用分
         */
        private int initialScore = 100;
        
        /**
         * 最低信用分（低于此分数将被清退）
         */
        private int minimumScore = 60;
        
        /**
         * 正面事件加分上限
         */
        private int positiveEventMaxScore = 10;
        
        /**
         * 负面事件扣分上限
         */
        private int negativeEventMaxScore = 20;
        
        /**
         * 信用分恢复周期（天）
         */
        private int recoveryPeriodDays = 30;
    }
}
