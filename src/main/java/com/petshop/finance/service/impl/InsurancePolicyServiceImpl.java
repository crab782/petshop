package com.petshop.finance.service.impl;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.petshop.finance.dto.InsurancePolicyDTO;
import com.petshop.finance.dto.InsurancePolicyStatus;
import com.petshop.finance.dto.PurchaseInsuranceRequest;
import com.petshop.finance.entity.InsurancePolicy;
import com.petshop.finance.entity.InsuranceProduct;
import com.petshop.finance.mapper.InsurancePolicyMapper;
import com.petshop.finance.mapper.InsuranceProductMapper;
import com.petshop.finance.service.InsurancePolicyService;
import org.springframework.beans.BeanUtils;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageImpl;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import jakarta.annotation.Resource;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.List;
import java.util.Random;
import java.util.stream.Collectors;

/**
 * 保险保单服务实现类
 */
@Service
public class InsurancePolicyServiceImpl implements InsurancePolicyService {

    @Resource
    private InsurancePolicyMapper insurancePolicyMapper;

    @Resource
    private InsuranceProductMapper insuranceProductMapper;

    @Override
    @Transactional
    public InsurancePolicyDTO purchaseInsurance(PurchaseInsuranceRequest request) {
        InsuranceProduct product = insuranceProductMapper.selectById(request.getProductId());
        if (product == null) {
            throw new RuntimeException("保险产品不存在");
        }

        InsurancePolicy policy = new InsurancePolicy();
        policy.setPolicyNumber(generatePolicyNumber());
        policy.setUserId(request.getUserId());
        policy.setPetId(request.getPetId());
        policy.setProductId(request.getProductId());
        policy.setMerchantId(request.getMerchantId());
        policy.setOrderId(request.getOrderId());
        policy.setCoverageAmount(request.getCoverageAmount());
        policy.setPremium(request.getPremium());
        policy.setStartDate(LocalDate.now().plusDays(product.getWaitingPeriod()));
        policy.setEndDate(LocalDate.now().plusDays(product.getCoveragePeriod()));
        policy.setStatus(InsurancePolicyStatus.PENDING.getCode());

        insurancePolicyMapper.insert(policy);

        return convertToDTO(policy);
    }

    @Override
    public InsurancePolicyDTO findById(Integer id) {
        InsurancePolicy policy = insurancePolicyMapper.selectById(id);
        return policy != null ? convertToDTO(policy) : null;
    }

    @Override
    public InsurancePolicyDTO findByPolicyNumber(String policyNumber) {
        InsurancePolicy policy = insurancePolicyMapper.selectByPolicyNumber(policyNumber);
        return policy != null ? convertToDTO(policy) : null;
    }

    @Override
    public Page<InsurancePolicyDTO> findByUserId(Integer userId, Pageable pageable) {
        com.baomidou.mybatisplus.extension.plugins.pagination.Page<InsurancePolicy> page = 
                new com.baomidou.mybatisplus.extension.plugins.pagination.Page<>(pageable.getPageNumber() + 1, pageable.getPageSize());
        LambdaQueryWrapper<InsurancePolicy> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(InsurancePolicy::getUserId, userId)
                .orderByDesc(InsurancePolicy::getCreatedAt);
        com.baomidou.mybatisplus.extension.plugins.pagination.Page<InsurancePolicy> result = insurancePolicyMapper.selectPage(page, wrapper);

        List<InsurancePolicyDTO> dtoList = result.getRecords().stream()
                .map(this::convertToDTO)
                .collect(Collectors.toList());

        return new PageImpl<>(dtoList, pageable, result.getTotal());
    }

    @Override
    public Page<InsurancePolicyDTO> findByUserIdAndStatus(Integer userId, String status, Pageable pageable) {
        com.baomidou.mybatisplus.extension.plugins.pagination.Page<InsurancePolicy> page = 
                new com.baomidou.mybatisplus.extension.plugins.pagination.Page<>(pageable.getPageNumber() + 1, pageable.getPageSize());
        LambdaQueryWrapper<InsurancePolicy> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(InsurancePolicy::getUserId, userId)
                .eq(InsurancePolicy::getStatus, status)
                .orderByDesc(InsurancePolicy::getCreatedAt);
        com.baomidou.mybatisplus.extension.plugins.pagination.Page<InsurancePolicy> result = insurancePolicyMapper.selectPage(page, wrapper);

        List<InsurancePolicyDTO> dtoList = result.getRecords().stream()
                .map(this::convertToDTO)
                .collect(Collectors.toList());

        return new PageImpl<>(dtoList, pageable, result.getTotal());
    }

