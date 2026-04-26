package com.petshop.service.erp.purchase;

import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.petshop.dto.ApiResponse;
import com.petshop.entity.erp.purchase.PurchaseOrder;
import com.baomidou.mybatisplus.extension.service.IService;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;

/**
 * 采购订单管理 Service 接口
 */
public interface PurchaseOrderService extends IService<PurchaseOrder> {

    /**
     * 分页查询采购订单列表
     *
     * @param merchantId 商家 ID
     * @param orderNo    订单号
     * @param supplierId 供应商 ID
     * @param status     订单状态
     * @param startDate  开始日期
     * @param endDate    结束日期
     * @param pageNum    页码
     * @param pageSize   每页大小
     * @return 采购订单分页数据
     */
    ApiResponse<Map<String, Object>> getPurchaseOrderPage(Integer merchantId, String orderNo,
                                                           Integer supplierId, String status,
                                                           LocalDateTime startDate, LocalDateTime endDate,
                                                           Integer pageNum, Integer pageSize);

    /**
     * 查询采购订单详情
     *
     * @param id 采购订单 ID
     * @return 采购订单详情
     */
    ApiResponse<PurchaseOrder> getPurchaseOrderDetail(Integer id);

    /**
     * 创建采购订单
     *
     * @param purchaseOrder 采购订单信息
     * @return 创建的采购订单
     */
    ApiResponse<PurchaseOrder> createPurchaseOrder(PurchaseOrder purchaseOrder);

    /**
     * 更新采购订单
     *
     * @param purchaseOrder 采购订单信息
     * @return 更新结果
     */
    ApiResponse<PurchaseOrder> updatePurchaseOrder(PurchaseOrder purchaseOrder);

    /**
     * 取消采购订单
     *
     * @param id     采购订单 ID
     * @param reason 取消原因
     * @return 取消结果
     */
    ApiResponse<String> cancelPurchaseOrder(Integer id, String reason);

    /**
     * 审核采购订单
     *
     * @param id       采购订单 ID
     * @param approved 是否通过
     * @param opinion  审核意见
     * @return 审核结果
     */
    ApiResponse<String> auditPurchaseOrder(Integer id, Boolean approved, String opinion);

    /**
     * 确认收货
     *
     * @param id     采购订单 ID
     * @param quantity 实收数量
     * @param quality 质量状况
     * @return 确认结果
     */
    ApiResponse<String> confirmReceipt(Integer id, Integer quantity, String quality);

    /**
     * 申请退款
     *
     * @param id     采购订单 ID
     * @param reason 退款原因
     * @param amount 退款金额
     * @return 申请结果
     */
    ApiResponse<String> applyRefund(Integer id, String reason, String amount);

    /**
     * 查询待审核采购订单列表
     *
     * @param merchantId 商家 ID
     * @return 待审核采购订单列表
     */
    ApiResponse<List<PurchaseOrder>> getPendingPurchaseOrders(Integer merchantId);

    /**
     * 查询采购订单统计
     *
     * @param merchantId 商家 ID
     * @param startDate  开始日期
     * @param endDate    结束日期
     * @return 统计数据
     */
    ApiResponse<Map<String, Object>> getPurchaseOrderStatistics(Integer merchantId,
                                                                 LocalDateTime startDate,
                                                                 LocalDateTime endDate);
}
