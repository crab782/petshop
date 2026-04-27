package com.petshop.service.prediction;

import com.baomidou.mybatisplus.extension.service.IService;
import com.petshop.dto.response.ApiResponse;
import com.petshop.entity.prediction.MedicalResourceSchedule;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;

public interface MedicalResourceService extends IService<MedicalResourceSchedule> {
    ApiResponse<Map<String, Object>> getSchedulePage(Long merchantId, String resourceType, String status, Integer pageNum, Integer pageSize);
    ApiResponse<MedicalResourceSchedule> getScheduleDetail(Long id);
    ApiResponse<Map<String, Object>> predictFluSeason(Long merchantId, LocalDateTime startDate, LocalDateTime endDate);
    ApiResponse<List<MedicalResourceSchedule>> predictResourceDemand(Long merchantId, String resourceType, Integer days);
    ApiResponse<Map<String, Object>> generateScheduleStrategy(Long merchantId, LocalDateTime date);
    ApiResponse<List<MedicalResourceSchedule>> optimizeResourceAllocation(Long merchantId, LocalDateTime date);
    ApiResponse<String> updateScheduleStatus(Long id, String status, String reason);
    ApiResponse<Map<String, Object>> calculateUtilizationRate(Long resourceId, String resourceType, LocalDateTime startDate, LocalDateTime endDate);
    ApiResponse<List<Map<String, Object>>> getResourceLoadWarnings(Long merchantId);
    ApiResponse<Map<String, Object>> analyzeHistoricalSchedule(Long merchantId, Integer days);
    ApiResponse<MedicalResourceSchedule> createManualSchedule(MedicalResourceSchedule schedule);
    ApiResponse<String> deleteSchedule(Long id);
    ApiResponse<Map<String, Object>> getScheduleOverview(Long merchantId);
    ApiResponse<String> batchAdjustResources(Long merchantId, List<Map<String, Object>> adjustments);
}
