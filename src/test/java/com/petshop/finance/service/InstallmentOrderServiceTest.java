package com.petshop.finance.service;

import com.petshop.finance.entity.InstallmentOrder;
import com.petshop.finance.entity.InstallmentPlan;
import com.petshop.finance.entity.InstallmentRepayment;
import com.petshop.finance.mapper.InstallmentOrderMapper;
import com.petshop.finance.mapper.InstallmentPlanMapper;
import com.petshop.finance.service.impl.InstallmentOrderServiceImpl;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.Arrays;
import java.util.List;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
@DisplayName("分期订单服务测试")
class InstallmentOrderServiceTest {

    @Mock
    private InstallmentOrderMapper installmentOrderMapper;

    @Mock
    private InstallmentPlanMapper installmentPlanMapper;

    @Mock
    private InstallmentPlanService installmentPlanService;

    @Mock
    private InstallmentRepaymentService installmentRepaymentService;

    @InjectMocks
    private InstallmentOrderServiceImpl installmentOrderService;

    private InstallmentOrder testOrder;
    private InstallmentPlan testPlan;
    private InstallmentRepayment testRepayment;

    @BeforeEach
    void setUp() {
        testPlan = createTestPlan();
        testOrder = createTestOrder();
        testRepayment = createTestRepayment();
    }

    private InstallmentPlan createTestPlan() {
        InstallmentPlan plan = new InstallmentPlan();
        plan.setId(1);
        plan.setName("花呗分期");
        plan.setProvider("huabei");
        plan.setMinAmount(new BigDecimal("100.00"));
        plan.setMaxAmount(new BigDecimal("50000.00"));
        plan.setPeriods("[3,6,12]");
        plan.setInterestRates("{\"3\":0.05,\"6\":0.08,\"12\":0.12}");
        plan.setStatus("active");
        return plan;
    }

    private InstallmentOrder createTestOrder() {
        InstallmentOrder order = new InstallmentOrder();
        order.setId(1);
        order.setOrderNo("INS20260426000001");
        order.setUserId(1);
        order.setProductOrderId(1);
        order.setPlanId(1);
        order.setTotalAmount(new BigDecimal("10000.00"));
        order.setDownPayment(new BigDecimal("2000.00"));
        order.setLoanAmount(new BigDecimal("8000.00"));
        order.setPeriods(12);
        order.setInterestRate(new BigDecimal("0.12"));
        order.setTotalInterest(new BigDecimal("960.00"));
        order.setTotalRepayment(new BigDecimal("8960.00"));
        order.setMonthlyPayment(new BigDecimal("746.67"));
        order.setFirstPaymentDate(LocalDate.now().plusMonths(1));
        order.setStatus("active");
        order.setCreatedAt(LocalDateTime.now());
        order.setUpdatedAt(LocalDateTime.now());
        return order;
    }

    private InstallmentRepayment createTestRepayment() {
        InstallmentRepayment repayment = new InstallmentRepayment();
        repayment.setId(1);
        repayment.setOrderId(1);
        repayment.setRepaymentNo(1);
        repayment.setRepaymentAmount(new BigDecimal("746.67"));
        repayment.setPrincipal(new BigDecimal("666.67"));
        repayment.setInterest(new BigDecimal("80.00"));
        repayment.setDueDate(LocalDate.now().plusMonths(1));
        repayment.setPaidAmount(BigDecimal.ZERO);
        repayment.setStatus("pending");
        repayment.setOverdueDays(0);
        repayment.setOverdueFee(BigDecimal.ZERO);
        return repayment;
    }

    private InstallmentPlanService.InstallmentCalculation createTestCalculation() {
        InstallmentPlanService.InstallmentCalculation calculation = 
                new InstallmentPlanService.InstallmentCalculation();
        calculation.setLoanAmount(new BigDecimal("8000.00"));
        calculation.setDownPayment(new BigDecimal("2000.00"));
        calculation.setInterestRate(new BigDecimal("0.12"));
        calculation.setTotalInterest(new BigDecimal("960.00"));
        calculation.setTotalRepayment(new BigDecimal("8960.00"));
        calculation.setMonthlyPayment(new BigDecimal("746.67"));
        return calculation;
    }

