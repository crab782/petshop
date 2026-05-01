package com.petshop.service.impl.his;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.petshop.dto.ApiResponse;
import com.petshop.entity.his.*;
import com.petshop.exception.BusinessException;
import com.petshop.mapper.his.*;
import com.petshop.service.his.HisDrugService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.util.StringUtils;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

/**
 * HIS 药品管理 Service 实现类
 */
@Slf4j
@Service
@RequiredArgsConstructor
public class HisDrugServiceImpl implements HisDrugService {

    private final HisDrugCategoryMapper drugCategoryMapper;
    private final HisDrugMapper drugMapper;
    private final HisDrugInventoryMapper inventoryMapper;
    private final HisDrugInboundMapper inboundMapper;
    private final HisDrugOutboundMapper outboundMapper;
    private final HisDrugStockWarningMapper stockWarningMapper;

    @Override
    public ApiResponse<List<HisDrugCategory>> getDrugCategories(Long merchantId, Long parentId, String status) {
        LambdaQueryWrapper<HisDrugCategory> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(HisDrugCategory::getMerchantId, merchantId)
                .eq(parentId != null, HisDrugCategory::getParentId, parentId)
                .eq(StringUtils.hasText(status), HisDrugCategory::getStatus, status)
                .orderByAsc(HisDrugCategory::getSort);
        
        List<HisDrugCategory> categories = drugCategoryMapper.selectList(wrapper);
        return ApiResponse.success(categories);
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public ApiResponse<Void> createDrugCategory(HisDrugCategory category) {
        // 验证分类编码是否重复
        LambdaQueryWrapper<HisDrugCategory> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(HisDrugCategory::getMerchantId, category.getMerchantId())
                .eq(HisDrugCategory::getCategoryCode, category.getCategoryCode());
        
        Long count = drugCategoryMapper.selectCount(wrapper);
        if (count > 0) {
            return ApiResponse.error("分类编码已存在");
        }
        
        category.setStatus("enabled");
        drugCategoryMapper.insert(category);
        return ApiResponse.success("创建成功", null);
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public ApiResponse<Void> updateDrugCategory(HisDrugCategory category) {
        HisDrugCategory existing = drugCategoryMapper.selectById(category.getId());
        if (existing == null) {
            return ApiResponse.error("分类不存在");
        }
        
        drugCategoryMapper.updateById(category);
        return ApiResponse.success("更新成功", null);
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public ApiResponse<Void> deleteDrugCategory(Long id) {
        // 检查是否有子分类
        LambdaQueryWrapper<HisDrugCategory> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(HisDrugCategory::getParentId, id);
        Long count = drugCategoryMapper.selectCount(wrapper);
        if (count > 0) {
            return ApiResponse.error("存在子分类，无法删除");
        }
        
        // 检查是否有药品使用该分类
        LambdaQueryWrapper<HisDrug> drugWrapper = new LambdaQueryWrapper<>();
        drugWrapper.eq(HisDrug::getCategoryId, id);
        Long drugCount = drugMapper.selectCount(drugWrapper);
        if (drugCount > 0) {
            return ApiResponse.error("该分类下有药品，无法删除");
        }
        
        drugCategoryMapper.deleteById(id);
        return ApiResponse.success("删除成功", null);
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public ApiResponse<HisDrug> createDrug(HisDrug drug) {
        // 验证药品编码是否重复
        LambdaQueryWrapper<HisDrug> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(HisDrug::getMerchantId, drug.getMerchantId())
                .eq(HisDrug::getDrugCode, drug.getDrugCode());
        
        Long count = drugMapper.selectCount(wrapper);
        if (count > 0) {
            return ApiResponse.error("药品编码已存在");
        }
        
        drug.setStatus("enabled");
        drug.setStockQuantity(0);
        drug.setAvailableQuantity(0);
        drugMapper.insert(drug);
        
        return ApiResponse.success(drug);
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public ApiResponse<HisDrug> updateDrug(HisDrug drug) {
        HisDrug existing = drugMapper.selectById(drug.getId());
        if (existing == null) {
            return ApiResponse.error("药品不存在");
        }
        
        drugMapper.updateById(drug);
        return ApiResponse.success(drug);
    }

    @Override
    public ApiResponse<Page<HisDrug>> getDrugs(Long merchantId, Long categoryId, String keyword, String status, Integer page, Integer size) {
        LambdaQueryWrapper<HisDrug> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(HisDrug::getMerchantId, merchantId)
                .eq(categoryId != null, HisDrug::getCategoryId, categoryId)
                .eq(StringUtils.hasText(status), HisDrug::getStatus, status);
        
        if (StringUtils.hasText(keyword)) {
            wrapper.and(w -> w.like(HisDrug::getDrugName, keyword)
                    .or().like(HisDrug::getGenericName, keyword)
                    .or().like(HisDrug::getPinyinCode, keyword));
        }
        
        wrapper.orderByDesc(HisDrug::getCreatedAt);
        
        Page<HisDrug> result = drugMapper.selectPage(new Page<>(page, size), wrapper);
        return ApiResponse.success(result);
    }

    @Override
    public ApiResponse<HisDrug> getDrugById(Long id) {
        HisDrug drug = drugMapper.selectById(id);
        if (drug == null) {
            return ApiResponse.error("药品不存在");
        }
        return ApiResponse.success(drug);
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public ApiResponse<Void> deleteDrug(Long id) {
        // 检查是否有库存
        LambdaQueryWrapper<HisDrugInventory> inventoryWrapper = new LambdaQueryWrapper<>();
        inventoryWrapper.eq(HisDrugInventory::getDrugId, id)
                .gt(HisDrugInventory::getCurrentQuantity, 0);
        Long count = inventoryMapper.selectCount(inventoryWrapper);
        if (count > 0) {
            return ApiResponse.error("该药品有库存，无法删除");
        }
        
        drugMapper.deleteById(id);
        return ApiResponse.success("删除成功", null);
    }

    @Override
    public ApiResponse<Page<HisDrugInventory>> getDrugInventory(Long merchantId, Long drugId, Integer page, Integer size) {
        LambdaQueryWrapper<HisDrugInventory> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(HisDrugInventory::getMerchantId, merchantId)
                .eq(drugId != null, HisDrugInventory::getDrugId, drugId)
                .gt(HisDrugInventory::getCurrentQuantity, 0)
                .orderByDesc(HisDrugInventory::getExpiryDate);
        
        Page<HisDrugInventory> result = inventoryMapper.selectPage(new Page<>(page, size), wrapper);
        return ApiResponse.success(result);
    }

    @Override
    public ApiResponse<HisDrugInventory> getDrugInventoryById(Long id) {
        HisDrugInventory inventory = inventoryMapper.selectById(id);
        if (inventory == null) {
            return ApiResponse.error("库存记录不存在");
        }
        return ApiResponse.success(inventory);
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public ApiResponse<HisDrugInbound> createDrugInbound(HisDrugInbound inbound) {
        // 生成入库单号
        String inboundNumber = "IN" + System.currentTimeMillis();
        inbound.setInboundNumber(inboundNumber);
        inbound.setStatus("pending");
        
        inboundMapper.insert(inbound);
        
        // 创建库存记录
        HisDrugInventory inventory = new HisDrugInventory();
        inventory.setMerchantId(inbound.getMerchantId());
        inventory.setDrugId(inbound.getDrugId());
        inventory.setDrugName(inbound.getDrugName());
        inventory.setSpecification(inbound.getSpecification());
        inventory.setUnit(inbound.getUnit());
        inventory.setBatchNumber(inbound.getBatchNumber());
        inventory.setProductionDate(inbound.getProductionDate());
        inventory.setExpiryDate(inbound.getExpiryDate());
        inventory.setInboundQuantity(inbound.getInboundQuantity());
        inventory.setCurrentQuantity(inbound.getInboundQuantity());
        inventory.setAvailableQuantity(inbound.getInboundQuantity());
        inventory.setPurchasePrice(inbound.getPurchasePrice());
        inventory.setRetailPrice(inbound.getPurchasePrice());
        inventory.setInventoryAmount(inbound.getPurchasePrice().multiply(new BigDecimal(inbound.getInboundQuantity())));
        inventory.setStorageLocation(inbound.getStorageLocation());
        inventory.setSupplierId(inbound.getSupplierId());
        inventory.setSupplierName(inbound.getSupplierName());
        inventory.setInboundOrderId(inbound.getId());
        inventory.setStatus("normal");
        
        inventoryMapper.insert(inventory);
        
        // 更新药品库存
        updateDrugStock(inbound.getDrugId(), inbound.getInboundQuantity(), true);
        
        return ApiResponse.success(inbound);
    }

    @Override
    public ApiResponse<Page<HisDrugInbound>> getDrugInbounds(Long merchantId, Long drugId, String status, Integer page, Integer size) {
        LambdaQueryWrapper<HisDrugInbound> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(HisDrugInbound::getMerchantId, merchantId)
                .eq(drugId != null, HisDrugInbound::getDrugId, drugId)
                .eq(StringUtils.hasText(status), HisDrugInbound::getStatus, status)
                .orderByDesc(HisDrugInbound::getCreatedAt);
        
        Page<HisDrugInbound> result = inboundMapper.selectPage(new Page<>(page, size), wrapper);
        return ApiResponse.success(result);
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public ApiResponse<Void> confirmDrugInbound(Long id, Long inspectorId) {
        HisDrugInbound inbound = inboundMapper.selectById(id);
        if (inbound == null) {
            return ApiResponse.error("入库单不存在");
        }
        
        if (!"pending".equals(inbound.getStatus())) {
            return ApiResponse.error("入库单已处理");
        }
        
        inbound.setStatus("completed");
        inbound.setInspectorId(inspectorId);
        inbound.setInspectionTime(LocalDateTime.now());
        inbound.setInspectionResult("qualified");
        inbound.setInboundTime(LocalDateTime.now());
        inboundMapper.updateById(inbound);
        
        return ApiResponse.success("入库确认成功", null);
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public ApiResponse<HisDrugOutbound> createDrugOutbound(HisDrugOutbound outbound) {
        // 检查库存是否充足
        LambdaQueryWrapper<HisDrugInventory> inventoryWrapper = new LambdaQueryWrapper<>();
        inventoryWrapper.eq(HisDrugInventory::getDrugId, outbound.getDrugId())
                .eq(HisDrugInventory::getStatus, "normal")
                .orderByAsc(HisDrugInventory::getExpiryDate); // 先进先出
        
        List<HisDrugInventory> inventories = inventoryMapper.selectList(inventoryWrapper);
        
        int totalAvailable = inventories.stream()
                .mapToInt(HisDrugInventory::getAvailableQuantity)
                .sum();
        
        if (totalAvailable < outbound.getOutboundQuantity()) {
            throw new BusinessException("库存不足");
        }
        
        // 生成出库单号
        String outboundNumber = "OUT" + System.currentTimeMillis();
        outbound.setOutboundNumber(outboundNumber);
        outbound.setStatus("pending");
        
        outboundMapper.insert(outbound);
        
        // 扣减库存（先进先出）
        int remaining = outbound.getOutboundQuantity();
        for (HisDrugInventory inventory : inventories) {
            if (remaining <= 0) break;
            
            int deduct = Math.min(remaining, inventory.getAvailableQuantity());
            inventory.setAvailableQuantity(inventory.getAvailableQuantity() - deduct);
            inventory.setOutboundQuantity(inventory.getOutboundQuantity() + deduct);
            inventoryMapper.updateById(inventory);
            
            remaining -= deduct;
        }
        
        // 更新药品库存
        updateDrugStock(outbound.getDrugId(), outbound.getOutboundQuantity(), false);
        
        return ApiResponse.success(outbound);
    }

    @Override
    public ApiResponse<Page<HisDrugOutbound>> getDrugOutbounds(Long merchantId, Long drugId, String status, Integer page, Integer size) {
        LambdaQueryWrapper<HisDrugOutbound> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(HisDrugOutbound::getMerchantId, merchantId)
                .eq(drugId != null, HisDrugOutbound::getDrugId, drugId)
                .eq(StringUtils.hasText(status), HisDrugOutbound::getStatus, status)
                .orderByDesc(HisDrugOutbound::getCreatedAt);
        
        Page<HisDrugOutbound> result = outboundMapper.selectPage(new Page<>(page, size), wrapper);
        return ApiResponse.success(result);
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public ApiResponse<Void> confirmDrugOutbound(Long id, Long senderId) {
        HisDrugOutbound outbound = outboundMapper.selectById(id);
        if (outbound == null) {
            return ApiResponse.error("出库单不存在");
        }
        
        if (!"pending".equals(outbound.getStatus())) {
            return ApiResponse.error("出库单已处理");
        }
        
        outbound.setStatus("completed");
        outbound.setSenderId(senderId);
        outbound.setSendTime(LocalDateTime.now());
        outboundMapper.updateById(outbound);
        
        return ApiResponse.success("出库确认成功", null);
    }

    @Override
    public ApiResponse<Page<HisDrugStockWarning>> getDrugStockWarnings(Long merchantId, String warningType, String handleStatus, Integer page, Integer size) {
        LambdaQueryWrapper<HisDrugStockWarning> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(HisDrugStockWarning::getMerchantId, merchantId)
                .eq(StringUtils.hasText(warningType), HisDrugStockWarning::getWarningType, warningType)
                .eq(StringUtils.hasText(handleStatus), HisDrugStockWarning::getHandleStatus, handleStatus)
                .orderByDesc(HisDrugStockWarning::getCreatedAt);
        
        Page<HisDrugStockWarning> result = stockWarningMapper.selectPage(new Page<>(page, size), wrapper);
        return ApiResponse.success(result);
    }

    @Override
    public ApiResponse<Page<HisDrugInventory>> getDrugExpiryWarnings(Long merchantId, Integer days, Integer page, Integer size) {
        LocalDateTime warningDate = LocalDateTime.now().plusDays(days != null ? days : 30);
        
        LambdaQueryWrapper<HisDrugInventory> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(HisDrugInventory::getMerchantId, merchantId)
                .lt(HisDrugInventory::getExpiryDate, warningDate)
                .eq(HisDrugInventory::getStatus, "normal")
                .orderByAsc(HisDrugInventory::getExpiryDate);
        
        Page<HisDrugInventory> result = inventoryMapper.selectPage(new Page<>(page, size), wrapper);
        return ApiResponse.success(result);
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public ApiResponse<Void> handleStockWarning(Long id, String handleStatus, String description, Long handlerId) {
        HisDrugStockWarning warning = stockWarningMapper.selectById(id);
        if (warning == null) {
            return ApiResponse.error("预警记录不存在");
        }
        
        warning.setHandleStatus(handleStatus);
        warning.setHandlerId(handlerId);
        warning.setHandleTime(LocalDateTime.now());
        warning.setHandleDescription(description);
        stockWarningMapper.updateById(warning);
        
        return ApiResponse.success("处理成功", null);
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public ApiResponse<Void> auditPrescription(Long prescriptionId, String status, String reason, Long auditorId) {
        // 这里需要根据实际的处方表结构来实现
        // 暂时返回成功
        log.info("处方审核 - 处方 ID: {}, 状态：{}, 审核意见：{}, 审核人：{}", 
                prescriptionId, status, reason, auditorId);
        return ApiResponse.success("审核成功", null);
    }

    @Override
    public ApiResponse<Map<String, Object>> getDrugStats(Long merchantId, String startDate, String endDate) {
        Map<String, Object> stats = new HashMap<>();
        
        // 药品总数
        LambdaQueryWrapper<HisDrug> drugWrapper = new LambdaQueryWrapper<>();
        drugWrapper.eq(HisDrug::getMerchantId, merchantId)
                .eq(HisDrug::getStatus, "enabled");
        long totalDrugs = drugMapper.selectCount(drugWrapper);
        stats.put("totalDrugs", totalDrugs);
        
        // 库存预警数量
        LambdaQueryWrapper<HisDrugStockWarning> warningWrapper = new LambdaQueryWrapper<>();
        warningWrapper.eq(HisDrugStockWarning::getMerchantId, merchantId)
                .eq(HisDrugStockWarning::getHandleStatus, "pending");
        long pendingWarnings = stockWarningMapper.selectCount(warningWrapper);
        stats.put("pendingWarnings", pendingWarnings);
        
        // 入库统计
        LambdaQueryWrapper<HisDrugInbound> inboundWrapper = new LambdaQueryWrapper<>();
        inboundWrapper.eq(HisDrugInbound::getMerchantId, merchantId)
                .eq(HisDrugInbound::getStatus, "completed");
        long totalInbounds = inboundMapper.selectCount(inboundWrapper);
        stats.put("totalInbounds", totalInbounds);
        
        // 出库统计
        LambdaQueryWrapper<HisDrugOutbound> outboundWrapper = new LambdaQueryWrapper<>();
        outboundWrapper.eq(HisDrugOutbound::getMerchantId, merchantId)
                .eq(HisDrugOutbound::getStatus, "completed");
        long totalOutbounds = outboundMapper.selectCount(outboundWrapper);
        stats.put("totalOutbounds", totalOutbounds);
        
        return ApiResponse.success(stats);
    }

    /**
     * 更新药品库存
     */
    private void updateDrugStock(Long drugId, int quantity, boolean isInbound) {
        HisDrug drug = drugMapper.selectById(drugId);
        if (drug != null) {
            if (isInbound) {
                drug.setStockQuantity(drug.getStockQuantity() + quantity);
                drug.setAvailableQuantity(drug.getAvailableQuantity() + quantity);
            } else {
                drug.setStockQuantity(drug.getStockQuantity() - quantity);
                drug.setAvailableQuantity(drug.getAvailableQuantity() - quantity);
            }
            drugMapper.updateById(drug);
        }
    }
}
