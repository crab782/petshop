package com.petshop.finance.service;

import com.petshop.finance.dto.InsurancePolicyDTO;
import com.petshop.finance.dto.PurchaseInsuranceRequest;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;

import java.util.List;

/**
 * 保险保单服务接口
 */
public interface InsurancePolicyService {

    InsurancePolicyDTO purchaseInsurance(PurchaseInsuranceRequest request);

    InsurancePolicyDTO findById(Integer id);

    InsurancePolicyDTO findByPolicyNumber(String policyNumber);

    Page<InsurancePolicyDTO> findByUserId(Integer userId, Pageable pageable);

    Page<InsurancePolicyDTO> findByUserIdAndStatus(Integer userId, String status, Pageable pageable);

    Page<InsurancePolicyDTO> findAll(Pageable pageable);

    InsurancePolicyDTO cancelPolicy(Integer id, String reason);

    InsurancePolicyDTO updateStatus(Integer id, String status);

    List<InsurancePolicyDTO> findExpiringSoon(Integer days);

    boolean syncWithInsuranceCompany(Integer policyId);

    long countByStatus(String status);

    long countByUserId(Integer userId);
}
