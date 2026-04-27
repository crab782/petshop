package com.petshop.finance.integration;

import com.petshop.finance.entity.CreditAssessment;
import com.petshop.finance.entity.MerchantLoan;
import com.petshop.finance.entity.MerchantLoanApplication;
import com.petshop.finance.entity.MerchantLoanProduct;
import com.petshop.finance.entity.MerchantLoanRepayment;
import com.petshop.finance.mapper.CreditAssessmentMapper;
import com.petshop.finance.mapper.MerchantLoanApplicationMapper;
import com.petshop.finance.mapper.MerchantLoanMapper;
import com.petshop.finance.mapper.MerchantLoanProductMapper;
import com.petshop.finance.mapper.MerchantLoanRepaymentMapper;
import com.petshop.finance.service.CreditAssessmentService;
import com.petshop.finance.service.MerchantLoanService;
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
import java.time.LocalDate;
import java.util.List;
import java.util.Map;

import static org.junit.jupiter.api.Assertions.*;

@SpringBootTest
@ActiveProfiles("test")
@Transactional
@DisplayName("商户贷款全流程集成测试")
class MerchantLoanFlowTest {

    @Autowired
    private MerchantLoanService merchantLoanService;

    @Autowired
    private CreditAssessmentService creditAssessmentService;

    @Autowired
    private MerchantLoanMapper merchantLoanMapper;

    @Autowired
    private MerchantLoanApplicationMapper merchantLoanApplicationMapper;

    @Autowired
    private MerchantLoanProductMapper merchantLoanProductMapper;

    @Autowired
    private MerchantLoanRepaymentMapper merchantLoanRepaymentMapper;

    @Autowired
    private CreditAssessmentMapper creditAssessmentMapper;

    private MerchantLoanProduct testProduct;
    private MerchantLoanApplication testApplication;

    @BeforeEach
    void setUp() {
        testProduct = createAndSaveTestProduct();
        testApplication = createAndSaveTestApplication();
    }

    private MerchantLoanProduct createAndSaveTestProduct() {
        MerchantLoanProduct product = new MerchantLoanProduct();
        product.setName("商户流水贷-测试版");
        product.setMinAmount(new BigDecimal("5000.00"));
        product.setMaxAmount(new BigDecimal("50000.00"));
        product.setMinPeriod(3);
        product.setMaxPeriod(12);
        product.setMinInterestRate(new BigDecimal("0.008"));
        product.setMaxInterestRate(new BigDecimal("0.015"));
        product.setEligibilityCriteria("月均流水1万以上，经营满6个月");
        product.setStatus("active");
        merchantLoanProductMapper.insert(product);
        return product;
    }

    private MerchantLoanApplication createAndSaveTestApplication() {
        MerchantLoanApplication application = new MerchantLoanApplication();
        application.setMerchantId(1);
        application.setProductId(testProduct.getId());
        application.setAppliedAmount(new BigDecimal("30000.00"));
        application.setAppliedPeriod(12);
        application.setApprovedAmount(new BigDecimal("30000.00"));
        application.setApprovedPeriod(12);
        application.setInterestRate(new BigDecimal("0.01"));
        application.setStatus("approved");
        application.setCreatedAt(java.time.LocalDateTime.now());
        merchantLoanApplicationMapper.insert(application);
        return application;
    }

    @Test
    @DisplayName("完整贷款流程：信用评估 -> 申请 -> 审核 -> 发放 -> 还款 -> 完成")
    void testCompleteLoanFlow() {
        CreditAssessment assessment = creditAssessmentService.assessMerchantCredit(1);
        assertNotNull(assessment);
        assertNotNull(assessment.getCreditScore());
        assertTrue(assessment.getCreditScore() >= 300 && assessment.getCreditScore() <= 900);
        assertNotNull(assessment.getCreditLevel());
        assertNotNull(assessment.getRiskLevel());

        MerchantLoanApplication application = merchantLoanApplicationMapper.selectById(testApplication.getId());
        assertNotNull(application);
        assertEquals("approved", application.getStatus());

        MerchantLoan loan = merchantLoanService.disburse(application.getId());
        assertNotNull(loan);
        assertNotNull(loan.getId());
        assertNotNull(loan.getLoanNo());
        assertEquals("active", loan.getStatus());
        assertEquals(new BigDecimal("30000.00"), loan.getLoanAmount());

        List<MerchantLoanRepayment> repayments = merchantLoanService.getRepaymentPlan(loan.getId());
        assertNotNull(repayments);
        assertEquals(12, repayments.size());

        for (int i = 0; i < repayments.size(); i++) {
            assertEquals(i + 1, repayments.get(i).getRepaymentNo());
            assertEquals("pending", repayments.get(i).getStatus());
        }

        MerchantLoanRepayment firstRepayment = merchantLoanService.repay(
                loan.getId(), repayments.get(0).getRepaymentAmount(), 1);
        assertNotNull(firstRepayment);
        assertEquals("paid", firstRepayment.getStatus());

        Map<String, Object> detail = merchantLoanService.getLoanDetail(loan.getId());
        assertNotNull(detail);
        assertEquals(loan, detail.get("loan"));
        assertNotNull(detail.get("repaymentPlan"));
        assertTrue(((BigDecimal) detail.get("totalPaid")).compareTo(BigDecimal.ZERO) > 0);
    }

