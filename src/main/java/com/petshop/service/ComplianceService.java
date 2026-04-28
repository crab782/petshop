package com.petshop.service;

import com.petshop.dto.ApiResponse;
import com.petshop.dto.ComplianceCheckRequest;
import com.petshop.dto.ComplianceReportRequest;
import com.petshop.entity.RegionCompliance;

import java.util.List;
import java.util.Map;

public interface ComplianceService {

    ApiResponse<Map<String, Object>> checkCompliance(ComplianceCheckRequest request);

    ApiResponse<Map<String, Object>> generateComplianceReport(ComplianceReportRequest request);

    ApiResponse<List<RegionCompliance>> getComplianceByRegion(String regionCode);

    ApiResponse<RegionCompliance> updateComplianceConfig(Long configId, String rules);
}
