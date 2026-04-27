package com.petshop.finance.integration;

import com.petshop.finance.entity.InstallmentOrder;
import com.petshop.finance.entity.InstallmentPlan;
import com.petshop.finance.entity.InstallmentRepayment;
import com.petshop.finance.mapper.InstallmentOrderMapper;
import com.petshop.finance.mapper.InstallmentPlanMapper;
import com.petshop.finance.mapper.InstallmentRepaymentMapper;
import com.petshop.finance.service.InstallmentOrderService;
import com.petshop.finance.service.InstallmentPlanService;
import com.petshop.finance.service.InstallmentRepaymentService;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;

import static org.junit.jupiter.api.Assertions.*;

@SpringBootTest
@ActiveProfiles("test")
@Transactional
@DisplayName("分期支付全流程集成测试")
class InstallmentFlowTest {

    @Autowired
    private InstallmentPlanService installmentPlanService;

    @Autowired
    private InstallmentOrderService installmentOrderService;

    @Autowired
    private InstallmentRepaymentService installmentRepaymentService;

    @Autowired
    private InstallmentPlanMapper installmentPlanMapper;

    @Autowired
    private InstallmentOrderMapper installmentOrderMapper;

    @Autowired
    private InstallmentRepaymentMapper installmentRepaymentMapper;

    private InstallmentPlan testPlan;

    @BeforeEach
    void setUp() {
        testPlan = createAndSaveTestPlan();
    }

    private InstallmentPlan createAndSaveTestPlan() {
        InstallmentPlan plan = new InstallmentPlan();
        plan.setName("花呗分期-测试版");
        plan.setProvider("huabei");
        plan.setMinAmount(new BigDecimal("100.00"));
        plan.setMaxAmount(new BigDecimal("50000.00"));
        plan.setPeriods("[3,6,12]");
        plan.setInterestRates("{\"3\":0.05,\"6\":0.08,\"12\":0.12}");
        plan.setStatus("active");
        installmentPlanMapper.insert(plan);
        return plan;
    }

    @Test
    @DisplayName("完整分期流程：创建方案 -> 创建订单 -> 生成还款计划 -> 还款 -> 完成")
    void testCompleteInstallmentFlow() {
        InstallmentPlan plan = installmentPlanService.findById(testPlan.getId());
        assertNotNull(plan);
        assertEquals("active", plan.getStatus());

        InstallmentPlanService.InstallmentCalculation calculation = 
                installmentPlanService.calculate(plan.getId(), new BigDecimal("12000.00"), 12);
        assertNotNull(calculation);
        assertEquals(new BigDecimal("12000.00").subtract(calculation.getDownPayment()), 
                calculation.getLoanAmount());

        InstallmentOrder order = installmentOrderService.createOrder(
                1, 1, null, plan.getId(), new BigDecimal("12000.00"), 
                new BigDecimal("2000.00"), 12);
        assertNotNull(order);
        assertNotNull(order.getId());
        assertNotNull(order.getOrderNo());
        assertEquals("pending", order.getStatus());
        assertEquals(12, order.getPeriods());

        List<InstallmentRepayment> repayments = installmentOrderService.getRepaymentPlan(order.getId());
        assertNotNull(repayments);
        assertEquals(12, repayments.size());

        for (int i = 0; i < repayments.size(); i++) {
            assertEquals(i + 1, repayments.get(i).getRepaymentNo());
            assertEquals("pending", repayments.get(i).getStatus());
        }

        InstallmentOrder activeOrder = installmentOrderService.updateStatus(order.getId(), "active");
        assertEquals("active", activeOrder.getStatus());

        InstallmentRepayment firstRepayment = installmentOrderService.repay(
                order.getId(), 1, repayments.get(0).getRepaymentAmount());
        assertNotNull(firstRepayment);
        assertEquals("paid", firstRepayment.getStatus());
        assertNotNull(firstRepayment.getPaidAmount());

        InstallmentOrderService.InstallmentOrderDetail detail = 
                installmentOrderService.getOrderDetail(order.getId());
        assertNotNull(detail);
        assertEquals(1, detail.getPaidPeriods());
        assertEquals(11, detail.getRemainingPeriods());
        assertTrue(detail.getPaidAmount().compareTo(BigDecimal.ZERO) > 0);
    }

    @Test
    @DisplayName("分期方案管理流程：创建 -> 查询 -> 计算分期")
    void testInstallmentPlanManagementFlow() {
        InstallmentPlan newPlan = new InstallmentPlan();
        newPlan.setName("信用卡分期-测试版");
        newPlan.setProvider("credit_card");
        newPlan.setMinAmount(new BigDecimal("500.00"));
        newPlan.setMaxAmount(new BigDecimal("100000.00"));
        newPlan.setPeriods("[3,6,12,24]");
        newPlan.setInterestRates("{\"3\":0.03,\"6\":0.06,\"12\":0.10,\"24\":0.18}");

        InstallmentPlan created = installmentPlanService.create(newPlan);
        assertNotNull(created);
        assertNotNull(created.getId());
        assertEquals("active", created.getStatus());

        InstallmentPlan found = installmentPlanService.findById(created.getId());
        assertNotNull(found);
        assertEquals("信用卡分期-测试版", found.getName());

        InstallmentPlanService.InstallmentCalculation calculation = 
                installmentPlanService.calculate(created.getId(), new BigDecimal("24000.00"), 24);
        assertNotNull(calculation);
        assertEquals(new BigDecimal("24000.00").subtract(calculation.getDownPayment()), 
                calculation.getLoanAmount());
        assertTrue(calculation.getTotalInterest().compareTo(BigDecimal.ZERO) > 0);
    }

