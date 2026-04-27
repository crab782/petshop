package com.petshop.finance.integration;

import com.petshop.finance.dto.ClaimApplicationRequest;
import com.petshop.finance.dto.InsuranceClaimDTO;
import com.petshop.finance.dto.InsuranceClaimStatus;
import com.petshop.finance.dto.InsurancePolicyDTO;
import com.petshop.finance.dto.InsurancePolicyStatus;
import com.petshop.finance.dto.PurchaseInsuranceRequest;
import com.petshop.finance.entity.InsuranceProduct;
import com.petshop.finance.mapper.InsuranceClaimMapper;
import com.petshop.finance.mapper.InsurancePolicyMapper;
import com.petshop.finance.mapper.InsuranceProductMapper;
import com.petshop.finance.service.InsuranceClaimService;
import com.petshop.finance.service.InsurancePolicyService;
import com.petshop.finance.service.InsuranceProductService;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;

import static org.junit.jupiter.api.Assertions.*;

@SpringBootTest
@ActiveProfiles("test")
@Transactional
@DisplayName("保险购买理赔全流程集成测试")
class InsuranceFlowTest {

    @Autowired
    private InsuranceProductService insuranceProductService;

    @Autowired
    private InsurancePolicyService insurancePolicyService;

    @Autowired
    private InsuranceClaimService insuranceClaimService;

    @Autowired
    private InsuranceProductMapper insuranceProductMapper;

    @Autowired
    private InsurancePolicyMapper insurancePolicyMapper;

    @Autowired
    private InsuranceClaimMapper insuranceClaimMapper;

    private InsuranceProduct testProduct;

    @BeforeEach
    void setUp() {
        testProduct = createAndSaveTestProduct();
    }

    private InsuranceProduct createAndSaveTestProduct() {
        InsuranceProduct product = new InsuranceProduct();
        product.setName("宠物医疗险-测试版");
        product.setType("pet_medical");
        product.setInsuranceCompany("测试保险公司");
        product.setCoverageAmount(new BigDecimal("50000.00"));
        product.setPremiumRate(new BigDecimal("0.0500"));
        product.setMinPremium(new BigDecimal("100.00"));
        product.setCoveragePeriod(365);
        product.setWaitingPeriod(30);
        product.setDescription("测试保险产品");
        product.setTerms("测试保险条款");
        product.setStatus("active");
        insuranceProductMapper.insert(product);
        return product;
    }

    @Test
    @DisplayName("完整保险流程：创建产品 -> 购买保险 -> 提交理赔 -> 审核理赔 -> 赔付")
    void testCompleteInsuranceFlow() {
        InsuranceProduct product = insuranceProductService.findById(testProduct.getId());
        assertNotNull(product);
        assertEquals("active", product.getStatus());

        PurchaseInsuranceRequest purchaseRequest = new PurchaseInsuranceRequest();
        purchaseRequest.setUserId(1);
        purchaseRequest.setPetId(1);
        purchaseRequest.setProductId(product.getId());
        purchaseRequest.setMerchantId(1);
        purchaseRequest.setCoverageAmount(new BigDecimal("50000.00"));
        purchaseRequest.setPremium(new BigDecimal("2500.00"));

        InsurancePolicyDTO policy = insurancePolicyService.purchaseInsurance(purchaseRequest);
        assertNotNull(policy);
        assertNotNull(policy.getId());
        assertNotNull(policy.getPolicyNumber());
        assertEquals(InsurancePolicyStatus.PENDING.getCode(), policy.getStatus());

        InsurancePolicyDTO pendingPolicy = insurancePolicyService.findById(policy.getId());
        assertNotNull(pendingPolicy);
        assertEquals(InsurancePolicyStatus.PENDING.getCode(), pendingPolicy.getStatus());

        InsurancePolicyDTO activePolicy = insurancePolicyService.updateStatus(
                policy.getId(), InsurancePolicyStatus.ACTIVE.getCode());
        assertNotNull(activePolicy);
        assertEquals(InsurancePolicyStatus.ACTIVE.getCode(), activePolicy.getStatus());

        ClaimApplicationRequest claimRequest = new ClaimApplicationRequest();
        claimRequest.setPolicyId(policy.getId());
        claimRequest.setUserId(1);
        claimRequest.setClaimAmount(new BigDecimal("5000.00"));
        claimRequest.setReason("宠物生病治疗");
        claimRequest.setDescription("宠物感冒发烧，需要治疗");
        claimRequest.setEvidenceImages("image1.jpg,image2.jpg");
        claimRequest.setMedicalRecords("record1.pdf");

        InsuranceClaimDTO claim = insuranceClaimService.submitClaim(claimRequest);
        assertNotNull(claim);
        assertNotNull(claim.getId());
        assertNotNull(claim.getClaimNumber());
        assertEquals(InsuranceClaimStatus.SUBMITTED.getCode(), claim.getStatus());

        InsuranceClaimDTO underReviewClaim = insuranceClaimService.auditClaim(
                claim.getId(), InsuranceClaimStatus.UNDER_REVIEW.getCode(), 1, "开始审核", null);
        assertEquals(InsuranceClaimStatus.UNDER_REVIEW.getCode(), underReviewClaim.getStatus());

        InsuranceClaimDTO approvedClaim = insuranceClaimService.approveClaim(
                claim.getId(), 1, "审核通过，批准理赔", new BigDecimal("4500.00"));
        assertNotNull(approvedClaim);
        assertEquals(InsuranceClaimStatus.APPROVED.getCode(), approvedClaim.getStatus());
        assertEquals(new BigDecimal("4500.00"), approvedClaim.getApprovedAmount());

        InsuranceClaimDTO paidClaim = insuranceClaimService.markAsPaid(claim.getId());
        assertNotNull(paidClaim);
        assertEquals(InsuranceClaimStatus.PAID.getCode(), paidClaim.getStatus());
        assertNotNull(paidClaim.getPaidAt());

        InsurancePolicyDTO claimedPolicy = insurancePolicyService.findById(policy.getId());
        assertEquals(InsurancePolicyStatus.CLAIMED.getCode(), claimedPolicy.getStatus());
    }

