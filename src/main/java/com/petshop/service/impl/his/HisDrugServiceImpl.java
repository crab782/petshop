package com.petshop.service.impl.his;

import org.springframework.stereotype.Service;
import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import java.util.List;
import java.util.Map;

@Service
public class HisDrugServiceImpl implements HisDrugService {

    @Override
    public ApiResponse<List<HisDrugCategory>> getDrugCategories(Long merchantId, Long parentId, String status) {
        return List.of();
    }

    @Override
    public ApiResponse<Void> createDrugCategory(HisDrugCategory category) {
        return null;
    }

    @Override
    public ApiResponse<Void> updateDrugCategory(HisDrugCategory category) {
        return null;
    }

    @Override
    public ApiResponse<Void> deleteDrugCategory(Long id) {
        return null;
    }

    @Override
    public ApiResponse<HisDrug> createDrug(HisDrug drug) {
        return null;
    }

    @Override
    public ApiResponse<HisDrug> updateDrug(HisDrug drug) {
        return null;
    }

    @Override
    public ApiResponse<Page<HisDrug>> getDrugs(Long merchantId, Long categoryId, String keyword, String status, Integer page, Integer size) {
        return new Page<>();
    }

    @Override
    public ApiResponse<HisDrug> getDrugById(Long id) {
        return null;
    }

    @Override
    public ApiResponse<Void> deleteDrug(Long id) {
        return null;
    }

    @Override
    public ApiResponse<Page<HisDrugInventory>> getDrugInventory(Long merchantId, Long drugId, Integer page, Integer size) {
        return new Page<>();
    }

    @Override
    public ApiResponse<HisDrugInventory> getDrugInventoryById(Long id) {
        return null;
    }

    @Override
    public ApiResponse<HisDrugInbound> createDrugInbound(HisDrugInbound inbound) {
        return null;
    }

    @Override
    public ApiResponse<Page<HisDrugInbound>> getDrugInbounds(Long merchantId, Long drugId, String status, Integer page, Integer size) {
        return new Page<>();
    }

    @Override
    public ApiResponse<Void> confirmDrugInbound(Long id, Long inspectorId) {
        return null;
    }

    @Override
    public ApiResponse<HisDrugOutbound> createDrugOutbound(HisDrugOutbound outbound) {
        return null;
    }

    @Override
    public ApiResponse<Page<HisDrugOutbound>> getDrugOutbounds(Long merchantId, Long drugId, String status, Integer page, Integer size) {
        return new Page<>();
    }

    @Override
    public ApiResponse<Void> confirmDrugOutbound(Long id, Long senderId) {
        return null;
    }

    @Override
    public ApiResponse<Page<HisDrugStockWarning>> getDrugStockWarnings(Long merchantId, String warningType, String handleStatus, Integer page, Integer size) {
        return new Page<>();
    }

    @Override
    public ApiResponse<Page<HisDrugInventory>> getDrugExpiryWarnings(Long merchantId, Integer days, Integer page, Integer size) {
        return new Page<>();
    }

    @Override
    public ApiResponse<Void> handleStockWarning(Long id, String handleStatus, String description, Long handlerId) {
        return null;
    }

    @Override
    public ApiResponse<Void> auditPrescription(Long prescriptionId, String status, String reason, Long auditorId) {
        return null;
    }

    @Override
    public ApiResponse<Map<String, Object>> getDrugStats(Long merchantId, String startDate, String endDate) {
        return Map.of();
    }
}
