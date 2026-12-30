package com.petshop.finance.controller;

import com.petshop.dto.ApiResponse;
import com.petshop.finance.dto.InsuranceClaimDTO;
import com.petshop.finance.entity.*;
import com.petshop.finance.service.*;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.*;

@RestController
@RequestMapping("/api/admin/finance")
public class PlatformFinanceController {

    @Autowired
    private InsurancePolicyService insurancePolicyService;

    @Autowired
    private InsuranceProductService insuranceProductService;

    @Autowired
    private InsuranceClaimService insuranceClaimService;

    @Autowired
    private InstallmentOrderService installmentOrderService;

    @Autowired
    private InstallmentPlanService installmentPlanService;

    @Autowired
    private MerchantLoanApplicationService merchantLoanApplicationService;

    @Autowired
    private MerchantLoanProductService merchantLoanProductService;

    @Autowired
    private MerchantLoanService merchantLoanService;

    @Autowired
    private CreditAssessmentService creditAssessmentService;

    @Autowired
    private CollectionRecordService collectionRecordService;

    @GetMapping("/overview")
    public ResponseEntity<ApiResponse<Map<String, Object>>> getFinanceOverview() {
        try {
            Map<String, Object> overview = new HashMap<>();

            Map<String, Object> insuranceStats = new HashMap<>();
            insuranceStats.put("totalPolicies", insurancePolicyService.countByStatus("active"));
            insuranceStats.put("pendingClaims",
                    insuranceClaimService.countByStatus("submitted") + insuranceClaimService.countByStatus("under_review"));
            overview.put("insurance", insuranceStats);

            Map<String, Object> installmentStats = new HashMap<>();
            installmentStats.put("totalOrders", installmentOrderService.countByUserIdAndStatus(null, "active"));
            installmentStats.put("overdueRate", calculateInstallmentOverdueRate());
            overview.put("installment", installmentStats);

            Map<String, Object> loanStats = new HashMap<>();
            loanStats.put("totalLoans", merchantLoanApplicationService.countByStatus("disbursed"));
            loanStats.put("overdueRate", calculateLoanOverdueRate());
            overview.put("loan", loanStats);

            Map<String, Object> riskStats = new HashMap<>();
            Map<String, Object> creditStatistics = creditAssessmentService.getCreditStatistics();
            riskStats.put("avgCreditScore", creditStatistics.getOrDefault("avgScore", 0));
            riskStats.put("highRiskCount", creditAssessmentService.countByRiskLevel("high") + 
                    creditAssessmentService.countByRiskLevel("very_high"));
            overview.put("risk", riskStats);

            return ResponseEntity.ok(ApiResponse.success(overview));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error("获取金融概览失败：" + e.getMessage()));
        }
    }

    @GetMapping("/insurance/stats")
    public ResponseEntity<ApiResponse<Map<String, Object>>> getInsuranceStats() {
        try {
            Map<String, Object> stats = new HashMap<>();

            List<Map<String, Object>> byType = new ArrayList<>();
            String[] types = {"pet_medical", "live_quality", "third_party", "accident"};
            for (String type : types) {
                Map<String, Object> typeStat = new HashMap<>();
                typeStat.put("type", type);
                typeStat.put("count", insuranceProductService.findByType(type).size());
                byType.add(typeStat);
            }
            stats.put("byType", byType);

            List<Map<String, Object>> byStatus = new ArrayList<>();
            String[] statuses = {"active", "pending", "expired", "cancelled"};
            for (String status : statuses) {
                Map<String, Object> statusStat = new HashMap<>();
                statusStat.put("status", status);
                statusStat.put("count", insurancePolicyService.countByStatus(status));
                byStatus.add(statusStat);
            }
            stats.put("byStatus", byStatus);

            List<Map<String, Object>> monthlyTrend = generateMonthlyTrend("insurance");
            stats.put("monthlyTrend", monthlyTrend);

            return ResponseEntity.ok(ApiResponse.success(stats));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error("获取保险统计失败：" + e.getMessage()));
        }
    }

    @GetMapping("/installment/stats")
    public ResponseEntity<ApiResponse<Map<String, Object>>> getInstallmentStats() {
        try {
            Map<String, Object> stats = new HashMap<>();

            List<Map<String, Object>> byProvider = new ArrayList<>();
            String[] providers = {"内部分期", "第三方分期", "银行分期"};
            for (String provider : providers) {
                Map<String, Object> providerStat = new HashMap<>();
                providerStat.put("provider", provider);
                providerStat.put("count", installmentPlanService.findByProvider(provider).size());
                byProvider.add(providerStat);
            }
            stats.put("byProvider", byProvider);

            List<Map<String, Object>> byStatus = new ArrayList<>();
            String[] statuses = {"pending", "active", "completed", "overdue", "cancelled"};
            for (String status : statuses) {
                Map<String, Object> statusStat = new HashMap<>();
                statusStat.put("status", status);
                statusStat.put("count", installmentOrderService.countByUserIdAndStatus(null, status));
                byStatus.add(statusStat);
            }
            stats.put("byStatus", byStatus);

            List<Map<String, Object>> monthlyTrend = generateMonthlyTrend("installment");
            stats.put("monthlyTrend", monthlyTrend);

            return ResponseEntity.ok(ApiResponse.success(stats));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error("获取分期统计失败：" + e.getMessage()));
        }
    }

    @GetMapping("/merchant-loan/stats")
    public ResponseEntity<ApiResponse<Map<String, Object>>> getMerchantLoanStats() {
        try {
            Map<String, Object> stats = new HashMap<>();

            List<Map<String, Object>> byProduct = new ArrayList<>();
            List<MerchantLoanProduct> products = merchantLoanProductService.findAll();
            for (MerchantLoanProduct product : products) {
                Map<String, Object> productStat = new HashMap<>();
                productStat.put("productId", product.getId());
                productStat.put("productName", product.getName());
                productStat.put("count", 0);
                byProduct.add(productStat);
            }
            stats.put("byProduct", byProduct);

            List<Map<String, Object>> byStatus = new ArrayList<>();
            String[] statuses = {"pending", "approved", "rejected", "disbursed", "cancelled"};
            for (String status : statuses) {
                Map<String, Object> statusStat = new HashMap<>();
                statusStat.put("status", status);
                statusStat.put("count", merchantLoanApplicationService.countByStatus(status));
                byStatus.add(statusStat);
            }
            stats.put("byStatus", byStatus);

            List<Map<String, Object>> monthlyTrend = generateMonthlyTrend("loan");
            stats.put("monthlyTrend", monthlyTrend);

            return ResponseEntity.ok(ApiResponse.success(stats));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error("获取贷款统计失败：" + e.getMessage()));
        }
    }

    @GetMapping("/risk/stats")
    public ResponseEntity<ApiResponse<Map<String, Object>>> getRiskStats() {
        try {
            Map<String, Object> stats = new HashMap<>();

            List<Map<String, Object>> byCreditLevel = new ArrayList<>();
            String[] creditLevels = {"AAA", "AA", "A", "BBB", "BB", "B", "CCC", "CC", "C", "D"};
            for (String level : creditLevels) {
                Map<String, Object> levelStat = new HashMap<>();
                levelStat.put("level", level);
                levelStat.put("count", creditAssessmentService.countByCreditLevel(level));
                byCreditLevel.add(levelStat);
            }
            stats.put("byCreditLevel", byCreditLevel);

            List<Map<String, Object>> byRiskLevel = new ArrayList<>();
            String[] riskLevels = {"low", "medium", "high", "very_high"};
            for (String level : riskLevels) {
                Map<String, Object> levelStat = new HashMap<>();
                levelStat.put("level", level);
                levelStat.put("count", creditAssessmentService.countByRiskLevel(level));
                byRiskLevel.add(levelStat);
            }
            stats.put("byRiskLevel", byRiskLevel);

            Map<String, Object> collectionStats = new HashMap<>();
            collectionStats.put("pending", collectionRecordService.countByStatus("pending"));
            collectionStats.put("inProgress", collectionRecordService.countByStatus("in_progress"));
            collectionStats.put("completed", collectionRecordService.countByStatus("completed"));
            stats.put("collection", collectionStats);

            return ResponseEntity.ok(ApiResponse.success(stats));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error("获取风控统计失败：" + e.getMessage()));
        }
    }

    @PutMapping("/insurance/product/{id}/status")
    public ResponseEntity<ApiResponse<InsuranceProduct>> updateInsuranceProductStatus(
            @PathVariable Integer id,
            @RequestParam String status) {
        try {
            InsuranceProduct product;
            if ("active".equals(status)) {
                product = insuranceProductService.enableProduct(id);
            } else if ("inactive".equals(status)) {
                product = insuranceProductService.disableProduct(id);
            } else {
                return ResponseEntity.badRequest()
                        .body(ApiResponse.error(400, "无效的状态值"));
            }
            return ResponseEntity.ok(ApiResponse.success("保险产品状态更新成功", product));
        } catch (RuntimeException e) {
            if (e.getMessage().contains("不存在")) {
                return ResponseEntity.status(HttpStatus.NOT_FOUND)
                        .body(ApiResponse.error(404, e.getMessage()));
            }
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error("更新保险产品状态失败：" + e.getMessage()));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error("更新保险产品状态失败：" + e.getMessage()));
        }
    }

    @PutMapping("/installment/plan/{id}/status")
    public ResponseEntity<ApiResponse<InstallmentPlan>> updateInstallmentPlanStatus(
            @PathVariable Integer id,
            @RequestParam String status) {
        try {
            InstallmentPlan plan;
            if ("active".equals(status)) {
                plan = installmentPlanService.enable(id);
            } else if ("inactive".equals(status)) {
                plan = installmentPlanService.disable(id);
            } else {
                return ResponseEntity.badRequest()
                        .body(ApiResponse.error(400, "无效的状态值"));
            }
            return ResponseEntity.ok(ApiResponse.success("分期方案状态更新成功", plan));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error("更新分期方案状态失败：" + e.getMessage()));
        }
    }

    @PutMapping("/merchant-loan/product/{id}/status")
    public ResponseEntity<ApiResponse<MerchantLoanProduct>> updateMerchantLoanProductStatus(
            @PathVariable Integer id,
            @RequestParam String status) {
        try {
            MerchantLoanProduct product;
            if ("active".equals(status)) {
                product = merchantLoanProductService.enableProduct(id);
            } else if ("inactive".equals(status)) {
                product = merchantLoanProductService.disableProduct(id);
            } else {
                return ResponseEntity.badRequest()
                        .body(ApiResponse.error(400, "无效的状态值"));
            }
            return ResponseEntity.ok(ApiResponse.success("贷款产品状态更新成功", product));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error("更新贷款产品状态失败：" + e.getMessage()));
        }
    }

    @GetMapping("/insurance/products")
    public ResponseEntity<ApiResponse<com.baomidou.mybatisplus.extension.plugins.pagination.Page<InsuranceProduct>>> getInsuranceProducts(
            @RequestParam(required = false) String name,
            @RequestParam(required = false) String type,
            @RequestParam(required = false) String status,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size) {
        try {
            com.baomidou.mybatisplus.extension.plugins.pagination.Page<InsuranceProduct> products = insuranceProductService.searchProducts(
                    name, type, status, null, page + 1, size);
            return ResponseEntity.ok(ApiResponse.success(products));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error("获取保险产品列表失败：" + e.getMessage()));
        }
    }

    @PostMapping("/insurance/products")
    public ResponseEntity<ApiResponse<InsuranceProduct>> createInsuranceProduct(
            @RequestBody InsuranceProduct product) {
        try {
            InsuranceProduct created = insuranceProductService.create(product);
            return ResponseEntity.status(HttpStatus.CREATED)
                    .body(ApiResponse.success("保险产品创建成功", created));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error("创建保险产品失败：" + e.getMessage()));
        }
    }

    @PutMapping("/insurance/products/{id}")
    public ResponseEntity<ApiResponse<InsuranceProduct>> updateInsuranceProduct(
            @PathVariable Integer id,
            @RequestBody InsuranceProduct product) {
        try {
            product.setId(id);
            InsuranceProduct updated = insuranceProductService.update(product);
            return ResponseEntity.ok(ApiResponse.success("保险产品更新成功", updated));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error("更新保险产品失败：" + e.getMessage()));
        }
    }

    @DeleteMapping("/insurance/products/{id}")
    public ResponseEntity<ApiResponse<Boolean>> deleteInsuranceProduct(@PathVariable Integer id) {
        try {
            insuranceProductService.delete(id);
            return ResponseEntity.ok(ApiResponse.success(true, "保险产品删除成功"));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error("删除保险产品失败：" + e.getMessage()));
        }
    }

    @DeleteMapping("/installment/plans/{id}")
    public ResponseEntity<ApiResponse<Boolean>> deleteInstallmentPlan(@PathVariable Integer id) {
        try {
            installmentPlanService.delete(id);
            return ResponseEntity.ok(ApiResponse.success(true, "分期方案删除成功"));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error("删除分期方案失败：" + e.getMessage()));
        }
    }

    @DeleteMapping("/merchant-loan/products/{id}")
    public ResponseEntity<ApiResponse<Boolean>> deleteMerchantLoanProduct(@PathVariable Integer id) {
        try {
            merchantLoanProductService.delete(id);
            return ResponseEntity.ok(ApiResponse.success(true, "贷款产品删除成功"));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error("删除贷款产品失败：" + e.getMessage()));
        }
    }

    @GetMapping("/installment/plans")
    public ResponseEntity<ApiResponse<List<InstallmentPlan>>> getInstallmentPlans() {
        try {
            List<InstallmentPlan> plans = installmentPlanService.findAll();
            return ResponseEntity.ok(ApiResponse.success(plans));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error("获取分期方案列表失败：" + e.getMessage()));
        }
    }

    @PostMapping("/installment/plans")
    public ResponseEntity<ApiResponse<InstallmentPlan>> createInstallmentPlan(
            @RequestBody InstallmentPlan plan) {
        try {
            InstallmentPlan created = installmentPlanService.create(plan);
            return ResponseEntity.status(HttpStatus.CREATED)
                    .body(ApiResponse.success("分期方案创建成功", created));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error("创建分期方案失败：" + e.getMessage()));
        }
    }

    @PutMapping("/installment/plans/{id}")
    public ResponseEntity<ApiResponse<InstallmentPlan>> updateInstallmentPlan(
            @PathVariable Integer id,
            @RequestBody InstallmentPlan plan) {
        try {
            plan.setId(id);
            InstallmentPlan updated = installmentPlanService.update(plan);
            return ResponseEntity.ok(ApiResponse.success("分期方案更新成功", updated));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error("更新分期方案失败：" + e.getMessage()));
        }
    }

    @GetMapping("/merchant-loan/products")
    public ResponseEntity<ApiResponse<List<MerchantLoanProduct>>> getMerchantLoanProducts() {
        try {
            List<MerchantLoanProduct> products = merchantLoanProductService.findAll();
            return ResponseEntity.ok(ApiResponse.success(products));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error("获取贷款产品列表失败：" + e.getMessage()));
        }
    }

    @PostMapping("/merchant-loan/products")
    public ResponseEntity<ApiResponse<MerchantLoanProduct>> createMerchantLoanProduct(
            @RequestBody MerchantLoanProduct product) {
        try {
            MerchantLoanProduct created = merchantLoanProductService.create(product);
            return ResponseEntity.status(HttpStatus.CREATED)
                    .body(ApiResponse.success("贷款产品创建成功", created));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error("创建贷款产品失败：" + e.getMessage()));
        }
    }

    @PutMapping("/merchant-loan/products/{id}")
    public ResponseEntity<ApiResponse<MerchantLoanProduct>> updateMerchantLoanProduct(
            @PathVariable Integer id,
            @RequestBody MerchantLoanProduct product) {
        try {
            product.setId(id);
            MerchantLoanProduct updated = merchantLoanProductService.update(product);
            return ResponseEntity.ok(ApiResponse.success("贷款产品更新成功", updated));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error("更新贷款产品失败：" + e.getMessage()));
        }
    }

    @GetMapping("/loan-applications")
    public ResponseEntity<ApiResponse<Page<MerchantLoanApplication>>> getLoanApplications(
            @RequestParam(required = false) String status,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size) {
        try {
            Pageable pageable = PageRequest.of(page, size);
            Page<MerchantLoanApplication> applications = merchantLoanApplicationService.searchApplications(
                    null, status, null, pageable);
            return ResponseEntity.ok(ApiResponse.success(applications));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error("获取贷款申请列表失败：" + e.getMessage()));
        }
    }

    @PutMapping("/loan-applications/{id}/approve")
    public ResponseEntity<ApiResponse<MerchantLoanApplication>> approveLoanApplication(
            @PathVariable Integer id,
            @RequestParam Integer reviewerId,
            @RequestParam BigDecimal approvedAmount,
            @RequestParam Integer approvedPeriod,
            @RequestParam BigDecimal interestRate,
            @RequestParam(required = false) String reviewComment) {
        try {
            MerchantLoanApplication application = merchantLoanApplicationService.approve(
                    id, reviewerId, approvedAmount, approvedPeriod, interestRate, reviewComment);
            return ResponseEntity.ok(ApiResponse.success("贷款申请已批准", application));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error("批准贷款申请失败：" + e.getMessage()));
        }
    }

    @PutMapping("/loan-applications/{id}/reject")
    public ResponseEntity<ApiResponse<MerchantLoanApplication>> rejectLoanApplication(
            @PathVariable Integer id,
            @RequestParam Integer reviewerId,
            @RequestParam String reviewComment) {
        try {
            MerchantLoanApplication application = merchantLoanApplicationService.reject(
                    id, reviewerId, reviewComment);
            return ResponseEntity.ok(ApiResponse.success("贷款申请已拒绝", application));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error("拒绝贷款申请失败：" + e.getMessage()));
        }
    }

    @GetMapping("/claims")
    public ResponseEntity<ApiResponse<Page<InsuranceClaimDTO>>> getClaims(
            @RequestParam(required = false) String status,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size) {
        try {
            Pageable pageable = PageRequest.of(page, size);
            Page<InsuranceClaimDTO> claims = (status != null && !status.isEmpty())
                    ? insuranceClaimService.findByStatus(status, pageable)
                    : insuranceClaimService.findAll(pageable);
            return ResponseEntity.ok(ApiResponse.success(claims));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error("获取理赔列表失败：" + e.getMessage()));
        }
    }

    @PutMapping("/claims/{id}/approve")
    public ResponseEntity<ApiResponse<InsuranceClaimDTO>> approveClaim(
            @PathVariable Integer id,
            @RequestParam Integer reviewerId,
            @RequestParam String reviewComment,
            @RequestParam BigDecimal approvedAmount) {
        try {
            InsuranceClaimDTO claim = insuranceClaimService.approveClaim(
                    id, reviewerId, reviewComment, approvedAmount);
            return ResponseEntity.ok(ApiResponse.success("理赔申请已批准", claim));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error("批准理赔申请失败：" + e.getMessage()));
        }
    }

    @PutMapping("/claims/{id}/reject")
    public ResponseEntity<ApiResponse<InsuranceClaimDTO>> rejectClaim(
            @PathVariable Integer id,
            @RequestParam Integer reviewerId,
            @RequestParam String reviewComment) {
        try {
            InsuranceClaimDTO claim = insuranceClaimService.rejectClaim(id, reviewerId, reviewComment);
            return ResponseEntity.ok(ApiResponse.success("理赔申请已拒绝", claim));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error("拒绝理赔申请失败：" + e.getMessage()));
        }
    }

    @GetMapping("/high-risk-users")
    public ResponseEntity<ApiResponse<List<Map<String, Object>>>> getHighRiskUsers() {
        try {
            List<Map<String, Object>> highRiskUsers = new ArrayList<>();
            
            List<CreditAssessment> highRisk = creditAssessmentService.findByRiskLevel("high");
            List<CreditAssessment> veryHighRisk = creditAssessmentService.findByRiskLevel("very_high");
            
            for (CreditAssessment assessment : highRisk) {
                Map<String, Object> user = new HashMap<>();
                user.put("id", assessment.getId());
                user.put("userId", assessment.getUserId());
                user.put("merchantId", assessment.getMerchantId());
                user.put("creditScore", assessment.getCreditScore());
                user.put("creditLevel", assessment.getCreditLevel());
                user.put("riskLevel", assessment.getRiskLevel());
                user.put("assessedAt", assessment.getAssessedAt());
                highRiskUsers.add(user);
            }
            
            for (CreditAssessment assessment : veryHighRisk) {
                Map<String, Object> user = new HashMap<>();
                user.put("id", assessment.getId());
                user.put("userId", assessment.getUserId());
                user.put("merchantId", assessment.getMerchantId());
                user.put("creditScore", assessment.getCreditScore());
                user.put("creditLevel", assessment.getCreditLevel());
                user.put("riskLevel", assessment.getRiskLevel());
                user.put("assessedAt", assessment.getAssessedAt());
                highRiskUsers.add(user);
            }
            
            return ResponseEntity.ok(ApiResponse.success(highRiskUsers));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error("获取高风险用户列表失败：" + e.getMessage()));
        }
    }

    private double calculateInstallmentOverdueRate() {
        try {
            int total = installmentOrderService.countByUserIdAndStatus(null, "active");
            int overdue = installmentOrderService.countByUserIdAndStatus(null, "overdue");
            if (total == 0) return 0.0;
            return BigDecimal.valueOf(overdue)
                    .divide(BigDecimal.valueOf(total), 4, RoundingMode.HALF_UP)
                    .multiply(BigDecimal.valueOf(100))
                    .doubleValue();
        } catch (Exception e) {
            return 0.0;
        }
    }

    private double calculateLoanOverdueRate() {
        try {
            long total = merchantLoanApplicationService.countByStatus("disbursed");
            if (total == 0) return 0.0;
            int overdueCount = collectionRecordService.countByStatus("pending") + 
                    collectionRecordService.countByStatus("in_progress");
            return BigDecimal.valueOf(overdueCount)
                    .divide(BigDecimal.valueOf(total), 4, RoundingMode.HALF_UP)
                    .multiply(BigDecimal.valueOf(100))
                    .doubleValue();
        } catch (Exception e) {
            return 0.0;
        }
    }

    private List<Map<String, Object>> generateMonthlyTrend(String type) {
        List<Map<String, Object>> trend = new ArrayList<>();
        LocalDate now = LocalDate.now();
        DateTimeFormatter formatter = DateTimeFormatter.ofPattern("yyyy-MM");
        
        for (int i = 11; i >= 0; i--) {
            LocalDate month = now.minusMonths(i);
            Map<String, Object> monthData = new HashMap<>();
            monthData.put("month", month.format(formatter));
            
            switch (type) {
                case "insurance":
                    monthData.put("count", 0);
                    monthData.put("amount", BigDecimal.ZERO);
                    break;
                case "installment":
                    monthData.put("count", 0);
                    monthData.put("amount", BigDecimal.ZERO);
                    break;
                case "loan":
                    monthData.put("count", 0);
                    monthData.put("amount", BigDecimal.ZERO);
                    break;
            }
            trend.add(monthData);
        }
        
        return trend;
    }
}