    @Test
    @DisplayName("贷款发放流程：申请 -> 发放 -> 验证")
    void testLoanDisbursementFlow() {
        MerchantLoanApplication newApplication = new MerchantLoanApplication();
        newApplication.setMerchantId(1);
        newApplication.setProductId(testProduct.getId());
        newApplication.setAppliedAmount(new BigDecimal("20000.00"));
        newApplication.setAppliedPeriod(6);
        newApplication.setApprovedAmount(new BigDecimal("20000.00"));
        newApplication.setApprovedPeriod(6);
        newApplication.setInterestRate(new BigDecimal("0.01"));
        newApplication.setStatus("approved");
        merchantLoanApplicationMapper.insert(newApplication);

        MerchantLoan loan = merchantLoanService.disburse(newApplication.getId());
        assertNotNull(loan);
        assertEquals(new BigDecimal("20000.00"), loan.getLoanAmount());
        assertEquals(6, loan.getPeriod());
        assertNotNull(loan.getMonthlyPayment());

        MerchantLoanApplication updatedApplication = merchantLoanApplicationMapper.selectById(newApplication.getId());
        assertEquals("disbursed", updatedApplication.getStatus());
    }

    @Test
    @DisplayName("还款计划生成验证：本金和利息分配正确")
    void testRepaymentPlanGeneration() {
        MerchantLoan loan = merchantLoanService.disburse(testApplication.getId());

        List<MerchantLoanRepayment> repayments = merchantLoanService.getRepaymentPlan(loan.getId());

        BigDecimal totalPrincipal = repayments.stream()
                .map(MerchantLoanRepayment::getPrincipal)
                .reduce(BigDecimal.ZERO, BigDecimal::add);

        BigDecimal totalInterest = repayments.stream()
                .map(MerchantLoanRepayment::getInterest)
                .reduce(BigDecimal.ZERO, BigDecimal::add);

        assertEquals(0, totalPrincipal.compareTo(loan.getLoanAmount()));
        assertTrue(totalInterest.compareTo(BigDecimal.ZERO) > 0);

        BigDecimal totalRepayment = repayments.stream()
                .map(MerchantLoanRepayment::getRepaymentAmount)
                .reduce(BigDecimal.ZERO, BigDecimal::add);

        assertEquals(0, totalRepayment.compareTo(loan.getTotalRepayment()));
    }

    @Test
    @DisplayName("部分还款流程：发放 -> 部分还款 -> 查询进度")
    void testPartialRepaymentFlow() {
        MerchantLoan loan = merchantLoanService.disburse(testApplication.getId());

        List<MerchantLoanRepayment> repayments = merchantLoanService.getRepaymentPlan(loan.getId());

        merchantLoanService.repay(loan.getId(), repayments.get(0).getRepaymentAmount(), 1);
        merchantLoanService.repay(loan.getId(), repayments.get(1).getRepaymentAmount(), 2);
        merchantLoanService.repay(loan.getId(), repayments.get(2).getRepaymentAmount(), 3);

        Map<String, Object> detail = merchantLoanService.getLoanDetail(loan.getId());
        assertEquals(3L, detail.get("paidCount"));
        assertEquals(9L, detail.get("pendingCount"));

        BigDecimal expectedPaid = repayments.stream()
                .limit(3)
                .map(MerchantLoanRepayment::getRepaymentAmount)
                .reduce(BigDecimal.ZERO, BigDecimal::add);
        assertEquals(0, ((BigDecimal) detail.get("totalPaid")).compareTo(expectedPaid));
    }

    @Test
    @DisplayName("提前还款流程：发放 -> 提前还款")
    void testPrepaymentFlow() {
        MerchantLoan loan = merchantLoanService.disburse(testApplication.getId());

        List<MerchantLoanRepayment> repayments = merchantLoanService.getRepaymentPlan(loan.getId());
        BigDecimal prepaymentAmount = merchantLoanService.calculatePrepaymentAmount(loan.getId());

        MerchantLoanRepayment result = merchantLoanService.prepay(loan.getId(), prepaymentAmount);
        assertNotNull(result);

        MerchantLoan completedLoan = merchantLoanMapper.selectById(loan.getId());
        assertEquals("completed", completedLoan.getStatus());
    }

