package com.petshop.dto.erp;

import jakarta.validation.constraints.NotBlank;
import lombok.Data;
import lombok.NoArgsConstructor;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.experimental.Accessors;

import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

/**
 * 财务报表管理请求 DTO
 */
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
@Accessors(chain = true)
public class FinancialStatementRequest {
    
    /**
     * 报表 ID
     */
    private Integer id;
    
    /**
     * 报表类型：1-日报，2-周报，3-月报，4-季报，5-年报
     */
    @NotNull(message = "报表类型不能为空")
    private Integer statementType;
    
    /**
     * 报表名称
     */
    @NotBlank(message = "报表名称不能为空")
    @Size(max = 100, message = "报表名称长度不能超过 100 字符")
    private String statementName;
    
    /**
     * 开始日期
     */
    @NotNull(message = "开始日期不能为空")
    private String startDate;
    
    /**
     * 结束日期
     */
    @NotNull(message = "结束日期不能为空")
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
     * 报表状态：0-草稿，1-已生成，2-已审核，3-已发布
     */
    private Integer status;
    
    /**
     * 报表文件 URL
     */
    @Size(max = 500, message = "报表文件 URL 长度不能超过 500 字符")
    private String statementFileUrl;
    
    /**
     * 备注
     */
    @Size(max = 500, message = "备注长度不能超过 500 字符")
    private String remark;
    
    /**
     * 创建人 ID
     */
    private Integer creatorId;
}
