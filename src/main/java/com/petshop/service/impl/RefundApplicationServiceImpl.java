package com.petshop.service.impl;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.baomidou.mybatisplus.extension.service.impl.ServiceImpl;
import com.petshop.dto.*;
import com.petshop.entity.*;
import com.petshop.exception.BusinessException;
import com.petshop.mapper.orderhub.RefundApplicationMapper;
import com.petshop.mapper.orderhub.RefundTransactionMapper;
import com.petshop.orderhub.mapper.EscrowTransactionMapper;
import com.petshop.orderhub.mapper.EscrowAccountMapper;
import com.petshop.mapper.MerchantMapper;
import com.petshop.mapper.UserMapper;
import com.petshop.mapper.AppointmentMapper;
import com.petshop.mapper.ProductOrderMapper;
import com.petshop.service.RefundApplicationService;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import com.fasterxml.jackson.databind.ObjectMapper;

import java.math.BigDecimal;
import java.time.Duration;
import java.time.LocalDateTime;
import java.util.*;

@Slf4j
@Service
public class RefundApplicationServiceImpl extends ServiceImpl<RefundApplicationMapper, RefundApplication>
        implements RefundApplicationService {

    @Autowired
    private RefundApplicationMapper refundApplicationMapper;

    @Autowired
    private ObjectMapper objectMapper;

    @Autowired
    private RefundTransactionMapper refundTransactionMapper;

    @Autowired
    private ProductOrderMapper productOrderMapper;

    @Autowired
    private AppointmentMapper appointmentMapper;

    @Autowired
    private UserMapper userMapper;

    @Autowired
    private MerchantMapper merchantMapper;

    @Autowired
    private EscrowAccountMapper escrowAccountMapper;

    @Autowired
    private EscrowTransactionMapper escrowTransactionMapper;

    private static final String REFUND_NO_PREFIX = "REF";

    @Override
    @Transactional(rollbackFor = Exception.class)
    public RefundApplication createRefundApplication(RefundApplicationRequest request, Integer userId) {
        log.info("Creating refund application for user: {}, orderType: {}, orderId: {}", 
                userId, request.getOrderType(), request.getOrderId());

        validateRefundRequest(request, userId);

        RefundApplication refund = new RefundApplication();
        refund.setRefundNo(generateRefundNo());
        refund.setOrderType(request.getOrderType());
        refund.setOrderId(request.getOrderId());
        refund.setUserId(userId);
        refund.setRefundType(request.getRefundType());
        refund.setRefundAmount(request.getRefundAmount());
        refund.setReasonType(request.getReasonType());
        refund.setReason(request.getReason());
        refund.setEvidence(request.getEvidence());
        refund.setDescription(request.getDescription());
        refund.setRefundMethod(request.getRefundMethod() != null ? request.getRefundMethod() : "ORIGINAL");
        refund.setStatus("PENDING");
        refund.setCompletionStatus("INCOMPLETE");

        if ("PRODUCT_ORDER".equals(request.getOrderType())) {
            ProductOrder order = productOrderMapper.selectById(request.getOrderId());
            if (order != null) {
                refund.setMerchantId(order.getMerchantId());
                refund.setOrderNo(order.getOrderNo());
                refund.setOriginalAmount(order.getTotalPrice());
            }
        } else if ("APPOINTMENT".equals(request.getOrderType())) {
            Appointment appointment = appointmentMapper.selectById(request.getOrderId());
            if (appointment != null) {
                refund.setMerchantId(appointment.getMerchantId());
                refund.setOrderNo("APT-" + appointment.getId());
                refund.setOriginalAmount(appointment.getTotalPrice());
            }
        }

        if (refund.getRefundAmount() == null || refund.getRefundAmount().compareTo(BigDecimal.ZERO) <= 0) {
            refund.setRefundAmount(refund.getOriginalAmount());
        }

        save(refund);

        autoReviewRefund(refund.getId());

        return refund;
    }

    @Override
    public RefundApplication getRefundApplication(Integer refundId) {
        log.info("Getting refund application: {}", refundId);
        RefundApplication refund = getById(refundId);
        if (refund == null) {
            throw new BusinessException("Refund application not found");
        }

        if (refund.getUserId() != null) {
            User user = userMapper.selectById(refund.getUserId());
            refund.setUser(user);
        }

        if (refund.getMerchantId() != null) {
            Merchant merchant = merchantMapper.selectById(refund.getMerchantId());
            refund.setMerchant(merchant);
        }

        if ("PRODUCT_ORDER".equals(refund.getOrderType()) && refund.getOrderId() != null) {
            ProductOrder order = productOrderMapper.selectById(refund.getOrderId());
            refund.setProductOrder(order);
        } else if ("APPOINTMENT".equals(refund.getOrderType()) && refund.getOrderId() != null) {
            Appointment appointment = appointmentMapper.selectById(refund.getOrderId());
            refund.setAppointment(appointment);
        }

        return refund;
    }

    @Override
    public List<RefundApplication> getRefundApplications(Integer userId, Integer merchantId, String status, int page, int size) {
        log.info("Querying refund applications - userId: {}, merchantId: {}, status: {}, page: {}, size: {}", 
                userId, merchantId, status, page, size);

        LambdaQueryWrapper<RefundApplication> wrapper = new LambdaQueryWrapper<>();
        
        if (userId != null) {
            wrapper.eq(RefundApplication::getUserId, userId);
        }
        
        if (merchantId != null) {
            wrapper.eq(RefundApplication::getMerchantId, merchantId);
        }
        
        if (status != null && !status.isEmpty()) {
            wrapper.eq(RefundApplication::getStatus, status);
        }
        
        wrapper.orderByDesc(RefundApplication::getCreatedAt);

        Page<RefundApplication> pageInfo = new Page<>(page, size);
        Page<RefundApplication> result = page(pageInfo, wrapper);

        return result.getRecords();
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public RefundApplication autoReviewRefund(Integer refundId) {
        log.info("Auto reviewing refund application: {}", refundId);
        
        RefundApplication refund = getById(refundId);
        if (refund == null) {
            throw new BusinessException("Refund application not found");
        }

        if (!"PENDING".equals(refund.getStatus())) {
            log.warn("Refund {} is not in PENDING status, skip auto review", refundId);
            return refund;
        }

        Map<String, Object> reviewResult = new HashMap<>();
        List<String> reasons = new ArrayList<>();

        boolean shouldApprove = false;
        String approveReason = "";

        if ("PRODUCT_ORDER".equals(refund.getOrderType())) {
            ProductOrder order = productOrderMapper.selectById(refund.getOrderId());
            if (order != null) {
                if ("pending".equals(order.getStatus()) || "paid".equals(order.getStatus())) {
                    shouldApprove = true;
                    approveReason = "Order not shipped, auto-approved";
                    reasons.add("UNSHIPPED_ORDER");
                }

                if (order.getCreatedAt() != null && 
                    Duration.between(order.getCreatedAt(), LocalDateTime.now()).toDays() <= 7) {
                    shouldApprove = true;
                    approveReason = "Within 7-day no-reason return period";
                    reasons.add("SEVEN_DAY_RETURN");
                }
            }
        } else if ("APPOINTMENT".equals(refund.getOrderType())) {
            Appointment appointment = appointmentMapper.selectById(refund.getOrderId());
            if (appointment != null) {
                if ("pending_payment".equals(appointment.getStatus()) || "pending".equals(appointment.getStatus())) {
                    shouldApprove = true;
                    approveReason = "Appointment not confirmed, auto-approved";
                    reasons.add("UNCONFIRMED_APPOINTMENT");
                }

                if (appointment.getAppointmentTime() != null &&
                    Duration.between(LocalDateTime.now(), appointment.getAppointmentTime()).toHours() >= 24) {
                    shouldApprove = true;
                    approveReason = "More than 24 hours before appointment";
                    reasons.add("BEFORE_24_HOURS");
                }
            }
        }

        if (refund.getUserId() != null) {
            User user = userMapper.selectById(refund.getUserId());
            if (user != null) {
                Long userRefundCount = refundApplicationMapper.countByUserId(user.getId());
                if (userRefundCount <= 2) {
                    shouldApprove = true;
                    approveReason = "User has good credit (low refund history)";
                    reasons.add("GOOD_CREDIT_USER");
                }
            }
        }

        String autoReviewResult = shouldApprove ? "APPROVED" : "REQUIRES_MANUAL_REVIEW";
        refund.setAutoReviewResult(autoReviewResult);
        refund.setAutoReviewReason(String.join("; ", reasons));

        if (shouldApprove) {
            refund.setStatus("AUTO_APPROVED");
            reviewResult.put("autoApproved", true);
            reviewResult.put("reason", approveReason);
            reviewResult.put("rules", reasons);
        } else {
            refund.setStatus("MANUAL_REVIEW");
            reviewResult.put("autoApproved", false);
            reviewResult.put("reason", "Does not meet auto-approval criteria");
            reviewResult.put("rules", reasons);
        }

        try {
            refund.setReviewResult(objectMapper.writeValueAsString(reviewResult));
        } catch (Exception e) {
            log.error("Failed to serialize review result", e);
        }
        updateById(refund);

        log.info("Auto review completed for refund {}: result={}, reasons={}", 
                refundId, autoReviewResult, reasons);

        return refund;
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public RefundApplication manualReviewRefund(ReviewRefundRequest request, Integer reviewerId) {
        log.info("Manual reviewing refund application: {} by reviewer: {}", 
                request.getRefundId(), reviewerId);

        RefundApplication refund = getById(request.getRefundId());
        if (refund == null) {
            throw new BusinessException("Refund application not found");
        }

        if (!"MANUAL_REVIEW".equals(refund.getStatus()) && 
            !"AUTO_APPROVED".equals(refund.getStatus())) {
            throw new BusinessException("Refund is not in manual review status");
        }

        refund.setReviewerId(reviewerId);
        refund.setReviewedAt(LocalDateTime.now());
        refund.setStatus("APPROVED".equals(request.getReviewResult()) ? "APPROVED" : "REJECTED");
        refund.setReviewResult(request.getReviewResult());

        Map<String, Object> reviewDetail = new HashMap<>();
        reviewDetail.put("result", request.getReviewResult());
        reviewDetail.put("reason", request.getReviewReason());
        reviewDetail.put("detail", request.getReviewResultDetail());
        reviewDetail.put("reviewerId", reviewerId);
        reviewDetail.put("reviewedAt", refund.getReviewedAt());

        try {
            refund.setReviewResult(objectMapper.writeValueAsString(reviewDetail));
        } catch (Exception e) {
            log.error("Failed to serialize review result", e);
        }

        updateById(refund);

        log.info("Manual review completed for refund {}: result={}", 
                refund.getId(), request.getReviewResult());

        return refund;
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public RefundApplication assignArbitrator(Integer refundId, Integer arbitratorId, Integer adminId) {
        log.info("Assigning arbitrator {} to refund {} by admin {}", 
                arbitratorId, refundId, adminId);

        RefundApplication refund = getById(refundId);
        if (refund == null) {
            throw new BusinessException("Refund application not found");
        }

        if (!"MANUAL_REVIEW".equals(refund.getStatus()) && 
            !"REJECTED".equals(refund.getStatus())) {
            throw new BusinessException("Refund is not in a state that requires arbitration");
        }

        refund.setArbitratorId(arbitratorId);
        refund.setAssignedAt(LocalDateTime.now());
        refund.setStatus("ARBITRATION");

        User arbitrator = userMapper.selectById(arbitratorId);
        if (arbitrator != null) {
            refund.setArbitratorName(arbitrator.getUsername());
        }

        updateById(refund);

        log.info("Arbitrator assigned successfully for refund {}", refundId);

        return refund;
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public RefundApplication submitEvidence(SubmitEvidenceRequest request, Integer userId) {
        log.info("Submitting evidence for refund {} by user {}", 
                request.getRefundId(), userId);

        RefundApplication refund = getById(request.getRefundId());
        if (refund == null) {
            throw new BusinessException("Refund application not found");
        }

        if (!refund.getUserId().equals(userId)) {
            throw new BusinessException("Only the applicant can submit evidence");
        }

        String existingEvidence = refund.getEvidence() != null ? refund.getEvidence() : "[]";
        String newEvidence = request.getEvidence() != null ? request.getEvidence() : "[]";
        
        String combinedEvidence = combineEvidence(existingEvidence, newEvidence);
        refund.setEvidence(combinedEvidence);
        
        if (request.getDescription() != null && !request.getDescription().isEmpty()) {
            String existingDesc = refund.getDescription() != null ? refund.getDescription() : "";
            refund.setDescription(existingDesc + "\n[Supplement]: " + request.getDescription());
        }

        updateById(refund);

        log.info("Evidence submitted successfully for refund {}", request.getRefundId());

        return refund;
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public RefundApplication submitDecision(ArbitrateRefundRequest request, Integer adminId) {
        log.info("Submitting arbitration decision for refund {} by admin {}", 
                request.getRefundId(), adminId);

        RefundApplication refund = getById(request.getRefundId());
        if (refund == null) {
            throw new BusinessException("Refund application not found");
        }

        if (!"ARBITRATION".equals(refund.getStatus())) {
            throw new BusinessException("Refund is not in arbitration status");
        }

        refund.setDecisionResult(request.getDecisionResult());
        refund.setDecisionReason(request.getDecisionReason());
        refund.setDecidedAt(LocalDateTime.now());
        refund.setStatus("APPROVED".equals(request.getDecisionResult()) ? "APPROVED" : "REJECTED");

        if (request.getEvidence() != null && !request.getEvidence().isEmpty()) {
            String combinedEvidence = combineEvidence(refund.getEvidence(), request.getEvidence());
            refund.setEvidence(combinedEvidence);
        }

        updateById(refund);

        log.info("Arbitration decision submitted for refund {}: result={}",
                request.getRefundId(), request.getDecisionResult());

        return refund;
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public RefundTransaction executeRefund(Integer refundId) {
        log.info("Executing refund for application: {}", refundId);

        RefundApplication refund = getById(refundId);
        if (refund == null) {
            throw new BusinessException("Refund application not found");
        }

        if (!"APPROVED".equals(refund.getStatus()) && 
            !"AUTO_APPROVED".equals(refund.getStatus())) {
            throw new BusinessException("Refund is not approved");
        }

        if ("REFUNDED".equals(refund.getCompletionStatus())) {
            throw new BusinessException("Refund has already been executed");
        }

        String transactionId = executePaymentRefund(refund);

        RefundTransaction refundTransaction = new RefundTransaction();
        refundTransaction.setRefundId(refundId);
        refundTransaction.setRefundNo(refund.getRefundNo());
        refundTransaction.setTransactionId(transactionId);
        refundTransaction.setRefundAmount(refund.getRefundAmount());
        refundTransaction.setStatus("SUCCESS");
        refundTransaction.setRefundMethod(refund.getRefundMethod());
        refundTransaction.setRefundedAt(LocalDateTime.now());

        refundTransactionMapper.insert(refundTransaction);

        refund.setRefundTransactionId(transactionId);
        refund.setRefundedAt(LocalDateTime.now());
        refund.setCompletionStatus("COMPLETE");
        refund.setStatus("REFUNDED");
        updateById(refund);

        log.info("Refund executed successfully for application: {}, transaction: {}", 
                refundId, transactionId);

        return refundTransaction;
    }

    @Override
    public Map<String, Object> getRefundStats(LocalDateTime startTime, LocalDateTime endTime) {
        log.info("Getting refund statistics from {} to {}", startTime, endTime);
        
        List<Map<String, Object>> stats = refundApplicationMapper.getRefundStats(startTime, endTime);
        
        if (stats.isEmpty()) {
            Map<String, Object> emptyStats = new HashMap<>();
            emptyStats.put("totalCount", 0L);
            emptyStats.put("pendingCount", 0L);
            emptyStats.put("autoApprovedCount", 0L);
            emptyStats.put("manualReviewCount", 0L);
            emptyStats.put("approvedCount", 0L);
            emptyStats.put("rejectedCount", 0L);
            emptyStats.put("refundedCount", 0L);
            emptyStats.put("totalRefundAmount", BigDecimal.ZERO);
            emptyStats.put("avgRefundAmount", BigDecimal.ZERO);
            return emptyStats;
        }

        return stats.get(0);
    }

    @Override
    public List<Map<String, Object>> getRefundTrend(LocalDateTime startTime, LocalDateTime endTime, String groupBy) {
        log.info("Getting refund trend from {} to {}, groupBy: {}", startTime, endTime, groupBy);
        
        String validGroupBy = "%Y-%m-%d";
        if ("month".equals(groupBy)) {
            validGroupBy = "%Y-%m";
        } else if ("week".equals(groupBy)) {
            validGroupBy = "%Y-%u";
        } else if ("hour".equals(groupBy)) {
            validGroupBy = "%Y-%m-%d %H";
        }

        return refundApplicationMapper.getRefundTrend(startTime, endTime, validGroupBy);
    }

    @Override
    public List<Map<String, Object>> getRefundReasons(LocalDateTime startTime, LocalDateTime endTime) {
        log.info("Getting refund reasons from {} to {}", startTime, endTime);
        return refundApplicationMapper.getRefundReasons(startTime, endTime);
    }

    @Override
    public List<RefundApplication> getRefundApplicationsByUserId(Integer userId) {
        return refundApplicationMapper.selectByUserId(userId);
    }

    @Override
    public List<RefundApplication> getRefundApplicationsByMerchantId(Integer merchantId) {
        return refundApplicationMapper.selectByMerchantId(merchantId);
    }

    @Override
    public Long countRefundsByStatus(String status) {
        return refundApplicationMapper.countByStatus(status);
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public RefundApplication updateRefundStatus(Integer refundId, String status) {
        RefundApplication refund = getById(refundId);
        if (refund == null) {
            throw new BusinessException("Refund application not found");
        }

        refund.setStatus(status);
        updateById(refund);

        return refund;
    }

    private void validateRefundRequest(RefundApplicationRequest request, Integer userId) {
        if (request.getOrderType() == null || request.getOrderId() == null) {
            throw new BusinessException("Order type and order ID are required");
        }

        if ("PRODUCT_ORDER".equals(request.getOrderType())) {
            ProductOrder order = productOrderMapper.selectById(request.getOrderId());
            if (order == null) {
                throw new BusinessException("Product order not found");
            }
            if (!order.getUserId().equals(userId)) {
                throw new BusinessException("You can only refund your own orders");
            }
            if ("completed".equals(order.getStatus()) || "cancelled".equals(order.getStatus())) {
                throw new BusinessException("Cannot refund order with status: " + order.getStatus());
            }
        } else if ("APPOINTMENT".equals(request.getOrderType())) {
            Appointment appointment = appointmentMapper.selectById(request.getOrderId());
            if (appointment == null) {
                throw new BusinessException("Appointment not found");
            }
            if (!appointment.getUserId().equals(userId)) {
                throw new BusinessException("You can only refund your own appointments");
            }
            if ("completed".equals(appointment.getStatus()) || "cancelled".equals(appointment.getStatus())) {
                throw new BusinessException("Cannot refund appointment with status: " + appointment.getStatus());
            }
        } else {
            throw new BusinessException("Invalid order type: " + request.getOrderType());
        }

        if (request.getRefundType() != null && 
            !"FULL".equals(request.getRefundType()) && 
            !"PARTIAL".equals(request.getRefundType())) {
            throw new BusinessException("Refund type must be FULL or PARTIAL");
        }
    }

    private String generateRefundNo() {
        String timestamp = LocalDateTime.now().toString().replaceAll("[^0-9]", "").substring(0, 14);
        String random = String.format("%04d", new Random().nextInt(10000));
        return REFUND_NO_PREFIX + timestamp + random;
    }

    private String combineEvidence(String existing, String newEvidence) {
        try {
            List<String> existingList = objectMapper.readValue(
                existing != null ? existing : "[]",
                new com.fasterxml.jackson.core.type.TypeReference<List<String>>() {}
            );
            List<String> newList = objectMapper.readValue(
                newEvidence != null ? newEvidence : "[]",
                new com.fasterxml.jackson.core.type.TypeReference<List<String>>() {}
            );
            existingList.addAll(newList);
            return objectMapper.writeValueAsString(existingList);
        } catch (Exception e) {
            log.error("Failed to combine evidence", e);
            return existing;
        }
    }

    private String executePaymentRefund(RefundApplication refund) {
        String transactionId = "REFUND_" + UUID.randomUUID().toString().replace("-", "");
        
        log.info("Executing payment refund with transaction ID: {}", transactionId);
        
        return transactionId;
    }
}
