package com.petshop.controller.api.pms;

import com.petshop.dto.ApiResponse;
import com.petshop.dto.pms.ServiceTrainingDTO;
import com.petshop.dto.pms.TrainingRecordDTO;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.Parameter;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.validation.annotation.Validated;
import org.springframework.web.bind.annotation.*;

import java.util.List;

/**
 * 服务培训控制器
 * 用于管理平台服务培训相关事务
 */
@Slf4j
@RestController
@RequiredArgsConstructor
@RequestMapping("/api/admin/pms/service/trainings")
@Tag(name = "服务培训管理", description = "服务培训管理相关接口")
public class PmsServiceTrainingController {

    @GetMapping
    @PreAuthorize("hasAuthority('admin:pms:training:list')")
    @Operation(summary = "获取培训列表", description = "获取服务培训列表")
    public ApiResponse<List<ServiceTrainingDTO>> getTrainingList(
            @RequestParam(required = false) String status,
            @RequestParam(required = false) String type,
            @RequestParam(required = false) String keyword,
            @RequestParam(defaultValue = "1") Integer page,
            @RequestParam(defaultValue = "10") Integer size
    ) {
        log.info("获取服务培训列表，status: {}, type: {}, keyword: {}, page: {}, size: {}", 
                status, type, keyword, page, size);
        try {
            List<ServiceTrainingDTO> trainingList = List.of();
            return ApiResponse.success(trainingList);
        } catch (Exception e) {
            log.error("获取服务培训列表失败", e);
            return ApiResponse.error("获取培训列表失败：" + e.getMessage());
        }
    }

    @GetMapping("/{id}")
    @PreAuthorize("hasAuthority('admin:pms:training:detail')")
    @Operation(summary = "获取培训详情", description = "获取指定培训的详细信息")
    public ApiResponse<ServiceTrainingDTO> getTrainingDetail(
            @Parameter(description = "培训 ID") @PathVariable Long id
    ) {
        log.info("获取服务培训详情，id: {}", id);
        try {
            ServiceTrainingDTO trainingDetail = new ServiceTrainingDTO();
            return ApiResponse.success(trainingDetail);
        } catch (Exception e) {
            log.error("获取服务培训详情失败，id: {}", id, e);
            return ApiResponse.error("获取培训详情失败：" + e.getMessage());
        }
    }

    @PostMapping
    @PreAuthorize("hasAuthority('admin:pms:training:create')")
    @Operation(summary = "创建培训", description = "创建新的服务培训")
    public ApiResponse<ServiceTrainingDTO> createTraining(
            @Validated @RequestBody ServiceTrainingDTO request
    ) {
        log.info("创建服务培训，name: {}, type: {}", request.getTrainingName(), request.getTrainingType());
        try {
            ServiceTrainingDTO training = new ServiceTrainingDTO();
            return ApiResponse.success(training);
        } catch (Exception e) {
            log.error("创建服务培训失败", e);
            return ApiResponse.error("创建培训失败：" + e.getMessage());
        }
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasAuthority('admin:pms:training:update')")
    @Operation(summary = "更新培训", description = "更新服务培训信息")
    public ApiResponse<ServiceTrainingDTO> updateTraining(
            @Parameter(description = "培训 ID") @PathVariable Long id,
            @Validated @RequestBody ServiceTrainingDTO request
    ) {
        log.info("更新服务培训，id: {}, name: {}", id, request.getTrainingName());
        try {
            ServiceTrainingDTO training = new ServiceTrainingDTO();
            return ApiResponse.success(training);
        } catch (Exception e) {
            log.error("更新服务培训失败，id: {}", id, e);
            return ApiResponse.error("更新培训失败：" + e.getMessage());
        }
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasAuthority('admin:pms:training:delete')")
    @Operation(summary = "删除培训", description = "删除指定的服务培训")
    public ApiResponse<Void> deleteTraining(
            @Parameter(description = "培训 ID") @PathVariable Long id
    ) {
        log.info("删除服务培训，id: {}", id);
        try {
            return ApiResponse.success("删除培训成功");
        } catch (Exception e) {
            log.error("删除服务培训失败，id: {}", id, e);
            return ApiResponse.error("删除培训失败：" + e.getMessage());
        }
    }

    @PostMapping("/{id}/publish")
    @PreAuthorize("hasAuthority('admin:pms:training:publish')")
    @Operation(summary = "发布培训", description = "发布服务培训")
    public ApiResponse<Void> publishTraining(
            @Parameter(description = "培训 ID") @PathVariable Long id
    ) {
        log.info("发布服务培训，id: {}", id);
        try {
            return ApiResponse.success("发布培训成功");
        } catch (Exception e) {
            log.error("发布服务培训失败，id: {}", id, e);
            return ApiResponse.error("发布培训失败：" + e.getMessage());
        }
    }

    @PostMapping("/{id}/cancel")
    @PreAuthorize("hasAuthority('admin:pms:training:cancel')")
    @Operation(summary = "取消培训", description = "取消服务培训")
    public ApiResponse<Void> cancelTraining(
            @Parameter(description = "培训 ID") @PathVariable Long id
    ) {
        log.info("取消服务培训，id: {}", id);
        try {
            return ApiResponse.success("取消培训成功");
        } catch (Exception e) {
            log.error("取消服务培训失败，id: {}", id, e);
            return ApiResponse.error("取消培训失败：" + e.getMessage());
        }
    }

    @GetMapping("/{id}/participants")
    @PreAuthorize("hasAuthority('admin:pms:training:participants')")
    @Operation(summary = "获取参训人员列表", description = "获取培训的参训人员列表")
    public ApiResponse<List<TrainingRecordDTO>> getParticipants(
            @Parameter(description = "培训 ID") @PathVariable Long id,
            @RequestParam(defaultValue = "1") Integer page,
            @RequestParam(defaultValue = "10") Integer size
    ) {
        log.info("获取培训参训人员列表，id: {}, page: {}, size: {}", id, page, size);
        try {
            List<TrainingRecordDTO> participants = List.of();
            return ApiResponse.success(participants);
        } catch (Exception e) {
            log.error("获取培训参训人员列表失败，id: {}", id, e);
            return ApiResponse.error("获取参训人员列表失败：" + e.getMessage());
        }
    }
}
