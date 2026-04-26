package com.petshop.service.erp.inventory.impl;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.baomidou.mybatisplus.extension.service.impl.ServiceImpl;
import com.petshop.dto.ApiResponse;
import com.petshop.entity.erp.inventory.InventoryTransfer;
import com.petshop.mapper.erp.inventory.InventoryTransferMapper;
import com.petshop.service.erp.inventory.InventoryTransferService;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

/**
 * 库存调拨 Service 实现类
 */
@Service
public class InventoryTransferServiceImpl extends ServiceImpl<InventoryTransferMapper, InventoryTransfer> implements InventoryTransferService {

    @Override
    @Transactional(rollbackFor = Exception.class)
    public ApiResponse<Integer> createTransfer(InventoryTransfer transfer) {
        if (transfer == null) {
            return ApiResponse.error(400, "调拨信息不能为空");
        }

        transfer.setStatus("pending");
        transfer.setCreatedAt(LocalDateTime.now());
        transfer.setApplicantId(1);

        this.save(transfer);
        return ApiResponse.success(transfer.getId());
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public ApiResponse<String> approveTransfer(Integer transferId, Boolean approved, String remark) {
        if (transferId == null || approved == null) {
            return ApiResponse.error(400, "参数不能为空");
        }

        InventoryTransfer transfer = this.getById(transferId);
        if (transfer == null) {
            return ApiResponse.error(404, "调拨申请不存在");
        }

        if (!"pending".equals(transfer.getStatus())) {
            return ApiResponse.error(400, "调拨申请状态不允许审批");
        }

        if (approved) {
            transfer.setStatus("approved");
            transfer.setApproveRemark(remark);
            transfer.setApproverId(1);
            transfer.setApproveTime(LocalDateTime.now());
        } else {
            transfer.setStatus("rejected");
            transfer.setRejectReason(remark);
            transfer.setRejecterId(1);
            transfer.setRejectTime(LocalDateTime.now());
        }

        this.updateById(transfer);
        return ApiResponse.success(approved ? "审批通过" : "审批拒绝");
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public ApiResponse<String> executeTransfer(Integer transferId) {
        InventoryTransfer transfer = this.getById(transferId);
        if (transfer == null) {
            return ApiResponse.error(404, "调拨申请不存在");
        }

        if (!"approved".equals(transfer.getStatus())) {
            return ApiResponse.error(400, "调拨申请未通过审批，无法执行");
        }

        transfer.setStatus("completed");
        transfer.setCompletedTime(LocalDateTime.now());
        transfer.setExecutorId(1);
        this.updateById(transfer);

        return ApiResponse.success("调拨执行完成");
    }

    @Override
    public ApiResponse<String> cancelTransfer(Integer transferId, String reason) {
        InventoryTransfer transfer = this.getById(transferId);
        if (transfer == null) {
            return ApiResponse.error(404, "调拨申请不存在");
        }

        if (!"pending".equals(transfer.getStatus()) && !"approved".equals(transfer.getStatus())) {
            return ApiResponse.error(400, "调拨申请状态不允许取消");
        }

        transfer.setStatus("cancelled");
        transfer.setCancelReason(reason);
        transfer.setCancelledTime(LocalDateTime.now());
        this.updateById(transfer);

        return ApiResponse.success("调拨已取消");
    }

    @Override
    public ApiResponse<Map<String, Object>> getTransferPage(Integer merchantId, String status,
                                                             LocalDateTime startDate, LocalDateTime endDate,
                                                             Integer pageNum, Integer pageSize) {
        if (pageNum == null || pageNum < 1) pageNum = 1;
        if (pageSize == null || pageSize < 1) pageSize = 10;

        Page<InventoryTransfer> page = new Page<>(pageNum, pageSize);
        LambdaQueryWrapper<InventoryTransfer> wrapper = new LambdaQueryWrapper<>();

        if (merchantId != null) {
            wrapper.eq(InventoryTransfer::getMerchantId, merchantId);
        }
        if (status != null && !status.isEmpty()) {
            wrapper.eq(InventoryTransfer::getStatus, status);
        }
        if (startDate != null && endDate != null) {
            wrapper.between(InventoryTransfer::getCreatedAt, startDate, endDate);
        }

        wrapper.orderByDesc(InventoryTransfer::getCreatedAt);

        Page<InventoryTransfer> resultPage = this.page(page, wrapper);

        Map<String, Object> data = new HashMap<>();
        data.put("list", resultPage.getRecords());
        data.put("total", resultPage.getTotal());
        data.put("pageNum", pageNum);
        data.put("pageSize", pageSize);

        return ApiResponse.success(data);
    }

    @Override
    public ApiResponse<InventoryTransfer> getTransferDetail(Integer transferId) {
        if (transferId == null) {
            return ApiResponse.error(400, "调拨申请 ID 不能为空");
        }
        InventoryTransfer transfer = this.getById(transferId);
        if (transfer == null) {
            return ApiResponse.error(404, "调拨申请不存在");
        }
        return ApiResponse.success(transfer);
    }

    @Override
    public ApiResponse<List<InventoryTransfer>> getTransferRecords(Integer merchantId) {
        LambdaQueryWrapper<InventoryTransfer> wrapper = new LambdaQueryWrapper<>();
        if (merchantId != null) {
            wrapper.eq(InventoryTransfer::getMerchantId, merchantId);
        }
        wrapper.orderByDesc(InventoryTransfer::getCreatedAt);
        
        List<InventoryTransfer> list = this.list(wrapper);
        return ApiResponse.success(list);
    }
}
