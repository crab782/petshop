package com.petshop.finance.controller;

import com.petshop.dto.ApiResponse;
import com.petshop.finance.entity.CollectionRecord;
import com.petshop.finance.service.CollectionRecordService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.Parameter;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;
import java.util.Map;

/**
 * 催收记录控制器
 */
@RestController
@RequestMapping("/api/finance/collection")
@Tag(name = "催收管理", description = "催收记录相关API")
public class CollectionRecordController {

    @Autowired
    private CollectionRecordService collectionRecordService;

    @GetMapping("/records")
    @Operation(summary = "催收记录列表", description = "获取催收记录列表（管理员）")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<List<CollectionRecord>>> getRecords(
            @Parameter(description = "催收状态") @RequestParam(required = false) String status,
            @Parameter(description = "催收方式") @RequestParam(required = false) String method,
            @Parameter(description = "用户ID") @RequestParam(required = false) Integer userId,
            @Parameter(description = "商家ID") @RequestParam(required = false) Integer merchantId) {

        List<CollectionRecord> records;

        if (status != null) {
            records = collectionRecordService.findByStatus(status);
        } else if (method != null) {
            records = collectionRecordService.findByMethod(method);
        } else if (userId != null) {
            records = collectionRecordService.findByUserId(userId);
        } else if (merchantId != null) {
            records = collectionRecordService.findByMerchantId(merchantId);
        } else {
            records = collectionRecordService.getCollectionStatistics().containsKey("allRecords")
                    ? (List<CollectionRecord>) collectionRecordService.getCollectionStatistics().get("allRecords")
                    : List.of();
        }

        return ResponseEntity.ok(ApiResponse.success(records));
    }

    @PostMapping("/record")
    @Operation(summary = "创建催收记录", description = "创建新的催收记录")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<CollectionRecord>> createRecord(
            @RequestBody CollectionRecord record) {
        CollectionRecord created = collectionRecordService.create(record);
        return ResponseEntity.ok(ApiResponse.success("创建成功", created));
    }

    @PutMapping("/record/{id}")
    @Operation(summary = "更新催收记录", description = "更新指定的催收记录")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<CollectionRecord>> updateRecord(
            @Parameter(description = "催收记录ID") @PathVariable Integer id,
            @RequestBody CollectionRecord record) {
        record.setId(id);
        CollectionRecord updated = collectionRecordService.update(record);
        return ResponseEntity.ok(ApiResponse.success("更新成功", updated));
    }

    @GetMapping("/record/{id}")
    @Operation(summary = "查询催收记录详情", description = "根据ID查询催收记录详情")
    public ResponseEntity<ApiResponse<CollectionRecord>> getRecordById(
            @Parameter(description = "催收记录ID") @PathVariable Integer id) {
        CollectionRecord record = collectionRecordService.findById(id);
        if (record == null) {
            return ResponseEntity.ok(ApiResponse.error(404, "催收记录不存在"));
        }
        return ResponseEntity.ok(ApiResponse.success(record));
    }

    @PutMapping("/record/{id}/status")
    @Operation(summary = "更新催收状态", description = "更新催收记录的状态")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<CollectionRecord>> updateStatus(
            @Parameter(description = "催收记录ID") @PathVariable Integer id,
            @Parameter(description = "新状态") @RequestParam String status,
            @Parameter(description = "备注") @RequestParam(required = false) String note) {
        CollectionRecord record = collectionRecordService.updateStatus(id, status, note);
        return ResponseEntity.ok(ApiResponse.success("状态更新成功", record));
    }

    @PutMapping("/record/{id}/promised-date")
    @Operation(summary = "设置承诺还款日期", description = "设置承诺还款日期")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<CollectionRecord>> setPromisedPaymentDate(
            @Parameter(description = "催收记录ID") @PathVariable Integer id,
            @Parameter(description = "承诺还款日期") @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate promisedDate) {
        CollectionRecord record = collectionRecordService.setPromisedPaymentDate(id, promisedDate);
        return ResponseEntity.ok(ApiResponse.success("承诺还款日期设置成功", record));
    }

    @PutMapping("/record/{id}/assign")
    @Operation(summary = "分配催收员", description = "为催收记录分配催收员")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<CollectionRecord>> assignCollector(
            @Parameter(description = "催收记录ID") @PathVariable Integer id,
            @Parameter(description = "催收员ID") @RequestParam Integer collectorId) {
        CollectionRecord record = collectionRecordService.assignCollector(id, collectorId);
        return ResponseEntity.ok(ApiResponse.success("催收员分配成功", record));
    }

    @GetMapping("/user/{userId}")
    @Operation(summary = "查询用户催收记录", description = "查询指定用户的催收记录")
    @PreAuthorize("hasRole('ADMIN') or #userId == authentication.principal.id")
    public ResponseEntity<ApiResponse<List<CollectionRecord>>> getUserRecords(
            @Parameter(description = "用户ID") @PathVariable Integer userId) {
        List<CollectionRecord> records = collectionRecordService.findByUserId(userId);
        return ResponseEntity.ok(ApiResponse.success(records));
    }

    @GetMapping("/merchant/{merchantId}")
    @Operation(summary = "查询商家催收记录", description = "查询指定商家的催收记录")
    public ResponseEntity<ApiResponse<List<CollectionRecord>>> getMerchantRecords(
            @Parameter(description = "商家ID") @PathVariable Integer merchantId) {
        List<CollectionRecord> records = collectionRecordService.findByMerchantId(merchantId);
        return ResponseEntity.ok(ApiResponse.success(records));
    }

