package com.petshop.service.impl;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.baomidou.mybatisplus.extension.service.impl.ServiceImpl;
import com.petshop.dto.CompliancePolicyDTO;
import com.petshop.dto.PolicyConsentDTO;
import com.petshop.entity.CompliancePolicy;
import com.petshop.entity.PolicyConsent;
import com.petshop.entity.User;
import com.petshop.mapper.CompliancePolicyMapper;
import com.petshop.mapper.PolicyConsentMapper;
import com.petshop.mapper.UserMapper;
import com.petshop.service.CompliancePolicyService;
import org.springframework.beans.BeanUtils;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;
import java.util.stream.Collectors;

@Service
@Transactional
public class CompliancePolicyServiceImpl extends ServiceImpl<CompliancePolicyMapper, CompliancePolicy> implements CompliancePolicyService {

    private final PolicyConsentMapper policyConsentMapper;
    private final UserMapper userMapper;

    public CompliancePolicyServiceImpl(PolicyConsentMapper policyConsentMapper, UserMapper userMapper) {
        this.policyConsentMapper = policyConsentMapper;
        this.userMapper = userMapper;
    }

    @Override
    public List<CompliancePolicyDTO> getAllPolicies() {
        LambdaQueryWrapper<CompliancePolicy> wrapper = new LambdaQueryWrapper<>();
        wrapper.orderByAsc(CompliancePolicy::getSortOrder);
        return this.list(wrapper).stream()
                .map(this::convertToDTO)
                .collect(Collectors.toList());
    }

    @Override
    public CompliancePolicyDTO getPolicyById(Integer id) {
        CompliancePolicy policy = this.getById(id);
        if (policy == null) {
            throw new RuntimeException("合规政策不存在");
        }
        return convertToDTO(policy);
    }

    @Override
    public CompliancePolicyDTO createPolicy(CompliancePolicyDTO dto) {
        CompliancePolicy policy = new CompliancePolicy();
        BeanUtils.copyProperties(dto, policy);
        policy.setCreatedAt(LocalDateTime.now());
        policy.setUpdatedAt(LocalDateTime.now());
        this.save(policy);
        return convertToDTO(policy);
    }

    @Override
    public CompliancePolicyDTO updatePolicy(Integer id, CompliancePolicyDTO dto) {
        CompliancePolicy policy = this.getById(id);
        if (policy == null) {
            throw new RuntimeException("合规政策不存在");
        }
        BeanUtils.copyProperties(dto, policy, "id", "createdAt");
        policy.setUpdatedAt(LocalDateTime.now());
        this.updateById(policy);
        return convertToDTO(policy);
    }

    @Override
    public void deletePolicy(Integer id) {
        this.removeById(id);
    }

    @Override
    public List<CompliancePolicyDTO> getPoliciesByType(String policyType) {
        LambdaQueryWrapper<CompliancePolicy> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(CompliancePolicy::getPolicyType, policyType);
        wrapper.orderByAsc(CompliancePolicy::getSortOrder);
        return this.list(wrapper).stream()
                .map(this::convertToDTO)
                .collect(Collectors.toList());
    }

    @Override
    public void publishPolicy(Integer id) {
        CompliancePolicy policy = this.getById(id);
        if (policy == null) {
            throw new RuntimeException("合规政策不存在");
        }
        policy.setPublishedAt(LocalDateTime.now());
        policy.setUpdatedAt(LocalDateTime.now());
        this.updateById(policy);
    }

    @Override
    public List<PolicyConsentDTO> getUserPolicyConsents(Integer userId) {
        LambdaQueryWrapper<PolicyConsent> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(PolicyConsent::getUserId, userId);
        wrapper.orderByDesc(PolicyConsent::getConsentTime);
        return policyConsentMapper.selectList(wrapper).stream()
                .map(this::convertToPolicyConsentDTO)
                .collect(Collectors.toList());
    }

    @Override
    public void savePolicyConsent(PolicyConsentDTO dto) {
        PolicyConsent consent = new PolicyConsent();
        BeanUtils.copyProperties(dto, consent);
        consent.setConsentTime(LocalDateTime.now());
        consent.setCreatedAt(LocalDateTime.now());
        consent.setUpdatedAt(LocalDateTime.now());
        policyConsentMapper.insert(consent);
    }

    @Override
    public List<PolicyConsentDTO> getAllPolicyConsents() {
        return policyConsentMapper.selectList(new LambdaQueryWrapper<>()).stream()
                .map(this::convertToPolicyConsentDTO)
                .collect(Collectors.toList());
    }

    @Override
    public CompliancePolicyDTO getLatestPolicyByType(String policyType) {
        LambdaQueryWrapper<CompliancePolicy> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(CompliancePolicy::getPolicyType, policyType);
        wrapper.orderByDesc(CompliancePolicy::getPublishedAt);
        wrapper.last("LIMIT 1");
        CompliancePolicy policy = this.getOne(wrapper);
        return policy != null ? convertToDTO(policy) : null;
    }

    @Override
    public void batchDeletePolicies(List<Integer> ids) {
        if (ids != null && !ids.isEmpty()) {
            this.removeByIds(ids);
        }
    }

    private CompliancePolicyDTO convertToDTO(CompliancePolicy policy) {
        CompliancePolicyDTO dto = new CompliancePolicyDTO();
        BeanUtils.copyProperties(policy, dto);
        return dto;
    }

    private PolicyConsentDTO convertToPolicyConsentDTO(PolicyConsent consent) {
        PolicyConsentDTO dto = new PolicyConsentDTO();
        BeanUtils.copyProperties(consent, dto);
        
        User user = userMapper.selectById(consent.getUserId());
        if (user != null) {
            dto.setUsername(user.getUsername());
        }
        
        CompliancePolicy policy = this.getById(consent.getPolicyId());
        if (policy != null) {
            dto.setPolicyName(policy.getPolicyName());
            dto.setPolicyType(policy.getPolicyType());
        }
        
        return dto;
    }
}