    @Test
    @DisplayName("根据ID查询分期订单 - 成功")
    void testFindById_Success() {
        when(installmentOrderMapper.selectById(1)).thenReturn(testOrder);

        InstallmentOrder result = installmentOrderService.findById(1);

        assertNotNull(result);
        assertEquals(1, result.getId());
        assertEquals("INS20260426000001", result.getOrderNo());
    }

    @Test
    @DisplayName("根据订单号查询分期订单")
    void testFindByOrderNo() {
        when(installmentOrderMapper.selectByOrderNo("INS20260426000001")).thenReturn(testOrder);

        InstallmentOrder result = installmentOrderService.findByOrderNo("INS20260426000001");

        assertNotNull(result);
        assertEquals("INS20260426000001", result.getOrderNo());
    }

    @Test
    @DisplayName("根据用户ID查询分期订单列表")
    void testFindByUserId() {
        List<InstallmentOrder> orders = Arrays.asList(testOrder);
        when(installmentOrderMapper.selectByUserId(1)).thenReturn(orders);

        List<InstallmentOrder> result = installmentOrderService.findByUserId(1);

        assertNotNull(result);
        assertEquals(1, result.size());
    }

    @Test
    @DisplayName("根据用户ID和状态查询分期订单列表")
    void testFindByUserIdAndStatus() {
        List<InstallmentOrder> orders = Arrays.asList(testOrder);
        when(installmentOrderMapper.selectByUserIdAndStatus(1, "active")).thenReturn(orders);

        List<InstallmentOrder> result = installmentOrderService.findByUserIdAndStatus(1, "active");

        assertNotNull(result);
        assertEquals(1, result.size());
    }

    @Test
    @DisplayName("根据商品订单ID查询分期订单")
    void testFindByProductOrderId() {
        when(installmentOrderMapper.selectByProductOrderId(1)).thenReturn(testOrder);

        InstallmentOrder result = installmentOrderService.findByProductOrderId(1);

        assertNotNull(result);
        assertEquals(1, result.getProductOrderId());
    }

    @Test
    @DisplayName("创建分期订单 - 成功")
    void testCreateOrder_Success() {
        InstallmentPlanService.InstallmentCalculation calculation = createTestCalculation();

        when(installmentPlanMapper.selectById(1)).thenReturn(testPlan);
        when(installmentPlanService.calculate(1, new BigDecimal("10000.00"), 12)).thenReturn(calculation);
        when(installmentOrderMapper.insert(any(InstallmentOrder.class))).thenAnswer(invocation -> {
            InstallmentOrder o = invocation.getArgument(0);
            o.setId(1);
            return 1;
        });
        doNothing().when(installmentRepaymentService).create(any(InstallmentRepayment.class));

        InstallmentOrder result = installmentOrderService.createOrder(
                1, 1, null, 1, new BigDecimal("10000.00"), new BigDecimal("2000.00"), 12);

        assertNotNull(result);
        assertEquals("pending", result.getStatus());
        assertNotNull(result.getOrderNo());
        verify(installmentOrderMapper, times(1)).insert(any(InstallmentOrder.class));
    }

    @Test
    @DisplayName("创建分期订单 - 方案不存在")
    void testCreateOrder_PlanNotFound() {
        when(installmentPlanMapper.selectById(1)).thenReturn(null);

        assertThrows(RuntimeException.class, () -> 
                installmentOrderService.createOrder(1, 1, null, 1, 
                        new BigDecimal("10000.00"), new BigDecimal("2000.00"), 12));
    }

    @Test
    @DisplayName("更新分期订单状态")
    void testUpdateStatus() {
        when(installmentOrderMapper.selectById(1)).thenReturn(testOrder);
        when(installmentOrderMapper.updateById(any(InstallmentOrder.class))).thenReturn(1);

        InstallmentOrder result = installmentOrderService.updateStatus(1, "completed");

        assertNotNull(result);
        assertEquals("completed", result.getStatus());
    }

    @Test
    @DisplayName("取消分期订单 - 成功")
    void testCancelOrder_Success() {
        testOrder.setStatus("pending");
        when(installmentOrderMapper.selectById(1)).thenReturn(testOrder);
        when(installmentOrderMapper.updateById(any(InstallmentOrder.class))).thenReturn(1);

        InstallmentOrder result = installmentOrderService.cancelOrder(1);

        assertNotNull(result);
        assertEquals("cancelled", result.getStatus());
    }

