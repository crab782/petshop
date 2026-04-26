package com.petshop.dto.erp;

import lombok.Data;
import lombok.NoArgsConstructor;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.experimental.Accessors;

import java.time.LocalDateTime;

/**
 * 店铺关闭管理响应 DTO
 */
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
@Accessors(chain = true)
public class ShopClosureResponse {
    
    /**
     * 关闭记录 ID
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
     * 关闭类型：1-临时关闭，2-永久关闭，3-违规关闭
     */
    private Integer closureType;
    
    /**
     * 关闭类型名称
     */
    private String closureTypeName;
    
    /**
     * 关闭原因
     */
    private String closureReason;
    
    /**
     * 关闭说明
     */
    private String closureDescription;
    
    /**
     * 预计重新开业时间
     */
    private String expectedReopenDate;
    
    /**
     * 实际重新开业时间
     */
    private String actualReopenDate;
    
    /**
     * 关闭状态：0-已关闭，1-已重新开业
     */
    private Integer status;
    
    /**
     * 操作人 ID
     */
    private Integer operatorId;
    
    /**
     * 操作人姓名
     */
    private String operatorName;
    
    /**
     * 操作时间
     */
    private LocalDateTime operationTime;
    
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
