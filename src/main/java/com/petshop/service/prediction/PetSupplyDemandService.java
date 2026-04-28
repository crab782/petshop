package com.petshop.service.prediction;

import com.baomidou.mybatisplus.extension.service.IService;
import com.petshop.dto.response.ApiResponse;
import com.petshop.entity.prediction.PetSupplyDemand;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;

public interface PetSupplyDemandService extends IService<PetSupplyDemand> {
    ApiResponse<Map<String, Object>> getSupplyDemandPage(Long merchantId, String petType, String status, Integer pageNum, Integer pageSize);
    ApiResponse<PetSupplyDemand> getSupplyDemandDetail(Long id);
    ApiResponse<Map<String, Object>> collectSupplyDemandData(String region, String petType, Integer days);
    ApiResponse<Map<String, Object>> analyzeSupplyDemandBalance(Long merchantId, String petType, LocalDateTime startDate, LocalDateTime endDate);
    ApiResponse<List<Map<String, Object>>> recommendBreedingFarms(String petType, String region, Integer quantity);
    ApiResponse<List<PetSupplyDemand>> predictSupplyDemand(String petType, String region, Integer days);
    ApiResponse<String> updateSupplyDemandStatus(Long id, String status);
    ApiResponse<Map<String, Object>> getMarketAnalysis(String petType, String region);
    ApiResponse<List<Map<String, Object>>> getPriceTrend(String petType, String region, Integer days);
    ApiResponse<PetSupplyDemand> createSupplyDemandRecord(PetSupplyDemand record);
    ApiResponse<String> deleteSupplyDemandRecord(Long id);
    ApiResponse<Map<String, Object>> getSupplyDemandOverview(String region);
    ApiResponse<List<Map<String, Object>>> getGapAnalysis(String region, String petType);
}
