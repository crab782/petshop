package com.petshop.finance.service;

import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.petshop.finance.dto.InsurancePolicyDTO;
import com.petshop.finance.dto.PurchaseInsuranceRequest;

import java.util.List;

/**
 * 保险保单服务接口
 */
public interface InsurancePolicyService {

    InsurancePolicyDTO purchaseInsurance(PurchaseInsuranceRequest request);

    InsurancePolicyDTO findById(Integer id);

    InsurancePolicyDTO findByPolicyNumber(String policyNumber);

    Page<InsurancePolicyDTO> findByUserId(Integer userId, int page, int size);

    Page<InsurancePolicyDTO> findByUserIdAndStatus(Integer userId, String status, int page, int size);

    Page<InsurancePolicyDTO> findAll(int page, int size);

    InsurancePolicyDTO cancelPolicy(Integer id, String reason);

    InsurancePolicyDTO updateStatus(Integer id, String status);

    List<InsurancePolicyDTO> findExpiringSoon(Integer days);

    boolean syncWithInsuranceCompany(Integer policyId);

    long countByStatus(String status);

    long countByUserId(Integer userId);
}
