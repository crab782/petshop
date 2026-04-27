package com.petshop.finance.service;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.petshop.finance.entity.MerchantLoan;
import com.petshop.finance.entity.MerchantLoanApplication;
import com.petshop.finance.entity.MerchantLoanRepayment;
import com.petshop.finance.mapper.MerchantLoanApplicationMapper;
import com.petshop.finance.mapper.MerchantLoanMapper;
import com.petshop.finance.mapper.MerchantLoanRepaymentMapper;
import com.petshop.finance.service.impl.MerchantLoanServiceImpl;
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
import java.util.Map;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
@DisplayName("商户贷款服务测试")
class MerchantLoanServiceTest {

    @Mock
    private MerchantLoanMapper merchantLoanMapper;

    @Mock
    private MerchantLoanApplicationMapper merchantLoanApplicationMapper;

    @Mock
    private MerchantLoanRepaymentMapper merchantLoanRepaymentMapper;

    @InjectMocks
    private MerchantLoanServiceImpl merchantLoanService;

    private MerchantLoan testLoan;
    private MerchantLoanApplication testApplication;
    private MerchantLoanRepayment testRepayment;

    @BeforeEach
    void setUp() {
        testApplication = createTestApplication();
        testLoan = createTestLoan();
        testRepayment = createTestRepayment();
    }

    private MerchantLoanApplication createTestApplication() {
        MerchantLoanApplication application = new MerchantLoanApplication();
        application.setId(1);
        application.setMerchantId(1);
        application.setProductId(1);
        application.setAppliedAmount(new BigDecimal("50000.00"));
        application.setAppliedPeriod(12);
        application.setApprovedAmount(new BigDecimal("50000.00"));
        application.setApprovedPeriod(12);
        application.setInterestRate(new BigDecimal("0.008"));
        application.setStatus("approved");
        application.setCreatedAt(LocalDateTime.now());
        return application;
    }

    private MerchantLoan createTestLoan() {
        MerchantLoan loan = new MerchantLoan();
        loan.setId(1);
        loan.setLoanNo("ML20260426000001");
        loan.setApplicationId(1);
        loan.setMerchantId(1);
        loan.setLoanAmount(new BigDecimal("50000.00"));
        loan.setPeriod(12);
        loan.setInterestRate(new BigDecimal("0.008"));
        loan.setTotalRepayment(new BigDecimal("54800.00"));
        loan.setMonthlyPayment(new BigDecimal("4566.67"));
        loan.setFirstPaymentDate(LocalDate.now().plusMonths(1));
        loan.setStatus("active");
        loan.setDisbursedAt(LocalDateTime.now());
        loan.setCreatedAt(LocalDateTime.now());
        loan.setUpdatedAt(LocalDateTime.now());
        return loan;
    }

    private MerchantLoanRepayment createTestRepayment() {
        MerchantLoanRepayment repayment = new MerchantLoanRepayment();
        repayment.setId(1);
        repayment.setLoanId(1);
        repayment.setRepaymentNo(1);
        repayment.setRepaymentAmount(new BigDecimal("4566.67"));
        repayment.setPrincipal(new BigDecimal("4166.67"));
        repayment.setInterest(new BigDecimal("400.00"));
        repayment.setDueDate(LocalDate.now().plusMonths(1));
        repayment.setPaidAmount(BigDecimal.ZERO);
        repayment.setStatus("pending");
        repayment.setOverdueDays(0);
        repayment.setOverdueFee(BigDecimal.ZERO);
        return repayment;
    }

    @Test
    @DisplayName("根据ID查询贷款 - 成功")
    void testFindById_Success() {
        when(merchantLoanMapper.selectById(1)).thenReturn(testLoan);

        MerchantLoan result = merchantLoanService.findById(1);

        assertNotNull(result);
        assertEquals(1, result.getId());
        assertEquals("ML20260426000001", result.getLoanNo());
    }

    @Test
    @DisplayName("根据贷款编号查询贷款")
    void testFindByLoanNo() {
        when(merchantLoanMapper.selectByLoanNo("ML20260426000001")).thenReturn(testLoan);

        MerchantLoan result = merchantLoanService.findByLoanNo("ML20260426000001");

        assertNotNull(result);
        assertEquals("ML20260426000001", result.getLoanNo());
    }