    @Test
    @DisplayName("取消分期订单 - 状态不允许")
    void testCancelOrder_InvalidStatus() {
        testOrder.setStatus("completed");
        when(installmentOrderMapper.selectById(1)).thenReturn(testOrder);

        assertThrows(RuntimeException.class, () -> installmentOrderService.cancelOrder(1));
    }

    @Test
    @DisplayName("获取还款计划")
    void testGetRepaymentPlan() {
        List<InstallmentRepayment> repayments = Arrays.asList(testRepayment);
        when(installmentRepaymentService.findByOrderId(1)).thenReturn(repayments);

        List<InstallmentRepayment> result = installmentOrderService.getRepaymentPlan(1);

        assertNotNull(result);
        assertEquals(1, result.size());
    }

    @Test
    @DisplayName("还款操作 - 成功")
    void testRepay_Success() {
        InstallmentRepayment paidRepayment = createTestRepayment();
        paidRepayment.setStatus("paid");
        paidRepayment.setPaidAmount(new BigDecimal("746.67"));

        when(installmentOrderMapper.selectById(1)).thenReturn(testOrder);
        when(installmentRepaymentService.repay(1, 1, new BigDecimal("746.67"))).thenReturn(paidRepayment);
        when(installmentRepaymentService.findByOrderId(1)).thenReturn(Arrays.asList(paidRepayment));

        InstallmentRepayment result = installmentOrderService.repay(1, 1, new BigDecimal("746.67"));

        assertNotNull(result);
        assertEquals("paid", result.getStatus());
    }

    @Test
    @DisplayName("还款操作 - 订单不存在")
    void testRepay_OrderNotFound() {
        when(installmentOrderMapper.selectById(999)).thenReturn(null);

        assertThrows(RuntimeException.class, () -> 
                installmentOrderService.repay(999, 1, new BigDecimal("746.67")));
    }

    @Test
    @DisplayName("还款操作 - 订单状态不允许")
    void testRepay_InvalidOrderStatus() {
        testOrder.setStatus("pending");
        when(installmentOrderMapper.selectById(1)).thenReturn(testOrder);

        assertThrows(RuntimeException.class, () -> 
                installmentOrderService.repay(1, 1, new BigDecimal("746.67")));
    }

    @Test
    @DisplayName("获取分期订单详情")
    void testGetOrderDetail() {
        testRepayment.setStatus("paid");
        testRepayment.setPaidAmount(new BigDecimal("746.67"));
        List<InstallmentRepayment> repayments = Arrays.asList(testRepayment);

        when(installmentOrderMapper.selectById(1)).thenReturn(testOrder);
        when(installmentRepaymentService.findByOrderId(1)).thenReturn(repayments);

        InstallmentOrderService.InstallmentOrderDetail result = 
                installmentOrderService.getOrderDetail(1);

        assertNotNull(result);
        assertEquals(testOrder, result.getOrder());
        assertEquals(1, result.getRepayments().size());
        assertEquals(new BigDecimal("746.67"), result.getPaidAmount());
        assertEquals(1, result.getPaidPeriods());
        assertEquals(11, result.getRemainingPeriods());
    }

    @Test
    @DisplayName("获取分期订单详情 - 订单不存在")
    void testGetOrderDetail_OrderNotFound() {
        when(installmentOrderMapper.selectById(999)).thenReturn(null);

        InstallmentOrderService.InstallmentOrderDetail result = 
                installmentOrderService.getOrderDetail(999);

        assertNull(result);
    }

    @Test
    @DisplayName("统计用户的分期订单数量")
    void testCountByUserId() {
        when(installmentOrderMapper.countByUserId(1)).thenReturn(5);

        int result = installmentOrderService.countByUserId(1);

        assertEquals(5, result);
    }

    @Test
    @DisplayName("统计用户指定状态的分期订单数量")
    void testCountByUserIdAndStatus() {
        when(installmentOrderMapper.countByUserIdAndStatus(1, "active")).thenReturn(3);

        int result = installmentOrderService.countByUserIdAndStatus(1, "active");

        assertEquals(3, result);
    }

