package com.petshop.finance.service;

import com.petshop.finance.dto.ClaimApplicationRequest;
import com.petshop.finance.dto.InsuranceClaimDTO;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;

import java.math.BigDecimal;
import java.util.List;

/**
 * 保险理赔服务接口
 */
public interface InsuranceClaimService {

    InsuranceClaimDTO submitClaim(ClaimApplicationRequest request);

    InsuranceClaimDTO findById(Integer id);

    InsuranceClaimDTO findByClaimNumber(String claimNumber);

    Page<InsuranceClaimDTO> findByUserId(Integer userId, Pageable pageable);

    Page<InsuranceClaimDTO> findByUserIdAndStatus(Integer userId, String status, Pageable pageable);

    Page<InsuranceClaimDTO> findAll(Pageable pageable);

    Page<InsuranceClaimDTO> findByStatus(String status, Pageable pageable);

    InsuranceClaimDTO auditClaim(Integer id, String status, Integer reviewerId, String reviewComment, BigDecimal approvedAmount);

    InsuranceClaimDTO approveClaim(Integer id, Integer reviewerId, String reviewComment, BigDecimal approvedAmount);

    InsuranceClaimDTO rejectClaim(Integer id, Integer reviewerId, String reviewComment);

    InsuranceClaimDTO markAsPaid(Integer id);

    List<InsuranceClaimDTO> findByPolicyId(Integer policyId);

    long countByStatus(String status);

    long countByUserId(Integer userId);
}
