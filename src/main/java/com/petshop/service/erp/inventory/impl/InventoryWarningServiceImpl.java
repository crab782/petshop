package com.petshop.service.erp.inventory.impl;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.baomidou.mybatisplus.extension.service.impl.ServiceImpl;
import com.petshop.dto.ApiResponse;
import com.petshop.entity.erp.inventory.InventoryWarning;
import com.petshop.mapper.erp.inventory.InventoryWarningMapper;
import com.petshop.service.erp.inventory.InventoryWarningService;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

/**
 * 库存预警 Service 实现类
 */
@Service
public class InventoryWarningServiceImpl extends ServiceImpl<InventoryWarningMapper, InventoryWarning> implements InventoryWarningService {

    @Override
    public ApiResponse<List<InventoryWarning>> getWarningList(Integer merchantId, String type, String status) {
        LambdaQueryWrapper<InventoryWarning> wrapper = new LambdaQueryWrapper<>();
        
        if (merchantId != null) {
            wrapper.eq(InventoryWarning::getMerchantId, merchantId);
        }
        if (type != null && !type.isEmpty()) {
            wrapper.eq(InventoryWarning::getWarningType, type);
        }
        if (status != null && !status.isEmpty()) {
            wrapper.eq(InventoryWarning::getHandleStatus, status);
        }
        
        wrapper.orderByDesc(InventoryWarning::getCreatedAt);
        
        List<InventoryWarning> list = this.list(wrapper);
        return ApiResponse.success(list);
    }

    @Override
    public ApiResponse<InventoryWarning> getWarningDetail(Integer id) {
        if (id == null) {
            return ApiResponse.error(400, "预警 ID 不能为空");
        }
        InventoryWarning warning = this.getById(id);
        if (warning == null) {
            return ApiResponse.error(404, "预警记录不存在");
        }
        return ApiResponse.success(warning);
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public ApiResponse<String> processWarning(Integer id, String status, String remark) {
        if (id == null || status == null) {
            return ApiResponse.error(400, "参数不能为空");
        }

        InventoryWarning warning = this.getById(id);
        if (warning == null) {
            return ApiResponse.error(404, "预警记录不存在");
        }

        warning.setHandleStatus(status);
        warning.setRemark(remark);
        warning.setHandleTime(LocalDateTime.now());
        warning.setHandlerId(1);

        this.updateById(warning);
        return ApiResponse.success("预警处理成功");
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public ApiResponse<String> batchProcessWarning(List<Integer> ids, String status) {
        if (ids == null || ids.isEmpty()) {
            return ApiResponse.error(400, "预警 ID 列表不能为空");
        }

        for (Integer id : ids) {
            InventoryWarning warning = this.getById(id);
            if (warning != null) {
                warning.setHandleStatus(status);
                warning.setHandleTime(LocalDateTime.now());
                this.updateById(warning);
            }
        }

        return ApiResponse.success("批量处理成功，共处理 " + ids.size() + " 条预警");
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public ApiResponse<String> setWarningThreshold(Integer merchantId, Integer itemId,
                                                    Integer minStock, Integer maxStock) {
        if (merchantId == null || itemId == null) {
            return ApiResponse.error(400, "商家 ID 和物品 ID 不能为空");
        }

        LambdaQueryWrapper<InventoryWarning> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(InventoryWarning::getMerchantId, merchantId)
                .eq(InventoryWarning::getBusinessId, itemId);
        
        List<InventoryWarning> existing = this.list(wrapper);
        
        if (existing.isEmpty()) {
            InventoryWarning warning = new InventoryWarning();
            warning.setMerchantId(merchantId);
            warning.setBusinessId(itemId);
            warning.setWarningThreshold(minStock);
            warning.setWarningValue(new BigDecimal(maxStock));
            warning.setWarningType("stock");
            warning.setHandleStatus("active");
            warning.setCreatedAt(LocalDateTime.now());
            this.save(warning);
        } else {
            for (InventoryWarning warning : existing) {
                warning.setWarningThreshold(minStock);
                warning.setWarningValue(new BigDecimal(maxStock));
                this.updateById(warning);
            }
        }

        return ApiResponse.success("预警阈值设置成功");
    }

    @Override
    public ApiResponse<Map<String, Object>> getWarningStatistics(Integer merchantId) {
        LambdaQueryWrapper<InventoryWarning> wrapper = new LambdaQueryWrapper<>();
        if (merchantId != null) {
            wrapper.eq(InventoryWarning::getMerchantId, merchantId);
        }

        List<InventoryWarning> warnings = this.list(wrapper);
        
        Map<String, Long> typeCount = warnings.stream()
                .collect(Collectors.groupingBy(InventoryWarning::getWarningType, Collectors.counting()));
        
        Map<String, Long> statusCount = warnings.stream()
                .collect(Collectors.groupingBy(InventoryWarning::getHandleStatus, Collectors.counting()));

        Map<String, Object> stats = new HashMap<>();
        stats.put("total", warnings.size());
        stats.put("byType", typeCount);
        stats.put("byStatus", statusCount);
        stats.put("unprocessed", statusCount.getOrDefault("unprocessed", 0L));

        return ApiResponse.success(stats);
    }
}
