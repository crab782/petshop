package com.petshop.controller;

import com.petshop.dto.ApiResponse;
import com.petshop.dto.RevenueReportDTO;
import com.petshop.dto.RevenueSummaryRequest;
import com.petshop.entity.PlatformRevenue;
import com.petshop.entity.TaxFiling;
import com.petshop.service.PlatformRevenueService;
import jakarta.validation.Valid;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;

/**
 * 平台营收控制器
 * 提供平台营收管理的 API 接口
 */
@RestController
@RequestMapping("/api/v1/revenue")
public class PlatformRevenueController {

    @Autowired
    private PlatformRevenueService platformRevenueService;

    /**
     * 记录营收
     *
     * @param revenue 营收信息
     * @return 记录后的营收信息
     */
    @PostMapping
    public ResponseEntity<ApiResponse<PlatformRevenue>> recordRevenue(
            @Valid @RequestBody PlatformRevenue revenue) {
        try {
            PlatformRevenue saved = platformRevenueService.recordRevenue(revenue);
            return ResponseEntity.status(HttpStatus.CREATED)
                    .body(ApiResponse.success("营收记录创建成功", saved));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error("创建营收记录失败：" + e.getMessage()));
        }
    }

    /**
     * 获取营收汇总
     *
     * @param request 汇总请求参数
     * @return 营收汇总数据
     */
    @GetMapping("/summary")
    public ResponseEntity<ApiResponse<Map<String, Object>>> getRevenueSummary(
            @RequestParam @DateTimeFormat(pattern = "yyyy-MM-dd HH:mm:ss") LocalDateTime startTime,
            @RequestParam @DateTimeFormat(pattern = "yyyy-MM-dd HH:mm:ss") LocalDateTime endTime,
            @RequestParam(required = false) Integer revenueType,
            @RequestParam(required = false) Long merchantId,
            @RequestParam(required = false) Integer settlementStatus,
            @RequestParam(required = false, defaultValue = "false") Boolean groupByType,
            @RequestParam(required = false, defaultValue = "false") Boolean groupByMerchant,
            @RequestParam(required = false, defaultValue = "false") Boolean groupByDate) {
        try {
            RevenueSummaryRequest request = new RevenueSummaryRequest();
            request.setStartTime(startTime);
            request.setEndTime(endTime);
            request.setRevenueType(revenueType);
            request.setMerchantId(merchantId);
            request.setSettlementStatus(settlementStatus);
            request.setGroupByType(groupByType);
            request.setGroupByMerchant(groupByMerchant);
            request.setGroupByDate(groupByDate);

            Map<String, Object> summary = platformRevenueService.getRevenueSummary(request);
            return ResponseEntity.ok(ApiResponse.success(summary));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error("获取营收汇总失败：" + e.getMessage()));
        }
    }

    /**
     * 生成营收报表
     *
     * @param period 报表周期
     * @return 营收报表
     */
    @GetMapping("/report")
    public ResponseEntity<ApiResponse<RevenueReportDTO>> generateRevenueReport(
            @RequestParam String period) {
        try {
            RevenueReportDTO report = platformRevenueService.generateRevenueReport(period);
            return ResponseEntity.ok(ApiResponse.success(report));
        } catch (IllegalArgumentException e) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                    .body(ApiResponse.error(400, e.getMessage()));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error("生成营收报表失败：" + e.getMessage()));
        }
    }

    /**
     * 生成税务申报数据
     *
     * @param period 申报周期
     * @return 税务申报数据
     */
    @PostMapping("/tax-filing")
    public ResponseEntity<ApiResponse<TaxFiling>> generateTaxFilingData(
            @RequestParam String period) {
        try {
            TaxFiling taxFiling = platformRevenueService.generateTaxFilingData(period);
            return ResponseEntity.ok(ApiResponse.success("税务申报数据生成成功", taxFiling));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error("生成税务申报数据失败：" + e.getMessage()));
        }
    }

    /**
     * 按类型查询营收
     *
     * @param type      营收类型
     * @param startTime 开始时间
     * @param endTime   结束时间
     * @return 营收记录列表
     */
    @GetMapping("/type/{type}")
    public ResponseEntity<ApiResponse<List<PlatformRevenue>>> getRevenueByType(
            @PathVariable String type,
            @RequestParam @DateTimeFormat(pattern = "yyyy-MM-dd HH:mm:ss") LocalDateTime startTime,
            @RequestParam @DateTimeFormat(pattern = "yyyy-MM-dd HH:mm:ss") LocalDateTime endTime) {
        try {
            List<PlatformRevenue> revenues = platformRevenueService.getRevenueByType(type, startTime, endTime);
            return ResponseEntity.ok(ApiResponse.success(revenues));
        } catch (IllegalArgumentException e) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                    .body(ApiResponse.error(400, e.getMessage()));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error("查询营收失败：" + e.getMessage()));
        }
    }

    /**
     * 根据ID查询营收记录
     *
     * @param id 营收ID
     * @return 营收记录
     */
    @GetMapping("/{id}")
    public ResponseEntity<ApiResponse<PlatformRevenue>> getRevenueById(@PathVariable Long id) {
        try {
            PlatformRevenue revenue = platformRevenueService.getById(id);
            if (revenue == null) {
                return ResponseEntity.status(HttpStatus.NOT_FOUND)
                        .body(ApiResponse.error(404, "营收记录不存在"));
            }
            return ResponseEntity.ok(ApiResponse.success(revenue));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error("查询营收记录失败：" + e.getMessage()));
        }
    }

    /**
     * 分页查询营收记录
     *
     * @param startTime   开始时间
     * @param endTime     结束时间
     * @param revenueType 营收类型
     * @param pageNum     页码
     * @param pageSize    每页大小
     * @return 分页数据
     */
    @GetMapping("/page")
    public ResponseEntity<ApiResponse<Map<String, Object>>> getRevenuePage(
            @RequestParam(required = false) @DateTimeFormat(pattern = "yyyy-MM-dd HH:mm:ss") LocalDateTime startTime,
            @RequestParam(required = false) @DateTimeFormat(pattern = "yyyy-MM-dd HH:mm:ss") LocalDateTime endTime,
            @RequestParam(required = false) Integer revenueType,
            @RequestParam(defaultValue = "1") Integer pageNum,
            @RequestParam(defaultValue = "10") Integer pageSize) {
        try {
            Map<String, Object> page = platformRevenueService.getRevenuePage(
                    startTime, endTime, revenueType, pageNum, pageSize);
            return ResponseEntity.ok(ApiResponse.success(page));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error("查询营收记录失败：" + e.getMessage()));
        }
    }

    /**
     * 更新营收记录
     *
     * @param id      营收ID
     * @param revenue 营收信息
     * @return 更新后的营收信息
     */
    @PutMapping("/{id}")
    public ResponseEntity<ApiResponse<PlatformRevenue>> updateRevenue(
            @PathVariable Long id,
            @Valid @RequestBody PlatformRevenue revenue) {
        try {
            revenue.setId(id);
            PlatformRevenue updated = platformRevenueService.updateRevenue(revenue);
            return ResponseEntity.ok(ApiResponse.success("营收记录更新成功", updated));
        } catch (RuntimeException e) {
            if (e.getMessage().contains("不存在")) {
                return ResponseEntity.status(HttpStatus.NOT_FOUND)
                        .body(ApiResponse.error(404, e.getMessage()));
            }
            return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                    .body(ApiResponse.error(400, e.getMessage()));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error("更新营收记录失败：" + e.getMessage()));
        }
    }

    /**
     * 删除营收记录
     *
     * @param id 营收ID
     * @return 删除结果
     */
    @DeleteMapping("/{id}")
    public ResponseEntity<ApiResponse<Boolean>> deleteRevenue(@PathVariable Long id) {
        try {
            boolean deleted = platformRevenueService.deleteRevenue(id);
            if (deleted) {
                return ResponseEntity.ok(ApiResponse.success(true, "营收记录删除成功"));
            } else {
                return ResponseEntity.status(HttpStatus.NOT_FOUND)
                        .body(ApiResponse.error(404, "营收记录不存在"));
            }
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error("删除营收记录失败：" + e.getMessage()));
        }
    }

    /**
     * 获取营收趋势
     *
     * @param days 天数
     * @return 营收趋势数据
     */
    @GetMapping("/trend")
    public ResponseEntity<ApiResponse<List<Map<String, Object>>>> getRevenueTrend(
            @RequestParam(defaultValue = "30") Integer days) {
        try {
            List<Map<String, Object>> trend = platformRevenueService.getRevenueTrend(days);
            return ResponseEntity.ok(ApiResponse.success(trend));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error("获取营收趋势失败：" + e.getMessage()));
        }
    }

    /**
     * 获取税务申报记录
     *
     * @param period 申报周期
     * @return 税务申报记录
     */
    @GetMapping("/tax-filing/{period}")
    public ResponseEntity<ApiResponse<TaxFiling>> getTaxFiling(@PathVariable String period) {
        try {
            TaxFiling taxFiling = platformRevenueService.getTaxFiling(period);
            if (taxFiling == null) {
                return ResponseEntity.status(HttpStatus.NOT_FOUND)
                        .body(ApiResponse.error(404, "税务申报记录不存在"));
            }
            return ResponseEntity.ok(ApiResponse.success(taxFiling));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error("查询税务申报记录失败：" + e.getMessage()));
        }
    }

    /**
     * 更新税务申报状态
     *
     * @param id     申报ID
     * @param status 状态
     * @param remark 备注
     * @return 更新后的申报记录
     */
    @PutMapping("/tax-filing/{id}/status")
    public ResponseEntity<ApiResponse<TaxFiling>> updateTaxFilingStatus(
            @PathVariable Long id,
            @RequestParam Integer status,
            @RequestParam(required = false) String remark) {
        try {
            TaxFiling taxFiling = platformRevenueService.updateTaxFilingStatus(id, status, remark);
            return ResponseEntity.ok(ApiResponse.success("税务申报状态更新成功", taxFiling));
        } catch (RuntimeException e) {
            if (e.getMessage().contains("不存在")) {
                return ResponseEntity.status(HttpStatus.NOT_FOUND)
                        .body(ApiResponse.error(404, e.getMessage()));
            }
            return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                    .body(ApiResponse.error(400, e.getMessage()));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error("更新税务申报状态失败：" + e.getMessage()));
        }
    }
}
