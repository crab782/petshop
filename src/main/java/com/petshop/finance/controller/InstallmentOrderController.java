package com.petshop.finance.controller;

import com.petshop.dto.ApiResponse;
import com.petshop.finance.dto.CreateInstallmentOrderRequest;
import com.petshop.finance.dto.RepayRequest;
import com.petshop.finance.entity.InstallmentOrder;
import com.petshop.finance.entity.InstallmentPlan;
import com.petshop.finance.entity.InstallmentRepayment;
import com.petshop.finance.service.InstallmentOrderService;
import com.petshop.finance.service.InstallmentPlanService;
import com.petshop.finance.service.InstallmentRepaymentService;
import com.petshop.security.JwtTokenProvider;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import jakarta.servlet.http.HttpServletRequest;
import java.math.BigDecimal;
import java.util.List;

/**
 * 分期订单控制器
 */
@RestController
@RequestMapping("/api/finance/installment")
public class InstallmentOrderController {

    @Autowired
    private InstallmentOrderService installmentOrderService;

    @Autowired
    private InstallmentPlanService installmentPlanService;

    @Autowired
    private InstallmentRepaymentService installmentRepaymentService;

    @Autowired
    private JwtTokenProvider jwtTokenProvider;

    /**
     * 创建分期订单
     *
     * @param request 请求参数
     * @param httpRequest HTTP请求
     * @return 分期订单
     */
    @PostMapping("/order")
    public ResponseEntity<ApiResponse<InstallmentOrder>> createOrder(
            @RequestBody CreateInstallmentOrderRequest request,
            HttpServletRequest httpRequest) {
        try {
            Integer userId = getCurrentUserId(httpRequest);
            InstallmentOrder order = installmentOrderService.createOrder(
                    userId,
                    request.getProductOrderId(),
                    request.getAppointmentId(),
                    request.getPlanId(),
                    request.getTotalAmount(),
                    request.getDownPayment(),
                    request.getPeriods()
            );
            return ResponseEntity.ok(ApiResponse.success("分期订单创建成功", order));
        } catch (Exception e) {
            return ResponseEntity.badRequest()
                    .body(ApiResponse.error(400, "创建分期订单失败: " + e.getMessage()));
        }
    }

    /**
     * 查询分期订单详情
     *
     * @param id 分期订单ID
     * @return 分期订单详情
     */
    @GetMapping("/order/{id}")
    public ResponseEntity<ApiResponse<InstallmentOrderService.InstallmentOrderDetail>> getOrderDetail(
            @PathVariable Integer id) {
        InstallmentOrderService.InstallmentOrderDetail detail = installmentOrderService.getOrderDetail(id);
        if (detail == null) {
            return ResponseEntity.notFound().build();
        }
        return ResponseEntity.ok(ApiResponse.success(detail));
    }

    /**
     * 查询我的分期订单列表
     *
     * @param httpRequest HTTP请求
     * @param status 订单状态（可选）
     * @return 分期订单列表
     */
    @GetMapping("/order/my")
    public ResponseEntity<ApiResponse<List<InstallmentOrder>>> getMyOrders(
            HttpServletRequest httpRequest,
            @RequestParam(required = false) String status) {
        Integer userId = getCurrentUserId(httpRequest);
        List<InstallmentOrder> orders;
        if (status != null && !status.isEmpty()) {
            orders = installmentOrderService.findByUserIdAndStatus(userId, status);
        } else {
            orders = installmentOrderService.findByUserId(userId);
        }
        return ResponseEntity.ok(ApiResponse.success(orders));
    }

    /**
     * 查询分期订单的还款计划
     *
     * @param id 分期订单ID
     * @return 还款计划列表
     */
    @GetMapping("/order/{id}/repayments")
    public ResponseEntity<ApiResponse<List<InstallmentRepayment>>> getRepaymentPlan(
            @PathVariable Integer id) {
        List<InstallmentRepayment> repayments = installmentOrderService.getRepaymentPlan(id);
        return ResponseEntity.ok(ApiResponse.success(repayments));
    }

