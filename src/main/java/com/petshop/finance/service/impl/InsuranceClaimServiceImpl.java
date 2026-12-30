package com.petshop.finance.service.impl;

import com.petshop.finance.service.InsuranceClaimService;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.petshop.finance.dto.ClaimApplicationRequest;
import com.petshop.finance.dto.InsuranceClaimDTO;
import com.petshop.finance.dto.InsuranceClaimStatus;
import com.petshop.finance.dto.InsurancePolicyStatus;
import com.petshop.finance.entity.InsuranceClaim;
import com.petshop.finance.entity.InsurancePolicy;
import com.petshop.finance.mapper.InsuranceClaimMapper;
import com.petshop.finance.mapper.InsurancePolicyMapper;
import org.springframework.beans.BeanUtils;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageImpl;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import jakarta.annotation.Resource;
import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.List;
import java.util.Random;
import java.util.stream.Collectors;

/**
 * 保险理赔服务实现类
 */
@Service
public class InsuranceClaimServiceImpl implements InsuranceClaimService {

    @Resource
    private InsuranceClaimMapper insuranceClaimMapper;

    @Resource
    private InsurancePolicyMapper insurancePolicyMapper;

    @Override
    @Transactional
    public InsuranceClaimDTO submitClaim(ClaimApplicationRequest request) {
        InsurancePolicy policy = insurancePolicyMapper.selectById(request.getPolicyId());
        if (policy == null) {
            throw new RuntimeException("保单不存在");
        }

        if (!InsurancePolicyStatus.ACTIVE.getCode().equals(policy.getStatus())) {
            throw new RuntimeException("保单状态不允许理赔");
        }

        if (request.getClaimAmount().compareTo(policy.getCoverageAmount()) > 0) {
            throw new RuntimeException("理赔金额不能超过保额");
        }

        InsuranceClaim claim = new InsuranceClaim();
        claim.setClaimNumber(generateClaimNumber());
        claim.setPolicyId(request.getPolicyId());
        claim.setUserId(request.getUserId());
        claim.setClaimAmount(request.getClaimAmount());
        claim.setReason(request.getReason());
        claim.setDescription(request.getDescription());
        claim.setEvidenceImages(request.getEvidenceImages());
        claim.setMedicalRecords(request.getMedicalRecords());
        claim.setStatus(InsuranceClaimStatus.SUBMITTED.getCode());
        claim.setSubmittedAt(LocalDateTime.now());

        insuranceClaimMapper.insert(claim);

        return convertToDTO(claim);
    }

    @Override
    public InsuranceClaimDTO findById(Integer id) {
        InsuranceClaim claim = insuranceClaimMapper.selectById(id);
        return claim != null ? convertToDTO(claim) : null;
    }

    @Override
    public InsuranceClaimDTO findByClaimNumber(String claimNumber) {
        InsuranceClaim claim = insuranceClaimMapper.selectByClaimNumber(claimNumber);
        return claim != null ? convertToDTO(claim) : null;
    }

    @Override
    public Page<InsuranceClaimDTO> findByUserId(Integer userId, Pageable pageable) {
        com.baomidou.mybatisplus.extension.plugins.pagination.Page<InsuranceClaim> page = 
            new com.baomidou.mybatisplus.extension.plugins.pagination.Page<>(pageable.getPageNumber() + 1, pageable.getPageSize());
        LambdaQueryWrapper<InsuranceClaim> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(InsuranceClaim::getUserId, userId)
                .orderByDesc(InsuranceClaim::getCreatedAt);
        com.baomidou.mybatisplus.extension.plugins.pagination.Page<InsuranceClaim> result = insuranceClaimMapper.selectPage(page, wrapper);

        List<InsuranceClaimDTO> dtoList = result.getRecords().stream()
                .map(this::convertToDTO)
                .collect(Collectors.toList());

        return new PageImpl<>(dtoList, pageable, result.getTotal());
    }

