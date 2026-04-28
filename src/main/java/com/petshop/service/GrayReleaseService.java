package com.petshop.service;

import com.petshop.dto.ABTestRequest;
import com.petshop.dto.ApiResponse;
import com.petshop.dto.GrayReleaseRequest;
import com.petshop.entity.AbTest;
import com.petshop.entity.GrayRelease;

import java.util.Map;

public interface GrayReleaseService {

    ApiResponse<GrayRelease> createGrayRelease(GrayReleaseRequest request);

    ApiResponse<GrayRelease> updatePercentage(Integer releaseId, Integer percentage);

    ApiResponse<AbTest> createABTest(ABTestRequest request);

    ApiResponse<Map<String, Object>> getGrayReleaseEffect(Integer releaseId);

    ApiResponse<Void> rollbackGrayRelease(Integer releaseId);

    ApiResponse<GrayRelease> getGrayReleaseById(Integer releaseId);

    ApiResponse<Map<String, Object>> getGrayReleaseList(String serviceName, String status, int page, int size);

    ApiResponse<Void> startGrayRelease(Integer releaseId);

    ApiResponse<Void> pauseGrayRelease(Integer releaseId);

    ApiResponse<Void> completeGrayRelease(Integer releaseId);

    ApiResponse<AbTest> getABTestById(Integer abTestId);

    ApiResponse<Map<String, Object>> getABTestList(String status, int page, int size);

    ApiResponse<Void> startABTest(Integer abTestId);

    ApiResponse<Void> stopABTest(Integer abTestId);

    ApiResponse<Map<String, Object>> getABTestResult(Integer abTestId);
}
