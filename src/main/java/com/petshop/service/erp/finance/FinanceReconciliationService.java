package com.petshop.service.erp.finance;

import com.baomidou.mybatisplus.extension.service.IService;
import com.petshop.dto.ApiResponse;
import com.petshop.entity.erp.finance.FinanceReconciliation;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;

/**
 * 财务对账 Service 接口
 */
public interface FinanceReconciliationService extends IService<FinanceReconciliation> {

    /**
     * 创建对账记录
     *
     * @param reconciliation 对账信息
     * @return 创建的对账记录
     */
    ApiResponse<FinanceReconciliation> createReconciliation(FinanceReconciliation reconciliation);

    /**
     * 查询对账列表
     *
     * @param merchantId 商家 ID
     * @param startDate  开始日期
     * @param endDate    结束日期
     * @return 对账列表
     */
    ApiResponse<List<FinanceReconciliation>> getReconciliationList(Integer merchantId,
                                                                    LocalDateTime startDate,
                                                                    LocalDateTime endDate);

    /**
     * 处理对账差异
     *
     * @param id     对账记录 ID
     * @param remark 差异说明
     * @return 操作结果
     */
    ApiResponse<String> processDifference(Integer id, String remark);
}