    @Test
    @DisplayName("根据商户ID查询贷款列表")
    void testFindByMerchantId() {
        List<MerchantLoan> loans = Arrays.asList(testLoan);
        when(merchantLoanMapper.selectByMerchantId(1)).thenReturn(loans);

        List<MerchantLoan> result = merchantLoanService.findByMerchantId(1);

        assertNotNull(result);
        assertEquals(1, result.size());
    }

    @Test
    @DisplayName("分页查询商户的贷款")
    void testFindByMerchantId_Pageable() {
        Page<MerchantLoan> mybatisPage = new Page<>(1, 10);
        mybatisPage.setRecords(Arrays.asList(testLoan));
        mybatisPage.setTotal(1);

        when(merchantLoanMapper.selectPage(any(Page.class), any(LambdaQueryWrapper.class)))
                .thenReturn(mybatisPage);

        Pageable pageable = PageRequest.of(0, 10);
        org.springframework.data.domain.Page<MerchantLoan> result = 
                merchantLoanService.findByMerchantId(1, pageable);

        assertNotNull(result);
        assertEquals(1, result.getTotalElements());
    }

    @Test
    @DisplayName("发放贷款 - 成功")
    void testDisburse_Success() {
        when(merchantLoanApplicationMapper.selectById(1)).thenReturn(testApplication);
        when(merchantLoanMapper.selectByApplicationId(1)).thenReturn(null);
        when(merchantLoanMapper.insert(any(MerchantLoan.class))).thenAnswer(invocation -> {
            MerchantLoan l = invocation.getArgument(0);
            l.setId(1);
            return 1;
        });
        when(merchantLoanApplicationMapper.updateById(any(MerchantLoanApplication.class))).thenReturn(1);
        when(merchantLoanMapper.selectById(anyInt())).thenReturn(testLoan);
        when(merchantLoanRepaymentMapper.delete(any(LambdaQueryWrapper.class))).thenReturn(0);
        when(merchantLoanRepaymentMapper.insert(any(MerchantLoanRepayment.class))).thenReturn(1);

        MerchantLoan result = merchantLoanService.disburse(1);

        assertNotNull(result);
        assertEquals("active", result.getStatus());
        assertNotNull(result.getLoanNo());
        verify(merchantLoanMapper, times(1)).insert(any(MerchantLoan.class));
    }

    @Test
    @DisplayName("发放贷款 - 申请不存在")
    void testDisburse_ApplicationNotFound() {
        when(merchantLoanApplicationMapper.selectById(1)).thenReturn(null);

        assertThrows(RuntimeException.class, () -> merchantLoanService.disburse(1));
    }

    @Test
    @DisplayName("发放贷款 - 申请未通过审核")
    void testDisburse_ApplicationNotApproved() {
        testApplication.setStatus("pending");
        when(merchantLoanApplicationMapper.selectById(1)).thenReturn(testApplication);

        assertThrows(RuntimeException.class, () -> merchantLoanService.disburse(1));
    }

    @Test
    @DisplayName("发放贷款 - 已发放过贷款")
    void testDisburse_AlreadyDisbursed() {
        when(merchantLoanApplicationMapper.selectById(1)).thenReturn(testApplication);
        when(merchantLoanMapper.selectByApplicationId(1)).thenReturn(testLoan);

        assertThrows(RuntimeException.class, () -> merchantLoanService.disburse(1));
    }

    @Test
    @DisplayName("生成还款计划")
    void testGenerateRepaymentPlan() {
        when(merchantLoanMapper.selectById(1)).thenReturn(testLoan);
        when(merchantLoanRepaymentMapper.delete(any(LambdaQueryWrapper.class))).thenReturn(0);
        when(merchantLoanRepaymentMapper.insert(any(MerchantLoanRepayment.class))).thenReturn(1);

        List<MerchantLoanRepayment> result = merchantLoanService.generateRepaymentPlan(1);

        assertNotNull(result);
        assertEquals(12, result.size());
    }