    @Test
    @DisplayName("还款后订单状态更新为已完成")
    void testRepay_UpdatesOrderStatusToCompleted() {
        List<InstallmentRepayment> allPaidRepayments = Arrays.asList(
                createPaidRepayment(1), createPaidRepayment(2), createPaidRepayment(3));

        testOrder.setPeriods(3);
        when(installmentOrderMapper.selectById(1)).thenReturn(testOrder);
        when(installmentRepaymentService.repay(anyInt(), anyInt(), any())).thenReturn(createPaidRepayment(3));
        when(installmentRepaymentService.findByOrderId(1)).thenReturn(allPaidRepayments);
        when(installmentOrderMapper.updateById(any(InstallmentOrder.class))).thenReturn(1);

        installmentOrderService.repay(1, 3, new BigDecimal("746.67"));

        verify(installmentOrderMapper, times(1)).updateById(argThat(order -> 
                "completed".equals(order.getStatus())));
    }

    private InstallmentRepayment createPaidRepayment(int repaymentNo) {
        InstallmentRepayment repayment = new InstallmentRepayment();
        repayment.setOrderId(1);
        repayment.setRepaymentNo(repaymentNo);
        repayment.setRepaymentAmount(new BigDecimal("746.67"));
        repayment.setStatus("paid");
        repayment.setPaidAmount(new BigDecimal("746.67"));
        return repayment;
    }

    @Test
    @DisplayName("订单号生成格式验证")
    void testOrderNumberFormat() {
        InstallmentPlanService.InstallmentCalculation calculation = createTestCalculation();

        when(installmentPlanMapper.selectById(1)).thenReturn(testPlan);
        when(installmentPlanService.calculate(1, new BigDecimal("10000.00"), 12)).thenReturn(calculation);
        when(installmentOrderMapper.insert(any(InstallmentOrder.class))).thenAnswer(invocation -> {
            InstallmentOrder o = invocation.getArgument(0);
            o.setId(1);
            return 1;
        });
        doNothing().when(installmentRepaymentService).create(any(InstallmentRepayment.class));

        InstallmentOrder result = installmentOrderService.createOrder(
                1, 1, null, 1, new BigDecimal("10000.00"), new BigDecimal("2000.00"), 12);

        assertNotNull(result.getOrderNo());
        assertTrue(result.getOrderNo().startsWith("INS"));
        assertTrue(result.getOrderNo().length() >= 15);
    }

    @Test
    @DisplayName("分期计算验证")
    void testInstallmentCalculation() {
        InstallmentPlanService.InstallmentCalculation calculation = createTestCalculation();

        when(installmentPlanMapper.selectById(1)).thenReturn(testPlan);
        when(installmentPlanService.calculate(1, new BigDecimal("10000.00"), 12)).thenReturn(calculation);
        when(installmentOrderMapper.insert(any(InstallmentOrder.class))).thenAnswer(invocation -> {
            InstallmentOrder o = invocation.getArgument(0);
            o.setId(1);
            return 1;
        });
        doNothing().when(installmentRepaymentService).create(any(InstallmentRepayment.class));

        InstallmentOrder result = installmentOrderService.createOrder(
                1, 1, null, 1, new BigDecimal("10000.00"), new BigDecimal("2000.00"), 12);

        assertEquals(new BigDecimal("8000.00"), result.getLoanAmount());
        assertEquals(new BigDecimal("960.00"), result.getTotalInterest());
        assertEquals(new BigDecimal("8960.00"), result.getTotalRepayment());
        assertEquals(new BigDecimal("746.67"), result.getMonthlyPayment());
    }

    @Test
    @DisplayName("生成还款计划验证")
    void testGenerateRepaymentPlan() {
        InstallmentPlanService.InstallmentCalculation calculation = createTestCalculation();

        when(installmentPlanMapper.selectById(1)).thenReturn(testPlan);
        when(installmentPlanService.calculate(1, new BigDecimal("10000.00"), 12)).thenReturn(calculation);
        when(installmentOrderMapper.insert(any(InstallmentOrder.class))).thenAnswer(invocation -> {
            InstallmentOrder o = invocation.getArgument(0);
            o.setId(1);
            return 1;
        });
        doNothing().when(installmentRepaymentService).create(any(InstallmentRepayment.class));

        installmentOrderService.createOrder(
                1, 1, null, 1, new BigDecimal("10000.00"), new BigDecimal("2000.00"), 12);

        verify(installmentRepaymentService, times(12)).create(any(InstallmentRepayment.class));
    }
}
