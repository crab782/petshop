package com.petshop.service.erp.purchase.impl;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.baomidou.mybatisplus.extension.service.impl.ServiceImpl;
import com.petshop.dto.ApiResponse;
import com.petshop.entity.erp.purchase.SupplierEvaluation;
import com.petshop.mapper.erp.purchase.SupplierEvaluationMapper;
import com.petshop.service.erp.purchase.SupplierEvaluationService;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.*;
import java.util.stream.Collectors;

/**
 * 供应商评价管理 Service 实现类
 */
@Service
public class SupplierEvaluationServiceImpl extends ServiceImpl<SupplierEvaluationMapper, SupplierEvaluation> implements SupplierEvaluationService {

    @Override
    @Transactional(rollbackFor = Exception.class)
    public ApiResponse<SupplierEvaluation> createEvaluation(SupplierEvaluation evaluation) {
        if (evaluation == null) {
            return ApiResponse.error(400, "评价信息不能为空");
        }

        evaluation.setCreatedAt(LocalDateTime.now());
        this.save(evaluation);
        return ApiResponse.success(evaluation);
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public ApiResponse<SupplierEvaluation> updateEvaluation(SupplierEvaluation evaluation) {
        if (evaluation == null || evaluation.getId() == null) {
            return ApiResponse.error(400, "参数错误");
        }

        boolean updated = this.updateById(evaluation);
        if (updated) {
            return ApiResponse.success(evaluation);
        }
        return ApiResponse.error(500, "更新失败");
    }

    @Override
    public ApiResponse<List<SupplierEvaluation>> getEvaluationList(Integer merchantId, Integer supplierId,
                                                                    LocalDateTime startDate, LocalDateTime endDate) {
        LambdaQueryWrapper<SupplierEvaluation> wrapper = new LambdaQueryWrapper<>();
        if (merchantId != null) {
            wrapper.eq(SupplierEvaluation::getMerchantId, merchantId);
        }
        if (supplierId != null) {
            wrapper.eq(SupplierEvaluation::getSupplierId, supplierId);
        }
        if (startDate != null && endDate != null) {
            wrapper.between(SupplierEvaluation::getCreatedAt, startDate, endDate);
        }

        wrapper.orderByDesc(SupplierEvaluation::getCreatedAt);

        List<SupplierEvaluation> list = this.list(wrapper);
        return ApiResponse.success(list);
    }

    @Override
    public ApiResponse<SupplierEvaluation> getEvaluationDetail(Integer id) {
        if (id == null) {
            return ApiResponse.error(400, "评价 ID 不能为空");
        }
        SupplierEvaluation evaluation = this.getById(id);
        if (evaluation == null) {
            return ApiResponse.error(404, "评价不存在");
        }
        return ApiResponse.success(evaluation);
    }

    @Override
    public ApiResponse<Map<String, Object>> getSupplierTotalScore(Integer merchantId, Integer supplierId) {
        LambdaQueryWrapper<SupplierEvaluation> wrapper = new LambdaQueryWrapper<>();
        if (merchantId != null) {
            wrapper.eq(SupplierEvaluation::getMerchantId, merchantId);
        }
        if (supplierId != null) {
            wrapper.eq(SupplierEvaluation::getSupplierId, supplierId);
        }

        List<SupplierEvaluation> evaluations = this.list(wrapper);

        if (evaluations.isEmpty()) {
            Map<String, Object> result = new HashMap<>();
            result.put("totalScore", 0.0);
            result.put("count", 0);
            return ApiResponse.success(result);
        }

        double avgScore = evaluations.stream()
                .mapToDouble(e -> e.getTotalScore() != null ? e.getTotalScore().doubleValue() : 0.0)
                .average()
                .orElse(0.0);

        Map<String, Object> result = new HashMap<>();
        result.put("totalScore", avgScore);
        result.put("count", evaluations.size());
        result.put("evaluations", evaluations);

        return ApiResponse.success(result);
    }

    @Override
    public ApiResponse<Map<String, Object>> calculateSupplierLevel(Integer merchantId, Integer supplierId) {
        Map<String, Object> levelData = new HashMap<>();
        levelData.put("level", "B");
        levelData.put("message", "评级计算功能待实现");
        return ApiResponse.success(levelData);
    }

    @Override
    public ApiResponse<Map<String, Object>> getEvaluationStatistics(Integer merchantId) {
        LambdaQueryWrapper<SupplierEvaluation> wrapper = new LambdaQueryWrapper<>();
        if (merchantId != null) {
            wrapper.eq(SupplierEvaluation::getMerchantId, merchantId);
        }

        List<SupplierEvaluation> evaluations = this.list(wrapper);

        Map<String, Long> byLevel = evaluations.stream()
                .collect(Collectors.groupingBy(SupplierEvaluation::getTotalLevel, Collectors.counting()));

        Map<String, Object> stats = new HashMap<>();
        stats.put("total", evaluations.size());
        stats.put("byLevel", byLevel);
        stats.put("avgScore", evaluations.stream()
                .mapToDouble(e -> e.getTotalScore() != null ? e.getTotalScore().doubleValue() : 0.0)
                .average()
                .orElse(0.0));

        return ApiResponse.success(stats);
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public ApiResponse<String> batchEvaluate(List<SupplierEvaluation> evaluations) {
        if (evaluations == null || evaluations.isEmpty()) {
            return ApiResponse.error(400, "评价列表不能为空");
        }

        for (SupplierEvaluation evaluation : evaluations) {
            evaluation.setCreatedAt(LocalDateTime.now());
            this.save(evaluation);
        }

        return ApiResponse.success("批量评价成功，共评价 " + evaluations.size() + " 个供应商");
    }
}
