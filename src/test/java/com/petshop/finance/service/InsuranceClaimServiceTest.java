package com.petshop.finance.service;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.petshop.finance.dto.ClaimApplicationRequest;
import com.petshop.finance.dto.InsuranceClaimDTO;
import com.petshop.finance.dto.InsuranceClaimStatus;
import com.petshop.finance.dto.InsurancePolicyStatus;
import com.petshop.finance.entity.InsuranceClaim;
import com.petshop.finance.entity.InsurancePolicy;
import com.petshop.finance.mapper.InsuranceClaimMapper;
import com.petshop.finance.mapper.InsurancePolicyMapper;
import com.petshop.finance.service.impl.InsuranceClaimServiceImpl;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.Arrays;
import java.util.List;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
@DisplayName("保险理赔服务测试")
class InsuranceClaimServiceTest {

    @Mock
    private InsuranceClaimMapper insuranceClaimMapper;

    @Mock
    private InsurancePolicyMapper insurancePolicyMapper;

    @InjectMocks
    private InsuranceClaimServiceImpl insuranceClaimService;

    private InsuranceClaim testClaim;
    private InsurancePolicy testPolicy;
    private ClaimApplicationRequest claimRequest;

    @BeforeEach
    void setUp() {
        testPolicy = createTestPolicy();
        testClaim = createTestClaim();
        claimRequest = createClaimRequest();
    }

    private InsurancePolicy createTestPolicy() {
        InsurancePolicy policy = new InsurancePolicy();
        policy.setId(1);
        policy.setPolicyNumber("INS20260426000001");
        policy.setUserId(1);
        policy.setPetId(1);
        policy.setProductId(1);
        policy.setCoverageAmount(new BigDecimal("50000.00"));
        policy.setPremium(new BigDecimal("2500.00"));
        policy.setStartDate(LocalDate.now().minusDays(60));
        policy.setEndDate(LocalDate.now().plusDays(305));
        policy.setStatus(InsurancePolicyStatus.ACTIVE.getCode());
        return policy;
    }

    private InsuranceClaim createTestClaim() {
        InsuranceClaim claim = new InsuranceClaim();
        claim.setId(1);
        claim.setClaimNumber("CLM20260426000001");
        claim.setPolicyId(1);
        claim.setUserId(1);
        claim.setClaimAmount(new BigDecimal("5000.00"));
        claim.setApprovedAmount(new BigDecimal("4500.00"));
        claim.setReason("宠物生病治疗");
        claim.setDescription("宠物感冒发烧，需要治疗");
        claim.setEvidenceImages("image1.jpg,image2.jpg");
        claim.setMedicalRecords("record1.pdf");
        claim.setStatus(InsuranceClaimStatus.SUBMITTED.getCode());
        claim.setSubmittedAt(LocalDateTime.now());
        claim.setCreatedAt(LocalDateTime.now());
        claim.setUpdatedAt(LocalDateTime.now());
        return claim;
    }

    private ClaimApplicationRequest createClaimRequest() {
        ClaimApplicationRequest request = new ClaimApplicationRequest();
        request.setPolicyId(1);
        request.setUserId(1);
        request.setClaimAmount(new BigDecimal("5000.00"));
        request.setReason("宠物生病治疗");
        request.setDescription("宠物感冒发烧，需要治疗");
        request.setEvidenceImages("image1.jpg,image2.jpg");
        request.setMedicalRecords("record1.pdf");
        return request;
    }

    @Test
    @DisplayName("提交理赔申请 - 成功")
    void testSubmitClaim_Success() {
        when(insurancePolicyMapper.selectById(1)).thenReturn(testPolicy);
        when(insuranceClaimMapper.insert(any(InsuranceClaim.class))).thenAnswer(invocation -> {
            InsuranceClaim c = invocation.getArgument(0);
            c.setId(1);
            return 1;
        });

        InsuranceClaimDTO result = insuranceClaimService.submitClaim(claimRequest);

        assertNotNull(result);
        assertEquals(InsuranceClaimStatus.SUBMITTED.getCode(), result.getStatus());
        assertNotNull(result.getClaimNumber());
        assertTrue(result.getClaimNumber().startsWith("CLM"));
        verify(insuranceClaimMapper, times(1)).insert(any(InsuranceClaim.class));
    }

