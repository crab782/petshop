package com.petshop.service.his.impl;

import com.petshop.service.his.HisDrugService;

import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.petshop.dto.ApiResponse;
import com.petshop.entity.his.*;
import java.util.List;
import java.util.Map;
import org.springframework.stereotype.Service;

@Service
public class HisDrugServiceImpl implements HisDrugService {

    @Override
    public ApiResponse<List<HisDrugCategory>> getDrugCategories(Long merchantId, Long parentId, String status) {
        return ApiResponse.success(null);
    }

    @Override
    public ApiResponse<Void> createDrugCategory(HisDrugCategory category) {
        return ApiResponse.success(null);
    }

    @Override
    public ApiResponse<Void> updateDrugCategory(HisDrugCategory category) {
        return ApiResponse.success(null);
    }

    @Override
    public ApiResponse<Void> deleteDrugCategory(Long id) {
        return ApiResponse.success(null);
    }

    @Override
    public ApiResponse<HisDrug> createDrug(HisDrug drug) {
        return ApiResponse.success(null);
    }

    @Override
    public ApiResponse<HisDrug> updateDrug(HisDrug drug) {
        return ApiResponse.success(null);
    }

    @Override
    public ApiResponse<Page<HisDrug>> getDrugs(Long merchantId, Long categoryId, String keyword, String status, Integer page, Integer size) {
        return ApiResponse.success(null);
    }

    @Override
    public ApiResponse<HisDrug> getDrugById(Long id) {
        return ApiResponse.success(null);
    }

    @Override
    public ApiResponse<Void> deleteDrug(Long id) {
        return ApiResponse.success(null);
    }

    @Override
    public ApiResponse<Page<HisDrugInventory>> getDrugInventory(Long merchantId, Long drugId, Integer page, Integer size) {
        return ApiResponse.success(null);
    }

    @Override
    public ApiResponse<HisDrugInventory> getDrugInventoryById(Long id) {
        return ApiResponse.success(null);
    }

    @Override
    public ApiResponse<HisDrugInbound> createDrugInbound(HisDrugInbound inbound) {
        return ApiResponse.success(null);
    }

    @Override
    public ApiResponse<Page<HisDrugInbound>> getDrugInbounds(Long merchantId, Long drugId, String status, Integer page, Integer size) {
        return ApiResponse.success(null);
    }

    @Override
    public ApiResponse<Void> confirmDrugInbound(Long id, Long inspectorId) {
        return ApiResponse.success(null);
    }

    @Override
    public ApiResponse<HisDrugOutbound> createDrugOutbound(HisDrugOutbound outbound) {
        return ApiResponse.success(null);
    }

    @Override
    public ApiResponse<Page<HisDrugOutbound>> getDrugOutbounds(Long merchantId, Long drugId, String status, Integer page, Integer size) {
        return ApiResponse.success(null);
    }

    @Override
    public ApiResponse<Void> confirmDrugOutbound(Long id, Long senderId) {
        return ApiResponse.success(null);
    }

    @Override
    public ApiResponse<Page<HisDrugStockWarning>> getDrugStockWarnings(Long merchantId, String warningType, String handleStatus, Integer page, Integer size) {
        return ApiResponse.success(null);
    }

    @Override
    public ApiResponse<Page<HisDrugInventory>> getDrugExpiryWarnings(Long merchantId, Integer days, Integer page, Integer size) {
        return ApiResponse.success(null);
    }

    @Override
    public ApiResponse<Void> handleStockWarning(Long id, String handleStatus, String description, Long handlerId) {
        return ApiResponse.success(null);
    }

    @Override
    public ApiResponse<Void> auditPrescription(Long prescriptionId, String status, String reason, Long auditorId) {
        return ApiResponse.success(null);
    }

    @Override
    public ApiResponse<Map<String, Object>> getDrugStats(Long merchantId, String startDate, String endDate) {
        return ApiResponse.success(null);
    }

}