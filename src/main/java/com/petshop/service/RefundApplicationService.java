package com.petshop.service;

import com.baomidou.mybatisplus.extension.service.IService;
import com.petshop.dto.*;
import com.petshop.entity.RefundApplication;
import com.petshop.entity.RefundTransaction;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;

public interface RefundApplicationService extends IService<RefundApplication> {

    RefundApplication createRefundApplication(RefundApplicationRequest request, Integer userId);

    RefundApplication getRefundApplication(Integer refundId);

    List<RefundApplication> getRefundApplications(Integer userId, Integer merchantId, String status, int page, int size);

    RefundApplication autoReviewRefund(Integer refundId);

    RefundApplication manualReviewRefund(ReviewRefundRequest request, Integer reviewerId);

    RefundApplication assignArbitrator(Integer refundId, Integer arbitratorId, Integer adminId);

    RefundApplication submitEvidence(SubmitEvidenceRequest request, Integer userId);

    RefundApplication submitDecision(ArbitrateRefundRequest request, Integer adminId);

    RefundTransaction executeRefund(Integer refundId);

    Map<String, Object> getRefundStats(LocalDateTime startTime, LocalDateTime endTime);

    List<Map<String, Object>> getRefundTrend(LocalDateTime startTime, LocalDateTime endTime, String groupBy);

    List<Map<String, Object>> getRefundReasons(LocalDateTime startTime, LocalDateTime endTime);

    List<RefundApplication> getRefundApplicationsByUserId(Integer userId);

    List<RefundApplication> getRefundApplicationsByMerchantId(Integer merchantId);

    Long countRefundsByStatus(String status);

    RefundApplication updateRefundStatus(Integer refundId, String status);
}
