package com.petshop.dto.erp;

import lombok.Data;
import lombok.NoArgsConstructor;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.experimental.Accessors;

import java.time.LocalDateTime;

/**
 * 店铺审核响应 DTO
 */
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
@Accessors(chain = true)
public class ShopAuditResponse {
    
    /**
     * 审核 ID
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
     * 联系人
     */
    private String contactPerson;
    
    /**
     * 联系电话
     */
    private String phone;
    
    /**
     * 审核状态：0-待审核，1-通过，2-拒绝
     */
    private Integer auditStatus;
    
    /**
     * 审核意见
     */
    private String auditOpinion;
    
    /**
     * 审核人 ID
     */
    private Integer auditorId;
    
    /**
     * 审核人姓名
     */
    private String auditorName;
    
    /**
     * 审核时间
     */
    private LocalDateTime auditTime;
    
    /**
     * 创建时间
     */
    private LocalDateTime createTime;
    
    /**
     * 更新时间
     */
    private LocalDateTime updateTime;
}
