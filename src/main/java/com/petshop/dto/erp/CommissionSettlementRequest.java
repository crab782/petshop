package com.petshop.dto.erp;

import lombok.Data;
import lombok.NoArgsConstructor;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.experimental.Accessors;

import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

/**
 * 佣金结算管理请求 DTO
 */
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
@Accessors(chain = true)
public class CommissionSettlementRequest {
    
    /**
     * 结算记录 ID
     */
    private Integer id;
    
    /**
     * 商家 ID
     */
    @NotNull(message = "商家 ID 不能为空")
    private Integer merchantId;
    
    /**
     * 结算周期类型：1-日结，2-周结，3-月结，4-季结
     */
    @NotNull(message = "结算周期类型不能为空")
    private Integer settlementType;
    
    /**
     * 结算开始日期
     */
    @NotNull(message = "结算开始日期不能为空")
    private String startDate;
    
    /**
     * 结算结束日期
     */
    @NotNull(message = "结算结束日期不能为空")
    private String endDate;
    
    /**
     * 订单总金额
     */
    @NotNull(message = "订单总金额不能为空")
    private Double totalOrderAmount;
    
    /**
     * 退款总金额
     */
    private Double totalRefundAmount;
    
    /**
     * 应结算金额
     */
    @NotNull(message = "应结算金额不能为空")
    private Double settlementAmount;
    
    /**
     * 佣金比例（百分比）
     */
    private Double commissionRate;
    
    /**
     * 佣金金额
     */
    private Double commissionAmount;
    
    /**
     * 实际结算金额
     */
    private Double actualSettlementAmount;
    
    /**
     * 结算状态：0-待结算，1-结算中，2-已结算，3-已取消
     */
    private Integer settlementStatus;
    
    /**
     * 结算备注
     */
    @Size(max = 500, message = "结算备注长度不能超过 500 字符")
    private String settlementRemark;
    
    /**
     * 操作人 ID
     */
    private Integer operatorId;
}
