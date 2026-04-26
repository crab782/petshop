package com.petshop.dto.erp;

import lombok.Data;
import lombok.NoArgsConstructor;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.experimental.Accessors;

import java.time.LocalDateTime;

/**
 * 店铺等级管理响应 DTO
 */
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
@Accessors(chain = true)
public class ShopLevelResponse {
    
    /**
     * 等级 ID
     */
    private Integer id;
    
    /**
     * 商家 ID
     */
    private Integer merchantId;
    
    /**
     * 商家名称
     */
    private String merchantName;
    
    /**
     * 等级：1-普通，2-银牌，3-金牌，4-钻石
     */
    private Integer level;
    
    /**
     * 等级名称
     */
    private String levelName;
    
    /**
     * 等级描述
     */
    private String levelDescription;
    
    /**
     * 等级图标 URL
     */
    private String levelIcon;
    
    /**
     * 升级条件（JSON 格式）
     */
    private String upgradeCondition;
    
    /**
     * 当前积分
     */
    private Integer currentScore;
    
    /**
     * 下一等级所需积分
     */
    private Integer nextLevelScore;
    
    /**
     * 备注
     */
    private String remark;
    
    /**
     * 创建时间
     */
    private LocalDateTime createTime;
    
    /**
     * 更新时间
     */
    private LocalDateTime updateTime;
}