    @Override
    public Page<InsuranceClaimDTO> findByUserIdAndStatus(Integer userId, String status, Pageable pageable) {
        com.baomidou.mybatisplus.extension.plugins.pagination.Page<InsuranceClaim> page = 
            new com.baomidou.mybatisplus.extension.plugins.pagination.Page<>(pageable.getPageNumber() + 1, pageable.getPageSize());
        LambdaQueryWrapper<InsuranceClaim> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(InsuranceClaim::getUserId, userId)
                .eq(InsuranceClaim::getStatus, status)
                .orderByDesc(InsuranceClaim::getCreatedAt);
        com.baomidou.mybatisplus.extension.plugins.pagination.Page<InsuranceClaim> result = insuranceClaimMapper.selectPage(page, wrapper);

        List<InsuranceClaimDTO> dtoList = result.getRecords().stream()
                .map(this::convertToDTO)
                .collect(Collectors.toList());

        return new PageImpl<>(dtoList, pageable, result.getTotal());
    }

    @Override
    public Page<InsuranceClaimDTO> findAll(Pageable pageable) {
        com.baomidou.mybatisplus.extension.plugins.pagination.Page<InsuranceClaim> page = 
            new com.baomidou.mybatisplus.extension.plugins.pagination.Page<>(pageable.getPageNumber() + 1, pageable.getPageSize());
        LambdaQueryWrapper<InsuranceClaim> wrapper = new LambdaQueryWrapper<>();
        wrapper.orderByDesc(InsuranceClaim::getCreatedAt);
        com.baomidou.mybatisplus.extension.plugins.pagination.Page<InsuranceClaim> result = insuranceClaimMapper.selectPage(page, wrapper);

        List<InsuranceClaimDTO> dtoList = result.getRecords().stream()
                .map(this::convertToDTO)
                .collect(Collectors.toList());

        return new PageImpl<>(dtoList, pageable, result.getTotal());
    }

    @Override
    public Page<InsuranceClaimDTO> findByStatus(String status, Pageable pageable) {
        com.baomidou.mybatisplus.extension.plugins.pagination.Page<InsuranceClaim> page =
            new com.baomidou.mybatisplus.extension.plugins.pagination.Page<>(pageable.getPageNumber() + 1, pageable.getPageSize());
        LambdaQueryWrapper<InsuranceClaim> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(InsuranceClaim::getStatus, status)
                .orderByDesc(InsuranceClaim::getCreatedAt);
        com.baomidou.mybatisplus.extension.plugins.pagination.Page<InsuranceClaim> result = insuranceClaimMapper.selectPage(page, wrapper);

        List<InsuranceClaimDTO> dtoList = result.getRecords().stream()
                .map(this::convertToDTO)
                .collect(Collectors.toList());

        return new PageImpl<>(dtoList, pageable, result.getTotal());
    }

    @Override
    @Transactional
    public InsuranceClaimDTO auditClaim(Integer id, String status, Integer reviewerId, String reviewComment, BigDecimal approvedAmount) {
        InsuranceClaim claim = insuranceClaimMapper.selectById(id);
        if (claim == null) {
            throw new RuntimeException("理赔申请不存在");
        }

        claim.setStatus(status);
        claim.setReviewerId(reviewerId);
        claim.setReviewComment(reviewComment);
        claim.setReviewedAt(LocalDateTime.now());
        if (approvedAmount != null) {
            claim.setApprovedAmount(approvedAmount);
        }
        claim.setUpdatedAt(LocalDateTime.now());

        insuranceClaimMapper.updateById(claim);

        return convertToDTO(claim);
    }

