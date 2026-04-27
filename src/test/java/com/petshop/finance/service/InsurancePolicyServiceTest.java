package com.petshop.finance.service;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.petshop.finance.dto.InsurancePolicyDTO;
import com.petshop.finance.dto.InsurancePolicyStatus;
import com.petshop.finance.dto.PurchaseInsuranceRequest;
import com.petshop.finance.entity.InsurancePolicy;
import com.petshop.finance.entity.InsuranceProduct;
import com.petshop.finance.mapper.InsurancePolicyMapper;
import com.petshop.finance.mapper.InsuranceProductMapper;
import com.petshop.finance.service.impl.InsurancePolicyServiceImpl;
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
@DisplayName("保险保单服务测试")
class InsurancePolicyServiceTest {

    @Mock
    private InsurancePolicyMapper insurancePolicyMapper;

    @Mock
    private InsuranceProductMapper insuranceProductMapper;

    @InjectMocks
    private InsurancePolicyServiceImpl insurancePolicyService;

    private InsurancePolicy testPolicy;
    private InsuranceProduct testProduct;
    private PurchaseInsuranceRequest purchaseRequest;

    @BeforeEach
    void setUp() {
        testProduct = createTestProduct();
        testPolicy = createTestPolicy();
        purchaseRequest = createPurchaseRequest();
    }

    private InsuranceProduct createTestProduct() {
        InsuranceProduct product = new InsuranceProduct();
        product.setId(1);
        product.setName("宠物医疗险-基础版");
        product.setType("pet_medical");
        product.setInsuranceCompany("平安保险");
        product.setCoverageAmount(new BigDecimal("50000.00"));
        product.setPremiumRate(new BigDecimal("0.0500"));
        product.setMinPremium(new BigDecimal("100.00"));
        product.setCoveragePeriod(365);
        product.setWaitingPeriod(30);
        product.setStatus("active");
        return product;
    }

    private InsurancePolicy createTestPolicy() {
        InsurancePolicy policy = new InsurancePolicy();
        policy.setId(1);
        policy.setPolicyNumber("INS20260426000001");
        policy.setUserId(1);
        policy.setPetId(1);
        policy.setProductId(1);
        policy.setMerchantId(1);
        policy.setCoverageAmount(new BigDecimal("50000.00"));
        policy.setPremium(new BigDecimal("2500.00"));
        policy.setStartDate(LocalDate.now().plusDays(30));
        policy.setEndDate(LocalDate.now().plusDays(365));
        policy.setStatus(InsurancePolicyStatus.PENDING.getCode());
        policy.setCreatedAt(LocalDateTime.now());
        policy.setUpdatedAt(LocalDateTime.now());
        return policy;
    }

    private PurchaseInsuranceRequest createPurchaseRequest() {
        PurchaseInsuranceRequest request = new PurchaseInsuranceRequest();
        request.setUserId(1);
        request.setPetId(1);
        request.setProductId(1);
        request.setMerchantId(1);
        request.setCoverageAmount(new BigDecimal("50000.00"));
        request.setPremium(new BigDecimal("2500.00"));
        return request;
    }

    @Test
    @DisplayName("购买保险 - 成功")
    void testPurchaseInsurance_Success() {
        when(insuranceProductMapper.selectById(1)).thenReturn(testProduct);
        when(insurancePolicyMapper.insert(any(InsurancePolicy.class))).thenAnswer(invocation -> {
            InsurancePolicy p = invocation.getArgument(0);
            p.setId(1);
            return 1;
        });

        InsurancePolicyDTO result = insurancePolicyService.purchaseInsurance(purchaseRequest);

        assertNotNull(result);
        assertEquals(InsurancePolicyStatus.PENDING.getCode(), result.getStatus());
        assertNotNull(result.getPolicyNumber());
        assertTrue(result.getPolicyNumber().startsWith("INS"));
        verify(insurancePolicyMapper, times(1)).insert(any(InsurancePolicy.class));
    }

    @Test
    @DisplayName("购买保险 - 产品不存在")
    void testPurchaseInsurance_ProductNotFound() {
        when(insuranceProductMapper.selectById(1)).thenReturn(null);

        assertThrows(RuntimeException.class, () -> insurancePolicyService.purchaseInsurance(purchaseRequest));
        verify(insurancePolicyMapper, never()).insert(any());
    }

    @Test
    @DisplayName("根据ID查询保单 - 成功")
    void testFindById_Success() {
        when(insurancePolicyMapper.selectById(1)).thenReturn(testPolicy);
        when(insuranceProductMapper.selectById(1)).thenReturn(testProduct);

        InsurancePolicyDTO result = insurancePolicyService.findById(1);

        assertNotNull(result);
        assertEquals(1, result.getId());
        assertEquals("INS20260426000001", result.getPolicyNumber());
    }

    @Test
    @DisplayName("根据ID查询保单 - 不存在")
    void testFindById_NotFound() {
        when(insurancePolicyMapper.selectById(999)).thenReturn(null);

        InsurancePolicyDTO result = insurancePolicyService.findById(999);

        assertNull(result);
    }

