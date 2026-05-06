package com.petshop.service.impl.his;

import com.petshop.entity.his.HisDrug;
import com.petshop.entity.his.HisDrugCategory;
import com.petshop.entity.his.HisDrugInbound;
import com.petshop.entity.his.HisDrugInventory;
import com.petshop.entity.his.HisDrugOutbound;
import com.petshop.entity.his.HisDrugStockWarning;
import com.petshop.entity.his.HisPrescription;
import com.petshop.mapper.his.HisDrugCategoryMapper;
import com.petshop.mapper.his.HisDrugInboundMapper;
import com.petshop.mapper.his.HisDrugInventoryMapper;
import com.petshop.mapper.his.HisDrugMapper;
import com.petshop.mapper.his.HisDrugOutboundMapper;
import com.petshop.mapper.his.HisDrugStockWarningMapper;
import com.petshop.mapper.his.HisPrescriptionMapper;


import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.petshop.dto.response.ApiResponse;
import com.petshop.entity.his.*;
import com.petshop.mapper.his.*;
import com.petshop.service.his.HisDrugService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.*;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

@Service
public class HisDrugServiceImpl implements HisDrugService {

    @Autowired
    private HisDrugMapper hisDrugMapper;

    @Autowired
    private HisDrugCategoryMapper hisDrugCategoryMapper;

    @Autowired
    private HisDrugInventoryMapper hisDrugInventoryMapper;

    @Autowired
    private HisDrugInboundMapper hisDrugInboundMapper;

    @Autowired
    private HisDrugOutboundMapper hisDrugOutboundMapper;

    @Autowired
    private HisDrugStockWarningMapper hisDrugStockWarningMapper;

    @Autowired
    private HisPrescriptionMapper hisPrescriptionMapper;

    @Override
    public ApiResponse<List<HisDrugCategory>> getDrugCategories(Long merchantId, Long parentId, String status) {
        LambdaQueryWrapper<HisDrugCategory> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(HisDrugCategory::getMerchantId, merchantId);
        if (parentId != null) {
            wrapper.eq(HisDrugCategory::getParentId, parentId);
        }
        if (status != null && !status.isEmpty()) {
            wrapper.eq(HisDrugCategory::getStatus, status);
        }
        wrapper.orderByAsc(HisDrugCategory::getSortOrder);
        List<HisDrugCategory> categories = hisDrugCategoryMapper.selectList(wrapper);
        return ApiResponse.success(categories);
    }

    @Override
    public ApiResponse<Void> createDrugCategory(HisDrugCategory category) {
        category.setId(null);
        category.setCreatedAt(LocalDateTime.now());
        category.setUpdatedAt(LocalDateTime.now());
        hisDrugCategoryMapper.insert(category);
        return ApiResponse.success();
    }

    @Override
    public ApiResponse<Void> updateDrugCategory(HisDrugCategory category) {
        category.setUpdatedAt(LocalDateTime.now());
        hisDrugCategoryMapper.updateById(category);
        return ApiResponse.success();
    }

    @Override
    public ApiResponse<Void> deleteDrugCategory(Long id) {
        hisDrugCategoryMapper.deleteById(id);
        return ApiResponse.success();
    }

    @Override
    public ApiResponse<HisDrug> createDrug(HisDrug drug) {
        drug.setId(null);
        drug.setCreatedAt(LocalDateTime.now());
        drug.setUpdatedAt(LocalDateTime.now());
        if (drug.getStockQuantity() == null) {
            drug.setStockQuantity(0);
        }
        if (drug.getAvailableQuantity() == null) {
            drug.setAvailableQuantity(0);
        }
        if (drug.getLockedQuantity() == null) {
            drug.setLockedQuantity(0);
        }
        hisDrugMapper.insert(drug);
        return ApiResponse.success(drug);
    }

    @Override
    public ApiResponse<HisDrug> updateDrug(HisDrug drug) {
        drug.setUpdatedAt(LocalDateTime.now());
        hisDrugMapper.updateById(drug);
        return ApiResponse.success(drug);
    }

