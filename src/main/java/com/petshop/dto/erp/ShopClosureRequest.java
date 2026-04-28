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
 * 店铺关闭管理请求 DTO
 */
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
@Accessors(chain = true)
public class ShopClosureRequest {
    
    /**
     * 关闭记录 ID
     */
    private Integer id;
    
    /**
     * 商家 ID
     */
    @NotNull(message = "商家 ID 不能为空")
    private Integer merchantId;
    
    /**
     * 关闭类型：1-临时关闭，2-永久关闭，3-违规关闭
     */
    @NotNull(message = "关闭类型不能为空")
    private Integer closureType;
    
    /**
     * 关闭原因
     */
    @NotBlank(message = "关闭原因不能为空")
    @Size(max = 500, message = "关闭原因长度不能超过 500 字符")
    private String closureReason;
    
    /**
     * 关闭说明
     */
    @Size(max = 1000, message = "关闭说明长度不能超过 1000 字符")
    private String closureDescription;
    
    /**
     * 预计重新开业时间
     */
    private String expectedReopenDate;
    
    /**
     * 操作人 ID
     */
    private Integer operatorId;
    
    /**
     * 备注
     */
    @Size(max = 500, message = "备注长度不能超过 500 字符")
    private String remark;
}
