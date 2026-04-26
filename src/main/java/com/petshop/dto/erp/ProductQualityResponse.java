package com.petshop.dto.erp;

import lombok.Data;
import lombok.NoArgsConstructor;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.experimental.Accessors;

import java.time.LocalDateTime;

/**
 * 商品质量管理响应 DTO
 */
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
@Accessors(chain = true)
public class ProductQualityResponse {
    
    /**
     * 质检记录 ID
     */
    private Integer id;
    
    /**
     * 商品 ID
     */
    private Integer productId;
    
    /**
     * 商品名称
     */
    private String productName;
    
    /**
     * 质检类型：1-入库质检，2-出库质检，3-抽检，4-投诉质检
     */
    private Integer qualityType;
    
    /**
     * 质检类型名称
     */
    private String qualityTypeName;
    
    /**
     * 质检结果：0-待质检，1-合格，2-不合格
     */
    private Integer qualityResult;
    
    /**
     * 质检分数（0-100）
     */
    private Integer qualityScore;
    
    /**
     * 质检问题描述
     */
    private String qualityIssue;
    
    /**
     * 质检图片（多个 URL 用逗号分隔）
     */
    private String qualityImages;
    
    /**
     * 质检员 ID
     */
    private Integer inspectorId;
    
    /**
     * 质检员姓名
     */
    private String inspectorName;
    
    /**
     * 处理意见
     */
    private String handleOpinion;
    
    /**
     * 质检时间
     */
    private LocalDateTime inspectionTime;
    
    /**
     * 创建时间
     */
    private LocalDateTime createTime;
    
    /**
     * 更新时间
     */
    private LocalDateTime updateTime;
}
