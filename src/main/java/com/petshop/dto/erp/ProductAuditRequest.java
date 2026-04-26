package com.petshop.dto.erp;

import lombok.Data;
import lombok.NoArgsConstructor;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.experimental.Accessors;

import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

/**
 * 商品审核请求 DTO
 */
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
@Accessors(chain = true)
public class ProductAuditRequest {
    
    /**
     * 审核 ID
     */
    @NotNull(message = "审核 ID 不能为空")
    private Integer id;
    
    /**
     * 商品 ID
     */
    @NotNull(message = "商品 ID 不能为空")
    private Integer productId;
    
    /**
     * 审核结果：0-待审核，1-通过，2-拒绝
     */
    @NotNull(message = "审核结果不能为空")
    private Integer auditResult;
    
    /**
     * 审核意见
     */
    @Size(max = 500, message = "审核意见长度不能超过 500 字符")
    private String auditOpinion;
    
    /**
     * 审核人 ID
     */
    private Integer auditorId;
    
    /**
     * 是否加急：0-否，1-是
     */
    private Integer isUrgent;
}
