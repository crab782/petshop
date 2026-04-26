package com.petshop.finance.controller;

import com.petshop.dto.ApiResponse;
import com.petshop.finance.entity.MerchantLoan;
import com.petshop.finance.entity.MerchantLoanApplication;
import com.petshop.finance.entity.MerchantLoanProduct;
import com.petshop.finance.entity.MerchantLoanRepayment;
import com.petshop.finance.service.MerchantLoanApplicationService;
import com.petshop.finance.service.MerchantLoanProductService;
import com.petshop.finance.service.MerchantLoanRepaymentService;
import com.petshop.finance.service.MerchantLoanService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.*;

import java.math.BigDecimal;
import java.util.List;
import java.util.Map;

/**
 * 商户贷款控制器
 * 提供贷款产品、申请、还款等 API 接口
 */
@Tag(name = "商户贷款管理", description = "Merchant Loan Management APIs")
@RestController
@RequestMapping("/api/finance/merchant-loan")
@RequiredArgsConstructor
public class MerchantLoanController {

    private final MerchantLoanProductService merchantLoanProductService;
    private final MerchantLoanApplicationService merchantLoanApplicationService;
    private final MerchantLoanService merchantLoanService;
    private final MerchantLoanRepaymentService merchantLoanRepaymentService;

    // ==================== 贷款产品相关接口 ====================

    @Operation(summary = "获取贷款产品列表")
    @GetMapping("/products")
    public ApiResponse<List<MerchantLoanProduct>> getProducts() {
        List<MerchantLoanProduct> products = merchantLoanProductService.getActiveProducts();
        return ApiResponse.success(products);
    }

    @Operation(summary = "获取贷款产品详情")
    @GetMapping("/products/{id}")
    public ApiResponse<MerchantLoanProduct> getProductDetail(@PathVariable Integer id) {
        MerchantLoanProduct product = merchantLoanProductService.findById(id);
        if (product == null) {
            return ApiResponse.error("贷款产品不存在");
        }
        return ApiResponse.success(product);
    }

    @Operation(summary = "根据金额和期限查询可用产品")
    @GetMapping("/products/available")
    public ApiResponse<List<MerchantLoanProduct>> getAvailableProducts(
            @RequestParam BigDecimal amount,
            @RequestParam Integer period) {
        List<MerchantLoanProduct> products = merchantLoanProductService.findByAmountAndPeriod(amount, period);
        return ApiResponse.success(products);
    }

    // ==================== 贷款申请相关接口 ====================

    @Operation(summary = "申请贷款")
    @PostMapping("/apply")
    public ApiResponse<MerchantLoanApplication> apply(
            @RequestBody MerchantLoanApplication application,
            @AuthenticationPrincipal UserDetails userDetails) {
        try {
            String username = userDetails.getUsername();
            Integer merchantId = Integer.parseInt(username);
            application.setMerchantId(merchantId);

            MerchantLoanApplication result = merchantLoanApplicationService.submit(application);
            return ApiResponse.success(result);
        } catch (Exception e) {
            return ApiResponse.error(e.getMessage());
        }
    }

    @Operation(summary = "获取我的申请列表")
    @GetMapping("/applications")
    public ApiResponse<Page<MerchantLoanApplication>> getMyApplications(
            @AuthenticationPrincipal UserDetails userDetails,
            @RequestParam(required = false) String status,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size) {
        String username = userDetails.getUsername();
        Integer merchantId = Integer.parseInt(username);

        Pageable pageable = PageRequest.of(page, size, Sort.by(Sort.Direction.DESC, "createdAt"));
        Page<MerchantLoanApplication> applications = merchantLoanApplicationService.searchApplications(
                merchantId, status, null, pageable);
        return ApiResponse.success(applications);
    }

    @Operation(summary = "获取申请详情")
    @GetMapping("/applications/{id}")
    public ApiResponse<MerchantLoanApplication> getApplicationDetail(
            @PathVariable Integer id,
            @AuthenticationPrincipal UserDetails userDetails) {
        MerchantLoanApplication application = merchantLoanApplicationService.findById(id);
        if (application == null) {
            return ApiResponse.error("申请不存在");
        }

        String username = userDetails.getUsername();
        Integer merchantId = Integer.parseInt(username);
        if (!application.getMerchantId().equals(merchantId)) {
            return ApiResponse.error("无权查看此申请");
        }

        return ApiResponse.success(application);
    }

