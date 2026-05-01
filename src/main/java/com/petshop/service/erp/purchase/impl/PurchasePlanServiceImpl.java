package com.petshop.service.erp.purchase.impl;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.baomidou.mybatisplus.extension.service.impl.ServiceImpl;
import com.petshop.dto.ApiResponse;
import com.petshop.entity.erp.purchase.PurchasePlan;
import com.petshop.mapper.erp.purchase.PurchasePlanMapper;
import com.petshop.service.erp.purchase.PurchasePlanService;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

/**
 * 采购计划管理 Service 实现类
 */
@Service
public class PurchasePlanServiceImpl extends ServiceImpl<PurchasePlanMapper, PurchasePlan> implements PurchasePlanService {

    @Override
    @Transactional(rollbackFor = Exception.class)
    public ApiResponse<PurchasePlan> createPurchasePlan(PurchasePlan purchasePlan) {
        if (purchasePlan == null) {
            return ApiResponse.error(400, "采购计划信息不能为空");
        }

        purchasePlan.setPlanNumber("PLAN" + System.currentTimeMillis());
        purchasePlan.setStatus("pending");
        purchasePlan.setCreatedAt(LocalDateTime.now());

        this.save(purchasePlan);
        return ApiResponse.success(purchasePlan);
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public ApiResponse<PurchasePlan> updatePurchasePlan(PurchasePlan purchasePlan) {
        if (purchasePlan == null || purchasePlan.getId() == null) {
            return ApiResponse.error(400, "参数错误");
        }

        boolean updated = this.updateById(purchasePlan);
        if (updated) {
            return ApiResponse.success(purchasePlan);
        }
        return ApiResponse.error(500, "更新失败");
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public ApiResponse<String> deletePurchasePlan(Integer id) {
        if (id == null) {
            return ApiResponse.error(400, "采购计划 ID 不能为空");
        }

        boolean removed = this.removeById(id);
        if (removed) {
            return ApiResponse.success("删除成功");
        }
        return ApiResponse.error(500, "删除失败");
    }

    @Override
    public ApiResponse<List<PurchasePlan>> getPurchasePlanList(Integer merchantId, String status,
                                                                LocalDateTime startDate, LocalDateTime endDate) {
        LambdaQueryWrapper<PurchasePlan> wrapper = new LambdaQueryWrapper<>();
        if (merchantId != null) {
            wrapper.eq(PurchasePlan::getMerchantId, merchantId);
        }
        if (status != null && !status.isEmpty()) {
            wrapper.eq(PurchasePlan::getStatus, status);
        }
        if (startDate != null && endDate != null) {
            wrapper.between(PurchasePlan::getCreatedAt, startDate, endDate);
        }

        wrapper.orderByDesc(PurchasePlan::getCreatedAt);

        List<PurchasePlan> list = this.list(wrapper);
        return ApiResponse.success(list);
    }

    @Override
    public ApiResponse<PurchasePlan> getPurchasePlanDetail(Integer id) {
        if (id == null) {
            return ApiResponse.error(400, "采购计划 ID 不能为空");
        }
        PurchasePlan plan = this.getById(id);
        if (plan == null) {
            return ApiResponse.error(404, "采购计划不存在");
        }
        return ApiResponse.success(plan);
    }

    @Override
    public ApiResponse<List<PurchasePlan>> generatePurchaseSuggestions(Integer merchantId) {
        List<PurchasePlan> suggestions = new ArrayList<>();
        return ApiResponse.success(suggestions);
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public ApiResponse<String> auditPurchasePlan(Integer id, Boolean approved, String opinion) {
        PurchasePlan plan = this.getById(id);
        if (plan == null) {
            return ApiResponse.error(404, "采购计划不存在");
        }

        if (approved) {
            plan.setStatus("approved");
            plan.setApproveOpinion(opinion);
            plan.setApproveTime(LocalDateTime.now());
        } else {
            plan.setStatus("rejected");
            plan.setRejectReason(opinion);
            plan.setRejectTime(LocalDateTime.now());
        }

        this.updateById(plan);
        return ApiResponse.success(approved ? "审核通过" : "审核拒绝");
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public ApiResponse<String> executePurchasePlan(Integer id) {
        PurchasePlan plan = this.getById(id);
        if (plan == null) {
            return ApiResponse.error(404, "采购计划不存在");
        }

        plan.setStatus("executing");
        plan.setExecuteTime(LocalDateTime.now());
        this.updateById(plan);

        return ApiResponse.success("采购计划执行中");
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public ApiResponse<String> cancelPurchasePlan(Integer id, String reason) {
        PurchasePlan plan = this.getById(id);
        if (plan == null) {
            return ApiResponse.error(404, "采购计划不存在");
        }

        plan.setStatus("cancelled");
        plan.setCancelReason(reason);
        plan.setCancelledTime(LocalDateTime.now());
        this.updateById(plan);

        return ApiResponse.success("采购计划已取消");
    }
}
