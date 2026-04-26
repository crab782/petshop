package com.petshop.dto.erp;

import lombok.Data;
import lombok.NoArgsConstructor;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.experimental.Accessors;

import java.time.LocalDateTime;

/**
 * 店铺违规管理响应 DTO
 */
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
@Accessors(chain = true)
public class ShopViolationResponse {
    
    /**
     * 违规记录 ID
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
     * 违规类型：1-虚假宣传，2-售假，3-服务违规，4-价格违规，5-其他
     */
    private Integer violationType;
    
    /**
     * 违规类型名称
     */
    private String violationTypeName;
    
    /**
     * 违规描述
     */
    private String violationDescription;
    
    /**
     * 违规证据（图片 URL，多个用逗号分隔）
     */
    private String violationEvidence;
    
    /**
     * 处罚类型：1-警告，2-罚款，3-下架商品，4-关闭店铺，5-永久封禁
     */
    private Integer penaltyType;
    
    /**
     * 处罚类型名称
     */
    private String penaltyTypeName;
    
    /**
     * 处罚金额
     */
    private Double penaltyAmount;
    
    /**
     * 处罚描述
     */
    private String penaltyDescription;
    
    /**
     * 处理状态：0-待处理，1-处理中，2-已处理
     */
    private Integer status;
    
    /**
     * 处理人 ID
     */
    private Integer handlerId;
    
    /**
     * 处理人姓名
     */
    private String handlerName;
    
    /**
     * 处理时间
     */
    private LocalDateTime handleTime;
    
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
