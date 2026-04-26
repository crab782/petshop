package com.petshop.service.erp.inventory;

import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.petshop.dto.ApiResponse;
import com.petshop.entity.erp.inventory.InventoryCheck;
import com.baomidou.mybatisplus.extension.service.IService;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;

/**
 * 库存盘点 Service 接口
 */
public interface InventoryCheckService extends IService<InventoryCheck> {

    /**
     * 创建盘点任务
     *
     * @param merchantId 商家 ID
     * @param checkType  盘点类型
     * @param scope      盘点范围
     * @param remark     备注
     * @return 盘点任务 ID
     */
    ApiResponse<Integer> createCheckTask(Integer merchantId, String checkType, 
                                          String scope, String remark);

    /**
     * 执行盘点
     *
     * @param checkId     盘点任务 ID
     * @param actualCount 实际数量
     * @param remark      备注
     * @return 操作结果
     */
    ApiResponse<String> executeCheck(Integer checkId, Integer actualCount, String remark);

    /**
     * 完成盘点
     *
     * @param checkId 盘点任务 ID
     * @return 操作结果
     */
    ApiResponse<String> completeCheck(Integer checkId);

    /**
     * 取消盘点
     *
     * @param checkId 盘点任务 ID
     * @param reason  取消原因
     * @return 操作结果
     */
    ApiResponse<String> cancelCheck(Integer checkId, String reason);

    /**
     * 查询盘点列表
     *
     * @param merchantId 商家 ID
     * @param status     盘点状态
     * @param startDate  开始日期
     * @param endDate    结束日期
     * @param pageNum    页码
     * @param pageSize   每页大小
     * @return 盘点分页数据
     */
    ApiResponse<Map<String, Object>> getCheckPage(Integer merchantId, String status,
                                                   LocalDateTime startDate, LocalDateTime endDate,
                                                   Integer pageNum, Integer pageSize);

    /**
     * 查询盘点详情
     *
     * @param checkId 盘点任务 ID
     * @return 盘点详情
     */
    ApiResponse<InventoryCheck> getCheckDetail(Integer checkId);

    /**
     * 处理盘盈盘亏
     *
     * @param checkId 盘点任务 ID
     * @return 操作结果
     */
    ApiResponse<String> processInventoryDifference(Integer checkId);
}