    @Override
    @Transactional
    public InsuranceClaimDTO approveClaim(Integer id, Integer reviewerId, String reviewComment, BigDecimal approvedAmount) {
        InsuranceClaim claim = insuranceClaimMapper.selectById(id);
        if (claim == null) {
            throw new RuntimeException("理赔申请不存在");
        }

        if (!InsuranceClaimStatus.UNDER_REVIEW.getCode().equals(claim.getStatus())) {
            throw new RuntimeException("当前理赔状态不允许批准");
        }

        claim.setStatus(InsuranceClaimStatus.APPROVED.getCode());
        claim.setReviewerId(reviewerId);
        claim.setReviewComment(reviewComment);
        claim.setApprovedAmount(approvedAmount);
        claim.setReviewedAt(LocalDateTime.now());
        claim.setUpdatedAt(LocalDateTime.now());

        insuranceClaimMapper.updateById(claim);

        return convertToDTO(claim);
    }

    @Override
    @Transactional
    public InsuranceClaimDTO rejectClaim(Integer id, Integer reviewerId, String reviewComment) {
        InsuranceClaim claim = insuranceClaimMapper.selectById(id);
        if (claim == null) {
            throw new RuntimeException("理赔申请不存在");
        }

        if (!InsuranceClaimStatus.UNDER_REVIEW.getCode().equals(claim.getStatus())) {
            throw new RuntimeException("当前理赔状态不允许拒绝");
        }

        claim.setStatus(InsuranceClaimStatus.REJECTED.getCode());
        claim.setReviewerId(reviewerId);
        claim.setReviewComment(reviewComment);
        claim.setReviewedAt(LocalDateTime.now());
        claim.setUpdatedAt(LocalDateTime.now());

        insuranceClaimMapper.updateById(claim);

        return convertToDTO(claim);
    }

    @Override
    @Transactional
    public InsuranceClaimDTO markAsPaid(Integer id) {
        InsuranceClaim claim = insuranceClaimMapper.selectById(id);
        if (claim == null) {
            throw new RuntimeException("理赔申请不存在");
        }

        if (!InsuranceClaimStatus.APPROVED.getCode().equals(claim.getStatus())) {
            throw new RuntimeException("当前理赔状态不允许标记为已赔付");
        }

        claim.setStatus(InsuranceClaimStatus.PAID.getCode());
        claim.setPaidAt(LocalDateTime.now());
        claim.setUpdatedAt(LocalDateTime.now());

        insuranceClaimMapper.updateById(claim);

        InsurancePolicy policy = insurancePolicyMapper.selectById(claim.getPolicyId());
        if (policy != null) {
            policy.setStatus(InsurancePolicyStatus.CLAIMED.getCode());
            policy.setUpdatedAt(LocalDateTime.now());
            insurancePolicyMapper.updateById(policy);
        }

        return convertToDTO(claim);
    }

    @Override
    public List<InsuranceClaimDTO> findByPolicyId(Integer policyId) {
        List<InsuranceClaim> claims = insuranceClaimMapper.selectByPolicyId(policyId);
        return claims.stream()
                .map(this::convertToDTO)
                .collect(Collectors.toList());
    }

    @Override
    public long countByStatus(String status) {
        LambdaQueryWrapper<InsuranceClaim> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(InsuranceClaim::getStatus, status);
        return insuranceClaimMapper.selectCount(wrapper);
    }

    @Override
    public long countByUserId(Integer userId) {
        LambdaQueryWrapper<InsuranceClaim> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(InsuranceClaim::getUserId, userId);
        return insuranceClaimMapper.selectCount(wrapper);
    }

    private String generateClaimNumber() {
        String dateStr = LocalDateTime.now().format(DateTimeFormatter.ofPattern("yyyyMMdd"));
        String randomStr = String.format("%06d", new Random().nextInt(1000000));
        return "CLM" + dateStr + randomStr;
    }

    private InsuranceClaimDTO convertToDTO(InsuranceClaim claim) {
        InsuranceClaimDTO dto = new InsuranceClaimDTO();
        BeanUtils.copyProperties(claim, dto);

        dto.setStatusText(InsuranceClaimStatus.getDescriptionByCode(claim.getStatus()));

        InsurancePolicy policy = insurancePolicyMapper.selectById(claim.getPolicyId());
        if (policy != null) {
            dto.setPolicyNumber(policy.getPolicyNumber());
        }

        return dto;
    }
}