    @Operation(summary = "取消申请")
    @PostMapping("/applications/{id}/cancel")
    public ApiResponse<MerchantLoanApplication> cancelApplication(
            @PathVariable Integer id,
            @AuthenticationPrincipal UserDetails userDetails) {
        try {
            MerchantLoanApplication application = merchantLoanApplicationService.findById(id);
            if (application == null) {
                return ApiResponse.error("申请不存在");
            }

            String username = userDetails.getUsername();
            Integer merchantId = Integer.parseInt(username);
            if (!application.getMerchantId().equals(merchantId)) {
                return ApiResponse.error("无权操作此申请");
            }

            MerchantLoanApplication result = merchantLoanApplicationService.cancel(id);
            return ApiResponse.success(result);
        } catch (Exception e) {
            return ApiResponse.error(e.getMessage());
        }
    }

    @Operation(summary = "获取申请统计")
    @GetMapping("/applications/stats")
    public ApiResponse<Map<String, Object>> getApplicationStats(
            @AuthenticationPrincipal UserDetails userDetails) {
        String username = userDetails.getUsername();
        Integer merchantId = Integer.parseInt(username);

        Map<String, Object> stats = merchantLoanApplicationService.getMerchantApplicationStats(merchantId);
        return ApiResponse.success(stats);
    }

    // ==================== 贷款相关接口 ====================

    @Operation(summary = "获取我的贷款列表")
    @GetMapping("/my-loans")
    public ApiResponse<Page<MerchantLoan>> getMyLoans(
            @AuthenticationPrincipal UserDetails userDetails,
            @RequestParam(required = false) String status,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size) {
        String username = userDetails.getUsername();
        Integer merchantId = Integer.parseInt(username);

        Pageable pageable = PageRequest.of(page, size, Sort.by(Sort.Direction.DESC, "createdAt"));
        Page<MerchantLoan> loans = merchantLoanService.searchLoans(merchantId, status, null, pageable);
        return ApiResponse.success(loans);
    }

    @Operation(summary = "获取贷款详情")
    @GetMapping("/loans/{id}")
    public ApiResponse<Map<String, Object>> getLoanDetail(
            @PathVariable Integer id,
            @AuthenticationPrincipal UserDetails userDetails) {
        try {
            MerchantLoan loan = merchantLoanService.findById(id);
            if (loan == null) {
                return ApiResponse.error("贷款不存在");
            }

            String username = userDetails.getUsername();
            Integer merchantId = Integer.parseInt(username);
            if (!loan.getMerchantId().equals(merchantId)) {
                return ApiResponse.error("无权查看此贷款");
            }

            Map<String, Object> detail = merchantLoanService.getLoanDetail(id);
            return ApiResponse.success(detail);
        } catch (Exception e) {
            return ApiResponse.error(e.getMessage());
        }
    }

    @Operation(summary = "获取还款计划")
    @GetMapping("/loans/{id}/repayment-plan")
    public ApiResponse<List<MerchantLoanRepayment>> getRepaymentPlan(
            @PathVariable Integer id,
            @AuthenticationPrincipal UserDetails userDetails) {
        MerchantLoan loan = merchantLoanService.findById(id);
        if (loan == null) {
            return ApiResponse.error("贷款不存在");
        }

        String username = userDetails.getUsername();
        Integer merchantId = Integer.parseInt(username);
        if (!loan.getMerchantId().equals(merchantId)) {
            return ApiResponse.error("无权查看此贷款");
        }

        List<MerchantLoanRepayment> plan = merchantLoanService.getRepaymentPlan(id);
        return ApiResponse.success(plan);
    }