    @Test
    @DisplayName("提交理赔申请 - 保单不存在")
    void testSubmitClaim_PolicyNotFound() {
        when(insurancePolicyMapper.selectById(1)).thenReturn(null);

        assertThrows(RuntimeException.class, () -> insuranceClaimService.submitClaim(claimRequest));
        verify(insuranceClaimMapper, never()).insert(any());
    }

    @Test
    @DisplayName("提交理赔申请 - 保单状态不允许")
    void testSubmitClaim_InvalidPolicyStatus() {
        testPolicy.setStatus(InsurancePolicyStatus.PENDING.getCode());
        when(insurancePolicyMapper.selectById(1)).thenReturn(testPolicy);

        assertThrows(RuntimeException.class, () -> insuranceClaimService.submitClaim(claimRequest));
    }

    @Test
    @DisplayName("提交理赔申请 - 理赔金额超过保额")
    void testSubmitClaim_AmountExceedsCoverage() {
        claimRequest.setClaimAmount(new BigDecimal("60000.00"));
        when(insurancePolicyMapper.selectById(1)).thenReturn(testPolicy);

        assertThrows(RuntimeException.class, () -> insuranceClaimService.submitClaim(claimRequest));
    }

    @Test
    @DisplayName("根据ID查询理赔 - 成功")
    void testFindById_Success() {
        when(insuranceClaimMapper.selectById(1)).thenReturn(testClaim);
        when(insurancePolicyMapper.selectById(1)).thenReturn(testPolicy);

        InsuranceClaimDTO result = insuranceClaimService.findById(1);

        assertNotNull(result);
        assertEquals(1, result.getId());
        assertEquals("CLM20260426000001", result.getClaimNumber());
    }

    @Test
    @DisplayName("根据理赔号查询理赔")
    void testFindByClaimNumber() {
        when(insuranceClaimMapper.selectByClaimNumber("CLM20260426000001")).thenReturn(testClaim);
        when(insurancePolicyMapper.selectById(1)).thenReturn(testPolicy);

        InsuranceClaimDTO result = insuranceClaimService.findByClaimNumber("CLM20260426000001");

        assertNotNull(result);
        assertEquals("CLM20260426000001", result.getClaimNumber());
    }

    @Test
    @DisplayName("根据用户ID分页查询理赔")
    void testFindByUserId() {
        Page<InsuranceClaim> mybatisPage = new Page<>(1, 10);
        mybatisPage.setRecords(Arrays.asList(testClaim));
        mybatisPage.setTotal(1);

        when(insuranceClaimMapper.selectPage(any(Page.class), any(LambdaQueryWrapper.class)))
                .thenReturn(mybatisPage);
        when(insurancePolicyMapper.selectById(1)).thenReturn(testPolicy);

        Pageable pageable = PageRequest.of(0, 10);
        org.springframework.data.domain.Page<InsuranceClaimDTO> result = 
                insuranceClaimService.findByUserId(1, pageable);

        assertNotNull(result);
        assertEquals(1, result.getTotalElements());
    }

    @Test
    @DisplayName("审核理赔 - 批准")
    void testApproveClaim() {
        testClaim.setStatus(InsuranceClaimStatus.UNDER_REVIEW.getCode());
        when(insuranceClaimMapper.selectById(1)).thenReturn(testClaim);
        when(insuranceClaimMapper.updateById(any(InsuranceClaim.class))).thenReturn(1);
        when(insurancePolicyMapper.selectById(1)).thenReturn(testPolicy);

        InsuranceClaimDTO result = insuranceClaimService.approveClaim(
                1, 1, "审核通过", new BigDecimal("4500.00"));

        assertNotNull(result);
        assertEquals(InsuranceClaimStatus.APPROVED.getCode(), result.getStatus());
        assertEquals(new BigDecimal("4500.00"), result.getApprovedAmount());
    }