    @Test
    @DisplayName("贷款状态流转验证：发放 -> 还款 -> 完成")
    void testLoanStatusTransition() {
        MerchantLoanApplication shortApplication = new MerchantLoanApplication();
        shortApplication.setMerchantId(1);
        shortApplication.setProductId(testProduct.getId());
        shortApplication.setAppliedAmount(new BigDecimal("5000.00"));
        shortApplication.setAppliedPeriod(3);
        shortApplication.setApprovedAmount(new BigDecimal("5000.00"));
        shortApplication.setApprovedPeriod(3);
        shortApplication.setInterestRate(new BigDecimal("0.01"));
        shortApplication.setStatus("approved");
        merchantLoanApplicationMapper.insert(shortApplication);

        MerchantLoan loan = merchantLoanService.disburse(shortApplication.getId());
        assertEquals("active", loan.getStatus());

        List<MerchantLoanRepayment> repayments = merchantLoanService.getRepaymentPlan(loan.getId());
        for (MerchantLoanRepayment repayment : repayments) {
            merchantLoanService.repay(loan.getId(), repayment.getRepaymentAmount(), repayment.getRepaymentNo());
        }

        MerchantLoan completedLoan = merchantLoanMapper.selectById(loan.getId());
        assertEquals("completed", completedLoan.getStatus());
    }

    @Test
    @DisplayName("商户贷款统计功能测试")
    void testMerchantLoanStatistics() {
        MerchantLoan loan1 = merchantLoanService.disburse(testApplication.getId());

        MerchantLoanApplication application2 = new MerchantLoanApplication();
        application2.setMerchantId(1);
        application2.setProductId(testProduct.getId());
        application2.setAppliedAmount(new BigDecimal("10000.00"));
        application2.setAppliedPeriod(6);
        application2.setApprovedAmount(new BigDecimal("10000.00"));
        application2.setApprovedPeriod(6);
        application2.setInterestRate(new BigDecimal("0.01"));
        application2.setStatus("approved");
        merchantLoanApplicationMapper.insert(application2);
        MerchantLoan loan2 = merchantLoanService.disburse(application2.getId());

        Map<String, Object> stats = merchantLoanService.getMerchantLoanStats(1);
        assertNotNull(stats);
        assertTrue((Integer) stats.get("totalLoans") >= 2);
        assertTrue((Integer) stats.get("activeLoans") >= 2);
        assertTrue(((BigDecimal) stats.get("totalLoanAmount")).compareTo(BigDecimal.ZERO) > 0);
    }

    @Test
    @DisplayName("贷款查询功能测试")
    void testLoanQueryFunctionality() {
        MerchantLoan loan = merchantLoanService.disburse(testApplication.getId());

        MerchantLoan foundById = merchantLoanService.findById(loan.getId());
        assertNotNull(foundById);
        assertEquals(loan.getId(), foundById.getId());

        MerchantLoan foundByLoanNo = merchantLoanService.findByLoanNo(loan.getLoanNo());
        assertNotNull(foundByLoanNo);
        assertEquals(loan.getLoanNo(), foundByLoanNo.getLoanNo());

        List<MerchantLoan> merchantLoans = merchantLoanService.findByMerchantId(1);
        assertTrue(merchantLoans.size() >= 1);

        Page<MerchantLoan> loanPage = merchantLoanService.findByMerchantId(1, PageRequest.of(0, 10));
        assertTrue(loanPage.getTotalElements() >= 1);
    }

    @Test
    @DisplayName("还款日期验证：还款日期按月递增")
    void testRepaymentDueDates() {
        MerchantLoan loan = merchantLoanService.disburse(testApplication.getId());

        List<MerchantLoanRepayment> repayments = merchantLoanService.getRepaymentPlan(loan.getId());

        for (int i = 1; i < repayments.size(); i++) {
            LocalDate prevDueDate = repayments.get(i - 1).getDueDate();
            LocalDate currDueDate = repayments.get(i).getDueDate();
            assertTrue(currDueDate.isAfter(prevDueDate));
        }
    }

    @Test
    @DisplayName("逾期状态更新测试")
    void testOverdueStatusUpdate() {
        MerchantLoan loan = merchantLoanService.disburse(testApplication.getId());
        assertEquals("active", loan.getStatus());

        merchantLoanService.checkAndUpdateOverdueStatus();

        MerchantLoan updatedLoan = merchantLoanMapper.selectById(loan.getId());
        assertNotNull(updatedLoan);
    }