    @Test
    @DisplayName("根据保单号查询保单")
    void testFindByPolicyNumber() {
        when(insurancePolicyMapper.selectByPolicyNumber("INS20260426000001")).thenReturn(testPolicy);
        when(insuranceProductMapper.selectById(1)).thenReturn(testProduct);

        InsurancePolicyDTO result = insurancePolicyService.findByPolicyNumber("INS20260426000001");

        assertNotNull(result);
        assertEquals("INS20260426000001", result.getPolicyNumber());
    }

    @Test
    @DisplayName("根据用户ID分页查询保单")
    void testFindByUserId() {
        Page<InsurancePolicy> mybatisPage = new Page<>(1, 10);
        mybatisPage.setRecords(Arrays.asList(testPolicy));
        mybatisPage.setTotal(1);

        when(insurancePolicyMapper.selectPage(any(Page.class), any(LambdaQueryWrapper.class)))
                .thenReturn(mybatisPage);
        when(insuranceProductMapper.selectById(1)).thenReturn(testProduct);

        Pageable pageable = PageRequest.of(0, 10);
        org.springframework.data.domain.Page<InsurancePolicyDTO> result = 
                insurancePolicyService.findByUserId(1, pageable);

        assertNotNull(result);
        assertEquals(1, result.getTotalElements());
        assertEquals(1, result.getContent().size());
    }

    @Test
    @DisplayName("根据用户ID和状态分页查询保单")
    void testFindByUserIdAndStatus() {
        Page<InsurancePolicy> mybatisPage = new Page<>(1, 10);
        mybatisPage.setRecords(Arrays.asList(testPolicy));
        mybatisPage.setTotal(1);

        when(insurancePolicyMapper.selectPage(any(Page.class), any(LambdaQueryWrapper.class)))
                .thenReturn(mybatisPage);
        when(insuranceProductMapper.selectById(1)).thenReturn(testProduct);

        Pageable pageable = PageRequest.of(0, 10);
        org.springframework.data.domain.Page<InsurancePolicyDTO> result = 
                insurancePolicyService.findByUserIdAndStatus(1, "pending", pageable);

        assertNotNull(result);
        assertEquals(1, result.getTotalElements());
    }

    @Test
    @DisplayName("分页查询所有保单")
    void testFindAll() {
        Page<InsurancePolicy> mybatisPage = new Page<>(1, 10);
        mybatisPage.setRecords(Arrays.asList(testPolicy));
        mybatisPage.setTotal(1);

        when(insurancePolicyMapper.selectPage(any(Page.class), any(LambdaQueryWrapper.class)))
                .thenReturn(mybatisPage);
        when(insuranceProductMapper.selectById(1)).thenReturn(testProduct);

        Pageable pageable = PageRequest.of(0, 10);
        org.springframework.data.domain.Page<InsurancePolicyDTO> result = 
                insurancePolicyService.findAll(pageable);

        assertNotNull(result);
        assertEquals(1, result.getTotalElements());
    }

    @Test
    @DisplayName("取消保单 - 成功")
    void testCancelPolicy_Success() {
        testPolicy.setStatus(InsurancePolicyStatus.PENDING.getCode());
        when(insurancePolicyMapper.selectById(1)).thenReturn(testPolicy);
        when(insurancePolicyMapper.updateById(any(InsurancePolicy.class))).thenReturn(1);

        InsurancePolicyDTO result = insurancePolicyService.cancelPolicy(1, "不想买了");

        assertNotNull(result);
        assertEquals(InsurancePolicyStatus.CANCELLED.getCode(), result.getStatus());
        verify(insurancePolicyMapper, times(1)).updateById(any(InsurancePolicy.class));
    }

    @Test
    @DisplayName("取消保单 - 保单不存在")
    void testCancelPolicy_NotFound() {
        when(insurancePolicyMapper.selectById(999)).thenReturn(null);

        assertThrows(RuntimeException.class, () -> insurancePolicyService.cancelPolicy(999, "原因"));
    }

    @Test
    @DisplayName("取消保单 - 状态不允许")
    void testCancelPolicy_InvalidStatus() {
        testPolicy.setStatus(InsurancePolicyStatus.EXPIRED.getCode());
        when(insurancePolicyMapper.selectById(1)).thenReturn(testPolicy);

        assertThrows(RuntimeException.class, () -> insurancePolicyService.cancelPolicy(1, "原因"));
    }

    @Test
    @DisplayName("更新保单状态")
    void testUpdateStatus() {
        when(insurancePolicyMapper.selectById(1)).thenReturn(testPolicy);
        when(insurancePolicyMapper.updateById(any(InsurancePolicy.class))).thenReturn(1);
        when(insuranceProductMapper.selectById(1)).thenReturn(testProduct);

        InsurancePolicyDTO result = insurancePolicyService.updateStatus(1, InsurancePolicyStatus.ACTIVE.getCode());

        assertNotNull(result);
        assertEquals(InsurancePolicyStatus.ACTIVE.getCode(), result.getStatus());
    }