    @Test
    @DisplayName("分期计算验证：不同期数的利息计算")
    void testInstallmentCalculation() {
        InstallmentPlanService.InstallmentCalculation calc3 = 
                installmentPlanService.calculate(testPlan.getId(), new BigDecimal("10000.00"), 3);
        InstallmentPlanService.InstallmentCalculation calc6 = 
                installmentPlanService.calculate(testPlan.getId(), new BigDecimal("10000.00"), 6);
        InstallmentPlanService.InstallmentCalculation calc12 = 
                installmentPlanService.calculate(testPlan.getId(), new BigDecimal("10000.00"), 12);

        assertTrue(calc3.getTotalInterest().compareTo(calc6.getTotalInterest()) < 0);
        assertTrue(calc6.getTotalInterest().compareTo(calc12.getTotalInterest()) < 0);

        assertTrue(calc3.getMonthlyPayment().compareTo(calc6.getMonthlyPayment()) > 0);
        assertTrue(calc6.getMonthlyPayment().compareTo(calc12.getMonthlyPayment()) > 0);
    }

    @Test
    @DisplayName("还款计划生成验证：金额分配正确")
    void testRepaymentPlanGeneration() {
        InstallmentOrder order = installmentOrderService.createOrder(
                1, 1, null, testPlan.getId(), new BigDecimal("12000.00"), 
                new BigDecimal("2000.00"), 12);

        List<InstallmentRepayment> repayments = installmentOrderService.getRepaymentPlan(order.getId());

        BigDecimal totalRepayment = repayments.stream()
                .map(InstallmentRepayment::getRepaymentAmount)
                .reduce(BigDecimal.ZERO, BigDecimal::add);

        assertTrue(totalRepayment.compareTo(order.getTotalRepayment()) >= 0);

        BigDecimal totalPrincipal = repayments.stream()
                .map(InstallmentRepayment::getPrincipal)
                .reduce(BigDecimal.ZERO, BigDecimal::add);

        assertEquals(0, totalPrincipal.compareTo(order.getLoanAmount()));

        BigDecimal totalInterest = repayments.stream()
                .map(InstallmentRepayment::getInterest)
                .reduce(BigDecimal.ZERO, BigDecimal::add);

        assertTrue(totalInterest.compareTo(order.getTotalInterest()) >= 0);
    }

    @Test
    @DisplayName("部分还款流程：创建订单 -> 部分还款 -> 查询进度")
    void testPartialRepaymentFlow() {
        InstallmentOrder order = installmentOrderService.createOrder(
                1, 1, null, testPlan.getId(), new BigDecimal("12000.00"), 
                new BigDecimal("2000.00"), 12);
        installmentOrderService.updateStatus(order.getId(), "active");

        List<InstallmentRepayment> repayments = installmentOrderService.getRepaymentPlan(order.getId());

        installmentOrderService.repay(order.getId(), 1, repayments.get(0).getRepaymentAmount());
        installmentOrderService.repay(order.getId(), 2, repayments.get(1).getRepaymentAmount());
        installmentOrderService.repay(order.getId(), 3, repayments.get(2).getRepaymentAmount());

        InstallmentOrderService.InstallmentOrderDetail detail = 
                installmentOrderService.getOrderDetail(order.getId());
        assertEquals(3, detail.getPaidPeriods());
        assertEquals(9, detail.getRemainingPeriods());

        BigDecimal expectedPaid = repayments.stream()
                .limit(3)
                .map(InstallmentRepayment::getRepaymentAmount)
                .reduce(BigDecimal.ZERO, BigDecimal::add);
        assertEquals(0, detail.getPaidAmount().compareTo(expectedPaid));
    }

    @Test
    @DisplayName("订单取消流程：创建 -> 取消")
    void testOrderCancellationFlow() {
        InstallmentOrder order = installmentOrderService.createOrder(
                1, 1, null, testPlan.getId(), new BigDecimal("12000.00"), 
                new BigDecimal("2000.00"), 12);
        assertEquals("pending", order.getStatus());

        InstallmentOrder cancelledOrder = installmentOrderService.cancelOrder(order.getId());
        assertEquals("cancelled", cancelledOrder.getStatus());
    }