    @Operation(summary = "还款操作")
    @PostMapping("/loans/{id}/repay")
    public ApiResponse<MerchantLoanRepayment> repay(
            @PathVariable Integer id,
            @RequestBody Map<String, Object> request,
            @AuthenticationPrincipal UserDetails userDetails) {
        try {
            MerchantLoan loan = merchantLoanService.findById(id);
            if (loan == null) {
                return ApiResponse.error("贷款不存在");
            }

            String username = userDetails.getUsername();
            Integer merchantId = Integer.parseInt(username);
            if (!loan.getMerchantId().equals(merchantId)) {
                return ApiResponse.error("无权操作此贷款");
            }

            BigDecimal amount = new BigDecimal(request.get("amount").toString());
            Integer repaymentNo = request.get("repaymentNo") != null ?
                    Integer.parseInt(request.get("repaymentNo").toString()) : null;

            MerchantLoanRepayment result;
            if (repaymentNo != null) {
                result = merchantLoanService.repay(id, amount, repaymentNo);
            } else {
                result = merchantLoanService.prepay(id, amount);
            }

            return ApiResponse.success(result);
        } catch (Exception e) {
            return ApiResponse.error(e.getMessage());
        }
    }

    @Operation(summary = "提前还款计算")
    @GetMapping("/loans/{id}/prepayment-calc")
    public ApiResponse<Map<String, Object>> calculatePrepayment(
            @PathVariable Integer id,
            @AuthenticationPrincipal UserDetails userDetails) {
        try {
            MerchantLoan loan = merchantLoanService.findById(id);
            if (loan == null) {
                return ApiResponse.error("贷款不存在");
            }

            String username = userDetails.getUsername();
            Integer merchantId = Integer.parseInt(username);
            if (!loan.getMerchantId().equals(merchantId)) {
                return ApiResponse.error("无权操作此贷款");
            }

            BigDecimal prepaymentAmount = merchantLoanService.calculatePrepaymentAmount(id);

            Map<String, Object> result = new java.util.HashMap<>();
            result.put("prepaymentAmount", prepaymentAmount);
            result.put("loanAmount", loan.getLoanAmount());
            result.put("interestRate", loan.getInterestRate());
            result.put("period", loan.getPeriod());

            return ApiResponse.success(result);
        } catch (Exception e) {
            return ApiResponse.error(e.getMessage());
        }
    }

    @Operation(summary = "获取贷款统计")
    @GetMapping("/loans/stats")
    public ApiResponse<Map<String, Object>> getLoanStats(
            @AuthenticationPrincipal UserDetails userDetails) {
        String username = userDetails.getUsername();
        Integer merchantId = Integer.parseInt(username);

        Map<String, Object> stats = merchantLoanService.getMerchantLoanStats(merchantId);
        return ApiResponse.success(stats);
    }

    // ==================== 还款记录相关接口 ====================

    @Operation(summary = "获取还款记录")
    @GetMapping("/repayments")
    public ApiResponse<Page<MerchantLoanRepayment>> getRepayments(
            @AuthenticationPrincipal UserDetails userDetails,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size) {
        String username = userDetails.getUsername();
        Integer merchantId = Integer.parseInt(username);

        Pageable pageable = PageRequest.of(page, size, Sort.by(Sort.Direction.DESC, "createdAt"));
        Page<MerchantLoanRepayment> repayments = merchantLoanRepaymentService.getMerchantRepayments(merchantId, pageable);
        return ApiResponse.success(repayments);
    }

    @Operation(summary = "获取还款统计")
    @GetMapping("/repayments/stats")
    public ApiResponse<Map<String, Object>> getRepaymentStats(
            @AuthenticationPrincipal UserDetails userDetails) {
        String username = userDetails.getUsername();
        Integer merchantId = Integer.parseInt(username);

        Map<String, Object> stats = merchantLoanRepaymentService.getMerchantRepaymentStats(merchantId);
        return ApiResponse.success(stats);
    }

    @Operation(summary = "获取下一期待还款信息")
    @GetMapping("/loans/{id}/next-repayment")
    public ApiResponse<MerchantLoanRepayment> getNextRepayment(
            @PathVariable Integer id,
            @AuthenticationPrincipal UserDetails userDetails) {
        MerchantLoan loan = merchantLoanService.findById(id);
        if (loan == null) {
            return ApiResponse.error("贷款不存在");
        }

        String username = userDetails.getUsername();
        Integer merchantId = Integer.parseInt(username);
        if (!loan.getMerchantId().equals(merchantId)) {
            return ApiResponse.error("无权查看此贷款");
        }

        MerchantLoanRepayment repayment = merchantLoanRepaymentService.getNextPendingRepayment(id);
        return ApiResponse.success(repayment);
    }
}