    @Test
    @DisplayName("保险产品管理流程：创建 -> 查询 -> 更新 -> 禁用 -> 启用")
    void testInsuranceProductManagementFlow() {
        InsuranceProduct newProduct = new InsuranceProduct();
        newProduct.setName("活体质量险-测试版");
        newProduct.setType("live_quality");
        newProduct.setInsuranceCompany("测试保险公司");
        newProduct.setCoverageAmount(new BigDecimal("30000.00"));
        newProduct.setPremiumRate(new BigDecimal("0.0300"));
        newProduct.setMinPremium(new BigDecimal("50.00"));
        newProduct.setCoveragePeriod(180);
        newProduct.setWaitingPeriod(15);

        InsuranceProduct created = insuranceProductService.create(newProduct);
        assertNotNull(created);
        assertNotNull(created.getId());
        assertEquals("active", created.getStatus());

        InsuranceProduct found = insuranceProductService.findById(created.getId());
        assertNotNull(found);
        assertEquals("活体质量险-测试版", found.getName());

        found.setDescription("更新后的描述");
        InsuranceProduct updated = insuranceProductService.update(found);
        assertNotNull(updated);
        assertEquals("更新后的描述", updated.getDescription());

        InsuranceProduct disabled = insuranceProductService.disableProduct(created.getId());
        assertEquals("inactive", disabled.getStatus());

        InsuranceProduct enabled = insuranceProductService.enableProduct(created.getId());
        assertEquals("active", enabled.getStatus());
    }

    @Test
    @DisplayName("保单查询流程：购买多个保单 -> 按用户查询 -> 按状态查询")
    void testPolicyQueryFlow() {
        PurchaseInsuranceRequest request1 = new PurchaseInsuranceRequest();
        request1.setUserId(1);
        request1.setPetId(1);
        request1.setProductId(testProduct.getId());
        request1.setCoverageAmount(new BigDecimal("50000.00"));
        request1.setPremium(new BigDecimal("2500.00"));

        PurchaseInsuranceRequest request2 = new PurchaseInsuranceRequest();
        request2.setUserId(1);
        request2.setPetId(2);
        request2.setProductId(testProduct.getId());
        request2.setCoverageAmount(new BigDecimal("30000.00"));
        request2.setPremium(new BigDecimal("1500.00"));

        InsurancePolicyDTO policy1 = insurancePolicyService.purchaseInsurance(request1);
        InsurancePolicyDTO policy2 = insurancePolicyService.purchaseInsurance(request2);

        insurancePolicyService.updateStatus(policy1.getId(), InsurancePolicyStatus.ACTIVE.getCode());

        Page<InsurancePolicyDTO> userPolicies = insurancePolicyService.findByUserId(1, PageRequest.of(0, 10));
        assertTrue(userPolicies.getTotalElements() >= 2);

        Page<InsurancePolicyDTO> activePolicies = insurancePolicyService.findByUserIdAndStatus(
                1, InsurancePolicyStatus.ACTIVE.getCode(), PageRequest.of(0, 10));
        assertTrue(activePolicies.getTotalElements() >= 1);

        long totalCount = insurancePolicyService.countByUserId(1);
        assertTrue(totalCount >= 2);
    }

