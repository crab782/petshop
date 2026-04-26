package com.petshop.dto.erp;

import lombok.Data;
import lombok.NoArgsConstructor;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.experimental.Accessors;

import java.time.LocalDateTime;

/**
 * 保证金管理响应 DTO
 */
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
@Accessors(chain = true)
public class DepositManagementResponse {
    
    /**
     * 保证金记录 ID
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
     * 保证金类型：1-入驻保证金，2-服务质量保证金，3-履约保证金
     */
    private Integer depositType;
    
    /**
     * 保证金类型名称
     */
    private String depositTypeName;
    
    /**
     * 应缴金额
     */
    private Double requiredAmount;
    
    /**
     * 实缴金额
     */
    private Double paidAmount;
    
    /**
     * 冻结金额
     */
    private Double frozenAmount;
    
    /**
     * 可退金额
     */
    private Double refundableAmount;
    
    /**
     * 已退金额
     */
    private Double refundedAmount;
    
    /**
     * 操作类型：1-缴纳，2-冻结，3-解冻，4-退款，5-扣罚
     */
    private Integer operationType;
    
    /**
     * 操作类型名称
     */
    private String operationTypeName;
    
    /**
     * 操作金额
     */
    private Double operationAmount;
    
    /**
     * 操作原因
     */
    private String operationReason;
    
    /**
     * 状态：0-待缴纳，1-已缴纳，2-部分缴纳，3-已退还，4-已扣罚
     */
    private Integer status;
    
    /**
     * 状态名称
     */
    private String statusName;
    
    /**
     * 备注
     */
    private String remark;
    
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
     * 创建时间
     */
    private LocalDateTime createTime;
    
    /**
     * 更新时间
     */
    private LocalDateTime updateTime;
}
