package com.petshop.dto.erp;

import lombok.Data;
import lombok.NoArgsConstructor;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.experimental.Accessors;

import java.time.LocalDateTime;

/**
 * 平台营收管理响应 DTO
 */
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
@Accessors(chain = true)
public class PlatformRevenueResponse {
    
    /**
     * 营收记录 ID
     */
    private Integer id;
    
    /**
     * 统计日期
     */
    private String statisticsDate;
    
    /**
     * 营收类型：1-服务收入，2-商品收入，3-佣金收入，4-广告收入，5-其他收入
     */
    private Integer revenueType;
    
    /**
     * 营收类型名称
     */
    private String revenueTypeName;
    
    /**
     * 营收金额
     */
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
     * 环比增长率（百分比）
     */
    private Double growthRate;
    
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