    @Test
    @DisplayName("理赔审核流程：提交 -> 审核 -> 拒绝")
    void testClaimRejectionFlow() {
        PurchaseInsuranceRequest purchaseRequest = new PurchaseInsuranceRequest();
        purchaseRequest.setUserId(1);
        purchaseRequest.setPetId(1);
        purchaseRequest.setProductId(testProduct.getId());
        purchaseRequest.setCoverageAmount(new BigDecimal("50000.00"));
        purchaseRequest.setPremium(new BigDecimal("2500.00"));

        InsurancePolicyDTO policy = insurancePolicyService.purchaseInsurance(purchaseRequest);
        insurancePolicyService.updateStatus(policy.getId(), InsurancePolicyStatus.ACTIVE.getCode());

        ClaimApplicationRequest claimRequest = new ClaimApplicationRequest();
        claimRequest.setPolicyId(policy.getId());
        claimRequest.setUserId(1);
        claimRequest.setClaimAmount(new BigDecimal("5000.00"));
        claimRequest.setReason("宠物生病治疗");
        claimRequest.setDescription("宠物感冒发烧");

        InsuranceClaimDTO claim = insuranceClaimService.submitClaim(claimRequest);

        insuranceClaimService.auditClaim(claim.getId(), InsuranceClaimStatus.UNDER_REVIEW.getCode(), 
                1, "开始审核", null);

        InsuranceClaimDTO rejectedClaim = insuranceClaimService.rejectClaim(
                claim.getId(), 1, "材料不齐全，无法理赔");
        assertEquals(InsuranceClaimStatus.REJECTED.getCode(), rejectedClaim.getStatus());
        assertEquals("材料不齐全，无法理赔", rejectedClaim.getReviewComment());
    }

    @Test
    @DisplayName("保单取消流程：购买 -> 取消")
    void testPolicyCancellationFlow() {
        PurchaseInsuranceRequest purchaseRequest = new PurchaseInsuranceRequest();
        purchaseRequest.setUserId(1);
        purchaseRequest.setPetId(1);
        purchaseRequest.setProductId(testProduct.getId());
        purchaseRequest.setCoverageAmount(new BigDecimal("50000.00"));
        purchaseRequest.setPremium(new BigDecimal("2500.00"));

        InsurancePolicyDTO policy = insurancePolicyService.purchaseInsurance(purchaseRequest);
        assertEquals(InsurancePolicyStatus.PENDING.getCode(), policy.getStatus());

        InsurancePolicyDTO cancelledPolicy = insurancePolicyService.cancelPolicy(policy.getId(), "不想买了");
        assertEquals(InsurancePolicyStatus.CANCELLED.getCode(), cancelledPolicy.getStatus());
    }

    @Test
    @DisplayName("保单状态流转验证：PENDING -> ACTIVE -> CLAIMED")
    void testPolicyStatusTransition() {
        PurchaseInsuranceRequest purchaseRequest = new PurchaseInsuranceRequest();
        purchaseRequest.setUserId(1);
        purchaseRequest.setPetId(1);
        purchaseRequest.setProductId(testProduct.getId());
        purchaseRequest.setCoverageAmount(new BigDecimal("50000.00"));
        purchaseRequest.setPremium(new BigDecimal("2500.00"));

        InsurancePolicyDTO policy = insurancePolicyService.purchaseInsurance(purchaseRequest);
        assertEquals(InsurancePolicyStatus.PENDING.getCode(), policy.getStatus());

        InsurancePolicyDTO activePolicy = insurancePolicyService.updateStatus(
                policy.getId(), InsurancePolicyStatus.ACTIVE.getCode());
        assertEquals(InsurancePolicyStatus.ACTIVE.getCode(), activePolicy.getStatus());

        ClaimApplicationRequest claimRequest = new ClaimApplicationRequest();
        claimRequest.setPolicyId(policy.getId());
        claimRequest.setUserId(1);
        claimRequest.setClaimAmount(new BigDecimal("5000.00"));
        claimRequest.setReason("测试理赔");

        InsuranceClaimDTO claim = insuranceClaimService.submitClaim(claimRequest);
        insuranceClaimService.auditClaim(claim.getId(), InsuranceClaimStatus.UNDER_REVIEW.getCode(), 
                1, "审核中", null);
        insuranceClaimService.approveClaim(claim.getId(), 1, "通过", new BigDecimal("4500.00"));
        insuranceClaimService.markAsPaid(claim.getId());

        InsurancePolicyDTO claimedPolicy = insurancePolicyService.findById(policy.getId());
        assertEquals(InsurancePolicyStatus.CLAIMED.getCode(), claimedPolicy.getStatus());
    }