    @Test
    @DisplayName("审核理赔 - 拒绝")
    void testRejectClaim() {
        testClaim.setStatus(InsuranceClaimStatus.UNDER_REVIEW.getCode());
        when(insuranceClaimMapper.selectById(1)).thenReturn(testClaim);
        when(insuranceClaimMapper.updateById(any(InsuranceClaim.class))).thenReturn(1);
        when(insurancePolicyMapper.selectById(1)).thenReturn(testPolicy);

        InsuranceClaimDTO result = insuranceClaimService.rejectClaim(
                1, 1, "材料不齐全");

        assertNotNull(result);
        assertEquals(InsuranceClaimStatus.REJECTED.getCode(), result.getStatus());
    }

    @Test
    @DisplayName("审核理赔 - 状态不允许批准")
    void testApproveClaim_InvalidStatus() {
        testClaim.setStatus(InsuranceClaimStatus.SUBMITTED.getCode());
        when(insuranceClaimMapper.selectById(1)).thenReturn(testClaim);

        assertThrows(RuntimeException.class, () -> 
                insuranceClaimService.approveClaim(1, 1, "审核通过", new BigDecimal("4500.00")));
    }

    @Test
    @DisplayName("审核理赔 - 状态不允许拒绝")
    void testRejectClaim_InvalidStatus() {
        testClaim.setStatus(InsuranceClaimStatus.APPROVED.getCode());
        when(insuranceClaimMapper.selectById(1)).thenReturn(testClaim);

        assertThrows(RuntimeException.class, () -> 
                insuranceClaimService.rejectClaim(1, 1, "材料不齐全"));
    }

    @Test
    @DisplayName("标记理赔为已赔付")
    void testMarkAsPaid() {
        testClaim.setStatus(InsuranceClaimStatus.APPROVED.getCode());
        when(insuranceClaimMapper.selectById(1)).thenReturn(testClaim);
        when(insuranceClaimMapper.updateById(any(InsuranceClaim.class))).thenReturn(1);
        when(insurancePolicyMapper.selectById(1)).thenReturn(testPolicy);
        when(insurancePolicyMapper.updateById(any(InsurancePolicy.class))).thenReturn(1);

        InsuranceClaimDTO result = insuranceClaimService.markAsPaid(1);

        assertNotNull(result);
        assertEquals(InsuranceClaimStatus.PAID.getCode(), result.getStatus());
        assertNotNull(result.getPaidAt());
    }

    @Test
    @DisplayName("标记理赔为已赔付 - 状态不允许")
    void testMarkAsPaid_InvalidStatus() {
        testClaim.setStatus(InsuranceClaimStatus.UNDER_REVIEW.getCode());
        when(insuranceClaimMapper.selectById(1)).thenReturn(testClaim);

        assertThrows(RuntimeException.class, () -> insuranceClaimService.markAsPaid(1));
    }

    @Test
    @DisplayName("根据保单ID查询理赔列表")
    void testFindByPolicyId() {
        List<InsuranceClaim> claims = Arrays.asList(testClaim);
        when(insuranceClaimMapper.selectByPolicyId(1)).thenReturn(claims);
        when(insurancePolicyMapper.selectById(1)).thenReturn(testPolicy);

        List<InsuranceClaimDTO> result = insuranceClaimService.findByPolicyId(1);

        assertNotNull(result);
        assertEquals(1, result.size());
    }

    @Test
    @DisplayName("统计指定状态的理赔数量")
    void testCountByStatus() {
        when(insuranceClaimMapper.selectCount(any(LambdaQueryWrapper.class))).thenReturn(5L);

        long result = insuranceClaimService.countByStatus("submitted");

        assertEquals(5L, result);
    }

    @Test
    @DisplayName("统计用户的理赔数量")
    void testCountByUserId() {
        when(insuranceClaimMapper.selectCount(any(LambdaQueryWrapper.class))).thenReturn(3L);

        long result = insuranceClaimService.countByUserId(1);

        assertEquals(3L, result);
    }

    @Test
    @DisplayName("理赔状态流转 - SUBMITTED到UNDER_REVIEW")
    void testClaimStatusTransition_SubmittedToUnderReview() {
        testClaim.setStatus(InsuranceClaimStatus.SUBMITTED.getCode());
        when(insuranceClaimMapper.selectById(1)).thenReturn(testClaim);
        when(insuranceClaimMapper.updateById(any(InsuranceClaim.class))).thenReturn(1);
        when(insurancePolicyMapper.selectById(1)).thenReturn(testPolicy);

        InsuranceClaimDTO result = insuranceClaimService.auditClaim(
                1, InsuranceClaimStatus.UNDER_REVIEW.getCode(), 1, "开始审核", null);

        assertEquals(InsuranceClaimStatus.UNDER_REVIEW.getCode(), result.getStatus());
    }