    @Test
    @DisplayName("获取贷款详情")
    void testGetLoanDetail() {
        List<MerchantLoanRepayment> repayments = Arrays.asList(testRepayment);
        List<MerchantLoanRepayment> paidRepayments = Arrays.asList();

        when(merchantLoanMapper.selectById(1)).thenReturn(testLoan);
        when(merchantLoanRepaymentMapper.selectList(any(LambdaQueryWrapper.class))).thenReturn(repayments);
        when(merchantLoanRepaymentMapper.selectByLoanIdAndStatus(1, "paid")).thenReturn(paidRepayments);

        Map<String, Object> result = merchantLoanService.getLoanDetail(1);

        assertNotNull(result);
        assertEquals(testLoan, result.get("loan"));
        assertNotNull(result.get("repaymentPlan"));
        assertEquals(BigDecimal.ZERO, result.get("totalPaid"));
    }

    @Test
    @DisplayName("获取贷款详情 - 贷款不存在")
    void testGetLoanDetail_LoanNotFound() {
        when(merchantLoanMapper.selectById(999)).thenReturn(null);

        assertThrows(RuntimeException.class, () -> merchantLoanService.getLoanDetail(999));
    }

    @Test
    @DisplayName("还款操作 - 成功")
    void testRepay_Success() {
        when(merchantLoanMapper.selectById(1)).thenReturn(testLoan);
        when(merchantLoanRepaymentMapper.selectByLoanIdAndRepaymentNo(1, 1)).thenReturn(testRepayment);
        when(merchantLoanRepaymentMapper.updateById(any(MerchantLoanRepayment.class))).thenReturn(1);
        when(merchantLoanRepaymentMapper.countByLoanIdAndStatus(1, "paid")).thenReturn(1L);

        MerchantLoanRepayment result = merchantLoanService.repay(1, new BigDecimal("4566.67"), 1);

        assertNotNull(result);
        assertEquals("paid", result.getStatus());
    }

    @Test
    @DisplayName("还款操作 - 贷款不存在")
    void testRepay_LoanNotFound() {
        when(merchantLoanMapper.selectById(999)).thenReturn(null);

        assertThrows(RuntimeException.class, () -> 
                merchantLoanService.repay(999, new BigDecimal("4566.67"), 1));
    }

    @Test
    @DisplayName("还款操作 - 贷款状态不允许")
    void testRepay_InvalidLoanStatus() {
        testLoan.setStatus("completed");
        when(merchantLoanMapper.selectById(1)).thenReturn(testLoan);

        assertThrows(RuntimeException.class, () -> 
                merchantLoanService.repay(1, new BigDecimal("4566.67"), 1));
    }

    @Test
    @DisplayName("还款操作 - 还款计划不存在")
    void testRepay_RepaymentNotFound() {
        when(merchantLoanMapper.selectById(1)).thenReturn(testLoan);
        when(merchantLoanRepaymentMapper.selectByLoanIdAndRepaymentNo(1, 1)).thenReturn(null);

        assertThrows(RuntimeException.class, () -> 
                merchantLoanService.repay(1, new BigDecimal("4566.67"), 1));
    }

    @Test
    @DisplayName("还款操作 - 已还款")
    void testRepay_AlreadyPaid() {
        testRepayment.setStatus("paid");
        when(merchantLoanMapper.selectById(1)).thenReturn(testLoan);
        when(merchantLoanRepaymentMapper.selectByLoanIdAndRepaymentNo(1, 1)).thenReturn(testRepayment);

        assertThrows(RuntimeException.class, () -> 
                merchantLoanService.repay(1, new BigDecimal("4566.67"), 1));
    }

    @Test
    @DisplayName("还款操作 - 金额不足")
    void testRepay_InsufficientAmount() {
        when(merchantLoanMapper.selectById(1)).thenReturn(testLoan);
        when(merchantLoanRepaymentMapper.selectByLoanIdAndRepaymentNo(1, 1)).thenReturn(testRepayment);

        assertThrows(RuntimeException.class, () -> 
                merchantLoanService.repay(1, new BigDecimal("3000.00"), 1));
    }

