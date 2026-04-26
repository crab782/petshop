package com.petshop.dto.erp;

import lombok.Data;
import lombok.NoArgsConstructor;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.experimental.Accessors;

import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

/**
 * 保证金管理请求 DTO
 */
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
@Accessors(chain = true)
public class DepositManagementRequest {
    
    /**
     * 保证金记录 ID
     */
    private Integer id;
    
    /**
     * 商家 ID
     */
    @NotNull(message = "商家 ID 不能为空")
    private Integer merchantId;
    
    /**
     * 保证金类型：1-入驻保证金，2-服务质量保证金，3-履约保证金
     */
    @NotNull(message = "保证金类型不能为空")
    private Integer depositType;
    
    /**
     * 应缴金额
     */
    @NotNull(message = "应缴金额不能为空")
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
     * 操作金额
     */
    private Double operationAmount;
    
    /**
     * 操作原因
     */
    @Size(max = 500, message = "操作原因长度不能超过 500 字符")
    private String operationReason;
    
    /**
     * 状态：0-待缴纳，1-已缴纳，2-部分缴纳，3-已退还，4-已扣罚
     */
    private Integer status;
    
    /**
     * 备注
     */
    @Size(max = 500, message = "备注长度不能超过 500 字符")
    private String remark;
    
    /**
     * 操作人 ID
     */
    private Integer operatorId;
}
