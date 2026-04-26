package com.petshop.dto;

import lombok.Data;
import lombok.NoArgsConstructor;
import lombok.AllArgsConstructor;
import lombok.Builder;

import java.util.List;

/**
 * 客户画像 DTO
 */
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class CustomerPortraitDTO {
    
    /**
     * 客户 ID
     */
    private Integer customerId;
    
    /**
     * 客户名称
     */
    private String name;
    
    /**
     * 年龄段：18 以下，18-25, 26-35, 36-45, 46-60, 60 以上
     */
    private String ageGroup;
    
    /**
     * 性别
     */
    private String gender;
    
    /**
     * 地理位置（城市）
     */
    private String city;
    
    /**
     * 消费能力等级：低，中，高
     */
    private String consumptionLevel;
    
    /**
     * 消费偏好标签
     */
    private List<String> preferenceTags;
    
    /**
     * 常购服务/商品列表
     */
    private List<String> frequentPurchases;
    
    /**
     * 购买频率：低频，中频，高频
     */
    private String purchaseFrequency;
    
    /**
     * 平均客单价
     */
    private Double averageOrderValue;
    
    /**
     * 最近一次消费时间
     */
    private String lastPurchaseDate;
    
    /**
     * 客户价值评分（1-100）
     */
    private Integer valueScore;
    
    /**
     * 客户忠诚度评分（1-100）
     */
    private Integer loyaltyScore;
    
    /**
     * 流失风险评分（1-100，分数越高风险越大）
     */
    private Integer churnRiskScore;
    
    /**
     * 营销敏感度：低，中，高
     */
    private String marketingSensitivity;
    
    /**
     * 最佳联系时间：上午，下午，晚上
     */
    private String bestContactTime;
    
    /**
     * 最佳联系方式：短信，电话，邮件，微信
     */
    private String bestContactMethod;
    
    /**
     * 宠物类型偏好
     */
    private List<String> petTypePreferences;
    
    /**
     * 服务偏好
     */
    private List<String> servicePreferences;
    
    /**
     * 价格敏感度：低，中，高
     */
    private String priceSensitivity;
}
