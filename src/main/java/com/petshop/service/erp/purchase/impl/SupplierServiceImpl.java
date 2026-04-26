package com.petshop.service.erp.purchase.impl;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.baomidou.mybatisplus.extension.service.impl.ServiceImpl;
import com.petshop.dto.ApiResponse;
import com.petshop.entity.erp.purchase.Supplier;
import com.petshop.mapper.erp.purchase.SupplierMapper;
import com.petshop.service.erp.purchase.SupplierService;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.*;

/**
 * 供应商管理 Service 实现类
 */
@Service
public class SupplierServiceImpl extends ServiceImpl<SupplierMapper, Supplier> implements SupplierService {

    @Override
    public ApiResponse<Map<String, Object>> getSupplierPage(Integer merchantId, String keyword,
                                                             String type, String status,
                                                             Integer pageNum, Integer pageSize) {
        if (pageNum == null || pageNum < 1) pageNum = 1;
        if (pageSize == null || pageSize < 1) pageSize = 10;

        Page<Supplier> page = new Page<>(pageNum, pageSize);
        LambdaQueryWrapper<Supplier> wrapper = new LambdaQueryWrapper<>();

        if (merchantId != null) {
            wrapper.eq(Supplier::getMerchantId, merchantId);
        }
        if (keyword != null && !keyword.isEmpty()) {
            wrapper.and(w -> w.like(Supplier::getSupplierName, keyword)
                    .or().like(Supplier::getContactPerson, keyword)
                    .or().like(Supplier::getContactPhone, keyword));
        }
        if (type != null && !type.isEmpty()) {
            wrapper.eq(Supplier::getSupplierType, type);
        }
        if (status != null && !status.isEmpty()) {
            wrapper.eq(Supplier::getCooperationStatus, status);
        }

        wrapper.orderByDesc(Supplier::getCreatedAt);

        Page<Supplier> resultPage = this.page(page, wrapper);

        Map<String, Object> data = new HashMap<>();
        data.put("list", resultPage.getRecords());
        data.put("total", resultPage.getTotal());
        data.put("pageNum", pageNum);
        data.put("pageSize", pageSize);

        return ApiResponse.success(data);
    }

    @Override
    public ApiResponse<Supplier> getSupplierDetail(Integer id) {
        if (id == null) {
            return ApiResponse.error(400, "供应商 ID 不能为空");
        }
        Supplier supplier = this.getById(id);
        if (supplier == null) {
            return ApiResponse.error(404, "供应商不存在");
        }
        return ApiResponse.success(supplier);
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public ApiResponse<Supplier> createSupplier(Supplier supplier) {
        if (supplier == null) {
            return ApiResponse.error(400, "供应商信息不能为空");
        }

        if (supplier.getSupplierCode() == null || supplier.getSupplierCode().isEmpty()) {
            supplier.setSupplierCode("SUP" + System.currentTimeMillis());
        }

        supplier.setApproveStatus("pending");
        supplier.setCreatedAt(LocalDateTime.now());

        this.save(supplier);
        return ApiResponse.success(supplier);
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public ApiResponse<Supplier> updateSupplier(Supplier supplier) {
        if (supplier == null || supplier.getId() == null) {
            return ApiResponse.error(400, "参数错误");
        }

        boolean updated = this.updateById(supplier);
        if (updated) {
            return ApiResponse.success(supplier);
        }
        return ApiResponse.error(500, "更新失败");
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public ApiResponse<String> deleteSupplier(Integer id) {
        if (id == null) {
            return ApiResponse.error(400, "供应商 ID 不能为空");
        }

        boolean removed = this.removeById(id);
        if (removed) {
            return ApiResponse.success("删除成功");
        }
        return ApiResponse.error(500, "删除失败");
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public ApiResponse<String> auditSupplier(Integer id, Boolean approved, String opinion) {
        if (id == null || approved == null) {
            return ApiResponse.error(400, "参数不能为空");
        }

        Supplier supplier = this.getById(id);
        if (supplier == null) {
            return ApiResponse.error(404, "供应商不存在");
        }

        if (approved) {
            supplier.setApproveStatus("approved");
            supplier.setApproverId(1);
            supplier.setApproverName("管理员");
            supplier.setApproveTime(LocalDateTime.now());
            supplier.setApproveOpinion(opinion);
        } else {
            supplier.setApproveStatus("rejected");
            supplier.setRejecterId(1);
            supplier.setRejectTime(LocalDateTime.now());
            supplier.setRejectReason(opinion);
        }

        this.updateById(supplier);
        return ApiResponse.success(approved ? "审核通过" : "审核拒绝");
    }

    @Override
    public ApiResponse<List<Supplier>> getPendingSuppliers(Integer merchantId) {
        LambdaQueryWrapper<Supplier> wrapper = new LambdaQueryWrapper<>();
        if (merchantId != null) {
            wrapper.eq(Supplier::getMerchantId, merchantId);
        }
        wrapper.eq(Supplier::getApproveStatus, "pending")
                .orderByDesc(Supplier::getCreatedAt);

        List<Supplier> list = this.list(wrapper);
        return ApiResponse.success(list);
    }

    @Override
    public ApiResponse<List<Supplier>> getPrioritySuppliers(Integer merchantId) {
        LambdaQueryWrapper<Supplier> wrapper = new LambdaQueryWrapper<>();
        if (merchantId != null) {
            wrapper.eq(Supplier::getMerchantId, merchantId);
        }
        wrapper.eq(Supplier::getIsPriority, true)
                .eq(Supplier::getCooperationStatus, "cooperating")
                .orderByDesc(Supplier::getTotalScore);

        List<Supplier> list = this.list(wrapper);
        return ApiResponse.success(list);
    }

    @Override
    public ApiResponse<List<Supplier>> searchSuppliers(Integer merchantId, String keyword) {
        if (keyword == null || keyword.isEmpty()) {
            return ApiResponse.error(400, "搜索关键字不能为空");
        }

        LambdaQueryWrapper<Supplier> wrapper = new LambdaQueryWrapper<>();
        if (merchantId != null) {
            wrapper.eq(Supplier::getMerchantId, merchantId);
        }
        wrapper.and(w -> w.like(Supplier::getSupplierName, keyword)
                .or().like(Supplier::getContactPerson, keyword)
                .or().like(Supplier::getContactPhone, keyword)
                .or().like(Supplier::getEmail, keyword))
                .eq(Supplier::getCooperationStatus, "cooperating")
                .orderByDesc(Supplier::getTotalScore);

        List<Supplier> list = this.list(wrapper);
        return ApiResponse.success(list);
    }
}