    @Override
    public ApiResponse<Page<HisDrug>> getDrugs(Long merchantId, Long categoryId, String keyword, String status, Integer page, Integer size) {
        Page<HisDrug> drugPage = new Page<>(page, size);
        LambdaQueryWrapper<HisDrug> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(HisDrug::getMerchantId, merchantId);
        if (categoryId != null) {
            wrapper.eq(HisDrug::getCategoryId, categoryId);
        }
        if (keyword != null && !keyword.isEmpty()) {
            wrapper.and(w -> w.like(HisDrug::getDrugName, keyword)
                    .or().like(HisDrug::getGenericName, keyword)
                    .or().like(HisDrug::getDrugCode, keyword));
        }
        if (status != null && !status.isEmpty()) {
            wrapper.eq(HisDrug::getStatus, status);
        }
        wrapper.orderByDesc(HisDrug::getCreatedAt);
        Page<HisDrug> result = hisDrugMapper.selectPage(drugPage, wrapper);
        return ApiResponse.success(result);
    }

    @Override
    public ApiResponse<HisDrug> getDrugById(Long id) {
        HisDrug drug = hisDrugMapper.selectById(id);
        if (drug == null) {
            return ApiResponse.error("药品不存在");
        }
        return ApiResponse.success(drug);
    }

    @Override
    public ApiResponse<Void> deleteDrug(Long id) {
        hisDrugMapper.deleteById(id);
        return ApiResponse.success();
    }

    @Override
    public ApiResponse<Page<HisDrugInventory>> getDrugInventory(Long merchantId, Long drugId, Integer page, Integer size) {
        Page<HisDrugInventory> inventoryPage = new Page<>(page, size);
        LambdaQueryWrapper<HisDrugInventory> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(HisDrugInventory::getMerchantId, merchantId);
        if (drugId != null) {
            wrapper.eq(HisDrugInventory::getDrugId, drugId);
        }
        wrapper.orderByDesc(HisDrugInventory::getCreatedAt);
        Page<HisDrugInventory> result = hisDrugInventoryMapper.selectPage(inventoryPage, wrapper);
        return ApiResponse.success(result);
    }

