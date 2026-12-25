package com.petshop.finance.service.impl;

import com.petshop.finance.service.InsurancePolicyService;

import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.baomidou.mybatisplus.extension.service.impl.ServiceImpl;
import com.petshop.finance.dto.InsurancePolicyDTO;
import com.petshop.finance.dto.PurchaseInsuranceRequest;
import com.petshop.finance.entity.InsurancePolicy;
import com.petshop.finance.mapper.InsurancePolicyMapper;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.Collections;
import java.util.List;

/**
 * 保险策略服务实现
 */
@Service
public class InsurancePolicyServiceImpl extends ServiceImpl<InsurancePolicyMapper, InsurancePolicy> implements InsurancePolicyService {

    @Override
    public InsurancePolicyDTO purchaseInsurance(PurchaseInsuranceRequest request) {
        return null;
    }

    @Override
    public InsurancePolicyDTO findById(Integer id) {
        return null;
    }

    @Override
    public InsurancePolicyDTO findByPolicyNumber(String policyNumber) {
        return null;
    }

    @Override
    public Page<InsurancePolicyDTO> findByUserId(Integer userId, int page, int size) {
        return new Page<>(page, size);
    }

    @Override
    public Page<InsurancePolicyDTO> findByUserIdAndStatus(Integer userId, String status, int page, int size) {
        return new Page<>(page, size);
    }

    @Override
    public Page<InsurancePolicyDTO> findAll(int page, int size) {
        return new Page<>(page, size);
    }

    @Override
    public InsurancePolicyDTO cancelPolicy(Integer id, String reason) {
        return null;
    }

    @Override
    public InsurancePolicyDTO updateStatus(Integer id, String status) {
        return null;
    }

    @Override
    public List<InsurancePolicyDTO> findExpiringSoon(Integer days) {
        return Collections.emptyList();
    }

    @Override
    public boolean syncWithInsuranceCompany(Integer policyId) {
        return false;
    }

    @Override
    public long countByStatus(String status) {
        return 0;
    }

    @Override
    public long countByUserId(Integer userId) {
        return 0;
    }
}
