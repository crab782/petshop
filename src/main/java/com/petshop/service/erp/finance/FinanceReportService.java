package com.petshop.service.erp.finance;

import com.baomidou.mybatisplus.extension.service.IService;
import com.petshop.dto.ApiResponse;
import com.petshop.entity.erp.finance.FinanceReport;

import java.time.LocalDateTime;
import java.util.Map;

/**
 * 财务报表 Service 接口
 */
public interface FinanceReportService extends IService<FinanceReport> {

    /**
     * 生成财务报表
     *
     * @param merchantId 商家 ID
     * @param type       报表类型 (balance/income/cashflow)
     * @param startDate  开始日期
     * @param endDate    结束日期
     * @return 生成的报表
     */
    ApiResponse<FinanceReport> generateReport(Integer merchantId, String type,
                                               LocalDateTime startDate, LocalDateTime endDate);

    /**
     * 查询财务报表列表
     *
     * @param merchantId 商家 ID
     * @param type       报表类型
     * @return 报表列表
     */
    ApiResponse<Map<String, Object>> getReportList(Integer merchantId, String type);
}
