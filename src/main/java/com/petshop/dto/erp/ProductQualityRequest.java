package com.petshop.dto.erp;

import lombok.Data;
import lombok.NoArgsConstructor;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.experimental.Accessors;

import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

/**
 * 商品质量管理请求 DTO
 */
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
@Accessors(chain = true)
public class ProductQualityRequest {
    
    /**
     * 质检记录 ID
     */
    private Integer id;
    
    /**
     * 商品 ID
     */
    @NotNull(message = "商品 ID 不能为空")
    private Integer productId;
    
    /**
     * 质检类型：1-入库质检，2-出库质检，3-抽检，4-投诉质检
     */
    @NotNull(message = "质检类型不能为空")
    private Integer qualityType;
    
    /**
     * 质检结果：0-待质检，1-合格，2-不合格
     */
    @NotNull(message = "质检结果不能为空")
    private Integer qualityResult;
    
    /**
     * 质检分数（0-100）
     */
    private Integer qualityScore;
    
    /**
     * 质检问题描述
     */
    @Size(max = 1000, message = "质检问题描述长度不能超过 1000 字符")
    private String qualityIssue;
    
    /**
     * 质检图片（多个 URL 用逗号分隔）
     */
    @Size(max = 2000, message = "质检图片长度不能超过 2000 字符")
    private String qualityImages;
    
    /**
     * 质检员 ID
     */
    private Integer inspectorId;
    
    /**
     * 处理意见
     */
    @Size(max = 500, message = "处理意见长度不能超过 500 字符")
    private String handleOpinion;
}
