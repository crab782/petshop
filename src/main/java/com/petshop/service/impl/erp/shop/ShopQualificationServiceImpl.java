package com.petshop.service.impl.erp.shop;

import com.petshop.entity.ShopQualification;
import com.petshop.service.impl.ShopQualificationServiceImpl;


import com.petshop.service.ShopQualificationService;


import com.petshop.dto.ApiResponse;
import org.springframework.stereotype.Service;
import java.util.List;
import java.util.Map;
import org.springframework.web.multipart.MultipartFile;

@Service
public class ShopQualificationServiceImpl implements ShopQualificationService {

    @Override
    public ApiResponse<Map<String, Object>> getShopQualificationPage(Long shopId, Integer qualificationType, Integer status, Integer pageNum, Integer pageSize) {
        return Map.of();
    }

    @Override
    public ApiResponse<ShopQualification> getShopQualificationDetail(Long id) {
        return null;
    }

    @Override
    public ApiResponse<ShopQualification> createShopQualification(ShopQualification shopQualification) {
        return null;
    }

    @Override
    public ApiResponse<String> updateShopQualification(ShopQualification shopQualification) {
        return null;
    }

    @Override
    public ApiResponse<String> deleteShopQualification(Long id) {
        return null;
    }

    @Override
    public ApiResponse<List<ShopQualification>> getShopQualifications(Long shopId) {
        return List.of();
    }

    @Override
    public ApiResponse<String> auditQualification(Long id, Boolean approved, String reason) {
        return null;
    }

    @Override
    public ApiResponse<List<ShopQualification>> getExpiringQualifications(Integer days) {
        return List.of();
    }

    @Override
    public ApiResponse<Map<String, String>> uploadQualificationImage(MultipartFile file) {
        return Map.of();
    }

    @Override
    public ApiResponse<String> batchDelete(List<Long> ids) {
        return null;
    }

    @Override
    public ApiResponse<Map<String, Object>> getStatistics(Long shopId) {
        return Map.of();
    }

    @Override
    public ApiResponse<List<ShopQualification>> getExpiredQualifications() {
        return List.of();
    }

    @Override
    public ApiResponse<String> updateStatus(Long id, Integer status) {
        return null;
    }

    @Override
    public ApiResponse<List<ShopQualification>> getPendingQualifications() {
        return List.of();
    }
}
