package com.petshop.dto.erp;

import lombok.Data;
import lombok.NoArgsConstructor;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.experimental.Accessors;

import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

/**
 * 店铺等级管理请求 DTO
 */
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
@Accessors(chain = true)
public class ShopLevelRequest {
    
    /**
     * 等级 ID
     */
    private Integer id;
    
    /**
     * 商家 ID
     */
    @NotNull(message = "商家 ID 不能为空")
    private Integer merchantId;
    
    /**
     * 等级：1-普通，2-银牌，3-金牌，4-钻石
     */
    @NotNull(message = "等级不能为空")
    private Integer level;
    
    /**
     * 等级名称
     */
    @Size(max = 50, message = "等级名称长度不能超过 50 字符")
    private String levelName;
    
    /**
     * 等级描述
     */
    @Size(max = 500, message = "等级描述长度不能超过 500 字符")
    private String levelDescription;
    
    /**
     * 等级图标 URL
     */
    @Size(max = 500, message = "等级图标 URL 长度不能超过 500 字符")
    private String levelIcon;
    
    /**
     * 升级条件（JSON 格式）
     */
    @Size(max = 2000, message = "升级条件长度不能超过 2000 字符")
    private String upgradeCondition;
    
    /**
     * 备注
     */
    @Size(max = 500, message = "备注长度不能超过 500 字符")
    private String remark;
}