    @Test
    @DisplayName("理赔状态流转 - UNDER_REVIEW到APPROVED")
    void testClaimStatusTransition_UnderReviewToApproved() {
        testClaim.setStatus(InsuranceClaimStatus.UNDER_REVIEW.getCode());
        when(insuranceClaimMapper.selectById(1)).thenReturn(testClaim);
        when(insuranceClaimMapper.updateById(any(InsuranceClaim.class))).thenReturn(1);
        when(insurancePolicyMapper.selectById(1)).thenReturn(testPolicy);

        InsuranceClaimDTO result = insuranceClaimService.approveClaim(
                1, 1, "审核通过", new BigDecimal("4500.00"));

        assertEquals(InsuranceClaimStatus.APPROVED.getCode(), result.getStatus());
    }

    @Test
    @DisplayName("理赔状态流转 - APPROVED到PAID")
    void testClaimStatusTransition_ApprovedToPaid() {
        testClaim.setStatus(InsuranceClaimStatus.APPROVED.getCode());
        when(insuranceClaimMapper.selectById(1)).thenReturn(testClaim);
        when(insuranceClaimMapper.updateById(any(InsuranceClaim.class))).thenReturn(1);
        when(insurancePolicyMapper.selectById(1)).thenReturn(testPolicy);
        when(insurancePolicyMapper.updateById(any(InsurancePolicy.class))).thenReturn(1);

        InsuranceClaimDTO result = insuranceClaimService.markAsPaid(1);

        assertEquals(InsuranceClaimStatus.PAID.getCode(), result.getStatus());
    }

    @Test
    @DisplayName("理赔号生成格式验证")
    void testClaimNumberFormat() {
        when(insurancePolicyMapper.selectById(1)).thenReturn(testPolicy);
        when(insuranceClaimMapper.insert(any(InsuranceClaim.class))).thenAnswer(invocation -> {
            InsuranceClaim c = invocation.getArgument(0);
            c.setId(1);
            return 1;
        });

        InsuranceClaimDTO result = insuranceClaimService.submitClaim(claimRequest);

        assertNotNull(result.getClaimNumber());
        assertTrue(result.getClaimNumber().startsWith("CLM"));
        assertTrue(result.getClaimNumber().length() >= 15);
    }

    @Test
    @DisplayName("理赔审核 - 更新保单状态为已理赔")
    void testMarkAsPaid_UpdatesPolicyStatus() {
        testClaim.setStatus(InsuranceClaimStatus.APPROVED.getCode());
        when(insuranceClaimMapper.selectById(1)).thenReturn(testClaim);
        when(insuranceClaimMapper.updateById(any(InsuranceClaim.class))).thenReturn(1);
        when(insurancePolicyMapper.selectById(1)).thenReturn(testPolicy);
        when(insurancePolicyMapper.updateById(any(InsurancePolicy.class))).thenReturn(1);

        insuranceClaimService.markAsPaid(1);

        verify(insurancePolicyMapper, times(1)).updateById(argThat(policy -> 
                InsurancePolicyStatus.CLAIMED.getCode().equals(policy.getStatus())));
    }

    @Test
    @DisplayName("审核理赔 - 理赔不存在")
    void testApproveClaim_ClaimNotFound() {
        when(insuranceClaimMapper.selectById(999)).thenReturn(null);

        assertThrows(RuntimeException.class, () -> 
                insuranceClaimService.approveClaim(999, 1, "审核通过", new BigDecimal("4500.00")));
    }

    @Test
    @DisplayName("拒绝理赔 - 理赔不存在")
    void testRejectClaim_ClaimNotFound() {
        when(insuranceClaimMapper.selectById(999)).thenReturn(null);

        assertThrows(RuntimeException.class, () -> 
                insuranceClaimService.rejectClaim(999, 1, "材料不齐全"));
    }
}