    @Test
    @DisplayName("查询即将到期的保单")
    void testFindExpiringSoon() {
        List<InsurancePolicy> policies = Arrays.asList(testPolicy);
        when(insurancePolicyMapper.selectExpiringSoon(30)).thenReturn(policies);
        when(insuranceProductMapper.selectById(1)).thenReturn(testProduct);

        List<InsurancePolicyDTO> result = insurancePolicyService.findExpiringSoon(30);

        assertNotNull(result);
        assertEquals(1, result.size());
    }

    @Test
    @DisplayName("与保险公司同步")
    void testSyncWithInsuranceCompany() {
        when(insurancePolicyMapper.selectById(1)).thenReturn(testPolicy);

        boolean result = insurancePolicyService.syncWithInsuranceCompany(1);

        assertTrue(result);
    }

    @Test
    @DisplayName("统计指定状态的保单数量")
    void testCountByStatus() {
        when(insurancePolicyMapper.selectCount(any(LambdaQueryWrapper.class))).thenReturn(5L);

        long result = insurancePolicyService.countByStatus("active");

        assertEquals(5L, result);
    }

    @Test
    @DisplayName("统计用户的保单数量")
    void testCountByUserId() {
        when(insurancePolicyMapper.selectCount(any(LambdaQueryWrapper.class))).thenReturn(3L);

        long result = insurancePolicyService.countByUserId(1);

        assertEquals(3L, result);
    }

    @Test
    @DisplayName("保单状态转换 - PENDING到ACTIVE")
    void testPolicyStatusTransition_PendingToActive() {
        testPolicy.setStatus(InsurancePolicyStatus.PENDING.getCode());
        when(insurancePolicyMapper.selectById(1)).thenReturn(testPolicy);
        when(insurancePolicyMapper.updateById(any(InsurancePolicy.class))).thenReturn(1);
        when(insuranceProductMapper.selectById(1)).thenReturn(testProduct);

        InsurancePolicyDTO result = insurancePolicyService.updateStatus(1, InsurancePolicyStatus.ACTIVE.getCode());

        assertEquals(InsurancePolicyStatus.ACTIVE.getCode(), result.getStatus());
    }

    @Test
    @DisplayName("保单状态转换 - ACTIVE到CANCELLED")
    void testPolicyStatusTransition_ActiveToCancelled() {
        testPolicy.setStatus(InsurancePolicyStatus.ACTIVE.getCode());
        when(insurancePolicyMapper.selectById(1)).thenReturn(testPolicy);
        when(insurancePolicyMapper.updateById(any(InsurancePolicy.class))).thenReturn(1);

        InsurancePolicyDTO result = insurancePolicyService.cancelPolicy(1, "取消原因");

        assertEquals(InsurancePolicyStatus.CANCELLED.getCode(), result.getStatus());
    }

    @Test
    @DisplayName("保单号生成格式验证")
    void testPolicyNumberFormat() {
        when(insuranceProductMapper.selectById(1)).thenReturn(testProduct);
        when(insurancePolicyMapper.insert(any(InsurancePolicy.class))).thenAnswer(invocation -> {
            InsurancePolicy p = invocation.getArgument(0);
            p.setId(1);
            return 1;
        });

        InsurancePolicyDTO result = insurancePolicyService.purchaseInsurance(purchaseRequest);

        assertNotNull(result.getPolicyNumber());
        assertTrue(result.getPolicyNumber().startsWith("INS"));
        assertTrue(result.getPolicyNumber().length() >= 15);
    }

    @Test
    @DisplayName("保单日期计算 - 等待期")
    void testPolicyDateCalculation_WaitingPeriod() {
        when(insuranceProductMapper.selectById(1)).thenReturn(testProduct);
        when(insurancePolicyMapper.insert(any(InsurancePolicy.class))).thenAnswer(invocation -> {
            InsurancePolicy p = invocation.getArgument(0);
            p.setId(1);
            return 1;
        });

        InsurancePolicyDTO result = insurancePolicyService.purchaseInsurance(purchaseRequest);

        assertNotNull(result);
        assertEquals(testProduct.getWaitingPeriod(), result.getWaitingPeriod());
    }

    @Test
    @DisplayName("保单日期计算 - 保障期限")
    void testPolicyDateCalculation_CoveragePeriod() {
        when(insuranceProductMapper.selectById(1)).thenReturn(testProduct);
        when(insurancePolicyMapper.insert(any(InsurancePolicy.class))).thenAnswer(invocation -> {
            InsurancePolicy p = invocation.getArgument(0);
            p.setId(1);
            return 1;
        });

        InsurancePolicyDTO result = insurancePolicyService.purchaseInsurance(purchaseRequest);

        assertNotNull(result);
        assertEquals(testProduct.getCoveragePeriod(), result.getCoveragePeriod());
    }
}
