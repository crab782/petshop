package com.petshop.service.erp.inventory;

import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.petshop.dto.ApiResponse;
import com.petshop.entity.erp.inventory.InventoryTransfer;
import com.baomidou.mybatisplus.extension.service.IService;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;

/**
 * 库存调拨 Service 接口
 */
public interface InventoryTransferService extends IService<InventoryTransfer> {

    /**
     * 创建调拨申请
     *
     * @param transfer 调拨信息
     * @return 调拨申请 ID
     */
    ApiResponse<Integer> createTransfer(InventoryTransfer transfer);

    /**
     * 审批调拨申请
     *
     * @param transferId 调拨申请 ID
     * @param approved   是否通过
     * @param remark     审批意见
     * @return 操作结果
     */
    ApiResponse<String> approveTransfer(Integer transferId, Boolean approved, String remark);

    /**
     * 执行调拨
     *
     * @param transferId 调拨申请 ID
     * @return 操作结果
     */
    ApiResponse<String> executeTransfer(Integer transferId);

    /**
     * 取消调拨
     *
     * @param transferId 调拨申请 ID
     * @param reason     取消原因
     * @return 操作结果
     */
    ApiResponse<String> cancelTransfer(Integer transferId, String reason);

    /**
     * 查询调拨列表
     *
     * @param merchantId 商家 ID
     * @param status     调拨状态
     * @param startDate  开始日期
     * @param endDate    结束日期
     * @param pageNum    页码
     * @param pageSize   每页大小
     * @return 调拨分页数据
     */
    ApiResponse<Map<String, Object>> getTransferPage(Integer merchantId, String status,
                                                      LocalDateTime startDate, LocalDateTime endDate,
                                                      Integer pageNum, Integer pageSize);

    /**
     * 查询调拨详情
     *
     * @param transferId 调拨申请 ID
     * @return 调拨详情
     */
    ApiResponse<InventoryTransfer> getTransferDetail(Integer transferId);

    /**
     * 查询调拨记录
     *
     * @param merchantId 商家 ID
     * @return 调拨记录列表
     */
    ApiResponse<List<InventoryTransfer>> getTransferRecords(Integer merchantId);
}