    @Override
    public Page<InsurancePolicyDTO> findAll(Pageable pageable) {
        com.baomidou.mybatisplus.extension.plugins.pagination.Page<InsurancePolicy> page = 
                new com.baomidou.mybatisplus.extension.plugins.pagination.Page<>(pageable.getPageNumber() + 1, pageable.getPageSize());
        LambdaQueryWrapper<InsurancePolicy> wrapper = new LambdaQueryWrapper<>();
        wrapper.orderByDesc(InsurancePolicy::getCreatedAt);
        com.baomidou.mybatisplus.extension.plugins.pagination.Page<InsurancePolicy> result = insurancePolicyMapper.selectPage(page, wrapper);

        List<InsurancePolicyDTO> dtoList = result.getRecords().stream()
                .map(this::convertToDTO)
                .collect(Collectors.toList());

        return new PageImpl<>(dtoList, pageable, result.getTotal());
    }

    @Override
    @Transactional
    public InsurancePolicyDTO cancelPolicy(Integer id, String reason) {
        InsurancePolicy policy = insurancePolicyMapper.selectById(id);
        if (policy == null) {
            throw new RuntimeException("保单不存在");
        }

        if (!InsurancePolicyStatus.PENDING.getCode().equals(policy.getStatus()) &&
                !InsurancePolicyStatus.ACTIVE.getCode().equals(policy.getStatus())) {
            throw new RuntimeException("当前保单状态不允许取消");
        }

        policy.setStatus(InsurancePolicyStatus.CANCELLED.getCode());
        policy.setUpdatedAt(LocalDateTime.now());
        insurancePolicyMapper.updateById(policy);

        return convertToDTO(policy);
    }

    @Override
    @Transactional
    public InsurancePolicyDTO updateStatus(Integer id, String status) {
        InsurancePolicy policy = insurancePolicyMapper.selectById(id);
        if (policy == null) {
            throw new RuntimeException("保单不存在");
        }

        policy.setStatus(status);
        policy.setUpdatedAt(LocalDateTime.now());
        insurancePolicyMapper.updateById(policy);

        return convertToDTO(policy);
    }

    @Override
    public List<InsurancePolicyDTO> findExpiringSoon(Integer days) {
        List<InsurancePolicy> policies = insurancePolicyMapper.selectExpiringSoon(days);
        return policies.stream()
                .map(this::convertToDTO)
                .collect(Collectors.toList());
    }

    @Override
    public boolean syncWithInsuranceCompany(Integer policyId) {
        InsurancePolicy policy = insurancePolicyMapper.selectById(policyId);
        return policy != null;
    }

    @Override
    public long countByStatus(String status) {
        LambdaQueryWrapper<InsurancePolicy> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(InsurancePolicy::getStatus, status);
        return insurancePolicyMapper.selectCount(wrapper);
    }

    @Override
    public long countByUserId(Integer userId) {
        LambdaQueryWrapper<InsurancePolicy> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(InsurancePolicy::getUserId, userId);
        return insurancePolicyMapper.selectCount(wrapper);
    }

    private String generatePolicyNumber() {
        String dateStr = LocalDate.now().format(DateTimeFormatter.ofPattern("yyyyMMdd"));
        String randomStr = String.format("%06d", new Random().nextInt(1000000));
        return "INS" + dateStr + randomStr;
    }

    private InsurancePolicyDTO convertToDTO(InsurancePolicy policy) {
        InsurancePolicyDTO dto = new InsurancePolicyDTO();
        BeanUtils.copyProperties(policy, dto);

        dto.setStatusText(InsurancePolicyStatus.getDescriptionByCode(policy.getStatus()));

        InsuranceProduct product = insuranceProductMapper.selectById(policy.getProductId());
        if (product != null) {
            dto.setProductName(product.getName());
            dto.setProductType(product.getType());
            dto.setInsuranceCompany(product.getInsuranceCompany());
            dto.setCoveragePeriod(product.getCoveragePeriod());
            dto.setWaitingPeriod(product.getWaitingPeriod());
        }

        return dto;
    }
}
