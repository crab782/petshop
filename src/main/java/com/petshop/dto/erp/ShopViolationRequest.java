package com.petshop.dto.erp;

import jakarta.validation.constraints.NotBlank;
import lombok.Data;
import lombok.NoArgsConstructor;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.experimental.Accessors;

import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

/**
 * 店铺违规管理请求 DTO
 */
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
@Accessors(chain = true)
public class ShopViolationRequest {
    
    /**
     * 违规记录 ID
     */
    private Integer id;
    
    /**
     * 商家 ID
     */
    @NotNull(message = "商家 ID 不能为空")
    private Integer merchantId;
    
    /**
     * 违规类型：1-虚假宣传，2-售假，3-服务违规，4-价格违规，5-其他
     */
    @NotNull(message = "违规类型不能为空")
    private Integer violationType;
    
    /**
     * 违规描述
     */
    @NotBlank(message = "违规描述不能为空")
    @Size(max = 500, message = "违规描述长度不能超过 500 字符")
    private String violationDescription;
    
    /**
     * 违规证据（图片 URL，多个用逗号分隔）
     */
    @Size(max = 2000, message = "违规证据长度不能超过 2000 字符")
    private String violationEvidence;
    
    /**
     * 处罚类型：1-警告，2-罚款，3-下架商品，4-关闭店铺，5-永久封禁
     */
    @NotNull(message = "处罚类型不能为空")
    private Integer penaltyType;
    
    /**
     * 处罚金额
     */
    private Double penaltyAmount;
    
    /**
     * 处罚描述
     */
    @Size(max = 500, message = "处罚描述长度不能超过 500 字符")
    private String penaltyDescription;
    
    /**
     * 处理人 ID
     */
    private Integer handlerId;
    
    /**
     * 备注
     */
    @Size(max = 500, message = "备注长度不能超过 500 字符")
    private String remark;
}