    @Test
    @DisplayName("提前还款 - 成功")
    void testPrepay_Success() {
        List<MerchantLoanRepayment> pendingRepayments = Arrays.asList(testRepayment);

        when(merchantLoanMapper.selectById(1)).thenReturn(testLoan);
        when(merchantLoanRepaymentMapper.selectList(any(LambdaQueryWrapper.class))).thenReturn(pendingRepayments);
        when(merchantLoanRepaymentMapper.updateById(any(MerchantLoanRepayment.class))).thenReturn(1);
        when(merchantLoanMapper.updateById(any(MerchantLoan.class))).thenReturn(1);

        MerchantLoanRepayment result = merchantLoanService.prepay(1, new BigDecimal("54800.00"));

        assertNotNull(result);
        verify(merchantLoanMapper, times(1)).updateById(argThat(loan -> 
                "completed".equals(loan.getStatus())));
    }

    @Test
    @DisplayName("提前还款 - 金额不足")
    void testPrepay_InsufficientAmount() {
        List<MerchantLoanRepayment> pendingRepayments = Arrays.asList(testRepayment);

        when(merchantLoanMapper.selectById(1)).thenReturn(testLoan);
        when(merchantLoanRepaymentMapper.selectList(any(LambdaQueryWrapper.class))).thenReturn(pendingRepayments);

        assertThrows(RuntimeException.class, () -> 
                merchantLoanService.prepay(1, new BigDecimal("1000.00")));
    }

    @Test
    @DisplayName("更新贷款状态")
    void testUpdateStatus() {
        when(merchantLoanMapper.selectById(1)).thenReturn(testLoan);
        when(merchantLoanMapper.updateById(any(MerchantLoan.class))).thenReturn(1);

        MerchantLoan result = merchantLoanService.updateStatus(1, "completed");

        assertNotNull(result);
        assertEquals("completed", result.getStatus());
    }

    @Test
    @DisplayName("获取商户贷款统计")
    void testGetMerchantLoanStats() {
        when(merchantLoanMapper.countByMerchantIdAndStatus(1, null)).thenReturn(5);
        when(merchantLoanMapper.countByMerchantIdAndStatus(1, "active")).thenReturn(2);
        when(merchantLoanMapper.countByMerchantIdAndStatus(1, "completed")).thenReturn(2);
        when(merchantLoanMapper.countByMerchantIdAndStatus(1, "overdue")).thenReturn(1);
        when(merchantLoanMapper.sumLoanAmountByMerchantId(1)).thenReturn(new BigDecimal("250000.00"));
        when(merchantLoanMapper.sumRemainingAmountByMerchantId(1)).thenReturn(new BigDecimal("100000.00"));

        Map<String, Object> result = merchantLoanService.getMerchantLoanStats(1);

        assertNotNull(result);
        assertEquals(5, result.get("totalLoans"));
        assertEquals(2, result.get("activeLoans"));
        assertEquals(2, result.get("completedLoans"));
        assertEquals(1, result.get("overdueLoans"));
        assertEquals(new BigDecimal("250000.00"), result.get("totalLoanAmount"));
        assertEquals(new BigDecimal("100000.00"), result.get("remainingAmount"));
    }

    @Test
    @DisplayName("获取即将到期的贷款")
    void testGetUpcomingDueLoans() {
        List<MerchantLoan> loans = Arrays.asList(testLoan);
        when(merchantLoanMapper.selectUpcomingDueLoans(30)).thenReturn(loans);

        List<MerchantLoan> result = merchantLoanService.getUpcomingDueLoans(30);

        assertNotNull(result);
        assertEquals(1, result.size());
    }

    @Test
    @DisplayName("获取逾期贷款")
    void testGetOverdueLoans() {
        testLoan.setStatus("overdue");
        List<MerchantLoan> loans = Arrays.asList(testLoan);
        when(merchantLoanMapper.selectOverdueLoans()).thenReturn(loans);

        List<MerchantLoan> result = merchantLoanService.getOverdueLoans();

        assertNotNull(result);
        assertEquals(1, result.size());
    }

