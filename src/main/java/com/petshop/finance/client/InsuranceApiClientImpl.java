package com.petshop.finance.client;

import com.petshop.finance.dto.*;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Component;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.UUID;

@Slf4j
@Component
public class InsuranceApiClientImpl implements InsuranceApiClient {

    @Override
    public PolicySyncResponse syncPolicy(PolicySyncRequest request) {
        log.info("模拟同步保单到保险公司: policyNumber={}, company={}", 
                request.getPolicyNumber(), request.getInsuranceCompany());
        
        try {
            Thread.sleep(500);
            
            PolicySyncResponse response = new PolicySyncResponse();
            response.setSuccess(true);
            response.setMessage("保单同步成功");
            response.setPolicyNumber(request.getPolicyNumber());
            response.setExternalPolicyNo("EXT-" + UUID.randomUUID().toString().substring(0, 8).toUpperCase());
            response.setStatus("ACTIVE");
            response.setPremium(request.getPremium());
            response.setCoverageAmount(request.getCoverageAmount());
            response.setStartDate(request.getStartDate());
            response.setEndDate(request.getEndDate());
            response.setSyncTime(LocalDateTime.now());
            
            log.info("保单同步成功: policyNumber={}, externalNo={}", 
                    response.getPolicyNumber(), response.getExternalPolicyNo());
            
            return response;
            
        } catch (InterruptedException e) {
            log.error("保单同步失败: {}", e.getMessage());
            Thread.currentThread().interrupt();
            
            PolicySyncResponse response = new PolicySyncResponse();
            response.setSuccess(false);
            response.setMessage("保单同步失败: 系统异常");
            response.setPolicyNumber(request.getPolicyNumber());
            response.setErrorCode("SYSTEM_ERROR");
            response.setErrorMsg(e.getMessage());
            response.setSyncTime(LocalDateTime.now());
            
            return response;
        }
    }

    @Override
    public ClaimSyncResponse syncClaim(ClaimSyncRequest request) {
        log.info("模拟同步理赔到保险公司: claimNumber={}, policyNumber={}", 
                request.getClaimNumber(), request.getPolicyNumber());
        
        try {
            Thread.sleep(800);
            
            ClaimSyncResponse response = new ClaimSyncResponse();
            response.setSuccess(true);
            response.setMessage("理赔申请同步成功");
            response.setClaimNumber(request.getClaimNumber());
            response.setExternalClaimNo("CLM-" + UUID.randomUUID().toString().substring(0, 8).toUpperCase());
            response.setStatus("PENDING");
            response.setApprovedAmount(BigDecimal.ZERO);
            response.setSyncTime(LocalDateTime.now());
            
            log.info("理赔同步成功: claimNumber={}, externalNo={}", 
                    response.getClaimNumber(), response.getExternalClaimNo());
            
            return response;
            
        } catch (InterruptedException e) {
            log.error("理赔同步失败: {}", e.getMessage());
            Thread.currentThread().interrupt();
            
            ClaimSyncResponse response = new ClaimSyncResponse();
            response.setSuccess(false);
            response.setMessage("理赔申请同步失败: 系统异常");
            response.setClaimNumber(request.getClaimNumber());
            response.setErrorCode("SYSTEM_ERROR");
            response.setErrorMsg(e.getMessage());
            response.setSyncTime(LocalDateTime.now());
            
            return response;
        }
    }

    @Override
    public PolicyStatusResponse getPolicyStatus(String policyNumber) {
        log.info("模拟查询保单状态: policyNumber={}", policyNumber);
        
        try {
            Thread.sleep(300);
            
            PolicyStatusResponse response = new PolicyStatusResponse();
            response.setSuccess(true);
            response.setMessage("查询成功");
            response.setPolicyNumber(policyNumber);
            response.setExternalPolicyNo("EXT-" + policyNumber.hashCode());
            response.setStatus("ACTIVE");
            response.setPremium(new BigDecimal("500.00"));
            response.setCoverageAmount(new BigDecimal("50000.00"));
            response.setUsedAmount(new BigDecimal("2000.00"));
            response.setRemainingAmount(new BigDecimal("48000.00"));
            response.setStartDate(LocalDate.now().minusMonths(6));
            response.setEndDate(LocalDate.now().plusMonths(6));
            response.setClaimCount(2);
            response.setLastClaimTime(LocalDateTime.now().minusDays(30));
            response.setQueryTime(LocalDateTime.now());
            
            log.info("保单状态查询成功: policyNumber={}, status={}", 
                    policyNumber, response.getStatus());
            
            return response;
            
        } catch (InterruptedException e) {
            log.error("保单状态查询失败: {}", e.getMessage());
            Thread.currentThread().interrupt();
            
            PolicyStatusResponse response = new PolicyStatusResponse();
            response.setSuccess(false);
            response.setMessage("查询失败: 系统异常");
            response.setPolicyNumber(policyNumber);
            response.setErrorCode("SYSTEM_ERROR");
            response.setErrorMsg(e.getMessage());
            response.setQueryTime(LocalDateTime.now());
            
            return response;
        }
    }

    @Override
    public ClaimStatusResponse getClaimStatus(String claimNumber) {
        log.info("模拟查询理赔状态: claimNumber={}", claimNumber);
        
        try {
            Thread.sleep(300);
            
            ClaimStatusResponse response = new ClaimStatusResponse();
            response.setSuccess(true);
            response.setMessage("查询成功");
            response.setClaimNumber(claimNumber);
            response.setExternalClaimNo("CLM-" + claimNumber.hashCode());
            response.setStatus("APPROVED");
            response.setClaimAmount(new BigDecimal("1500.00"));
            response.setApprovedAmount(new BigDecimal("1200.00"));
            response.setPaidAmount(new BigDecimal("1200.00"));
            response.setApplyTime(LocalDateTime.now().minusDays(10));
            response.setApproveTime(LocalDateTime.now().minusDays(5));
            response.setPayTime(LocalDateTime.now().minusDays(3));
            response.setQueryTime(LocalDateTime.now());
            
            log.info("理赔状态查询成功: claimNumber={}, status={}", 
                    claimNumber, response.getStatus());
            
            return response;
            
        } catch (InterruptedException e) {
            log.error("理赔状态查询失败: {}", e.getMessage());
            Thread.currentThread().interrupt();
            
            ClaimStatusResponse response = new ClaimStatusResponse();
            response.setSuccess(false);
            response.setMessage("查询失败: 系统异常");
            response.setClaimNumber(claimNumber);
            response.setErrorCode("SYSTEM_ERROR");
            response.setErrorMsg(e.getMessage());
            response.setQueryTime(LocalDateTime.now());
            
            return response;
        }
    }

    @Override
    public String getProviderName() {
        return "模拟保险公司";
    }
}
