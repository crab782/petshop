package com.petshop.dto.erp;

import lombok.Data;
import lombok.NoArgsConstructor;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.experimental.Accessors;

import java.time.LocalDateTime;

/**
 * 财务报表管理响应 DTO
 */
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
@Accessors(chain = true)
public class FinancialStatementResponse {
    
    /**
     * 报表 ID
     */
    private Integer id;
    
    /**
     * 报表类型：1-日报，2-周报，3-月报，4-季报，5-年报
     */
    private Integer statementType;
    
    /**
     * 报表类型名称
     */
    private String statementTypeName;
    
    /**
     * 报表名称
     */
    private String statementName;
    
    /**
     * 开始日期
     */
    private String startDate;
    
    /**
     * 结束日期
     */
    private String endDate;
    
    /**
     * 总收入
     */
    private Double totalRevenue;
    
    /**
     * 总支出
     */
    private Double totalExpense;
    
    /**
     * 总利润
     */
    private Double totalProfit;
    
    /**
     * 利润率（百分比）
     */
    private Double profitRate;
    
    /**
     * 订单数量
     */
    private Integer orderCount;
    
    /**
     * 退款数量
     */
    private Integer refundCount;
    
    /**
     * 退款金额
     */
    private Double refundAmount;
    
    /**
     * 佣金收入
     */
    private Double commissionIncome;
    
    /**
     * 服务收入
     */
    private Double serviceIncome;
    
    /**
     * 商品收入
     */
    private Double productIncome;
    
    /**
     * 环比增长率（百分比）
     */
    private Double growthRate;
    
    /**
     * 报表状态：0-草稿，1-已生成，2-已审核，3-已发布
     */
    private Integer status;
    
    /**
     * 报表状态名称
     */
    private String statusName;
    
    /**
     * 报表文件 URL
     */
    private String statementFileUrl;
    
    /**
     * 备注
     */
    private String remark;
    
    /**
     * 创建人 ID
     */
    private Integer creatorId;
    
    /**
     * 创建人姓名
     */
    private String creatorName;
    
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