    @Test
    @DisplayName("计算提前还款金额")
    void testCalculatePrepaymentAmount() {
        List<MerchantLoanRepayment> pendingRepayments = Arrays.asList(testRepayment);

        when(merchantLoanMapper.selectById(1)).thenReturn(testLoan);
        when(merchantLoanRepaymentMapper.selectList(any(LambdaQueryWrapper.class))).thenReturn(pendingRepayments);

        BigDecimal result = merchantLoanService.calculatePrepaymentAmount(1);

        assertNotNull(result);
        assertTrue(result.compareTo(BigDecimal.ZERO) > 0);
    }

    @Test
    @DisplayName("检查并更新逾期状态")
    void testCheckAndUpdateOverdueStatus() {
        testRepayment.setDueDate(LocalDate.now().minusDays(5));
        List<MerchantLoan> activeLoans = Arrays.asList(testLoan);
        List<MerchantLoanRepayment> repayments = Arrays.asList(testRepayment);

        when(merchantLoanMapper.selectByStatus("active")).thenReturn(activeLoans);
        when(merchantLoanRepaymentMapper.selectList(any(LambdaQueryWrapper.class))).thenReturn(repayments);
        when(merchantLoanRepaymentMapper.updateById(any(MerchantLoanRepayment.class))).thenReturn(1);
        when(merchantLoanMapper.updateById(any(MerchantLoan.class))).thenReturn(1);

        merchantLoanService.checkAndUpdateOverdueStatus();

        verify(merchantLoanRepaymentMapper, times(1)).updateById(argThat(r -> 
                "overdue".equals(r.getStatus()) && r.getOverdueDays() > 0));
    }

    @Test
    @DisplayName("贷款编号生成格式验证")
    void testLoanNumberFormat() {
        when(merchantLoanApplicationMapper.selectById(1)).thenReturn(testApplication);
        when(merchantLoanMapper.selectByApplicationId(1)).thenReturn(null);
        when(merchantLoanMapper.insert(any(MerchantLoan.class))).thenAnswer(invocation -> {
            MerchantLoan l = invocation.getArgument(0);
            l.setId(1);
            return 1;
        });
        when(merchantLoanApplicationMapper.updateById(any(MerchantLoanApplication.class))).thenReturn(1);
        when(merchantLoanMapper.selectById(anyInt())).thenReturn(testLoan);
        when(merchantLoanRepaymentMapper.delete(any(LambdaQueryWrapper.class))).thenReturn(0);
        when(merchantLoanRepaymentMapper.insert(any(MerchantLoanRepayment.class))).thenReturn(1);

        MerchantLoan result = merchantLoanService.disburse(1);

        assertNotNull(result.getLoanNo());
        assertTrue(result.getLoanNo().startsWith("ML"));
        assertTrue(result.getLoanNo().length() >= 15);
    }

    @Test
    @DisplayName("还款后贷款状态更新为已完成")
    void testRepay_UpdatesLoanStatusToCompleted() {
        testLoan.setPeriod(1);
        when(merchantLoanMapper.selectById(1)).thenReturn(testLoan);
        when(merchantLoanRepaymentMapper.selectByLoanIdAndRepaymentNo(1, 1)).thenReturn(testRepayment);
        when(merchantLoanRepaymentMapper.updateById(any(MerchantLoanRepayment.class))).thenReturn(1);
        when(merchantLoanRepaymentMapper.countByLoanIdAndStatus(1, "paid")).thenReturn(1L);
        when(merchantLoanMapper.updateById(any(MerchantLoan.class))).thenReturn(1);

        merchantLoanService.repay(1, new BigDecimal("4566.67"), 1);

        verify(merchantLoanMapper, times(1)).updateById(argThat(loan -> 
                "completed".equals(loan.getStatus())));
    }

    @Test
    @DisplayName("搜索贷款")
    void testSearchLoans() {
        Page<MerchantLoan> mybatisPage = new Page<>(1, 10);
        mybatisPage.setRecords(Arrays.asList(testLoan));
        mybatisPage.setTotal(1);

        when(merchantLoanMapper.selectPage(any(Page.class), any(LambdaQueryWrapper.class)))
                .thenReturn(mybatisPage);

        Pageable pageable = PageRequest.of(0, 10);
        org.springframework.data.domain.Page<MerchantLoan> result = 
                merchantLoanService.searchLoans(1, "active", "ML", pageable);

        assertNotNull(result);
        assertEquals(1, result.getTotalElements());
    }
}