    @Test
    @DisplayName("信用评估有效期验证")
    void testCreditAssessmentValidity() {
        CreditAssessment assessment = creditAssessmentService.assessMerchantCredit(1);
        assertNotNull(assessment.getValidUntil());
        assertTrue(assessment.getValidUntil().isAfter(LocalDate.now()));

        boolean isValid = creditAssessmentService.isAssessmentValid(assessment);
        assertTrue(isValid);
    }

    @Test
    @DisplayName("信用等级评定测试")
    void testCreditLevelDetermination() {
        CreditAssessment assessment = creditAssessmentService.assessMerchantCredit(1);
        String creditLevel = assessment.getCreditLevel();
        String riskLevel = assessment.getRiskLevel();

        assertTrue(List.of("AAA", "AA", "A", "BBB", "BB", "B", "CCC", "CC", "C", "D").contains(creditLevel));
        assertTrue(List.of("low", "medium", "high", "very_high").contains(riskLevel));
    }

    @Test
    @DisplayName("贷款发放失败验证 - 申请未批准")
    void testDisbursementFailure_UnapprovedApplication() {
        MerchantLoanApplication pendingApplication = new MerchantLoanApplication();
        pendingApplication.setMerchantId(1);
        pendingApplication.setProductId(testProduct.getId());
        pendingApplication.setAppliedAmount(new BigDecimal("10000.00"));
        pendingApplication.setAppliedPeriod(6);
        pendingApplication.setStatus("pending");
        merchantLoanApplicationMapper.insert(pendingApplication);

        assertThrows(RuntimeException.class, () -> 
                merchantLoanService.disburse(pendingApplication.getId()));
    }

    @Test
    @DisplayName("贷款发放失败验证 - 已发放")
    void testDisbursementFailure_AlreadyDisbursed() {
        merchantLoanService.disburse(testApplication.getId());

        assertThrows(RuntimeException.class, () -> 
                merchantLoanService.disburse(testApplication.getId()));
    }

    @Test
    @DisplayName("还款失败验证 - 贷款状态不允许")
    void testRepaymentFailure_InvalidLoanStatus() {
        MerchantLoan loan = merchantLoanService.disburse(testApplication.getId());
        merchantLoanService.updateStatus(loan.getId(), "completed");

        List<MerchantLoanRepayment> repayments = merchantLoanService.getRepaymentPlan(loan.getId());
        assertThrows(RuntimeException.class, () -> 
                merchantLoanService.repay(loan.getId(), repayments.get(0).getRepaymentAmount(), 1));
    }

    @Test
    @DisplayName("还款失败验证 - 金额不足")
    void testRepaymentFailure_InsufficientAmount() {
        MerchantLoan loan = merchantLoanService.disburse(testApplication.getId());
        List<MerchantLoanRepayment> repayments = merchantLoanService.getRepaymentPlan(loan.getId());

        BigDecimal insufficientAmount = repayments.get(0).getRepaymentAmount()
                .subtract(new BigDecimal("1000.00"));

        assertThrows(RuntimeException.class, () -> 
                merchantLoanService.repay(loan.getId(), insufficientAmount, 1));
    }

    @Test
    @DisplayName("贷款搜索功能测试")
    void testLoanSearchFunctionality() {
        merchantLoanService.disburse(testApplication.getId());

        Page<MerchantLoan> searchResult = merchantLoanService.searchLoans(
                1, "active", null, PageRequest.of(0, 10));
        assertTrue(searchResult.getTotalElements() >= 1);

        MerchantLoan loan = merchantLoanService.findById(((List<MerchantLoan>) searchResult.getContent()).get(0).getId());
        Page<MerchantLoan> loanNoSearch = merchantLoanService.searchLoans(
                null, null, loan.getLoanNo(), PageRequest.of(0, 10));
        assertTrue(loanNoSearch.getTotalElements() >= 1);
    }

    @Test
    @DisplayName("即将到期贷款查询测试")
    void testUpcomingDueLoansQuery() {
        merchantLoanService.disburse(testApplication.getId());

        List<MerchantLoan> upcomingLoans = merchantLoanService.getUpcomingDueLoans(30);
        assertNotNull(upcomingLoans);
    }

    @Test
    @DisplayName("逾期贷款查询测试")
    void testOverdueLoansQuery() {
        merchantLoanService.disburse(testApplication.getId());

        List<MerchantLoan> overdueLoans = merchantLoanService.getOverdueLoans();
        assertNotNull(overdueLoans);
    }
}
