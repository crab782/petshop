package com.petshop.finance.service.impl;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.petshop.entity.Pet;
import com.petshop.entity.User;
import com.petshop.finance.dto.InsurancePolicyDTO;
import com.petshop.finance.dto.InsurancePolicyStatus;
import com.petshop.finance.dto.PurchaseInsuranceRequest;
import com.petshop.finance.entity.InsurancePolicy;
import com.petshop.finance.entity.InsuranceProduct;
import com.petshop.finance.mapper.InsurancePolicyMapper;
import com.petshop.finance.mapper.InsuranceProductMapper;
import com.petshop.finance.service.InsurancePolicyService;
import com.petshop.mapper.PetMapper;
import com.petshop.mapper.UserMapper;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import jakarta.annotation.Resource;
import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.Collections;
import java.util.List;
import java.util.UUID;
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

    @Resource
    private PetMapper petMapper;

    @Resource
    private UserMapper userMapper;

    @Override
    @Transactional(rollbackFor = Exception.class)
    public InsurancePolicyDTO purchaseInsurance(PurchaseInsuranceRequest request) {
        InsuranceProduct product = insuranceProductMapper.selectById(request.getProductId());
        if (product == null) {
            throw new RuntimeException("保险产品不存在");
        }
        if (!"active".equals(product.getStatus())) {
            throw new RuntimeException("保险产品已下架");
        }
        if (request.getUserId() == null || request.getPetId() == null) {
            throw new RuntimeException("用户或宠物信息不能为空");
        }

        LocalDate startDate = LocalDate.now();
        int coveragePeriod = product.getCoveragePeriod() != null && product.getCoveragePeriod() > 0
                ? product.getCoveragePeriod() : 365;

        InsurancePolicy policy = new InsurancePolicy();
        policy.setPolicyNumber(generatePolicyNumber());
        policy.setUserId(request.getUserId());
        policy.setPetId(request.getPetId());
        policy.setProductId(request.getProductId());
        policy.setMerchantId(request.getMerchantId());
        policy.setOrderId(request.getOrderId());
        policy.setCoverageAmount(request.getCoverageAmount() != null
                ? request.getCoverageAmount() : product.getCoverageAmount());
        policy.setPremium(request.getPremium() != null ? request.getPremium() : product.getMinPremium());
        policy.setStartDate(startDate);
        policy.setEndDate(startDate.plusDays(coveragePeriod));
        policy.setStatus(InsurancePolicyStatus.ACTIVE.getCode());
        policy.setCreatedAt(LocalDateTime.now());
        policy.setUpdatedAt(LocalDateTime.now());
        insurancePolicyMapper.insert(policy);
        return convertToDTO(policy);
    }

    @Override
    public InsurancePolicyDTO findById(Integer id) {
        InsurancePolicy policy = insurancePolicyMapper.selectById(id);
        return policy == null ? null : convertToDTO(policy);
    }

    @Override
    public InsurancePolicyDTO findByPolicyNumber(String policyNumber) {
        LambdaQueryWrapper<InsurancePolicy> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(InsurancePolicy::getPolicyNumber, policyNumber).last("LIMIT 1");
        InsurancePolicy policy = insurancePolicyMapper.selectOne(wrapper);
        return policy == null ? null : convertToDTO(policy);
    }

    @Override
    public Page<InsurancePolicyDTO> findByUserId(Integer userId, int page, int size) {
        Page<InsurancePolicy> pageParam = new Page<>(page, size);
        LambdaQueryWrapper<InsurancePolicy> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(InsurancePolicy::getUserId, userId).orderByDesc(InsurancePolicy::getCreatedAt);
        Page<InsurancePolicy> result = insurancePolicyMapper.selectPage(pageParam, wrapper);
        return convertPage(result);
    }

    @Override
    public Page<InsurancePolicyDTO> findByUserIdAndStatus(Integer userId, String status, int page, int size) {
        Page<InsurancePolicy> pageParam = new Page<>(page, size);
        LambdaQueryWrapper<InsurancePolicy> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(InsurancePolicy::getUserId, userId)
                .eq(InsurancePolicy::getStatus, status)
                .orderByDesc(InsurancePolicy::getCreatedAt);
        Page<InsurancePolicy> result = insurancePolicyMapper.selectPage(pageParam, wrapper);
        return convertPage(result);
    }

    @Override
    public Page<InsurancePolicyDTO> findAll(int page, int size) {
        Page<InsurancePolicy> pageParam = new Page<>(page, size);
        LambdaQueryWrapper<InsurancePolicy> wrapper = new LambdaQueryWrapper<>();
        wrapper.orderByDesc(InsurancePolicy::getCreatedAt);
        Page<InsurancePolicy> result = insurancePolicyMapper.selectPage(pageParam, wrapper);
        return convertPage(result);
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public InsurancePolicyDTO cancelPolicy(Integer id, String reason) {
        InsurancePolicy policy = insurancePolicyMapper.selectById(id);
        if (policy == null) {
            throw new RuntimeException("保单不存在");
        }
        if (InsurancePolicyStatus.CANCELLED.getCode().equals(policy.getStatus())) {
            throw new RuntimeException("保单已取消");
        }
        if (!InsurancePolicyStatus.PENDING.getCode().equals(policy.getStatus())
                && !InsurancePolicyStatus.ACTIVE.getCode().equals(policy.getStatus())) {
            throw new RuntimeException("当前保单状态不允许取消");
        }
        policy.setStatus(InsurancePolicyStatus.CANCELLED.getCode());
        policy.setUpdatedAt(LocalDateTime.now());
        insurancePolicyMapper.updateById(policy);
        return convertToDTO(policy);
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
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
        int offset = days == null || days <= 0 ? 30 : days;
        LocalDate today = LocalDate.now();
        LambdaQueryWrapper<InsurancePolicy> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(InsurancePolicy::getStatus, InsurancePolicyStatus.ACTIVE.getCode())
                .ge(InsurancePolicy::getEndDate, today)
                .le(InsurancePolicy::getEndDate, today.plusDays(offset))
                .orderByAsc(InsurancePolicy::getEndDate);
        List<InsurancePolicy> list = insurancePolicyMapper.selectList(wrapper);
        if (list == null || list.isEmpty()) {
            return Collections.emptyList();
        }
        return list.stream().map(this::convertToDTO).collect(Collectors.toList());
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public boolean syncWithInsuranceCompany(Integer policyId) {
        InsurancePolicy policy = insurancePolicyMapper.selectById(policyId);
        if (policy == null) {
            return false;
        }
        policy.setUpdatedAt(LocalDateTime.now());
        return insurancePolicyMapper.updateById(policy) > 0;
    }

    @Override
    public long countByStatus(String status) {
        LambdaQueryWrapper<InsurancePolicy> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(InsurancePolicy::getStatus, status);
        Long count = insurancePolicyMapper.selectCount(wrapper);
        return count == null ? 0L : count;
    }

    @Override
    public long countByUserId(Integer userId) {
        LambdaQueryWrapper<InsurancePolicy> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(InsurancePolicy::getUserId, userId);
        Long count = insurancePolicyMapper.selectCount(wrapper);
        return count == null ? 0L : count;
    }

    private Page<InsurancePolicyDTO> convertPage(Page<InsurancePolicy> source) {
        Page<InsurancePolicyDTO> target = new Page<>(source.getCurrent(), source.getSize(), source.getTotal());
        List<InsurancePolicy> records = source.getRecords();
        List<InsurancePolicyDTO> dtoList = records == null
                ? Collections.emptyList()
                : records.stream().map(this::convertToDTO).collect(Collectors.toList());
        target.setRecords(dtoList);
        return target;
    }

    private InsurancePolicyDTO convertToDTO(InsurancePolicy policy) {
        InsurancePolicyDTO dto = new InsurancePolicyDTO();
        dto.setId(policy.getId());
        dto.setPolicyNumber(policy.getPolicyNumber());
        dto.setUserId(policy.getUserId());
        dto.setPetId(policy.getPetId());
        dto.setProductId(policy.getProductId());
        dto.setMerchantId(policy.getMerchantId());
        dto.setOrderId(policy.getOrderId());
        dto.setCoverageAmount(policy.getCoverageAmount());
        dto.setPremium(policy.getPremium());
        dto.setStartDate(policy.getStartDate());
        dto.setEndDate(policy.getEndDate());
        dto.setStatus(policy.getStatus());
        dto.setStatusText(InsurancePolicyStatus.getDescriptionByCode(policy.getStatus()));
        dto.setInsuranceCompanyOrderNo(policy.getInsuranceCompanyOrderNo());
        dto.setCreatedAt(policy.getCreatedAt());
        dto.setUpdatedAt(policy.getUpdatedAt());

        if (policy.getProductId() != null) {
            InsuranceProduct product = insuranceProductMapper.selectById(policy.getProductId());
            if (product != null) {
                dto.setProductName(product.getName());
                dto.setProductType(product.getType());
                dto.setInsuranceCompany(product.getInsuranceCompany());
                dto.setCoveragePeriod(product.getCoveragePeriod());
                dto.setWaitingPeriod(product.getWaitingPeriod());
            }
        }
        if (policy.getPetId() != null) {
            Pet pet = petMapper.selectById(policy.getPetId());
            if (pet != null) {
                dto.setPetName(pet.getName());
            }
        }
        if (policy.getUserId() != null) {
            User user = userMapper.selectById(policy.getUserId());
            if (user != null) {
                dto.setUserName(user.getUsername());
            }
        }
        return dto;
    }

    private String generatePolicyNumber() {
        return "POL" + System.currentTimeMillis() + UUID.randomUUID().toString().substring(0, 6).toUpperCase();
    }
}
