package com.petshop.service.erp.purchase.impl;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.baomidou.mybatisplus.extension.service.impl.ServiceImpl;
import com.petshop.dto.ApiResponse;
import com.petshop.entity.erp.purchase.PurchaseOrder;
import com.petshop.mapper.erp.purchase.PurchaseOrderMapper;
import com.petshop.service.erp.purchase.PurchaseOrderService;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

/**
 * 采购订单管理 Service 实现类
 */
@Service
public class PurchaseOrderServiceImpl extends ServiceImpl<PurchaseOrderMapper, PurchaseOrder> implements PurchaseOrderService {

    @Override
    public ApiResponse<Map<String, Object>> getPurchaseOrderPage(Integer merchantId, String orderNo,
                                                                  Integer supplierId, String status,
                                                                  LocalDateTime startDate, LocalDateTime endDate,
                                                                  Integer pageNum, Integer pageSize) {
        if (pageNum == null || pageNum < 1) pageNum = 1;
        if (pageSize == null || pageSize < 1) pageSize = 10;

        Page<PurchaseOrder> page = new Page<>(pageNum, pageSize);
        LambdaQueryWrapper<PurchaseOrder> wrapper = new LambdaQueryWrapper<>();

        if (merchantId != null) {
            wrapper.eq(PurchaseOrder::getMerchantId, merchantId);
        }
        if (orderNo != null && !orderNo.isEmpty()) {
            wrapper.like(PurchaseOrder::getOrderNo, orderNo);
        }
        if (supplierId != null) {
            wrapper.eq(PurchaseOrder::getSupplierId, supplierId);
        }
        if (status != null && !status.isEmpty()) {
            wrapper.eq(PurchaseOrder::getStatus, status);
        }
        if (startDate != null && endDate != null) {
            wrapper.between(PurchaseOrder::getCreatedAt, startDate, endDate);
        }

        wrapper.orderByDesc(PurchaseOrder::getCreatedAt);

        Page<PurchaseOrder> resultPage = this.page(page, wrapper);

        Map<String, Object> data = new HashMap<>();
        data.put("list", resultPage.getRecords());
        data.put("total", resultPage.getTotal());
        data.put("pageNum", pageNum);
        data.put("pageSize", pageSize);

        return ApiResponse.success(data);
    }

    @Override
    public ApiResponse<PurchaseOrder> getPurchaseOrderDetail(Integer id) {
        if (id == null) {
            return ApiResponse.error(400, "采购订单 ID 不能为空");
        }
        PurchaseOrder order = this.getById(id);
        if (order == null) {
            return ApiResponse.error(404, "采购订单不存在");
        }
        return ApiResponse.success(order);
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public ApiResponse<PurchaseOrder> createPurchaseOrder(PurchaseOrder purchaseOrder) {
        if (purchaseOrder == null) {
            return ApiResponse.error(400, "采购订单信息不能为空");
        }

        purchaseOrder.setOrderNo("PO" + System.currentTimeMillis());
        purchaseOrder.setStatus("pending");
        purchaseOrder.setCreatedAt(LocalDateTime.now());

        this.save(purchaseOrder);
        return ApiResponse.success(purchaseOrder);
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public ApiResponse<PurchaseOrder> updatePurchaseOrder(PurchaseOrder purchaseOrder) {
        if (purchaseOrder == null || purchaseOrder.getId() == null) {
            return ApiResponse.error(400, "参数错误");
        }

        boolean updated = this.updateById(purchaseOrder);
        if (updated) {
            return ApiResponse.success(purchaseOrder);
        }
        return ApiResponse.error(500, "更新失败");
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public ApiResponse<String> cancelPurchaseOrder(Integer id, String reason) {
        PurchaseOrder order = this.getById(id);
        if (order == null) {
            return ApiResponse.error(404, "采购订单不存在");
        }

        order.setStatus("cancelled");
        order.setCancelReason(reason);
        order.setCancelledTime(LocalDateTime.now());
        this.updateById(order);

        return ApiResponse.success("订单已取消");
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public ApiResponse<String> auditPurchaseOrder(Integer id, Boolean approved, String opinion) {
        PurchaseOrder order = this.getById(id);
        if (order == null) {
            return ApiResponse.error(404, "采购订单不存在");
        }

        if (approved) {
            order.setStatus("approved");
            order.setApproveOpinion(opinion);
            order.setApproveTime(LocalDateTime.now());
        } else {
            order.setStatus("rejected");
            order.setRejectReason(opinion);
            order.setRejectTime(LocalDateTime.now());
        }

        this.updateById(order);
        return ApiResponse.success(approved ? "审核通过" : "审核拒绝");
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public ApiResponse<String> confirmReceipt(Integer id, Integer quantity, String quality) {
        PurchaseOrder order = this.getById(id);
        if (order == null) {
            return ApiResponse.error(404, "采购订单不存在");
        }

        order.setReceivedQuantity(quantity);
        order.setQualityStatus(quality);
        order.setReceiptTime(LocalDateTime.now());
        order.setStatus("completed");

        this.updateById(order);
        return ApiResponse.success("收货确认成功");
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public ApiResponse<String> applyRefund(Integer id, String reason, String amount) {
        PurchaseOrder order = this.getById(id);
        if (order == null) {
            return ApiResponse.error(404, "采购订单不存在");
        }

        order.setRefundStatus("applying");
        order.setRefundReason(reason);
        order.setRefundAmount(amount);
        order.setRefundTime(LocalDateTime.now());

        this.updateById(order);
        return ApiResponse.success("退款申请已提交");
    }

    @Override
    public ApiResponse<List<PurchaseOrder>> getPendingPurchaseOrders(Integer merchantId) {
        LambdaQueryWrapper<PurchaseOrder> wrapper = new LambdaQueryWrapper<>();
        if (merchantId != null) {
            wrapper.eq(PurchaseOrder::getMerchantId, merchantId);
        }
        wrapper.eq(PurchaseOrder::getStatus, "pending")
                .orderByDesc(PurchaseOrder::getCreatedAt);

        List<PurchaseOrder> list = this.list(wrapper);
        return ApiResponse.success(list);
    }

    @Override
    public ApiResponse<Map<String, Object>> getPurchaseOrderStatistics(Integer merchantId,
                                                                        LocalDateTime startDate,
                                                                        LocalDateTime endDate) {
        LambdaQueryWrapper<PurchaseOrder> wrapper = new LambdaQueryWrapper<>();
        if (merchantId != null) {
            wrapper.eq(PurchaseOrder::getMerchantId, merchantId);
        }
        if (startDate != null && endDate != null) {
            wrapper.between(PurchaseOrder::getCreatedAt, startDate, endDate);
        }

        List<PurchaseOrder> orders = this.list(wrapper);

        int total = orders.size();
        int pending = (int) orders.stream().filter(o -> "pending".equals(o.getStatus())).count();
        int approved = (int) orders.stream().filter(o -> "approved".equals(o.getStatus())).count();
        int completed = (int) orders.stream().filter(o -> "completed".equals(o.getStatus())).count();
        int cancelled = (int) orders.stream().filter(o -> "cancelled".equals(o.getStatus())).count();

        Map<String, Object> stats = new HashMap<>();
        stats.put("total", total);
        stats.put("pending", pending);
        stats.put("approved", approved);
        stats.put("completed", completed);
        stats.put("cancelled", cancelled);
        stats.put("orders", orders);

        return ApiResponse.success(stats);
    }
}