    @Test
    @DisplayName("理赔金额限制验证：理赔金额不能超过保额")
    void testClaimAmountLimit() {
        PurchaseInsuranceRequest purchaseRequest = new PurchaseInsuranceRequest();
        purchaseRequest.setUserId(1);
        purchaseRequest.setPetId(1);
        purchaseRequest.setProductId(testProduct.getId());
        purchaseRequest.setCoverageAmount(new BigDecimal("50000.00"));
        purchaseRequest.setPremium(new BigDecimal("2500.00"));

        InsurancePolicyDTO policy = insurancePolicyService.purchaseInsurance(purchaseRequest);
        insurancePolicyService.updateStatus(policy.getId(), InsurancePolicyStatus.ACTIVE.getCode());

        ClaimApplicationRequest claimRequest = new ClaimApplicationRequest();
        claimRequest.setPolicyId(policy.getId());
        claimRequest.setUserId(1);
        claimRequest.setClaimAmount(new BigDecimal("60000.00"));
        claimRequest.setReason("测试超额理赔");

        assertThrows(RuntimeException.class, () -> insuranceClaimService.submitClaim(claimRequest));
    }

    @Test
    @DisplayName("保单状态限制验证：非ACTIVE状态不能理赔")
    void testClaimPolicyStatusRestriction() {
        PurchaseInsuranceRequest purchaseRequest = new PurchaseInsuranceRequest();
        purchaseRequest.setUserId(1);
        purchaseRequest.setPetId(1);
        purchaseRequest.setProductId(testProduct.getId());
        purchaseRequest.setCoverageAmount(new BigDecimal("50000.00"));
        purchaseRequest.setPremium(new BigDecimal("2500.00"));

        InsurancePolicyDTO policy = insurancePolicyService.purchaseInsurance(purchaseRequest);

        ClaimApplicationRequest claimRequest = new ClaimApplicationRequest();
        claimRequest.setPolicyId(policy.getId());
        claimRequest.setUserId(1);
        claimRequest.setClaimAmount(new BigDecimal("5000.00"));
        claimRequest.setReason("测试理赔");

        assertThrows(RuntimeException.class, () -> insuranceClaimService.submitClaim(claimRequest));
    }

    @Test
    @DisplayName("产品搜索功能测试")
    void testProductSearchFunctionality() {
        InsuranceProduct product1 = new InsuranceProduct();
        product1.setName("宠物医疗险-高级版");
        product1.setType("pet_medical");
        product1.setInsuranceCompany("平安保险");
        product1.setCoverageAmount(new BigDecimal("100000.00"));
        product1.setPremiumRate(new BigDecimal("0.0600"));
        product1.setMinPremium(new BigDecimal("200.00"));
        product1.setCoveragePeriod(365);
        product1.setWaitingPeriod(30);
        insuranceProductService.create(product1);

        InsuranceProduct product2 = new InsuranceProduct();
        product2.setName("活体质保险-基础版");
        product2.setType("live_quality");
        product2.setInsuranceCompany("人保财险");
        product2.setCoverageAmount(new BigDecimal("30000.00"));
        product2.setPremiumRate(new BigDecimal("0.0300"));
        product2.setMinPremium(new BigDecimal("50.00"));
        product2.setCoveragePeriod(180);
        product2.setWaitingPeriod(15);
        insuranceProductService.create(product2);

        Page<InsuranceProduct> medicalProducts = insuranceProductService.searchProducts(
                null, "pet_medical", "active", null, PageRequest.of(0, 10));
        assertTrue(medicalProducts.getTotalElements() >= 2);

        Page<InsuranceProduct> pinganProducts = insuranceProductService.searchProducts(
                null, null, "active", "平安保险", PageRequest.of(0, 10));
        assertTrue(pinganProducts.getTotalElements() >= 1);
    }
}
