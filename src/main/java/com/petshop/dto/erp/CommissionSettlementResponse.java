package com.petshop.dto.erp;

import lombok.Data;
import lombok.NoArgsConstructor;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.experimental.Accessors;

import java.time.LocalDateTime;

/**
 * 佣金结算管理响应 DTO
 */
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
@Accessors(chain = true)
public class CommissionSettlementResponse {
    
    /**
     * 结算记录 ID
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
     * 结算周期类型：1-日结，2-周结，3-月结，4-季结
     */
    private Integer settlementType;
    
    /**
     * 结算周期类型名称
     */
    private String settlementTypeName;
    
    /**
     * 结算开始日期
     */
    private String startDate;
    
    /**
     * 结算结束日期
     */
    private String endDate;
    
    /**
     * 订单总金额
     */
    private Double totalOrderAmount;
    
    /**
     * 退款总金额
     */
    private Double totalRefundAmount;
    
    /**
     * 应结算金额
     */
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
     * 结算状态名称
     */
    private String settlementStatusName;
    
    /**
     * 结算备注
     */
    private String settlementRemark;
    
    /**
     * 操作人 ID
     */
    private Integer operatorId;
    
    /**
     * 操作人姓名
     */
    private String operatorName;
    
    /**
     * 结算时间
     */
    private LocalDateTime settlementTime;
    
    /**
     * 创建时间
     */
    private LocalDateTime createTime;
    
    /**
     * 更新时间
     */
    private LocalDateTime updateTime;
}