    /**
     * 执行还款操作
     *
     * @param id 分期订单ID
     * @param request 还款请求
     * @return 还款记录
     */
    @PostMapping("/order/{id}/repay")
    public ResponseEntity<ApiResponse<InstallmentRepayment>> repay(
            @PathVariable Integer id,
            @RequestBody RepayRequest request) {
        try {
            InstallmentRepayment repayment = installmentOrderService.repay(
                    id,
                    request.getRepaymentNo(),
                    request.getAmount()
            );
            return ResponseEntity.ok(ApiResponse.success("还款成功", repayment));
        } catch (Exception e) {
            return ResponseEntity.badRequest()
                    .body(ApiResponse.error(400, "还款失败: " + e.getMessage()));
        }
    }

    /**
     * 取消分期订单
     *
     * @param id 分期订单ID
     * @return 更新后的分期订单
     */
    @PostMapping("/order/{id}/cancel")
    public ResponseEntity<ApiResponse<InstallmentOrder>> cancelOrder(@PathVariable Integer id) {
        try {
            InstallmentOrder order = installmentOrderService.cancelOrder(id);
            return ResponseEntity.ok(ApiResponse.success("订单已取消", order));
        } catch (Exception e) {
            return ResponseEntity.badRequest()
                    .body(ApiResponse.error(400, "取消订单失败: " + e.getMessage()));
        }
    }

    /**
     * 查询可用的分期方案
     *
     * @param amount 订单金额
     * @return 可用的分期方案列表
     */
    @GetMapping("/plans")
    public ResponseEntity<ApiResponse<List<InstallmentPlan>>> getAvailablePlans(
            @RequestParam BigDecimal amount) {
        List<InstallmentPlan> plans = installmentPlanService.findAvailableByAmount(amount);
        return ResponseEntity.ok(ApiResponse.success(plans));
    }

    /**
     * 查询所有分期方案
     *
     * @return 分期方案列表
     */
    @GetMapping("/plans/all")
    public ResponseEntity<ApiResponse<List<InstallmentPlan>>> getAllPlans() {
        List<InstallmentPlan> plans = installmentPlanService.findAll();
        return ResponseEntity.ok(ApiResponse.success(plans));
    }

    /**
     * 查询分期方案详情
     *
     * @param id 分期方案ID
     * @return 分期方案
     */
    @GetMapping("/plans/{id}")
    public ResponseEntity<ApiResponse<InstallmentPlan>> getPlanById(@PathVariable Integer id) {
        InstallmentPlan plan = installmentPlanService.findById(id);
        if (plan == null) {
            return ResponseEntity.notFound().build();
        }
        return ResponseEntity.ok(ApiResponse.success(plan));
    }

    /**
     * 分期计算
     *
     * @param planId 分期方案ID
     * @param amount 订单金额
     * @param periods 分期期数
     * @return 分期计算结果
     */
    @GetMapping("/calculate")
    public ResponseEntity<ApiResponse<InstallmentPlanService.InstallmentCalculation>> calculate(
            @RequestParam Integer planId,
            @RequestParam BigDecimal amount,
            @RequestParam Integer periods) {
        try {
            InstallmentPlanService.InstallmentCalculation result = installmentPlanService.calculate(
                    planId, amount, periods);
            return ResponseEntity.ok(ApiResponse.success(result));
        } catch (Exception e) {
            return ResponseEntity.badRequest()
                    .body(ApiResponse.error(400, "计算失败: " + e.getMessage()));
        }
    }

    /**
     * 查询我的待还款列表
     *
     * @param httpRequest HTTP请求
     * @return 待还款列表
     */
    @GetMapping("/repayments/pending")
    public ResponseEntity<ApiResponse<List<InstallmentRepayment>>> getPendingRepayments(
            HttpServletRequest httpRequest) {
        Integer userId = getCurrentUserId(httpRequest);
        List<InstallmentRepayment> repayments = installmentRepaymentService.findPendingRepaymentsByUserId(userId);
        return ResponseEntity.ok(ApiResponse.success(repayments));
    }

    /**
     * 获取当前登录用户ID
     *
     * @param httpRequest HTTP请求
     * @return 用户ID
     */
    private Integer getCurrentUserId(HttpServletRequest httpRequest) {
        String bearerToken = httpRequest.getHeader("Authorization");
        if (bearerToken != null && bearerToken.startsWith("Bearer ")) {
            String token = bearerToken.substring(7);
            if (jwtTokenProvider.validateToken(token)) {
                Long userId = jwtTokenProvider.getUserIdFromToken(token);
                return userId.intValue();
            }
        }
        throw new RuntimeException("未授权访问");
    }
}