    @Override
    public ApiResponse<HisDrugInventory> getDrugInventoryById(Long id) {
        HisDrugInventory inventory = hisDrugInventoryMapper.selectById(id);
        if (inventory == null) {
            return ApiResponse.error("库存记录不存在");
        }
        return ApiResponse.success(inventory);
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public ApiResponse<HisDrugInbound> createDrugInbound(HisDrugInbound inbound) {
        inbound.setId(null);
        inbound.setCreatedAt(LocalDateTime.now());
        inbound.setStatus("pending");
        hisDrugInboundMapper.insert(inbound);
        return ApiResponse.success(inbound);
    }

    @Override
    public ApiResponse<Page<HisDrugInbound>> getDrugInbounds(Long merchantId, Long drugId, String status, Integer page, Integer size) {
        Page<HisDrugInbound> inboundPage = new Page<>(page, size);
        LambdaQueryWrapper<HisDrugInbound> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(HisDrugInbound::getMerchantId, merchantId);
        if (drugId != null) {
            wrapper.eq(HisDrugInbound::getDrugId, drugId);
        }
        if (status != null && !status.isEmpty()) {
            wrapper.eq(HisDrugInbound::getStatus, status);
        }
        wrapper.orderByDesc(HisDrugInbound::getCreatedAt);
        Page<HisDrugInbound> result = hisDrugInboundMapper.selectPage(inboundPage, wrapper);
        return ApiResponse.success(result);
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public ApiResponse<Void> confirmDrugInbound(Long id, Long inspectorId) {
        HisDrugInbound inbound = hisDrugInboundMapper.selectById(id);
        if (inbound == null) {
            return ApiResponse.error("入库单不存在");
        }
        if (!"pending".equals(inbound.getStatus())) {
            return ApiResponse.error("入库单状态不正确");
        }

        inbound.setStatus("confirmed");
        inbound.setInspectorId(inspectorId);
        inbound.setInspectTime(LocalDateTime.now());
        hisDrugInboundMapper.updateById(inbound);

        HisDrugInventory inventory = hisDrugInventoryMapper.selectOne(new LambdaQueryWrapper<HisDrugInventory>()
                .eq(HisDrugInventory::getDrugId, inbound.getDrugId())
                .eq(HisDrugInventory::getBatchNumber, inbound.getBatchNumber()));
        
        if (inventory == null) {
            inventory = new HisDrugInventory();
            inventory.setMerchantId(inbound.getMerchantId());
            inventory.setDrugId(inbound.getDrugId());
            inventory.setBatchNumber(inbound.getBatchNumber());
            inventory.setStockQuantity(inbound.getQuantity());
            inventory.setExpiryDate(inbound.getExpiryDate());
            inventory.setCreatedAt(LocalDateTime.now());
            hisDrugInventoryMapper.insert(inventory);
        } else {
            inventory.setStockQuantity(inventory.getStockQuantity() + inbound.getQuantity());
            hisDrugInventoryMapper.updateById(inventory);
        }

        HisDrug drug = hisDrugMapper.selectById(inbound.getDrugId());
        if (drug != null) {
            drug.setStockQuantity(drug.getStockQuantity() + inbound.getQuantity());
            drug.setAvailableQuantity(drug.getAvailableQuantity() + inbound.getQuantity());
            hisDrugMapper.updateById(drug);
        }

        return ApiResponse.success();
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public ApiResponse<HisDrugOutbound> createDrugOutbound(HisDrugOutbound outbound) {
        outbound.setId(null);
        outbound.setCreatedAt(LocalDateTime.now());
        outbound.setStatus("pending");
        hisDrugOutboundMapper.insert(outbound);
        return ApiResponse.success(outbound);
    }

    @Override
    public ApiResponse<Page<HisDrugOutbound>> getDrugOutbounds(Long merchantId, Long drugId, String status, Integer page, Integer size) {
        Page<HisDrugOutbound> outboundPage = new Page<>(page, size);
        LambdaQueryWrapper<HisDrugOutbound> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(HisDrugOutbound::getMerchantId, merchantId);
        if (drugId != null) {
            wrapper.eq(HisDrugOutbound::getDrugId, drugId);
        }
        if (status != null && !status.isEmpty()) {
            wrapper.eq(HisDrugOutbound::getStatus, status);
        }
        wrapper.orderByDesc(HisDrugOutbound::getCreatedAt);
        Page<HisDrugOutbound> result = hisDrugOutboundMapper.selectPage(outboundPage, wrapper);
        return ApiResponse.success(result);
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public ApiResponse<Void> confirmDrugOutbound(Long id, Long senderId) {
        HisDrugOutbound outbound = hisDrugOutboundMapper.selectById(id);
        if (outbound == null) {
            return ApiResponse.error("出库单不存在");
        }
        if (!"pending".equals(outbound.getStatus())) {
            return ApiResponse.error("出库单状态不正确");
        }

        HisDrugInventory inventory = hisDrugInventoryMapper.selectOne(new LambdaQueryWrapper<HisDrugInventory>()
                .eq(HisDrugInventory::getDrugId, outbound.getDrugId())
                .eq(HisDrugInventory::getBatchNumber, outbound.getBatchNumber()));
        
        if (inventory == null || inventory.getStockQuantity() < outbound.getQuantity()) {
            return ApiResponse.error("库存不足");
        }

        outbound.setStatus("confirmed");
        outbound.setSenderId(senderId);
        outbound.setSendTime(LocalDateTime.now());
        hisDrugOutboundMapper.updateById(outbound);

        inventory.setStockQuantity(inventory.getStockQuantity() - outbound.getQuantity());
        hisDrugInventoryMapper.updateById(inventory);

        HisDrug drug = hisDrugMapper.selectById(outbound.getDrugId());
        if (drug != null) {
            drug.setStockQuantity(drug.getStockQuantity() - outbound.getQuantity());
            drug.setAvailableQuantity(drug.getAvailableQuantity() - outbound.getQuantity());
            hisDrugMapper.updateById(drug);
        }

        return ApiResponse.success();
    }

    @Override
    public ApiResponse<Page<HisDrugStockWarning>> getDrugStockWarnings(Long merchantId, String warningType, String handleStatus, Integer page, Integer size) {
        Page<HisDrugStockWarning> warningPage = new Page<>(page, size);
        LambdaQueryWrapper<HisDrugStockWarning> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(HisDrugStockWarning::getMerchantId, merchantId);
        if (warningType != null && !warningType.isEmpty()) {
            wrapper.eq(HisDrugStockWarning::getWarningType, warningType);
        }
        if (handleStatus != null && !handleStatus.isEmpty()) {
            wrapper.eq(HisDrugStockWarning::getHandleStatus, handleStatus);
        }
        wrapper.orderByDesc(HisDrugStockWarning::getCreatedAt);
        Page<HisDrugStockWarning> result = hisDrugStockWarningMapper.selectPage(warningPage, wrapper);
        return ApiResponse.success(result);
    }

    @Override
    public ApiResponse<Page<HisDrugInventory>> getDrugExpiryWarnings(Long merchantId, Integer days, Integer page, Integer size) {
        Page<HisDrugInventory> inventoryPage = new Page<>(page, size);
        LocalDateTime warningDate = LocalDateTime.now().plusDays(days);
        
        LambdaQueryWrapper<HisDrugInventory> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(HisDrugInventory::getMerchantId, merchantId)
                .le(HisDrugInventory::getExpiryDate, warningDate)
                .orderByAsc(HisDrugInventory::getExpiryDate);
        
        Page<HisDrugInventory> result = hisDrugInventoryMapper.selectPage(inventoryPage, wrapper);
        return ApiResponse.success(result);
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public ApiResponse<Void> handleStockWarning(Long id, String handleStatus, String description, Long handlerId) {
        HisDrugStockWarning warning = hisDrugStockWarningMapper.selectById(id);
        if (warning == null) {
            return ApiResponse.error("预警记录不存在");
        }
        
        warning.setHandleStatus(handleStatus);
        warning.setHandleDescription(description);
        warning.setHandlerId(handlerId);
        warning.setHandleTime(LocalDateTime.now());
        hisDrugStockWarningMapper.updateById(warning);
        
        return ApiResponse.success();
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public ApiResponse<Void> auditPrescription(Long prescriptionId, String status, String reason, Long auditorId) {
        HisPrescription prescription = hisPrescriptionMapper.selectById(prescriptionId);
        if (prescription == null) {
            return ApiResponse.error("处方不存在");
        }
        
        prescription.setAuditStatus(status);
        prescription.setAuditReason(reason);
        prescription.setAuditorId(auditorId);
        prescription.setAuditTime(LocalDateTime.now());
        hisPrescriptionMapper.updateById(prescription);
        
        return ApiResponse.success();
    }

    @Override
    public ApiResponse<Map<String, Object>> getDrugStats(Long merchantId, String startDate, String endDate) {
        Map<String, Object> stats = new HashMap<>();
        
        LambdaQueryWrapper<HisDrug> drugWrapper = new LambdaQueryWrapper<>();
        drugWrapper.eq(HisDrug::getMerchantId, merchantId);
        Long totalDrugs = hisDrugMapper.selectCount(drugWrapper);
        stats.put("totalDrugs", totalDrugs);
        
        LambdaQueryWrapper<HisDrugInbound> inboundWrapper = new LambdaQueryWrapper<>();
        inboundWrapper.eq(HisDrugInbound::getMerchantId, merchantId);
        if (startDate != null && endDate != null) {
            inboundWrapper.ge(HisDrugInbound::getCreatedAt, startDate)
                    .le(HisDrugInbound::getCreatedAt, endDate);
        }
        Long totalInbounds = hisDrugInboundMapper.selectCount(inboundWrapper);
        stats.put("totalInbounds", totalInbounds);
        
        LambdaQueryWrapper<HisDrugOutbound> outboundWrapper = new LambdaQueryWrapper<>();
        outboundWrapper.eq(HisDrugOutbound::getMerchantId, merchantId);
        if (startDate != null && endDate != null) {
            outboundWrapper.ge(HisDrugOutbound::getCreatedAt, startDate)
                    .le(HisDrugOutbound::getCreatedAt, endDate);
        }
        Long totalOutbounds = hisDrugOutboundMapper.selectCount(outboundWrapper);
        stats.put("totalOutbounds", totalOutbounds);
        
        LambdaQueryWrapper<HisDrugStockWarning> warningWrapper = new LambdaQueryWrapper<>();
        warningWrapper.eq(HisDrugStockWarning::getMerchantId, merchantId)
                .eq(HisDrugStockWarning::getHandleStatus, "pending");
        Long pendingWarnings = hisDrugStockWarningMapper.selectCount(warningWrapper);
        stats.put("pendingWarnings", pendingWarnings);
        
        return ApiResponse.success(stats);
    }
}
