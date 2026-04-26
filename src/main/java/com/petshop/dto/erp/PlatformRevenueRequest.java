package com.petshop.dto.erp;

import lombok.Data;
import lombok.NoArgsConstructor;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.experimental.Accessors;

import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

/**
 * 平台营收管理请求 DTO
 */
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
@Accessors(chain = true)
public class PlatformRevenueRequest {
    
    /**
     * 营收记录 ID
     */
    private Integer id;
    
    /**
     * 统计日期
     */
    @NotNull(message = "统计日期不能为空")
    private String statisticsDate;
    
    /**
     * 营收类型：1-服务收入，2-商品收入，3-佣金收入，4-广告收入，5-其他收入
     */
    @NotNull(message = "营收类型不能为空")
    private Integer revenueType;
    
    /**
     * 营收金额
     */
    @NotNull(message = "营收金额不能为空")
    private Double revenueAmount;
    
    /**
     * 订单数量
     */
    private Integer orderCount;
    
    /**
     * 退款金额
     */
    private Double refundAmount;
    
    /**
     * 实际收入
     */
    private Double actualIncome;
    
    /**
     * 成本金额
     */
    private Double costAmount;
    
    /**
     * 利润金额
     */
    private Double profitAmount;
    
    /**
     * 利润率（百分比）
     */
    private Double profitRate;
    
    /**
     * 备注
     */
    @Size(max = 500, message = "备注长度不能超过 500 字符")
    private String remark;
}
