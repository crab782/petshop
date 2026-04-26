package com.petshop.service;

import com.baomidou.mybatisplus.extension.service.IService;
import com.petshop.dto.CompliancePolicyDTO;
import com.petshop.dto.PolicyConsentDTO;
import com.petshop.entity.CompliancePolicy;

import java.util.List;

public interface CompliancePolicyService extends IService<CompliancePolicy> {

    List<CompliancePolicyDTO> getAllPolicies();

    CompliancePolicyDTO getPolicyById(Integer id);

    CompliancePolicyDTO createPolicy(CompliancePolicyDTO dto);

    CompliancePolicyDTO updatePolicy(Integer id, CompliancePolicyDTO dto);

    void deletePolicy(Integer id);

    List<CompliancePolicyDTO> getPoliciesByType(String policyType);

    void publishPolicy(Integer id);

    List<PolicyConsentDTO> getUserPolicyConsents(Integer userId);

    void savePolicyConsent(PolicyConsentDTO dto);

    List<PolicyConsentDTO> getAllPolicyConsents();

    CompliancePolicyDTO getLatestPolicyByType(String policyType);

    void batchDeletePolicies(List<Integer> ids);
}
