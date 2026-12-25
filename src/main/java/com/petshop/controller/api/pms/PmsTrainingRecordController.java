package com.petshop.controller.api.pms;

import com.petshop.dto.ApiResponse;
import com.petshop.dto.pms.TrainingRecordDTO;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.Parameter;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.validation.annotation.Validated;
import org.springframework.web.bind.annotation.*;

import java.util.List;

/**
 * 培训记录控制器
 * 用于管理服务培训记录
 */
@RestController
@RequiredArgsConstructor
@RequestMapping("/api/admin/pms/training/records")
@Tag(name = "培训记录管理", description = "培训记录管理相关接口")
public class PmsTrainingRecordController {

    private static final Logger log = LoggerFactory.getLogger(PmsTrainingRecordController.class);

    @GetMapping
    @PreAuthorize("hasAuthority('admin:pms:training:record:list')")
    @Operation(summary = "获取培训记录列表", description = "获取培训记录列表")
    public ApiResponse<List<TrainingRecordDTO>> getTrainingRecordList(
            @RequestParam(required = false) Long trainingId,
            @RequestParam(required = false) Integer merchantId,
            @RequestParam(required = false) Integer attendanceStatus,
            @RequestParam(required = false) Integer passStatus,
            @RequestParam(defaultValue = "1") Integer page,
            @RequestParam(defaultValue = "10") Integer size
    ) {
        log.info("获取培训记录列表，trainingId: {}, merchantId: {}, attendanceStatus: {}, passStatus: {}, page: {}, size: {}", 
                trainingId, merchantId, attendanceStatus, passStatus, page, size);
        try {
            List<TrainingRecordDTO> recordList = List.of();
            return ApiResponse.success(recordList);
        } catch (Exception e) {
            log.error("获取培训记录列表失败", e);
            return ApiResponse.error("获取培训记录列表失败：" + e.getMessage());
        }
    }

    @GetMapping("/{id}")
    @PreAuthorize("hasAuthority('admin:pms:training:record:detail')")
    @Operation(summary = "获取培训记录详情", description = "获取指定培训记录的详细信息")
    public ApiResponse<TrainingRecordDTO> getTrainingRecordDetail(
            @Parameter(description = "记录 ID") @PathVariable Long id
    ) {
        log.info("获取培训记录详情，id: {}", id);
        try {
            TrainingRecordDTO recordDetail = new TrainingRecordDTO();
            return ApiResponse.success(recordDetail);
        } catch (Exception e) {
            log.error("获取培训记录详情失败，id: {}", id, e);
            return ApiResponse.error("获取培训记录详情失败：" + e.getMessage());
        }
    }

    @PutMapping("/{id}/score")
    @PreAuthorize("hasAuthority('admin:pms:training:record:score')")
    @Operation(summary = "录入培训成绩", description = "录入培训考核成绩")
    public ApiResponse<Void> updateTrainingScore(
            @Parameter(description = "记录 ID") @PathVariable Long id,
            @RequestParam Integer score,
            @RequestParam(required = false) String feedback
    ) {
        log.info("录入培训成绩，id: {}, score: {}, feedback: {}", id, score, feedback);
        try {
            return ApiResponse.success("录入成绩成功");
        } catch (Exception e) {
            log.error("录入培训成绩失败，id: {}", id, e);
            return ApiResponse.error("录入成绩失败：" + e.getMessage());
        }
    }

    @PutMapping("/{id}/certificate")
    @PreAuthorize("hasAuthority('admin:pms:training:record:certificate')")
    @Operation(summary = "颁发证书", description = "为培训合格人员颁发证书")
    public ApiResponse<Void> issueCertificate(
            @Parameter(description = "记录 ID") @PathVariable Long id,
            @RequestParam String certificateNo,
            @RequestParam(required = false) Integer validityPeriod
    ) {
        log.info("颁发培训证书，id: {}, certificateNo: {}, validityPeriod: {}", id, certificateNo, validityPeriod);
        try {
            return ApiResponse.success("颁发证书成功");
        } catch (Exception e) {
            log.error("颁发培训证书失败，id: {}", id, e);
            return ApiResponse.error("颁发证书失败：" + e.getMessage());
        }
    }

    @PostMapping("/batch-import")
    @PreAuthorize("hasAuthority('admin:pms:training:record:import')")
    @Operation(summary = "批量导入记录", description = "批量导入培训记录")
    public ApiResponse<Void> batchImportRecords(
            @Validated @RequestBody List<TrainingRecordDTO> records
    ) {
        log.info("批量导入培训记录，records size: {}", records.size());
        try {
            return ApiResponse.success("批量导入成功");
        } catch (Exception e) {
            log.error("批量导入培训记录失败", e);
            return ApiResponse.error("批量导入失败：" + e.getMessage());
        }
    }

    @GetMapping("/merchant/{merchantId}")
    @PreAuthorize("hasAuthority('admin:pms:training:record:merchant')")
    @Operation(summary = "获取商家培训记录", description = "获取指定商家的所有培训记录")
    public ApiResponse<List<TrainingRecordDTO>> getMerchantTrainingRecords(
            @Parameter(description = "商家 ID") @PathVariable Integer merchantId,
            @RequestParam(defaultValue = "1") Integer page,
            @RequestParam(defaultValue = "10") Integer size
    ) {
        log.info("获取商家培训记录，merchantId: {}, page: {}, size: {}", merchantId, page, size);
        try {
            List<TrainingRecordDTO> records = List.of();
            return ApiResponse.success(records);
        } catch (Exception e) {
            log.error("获取商家培训记录失败，merchantId: {}", merchantId, e);
            return ApiResponse.error("获取商家培训记录失败：" + e.getMessage());
        }
    }

    @GetMapping("/participant/{participantId}")
    @PreAuthorize("hasAuthority('admin:pms:training:record:participant')")
    @Operation(summary = "获取人员培训记录", description = "获取指定人员的所有培训记录")
    public ApiResponse<List<TrainingRecordDTO>> getParticipantTrainingRecords(
            @Parameter(description = "人员 ID") @PathVariable Integer participantId,
            @RequestParam(defaultValue = "1") Integer page,
            @RequestParam(defaultValue = "10") Integer size
    ) {
        log.info("获取人员培训记录，participantId: {}, page: {}, size: {}", participantId, page, size);
        try {
            List<TrainingRecordDTO> records = List.of();
            return ApiResponse.success(records);
        } catch (Exception e) {
            log.error("获取人员培训记录失败，participantId: {}", participantId, e);
            return ApiResponse.error("获取人员培训记录失败：" + e.getMessage());
        }
    }
}