    @Test
    @DisplayName("订单状态流转验证：pending -> active -> completed")
    void testOrderStatusTransition() {
        InstallmentOrder order = installmentOrderService.createOrder(
                1, 1, null, testPlan.getId(), new BigDecimal("3000.00"), 
                new BigDecimal("1000.00"), 3);
        assertEquals("pending", order.getStatus());

        InstallmentOrder activeOrder = installmentOrderService.updateStatus(order.getId(), "active");
        assertEquals("active", activeOrder.getStatus());

        List<InstallmentRepayment> repayments = installmentOrderService.getRepaymentPlan(order.getId());
        for (InstallmentRepayment repayment : repayments) {
            installmentOrderService.repay(order.getId(), repayment.getRepaymentNo(), 
                    repayment.getRepaymentAmount());
        }

        InstallmentOrder completedOrder = installmentOrderService.findById(order.getId());
        assertEquals("completed", completedOrder.getStatus());
    }

    @Test
    @DisplayName("订单查询功能测试")
    void testOrderQueryFunctionality() {
        InstallmentOrder order1 = installmentOrderService.createOrder(
                1, 1, null, testPlan.getId(), new BigDecimal("12000.00"), 
                new BigDecimal("2000.00"), 12);

        InstallmentOrder order2 = installmentOrderService.createOrder(
                1, 2, null, testPlan.getId(), new BigDecimal("6000.00"), 
                new BigDecimal("1000.00"), 6);

        List<InstallmentOrder> userOrders = installmentOrderService.findByUserId(1);
        assertTrue(userOrders.size() >= 2);

        InstallmentOrder foundByOrderNo = installmentOrderService.findByOrderNo(order1.getOrderNo());
        assertNotNull(foundByOrderNo);
        assertEquals(order1.getId(), foundByOrderNo.getId());

        int orderCount = installmentOrderService.countByUserId(1);
        assertTrue(orderCount >= 2);
    }

    @Test
    @DisplayName("还款日期验证：还款日期按月递增")
    void testRepaymentDueDates() {
        InstallmentOrder order = installmentOrderService.createOrder(
                1, 1, null, testPlan.getId(), new BigDecimal("12000.00"), 
                new BigDecimal("2000.00"), 12);

        List<InstallmentRepayment> repayments = installmentOrderService.getRepaymentPlan(order.getId());

        for (int i = 1; i < repayments.size(); i++) {
            LocalDate prevDueDate = repayments.get(i - 1).getDueDate();
            LocalDate currDueDate = repayments.get(i).getDueDate();
            assertTrue(currDueDate.isAfter(prevDueDate));
        }
    }

    @Test
    @DisplayName("首付计算验证")
    void testDownPaymentCalculation() {
        InstallmentPlanService.InstallmentCalculation calculation = 
                installmentPlanService.calculate(testPlan.getId(), new BigDecimal("10000.00"), 12);

        assertTrue(calculation.getDownPayment().compareTo(BigDecimal.ZERO) >= 0);
        assertTrue(calculation.getLoanAmount().compareTo(BigDecimal.ZERO) > 0);

        assertEquals(0, calculation.getDownPayment().add(calculation.getLoanAmount())
                .compareTo(new BigDecimal("10000.00")));
    }

    @Test
    @DisplayName("还款金额不足验证")
    void testInsufficientRepaymentAmount() {
        InstallmentOrder order = installmentOrderService.createOrder(
                1, 1, null, testPlan.getId(), new BigDecimal("12000.00"), 
                new BigDecimal("2000.00"), 12);
        installmentOrderService.updateStatus(order.getId(), "active");

        List<InstallmentRepayment> repayments = installmentOrderService.getRepaymentPlan(order.getId());
        BigDecimal insufficientAmount = repayments.get(0).getRepaymentAmount()
                .subtract(new BigDecimal("100.00"));

        assertThrows(RuntimeException.class, () -> 
                installmentOrderService.repay(order.getId(), 1, insufficientAmount));
    }

    @Test
    @DisplayName("已取消订单不能还款验证")
    void testCancelledOrderCannotRepay() {
        InstallmentOrder order = installmentOrderService.createOrder(
                1, 1, null, testPlan.getId(), new BigDecimal("12000.00"), 
                new BigDecimal("2000.00"), 12);
        installmentOrderService.cancelOrder(order.getId());

        List<InstallmentRepayment> repayments = installmentOrderService.getRepaymentPlan(order.getId());
        assertThrows(RuntimeException.class, () -> 
                installmentOrderService.repay(order.getId(), 1, repayments.get(0).getRepaymentAmount()));
    }

    @Test
    @DisplayName("分期金额范围验证")
    void testAmountRangeValidation() {
        assertThrows(RuntimeException.class, () -> 
                installmentPlanService.calculate(testPlan.getId(), new BigDecimal("50.00"), 12));

        assertThrows(RuntimeException.class, () -> 
                installmentPlanService.calculate(testPlan.getId(), new BigDecimal("100000.00"), 12));
    }

    @Test
    @DisplayName("期数验证")
    void testPeriodValidation() {
        assertThrows(RuntimeException.class, () -> 
                installmentPlanService.calculate(testPlan.getId(), new BigDecimal("10000.00"), 5));

        InstallmentPlanService.InstallmentCalculation validCalc = 
                installmentPlanService.calculate(testPlan.getId(), new BigDecimal("10000.00"), 6);
        assertNotNull(validCalc);
    }
}