    @GetMapping("/status/{status}")
    @Operation(summary = "按状态查询催收记录", description = "查询指定状态的催收记录")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<List<CollectionRecord>>> getByStatus(
            @Parameter(description = "催收状态") @PathVariable String status) {
        List<CollectionRecord> records = collectionRecordService.findByStatus(status);
        return ResponseEntity.ok(ApiResponse.success(records));
    }

    @GetMapping("/method/{method}")
    @Operation(summary = "按催收方式查询", description = "查询指定催收方式的记录")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<List<CollectionRecord>>> getByMethod(
            @Parameter(description = "催收方式") @PathVariable String method) {
        List<CollectionRecord> records = collectionRecordService.findByMethod(method);
        return ResponseEntity.ok(ApiResponse.success(records));
    }

    @GetMapping("/loan")
    @Operation(summary = "按贷款查询催收记录", description = "查询指定贷款的催收记录")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<List<CollectionRecord>>> getByLoan(
            @Parameter(description = "贷款类型") @RequestParam String loanType,
            @Parameter(description = "贷款ID") @RequestParam Integer loanId) {
        List<CollectionRecord> records = collectionRecordService.findByLoan(loanType, loanId);
        return ResponseEntity.ok(ApiResponse.success(records));
    }

    @GetMapping("/collector/{collectorId}")
    @Operation(summary = "查询催收员的记录", description = "查询指定催收员的催收记录")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<List<CollectionRecord>>> getByCollector(
            @Parameter(description = "催收员ID") @PathVariable Integer collectorId) {
        List<CollectionRecord> records = collectionRecordService.findByCollectorId(collectorId);
        return ResponseEntity.ok(ApiResponse.success(records));
    }

    @GetMapping("/overdue-days/{days}")
    @Operation(summary = "查询逾期天数超过阈值的记录", description = "查询逾期天数超过指定天数的催收记录")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<List<CollectionRecord>>> getByOverdueDays(
            @Parameter(description = "逾期天数阈值") @PathVariable Integer days) {
        List<CollectionRecord> records = collectionRecordService.findByOverdueDaysAbove(days);
        return ResponseEntity.ok(ApiResponse.success(records));
    }

    @GetMapping("/overdue-amount/{amount}")
    @Operation(summary = "查询逾期金额超过阈值的记录", description = "查询逾期金额超过指定金额的催收记录")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<List<CollectionRecord>>> getByOverdueAmount(
            @Parameter(description = "逾期金额阈值") @PathVariable BigDecimal amount) {
        List<CollectionRecord> records = collectionRecordService.findByOverdueAmountAbove(amount);
        return ResponseEntity.ok(ApiResponse.success(records));
    }

    @GetMapping("/reminders")
    @Operation(summary = "催收提醒列表", description = "获取需要催收提醒的记录")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<List<CollectionRecord>>> getReminders(
            @Parameter(description = "提前天数") @RequestParam(defaultValue = "3") int days) {
        List<CollectionRecord> records = collectionRecordService.findUpcomingReminders(days);
        return ResponseEntity.ok(ApiResponse.success(records));
    }

    @PostMapping("/record/{id}/send-reminder")
    @Operation(summary = "发送催收提醒", description = "发送催收提醒通知")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<Boolean>> sendReminder(
            @Parameter(description = "催收记录ID") @PathVariable Integer id) {
        CollectionRecord record = collectionRecordService.findById(id);
        if (record == null) {
            return ResponseEntity.ok(ApiResponse.error(404, "催收记录不存在"));
        }
        boolean success = collectionRecordService.sendCollectionReminder(record);
        return ResponseEntity.ok(ApiResponse.success(success, success ? "提醒发送成功" : "提醒发送失败"));
    }

    @GetMapping("/statistics")
    @Operation(summary = "催收统计数据", description = "获取催收统计数据")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<Map<String, Object>>> getStatistics() {
        Map<String, Object> statistics = collectionRecordService.getCollectionStatistics();
        return ResponseEntity.ok(ApiResponse.success(statistics));
    }

    @GetMapping("/user/{userId}/overdue-amount")
    @Operation(summary = "用户逾期金额", description = "计算指定用户的总逾期金额")
    @PreAuthorize("hasRole('ADMIN') or #userId == authentication.principal.id")
    public ResponseEntity<ApiResponse<BigDecimal>> getUserOverdueAmount(
            @Parameter(description = "用户ID") @PathVariable Integer userId) {
        BigDecimal amount = collectionRecordService.sumOverdueAmountByUserId(userId);
        return ResponseEntity.ok(ApiResponse.success(amount));
    }

    @GetMapping("/merchant/{merchantId}/overdue-amount")
    @Operation(summary = "商家逾期金额", description = "计算指定商家的总逾期金额")
    public ResponseEntity<ApiResponse<BigDecimal>> getMerchantOverdueAmount(
            @Parameter(description = "商家ID") @PathVariable Integer merchantId) {
        BigDecimal amount = collectionRecordService.sumOverdueAmountByMerchantId(merchantId);
        return ResponseEntity.ok(ApiResponse.success(amount));
    }

    @DeleteMapping("/record/{id}")
    @Operation(summary = "删除催收记录", description = "删除指定的催收记录")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<Boolean>> deleteRecord(
            @Parameter(description = "催收记录ID") @PathVariable Integer id) {
        collectionRecordService.delete(id);
        return ResponseEntity.ok(ApiResponse.success(true, "删除成功"));
    }

    @DeleteMapping("/records")
    @Operation(summary = "批量删除催收记录", description = "批量删除催收记录")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<Boolean>> batchDeleteRecords(
            @RequestBody List<Integer> ids) {
        collectionRecordService.batchDelete(ids);
        return ResponseEntity.ok(ApiResponse.success(true, "批量删除成功"));
    }
}
