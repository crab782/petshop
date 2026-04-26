package com.petshop.controller.api;

import com.petshop.dto.ApiResponse;
import com.petshop.dto.pms.*;
import com.petshop.security.annotation.RequirePermission;
import com.petshop.security.model.MerchantUserDetails;
import com.petshop.service.pms.*;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.validation.annotation.Validated;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/merchant/pms/technicians")
@Tag(name = "PMS 技师管理", description = "技师/兽医管理相关接口")
@Slf4j
public class PmsTechnicianController {

    @Autowired
    private PmsTechnicianService technicianService;

    @Autowired
    private PmsTechnicianScheduleService scheduleService;

    @Autowired
    private PmsTechnicianLeaveService leaveService;

    @Autowired
    private PmsTechnicianTrainingService trainingService;

    @Autowired
    private PmsTechnicianAssessmentService assessmentService;

    @Autowired
    private PmsTechnicianCommissionService commissionService;

    @Operation(summary = "获取技师列表", description = "获取当前商家的所有技师列表")
    @GetMapping
    @RequirePermission(value = {"pms_technician:view"}, roles = {"owner", "manager"})
    public ResponseEntity<ApiResponse<List<TechnicianDTO>>> getTechnicians() {
        try {
            MerchantUserDetails userDetails = getCurrentUser();
            log.info("获取技师列表：merchantId={}", userDetails.getMerchantId());

            List<TechnicianDTO> technicians = technicianService.findByMerchantId(userDetails.getMerchantId());
            return ResponseEntity.ok(ApiResponse.success(technicians));
        } catch (Exception e) {
            log.error("获取技师列表失败：{}", e.getMessage(), e);
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error(500, "获取技师列表失败：" + e.getMessage()));
        }
    }

    @Operation(summary = "获取技师详情", description = "根据技师 ID 获取详细信息")
    @GetMapping("/{id}")
    @RequirePermission(value = {"pms_technician:view"}, roles = {"owner", "manager"})
    public ResponseEntity<ApiResponse<TechnicianDTO>> getTechnicianDetail(@PathVariable Integer id) {
        try {
            MerchantUserDetails userDetails = getCurrentUser();
            log.info("获取技师详情：id={}, merchantId={}", id, userDetails.getMerchantId());

            TechnicianDTO technician = technicianService.findById(id);
            if (technician == null || !technician.getMerchantId().equals(userDetails.getMerchantId())) {
                return ResponseEntity.status(HttpStatus.NOT_FOUND)
                        .body(ApiResponse.error(404, "技师不存在"));
            }

            return ResponseEntity.ok(ApiResponse.success(technician));
        } catch (Exception e) {
            log.error("获取技师详情失败：{}", e.getMessage(), e);
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error(500, "获取技师详情失败：" + e.getMessage()));
        }
    }

    @Operation(summary = "创建技师", description = "创建新的技师信息")
    @PostMapping
    @RequirePermission(value = {"pms_technician:create"}, roles = {"owner"})
    public ResponseEntity<ApiResponse<Map<String, Object>>> createTechnician(
            @RequestBody @Validated TechnicianCreateRequest request) {
        try {
            MerchantUserDetails userDetails = getCurrentUser();
            log.info("创建技师：merchantId={}, employeeNo={}", userDetails.getMerchantId(), request.getEmployeeNo());

            TechnicianDTO technician = technicianService.create(userDetails.getMerchantId(), request);

            Map<String, Object> response = new HashMap<>();
            response.put("id", technician.getId());
            response.put("employeeNo", technician.getEmployeeNo());
            response.put("name", technician.getName());

            return ResponseEntity.status(HttpStatus.CREATED)
                    .body(ApiResponse.success("技师创建成功", response));
        } catch (RuntimeException e) {
            log.error("创建技师失败：{}", e.getMessage());
            return ResponseEntity.badRequest()
                    .body(ApiResponse.error(400, e.getMessage()));
        } catch (Exception e) {
            log.error("创建技师异常：{}", e.getMessage(), e);
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error(500, "创建技师失败：" + e.getMessage()));
        }
    }

    @Operation(summary = "更新技师信息", description = "修改技师的基本信息")
    @PutMapping("/{id}")
    @RequirePermission(value = {"pms_technician:edit"}, roles = {"owner", "manager"})
    public ResponseEntity<ApiResponse<TechnicianDTO>> updateTechnician(
            @PathVariable Integer id,
            @RequestBody @Validated TechnicianUpdateRequest request) {
        try {
            MerchantUserDetails userDetails = getCurrentUser();
            log.info("更新技师信息：id={}, merchantId={}", id, userDetails.getMerchantId());

            TechnicianDTO technician = technicianService.update(id, userDetails.getMerchantId(), request);
            return ResponseEntity.ok(ApiResponse.success("技师信息更新成功", technician));
        } catch (RuntimeException e) {
            log.error("更新技师信息失败：{}", e.getMessage());
            return ResponseEntity.badRequest()
                    .body(ApiResponse.error(400, e.getMessage()));
        } catch (Exception e) {
            log.error("更新技师信息异常：{}", e.getMessage(), e);
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error(500, "更新技师信息失败：" + e.getMessage()));
        }
    }

    @Operation(summary = "删除技师", description = "删除指定的技师信息")
    @DeleteMapping("/{id}")
    @RequirePermission(value = {"pms_technician:delete"}, roles = {"owner"})
    public ResponseEntity<ApiResponse<Map<String, Boolean>>> deleteTechnician(@PathVariable Integer id) {
        try {
            MerchantUserDetails userDetails = getCurrentUser();
            log.info("删除技师：id={}, merchantId={}", id, userDetails.getMerchantId());

            technicianService.delete(id, userDetails.getMerchantId());

            Map<String, Boolean> response = new HashMap<>();
            response.put("success", true);
            return ResponseEntity.ok(ApiResponse.success("技师删除成功", response));
        } catch (RuntimeException e) {
            log.error("删除技师失败：{}", e.getMessage());
            return ResponseEntity.badRequest()
                    .body(ApiResponse.error(400, e.getMessage()));
        } catch (Exception e) {
            log.error("删除技师异常：{}", e.getMessage(), e);
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error(500, "删除技师失败：" + e.getMessage()));
        }
    }

    @Operation(summary = "获取技师技能", description = "获取技师的技能等级列表")
    @GetMapping("/{id}/skills")
    @RequirePermission(value = {"pms_technician:view"}, roles = {"owner", "manager"})
    public ResponseEntity<ApiResponse<List<TechnicianSkillDTO>>> getTechnicianSkills(@PathVariable Integer id) {
        try {
            MerchantUserDetails userDetails = getCurrentUser();
            log.info("获取技师技能：technicianId={}, merchantId={}", id, userDetails.getMerchantId());

            List<TechnicianSkillDTO> skills = technicianService.getTechnicianSkills(id, userDetails.getMerchantId());
            return ResponseEntity.ok(ApiResponse.success(skills));
        } catch (Exception e) {
            log.error("获取技师技能失败：{}", e.getMessage(), e);
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error(500, "获取技师技能失败：" + e.getMessage()));
        }
    }

    @Operation(summary = "更新技师技能", description = "更新技师的技能等级")
    @PutMapping("/{id}/skills")
    @RequirePermission(value = {"pms_technician:edit"}, roles = {"owner", "manager"})
    public ResponseEntity<ApiResponse<List<TechnicianSkillDTO>>> updateTechnicianSkills(
            @PathVariable Integer id,
            @RequestBody List<TechnicianSkillUpdateRequest> skills) {
        try {
            MerchantUserDetails userDetails = getCurrentUser();
            log.info("更新技师技能：technicianId={}, merchantId={}", id, userDetails.getMerchantId());

            List<TechnicianSkillDTO> updatedSkills = technicianService.updateTechnicianSkills(
                    id, userDetails.getMerchantId(), skills);
            return ResponseEntity.ok(ApiResponse.success("技师技能更新成功", updatedSkills));
        } catch (Exception e) {
            log.error("更新技师技能失败：{}", e.getMessage(), e);
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error(500, "更新技师技能失败：" + e.getMessage()));
        }
    }

    @Operation(summary = "获取排班列表", description = "获取技师的排班列表")
    @GetMapping("/schedules")
    @RequirePermission(value = {"pms_technician:view"}, roles = {"owner", "manager"})
    public ResponseEntity<ApiResponse<List<TechnicianScheduleDTO>>> getSchedules(
            @RequestParam(required = false) Integer technicianId,
            @RequestParam(required = false) LocalDate startDate,
            @RequestParam(required = false) LocalDate endDate) {
        try {
            MerchantUserDetails userDetails = getCurrentUser();
            log.info("获取排班列表：merchantId={}, technicianId={}", userDetails.getMerchantId(), technicianId);

            List<TechnicianScheduleDTO> schedules;
            if (technicianId != null) {
                schedules = scheduleService.findByTechnicianId(technicianId, userDetails.getMerchantId());
            } else if (startDate != null && endDate != null) {
                schedules = scheduleService.findByDateRange(userDetails.getMerchantId(), startDate, endDate);
            } else {
                schedules = scheduleService.findByMerchantId(userDetails.getMerchantId());
            }

            return ResponseEntity.ok(ApiResponse.success(schedules));
        } catch (Exception e) {
            log.error("获取排班列表失败：{}", e.getMessage(), e);
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error(500, "获取排班列表失败：" + e.getMessage()));
        }
    }

    @Operation(summary = "创建排班", description = "为技师创建排班")
    @PostMapping("/schedules")
    @RequirePermission(value = {"pms_technician:create"}, roles = {"owner", "manager"})
    public ResponseEntity<ApiResponse<Map<String, Object>>> createSchedule(
            @RequestBody @Validated TechnicianScheduleCreateRequest request) {
        try {
            MerchantUserDetails userDetails = getCurrentUser();
            log.info("创建排班：merchantId={}, technicianId={}", userDetails.getMerchantId(), request.getTechnicianId());

            TechnicianScheduleDTO schedule = scheduleService.create(userDetails.getMerchantId(), request);

            Map<String, Object> response = new HashMap<>();
            response.put("id", schedule.getId());
            response.put("technicianId", schedule.getTechnicianId());
            response.put("workDate", schedule.getWorkDate());

            return ResponseEntity.status(HttpStatus.CREATED)
                    .body(ApiResponse.success("排班创建成功", response));
        } catch (RuntimeException e) {
            log.error("创建排班失败：{}", e.getMessage());
            return ResponseEntity.badRequest()
                    .body(ApiResponse.error(400, e.getMessage()));
        } catch (Exception e) {
            log.error("创建排班异常：{}", e.getMessage(), e);
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error(500, "创建排班失败：" + e.getMessage()));
        }
    }

    @Operation(summary = "删除排班", description = "删除指定的排班记录")
    @DeleteMapping("/schedules/{id}")
    @RequirePermission(value = {"pms_technician:delete"}, roles = {"owner", "manager"})
    public ResponseEntity<ApiResponse<Map<String, Boolean>>> deleteSchedule(@PathVariable Integer id) {
        try {
            MerchantUserDetails userDetails = getCurrentUser();
            log.info("删除排班：id={}, merchantId={}", id, userDetails.getMerchantId());

            scheduleService.delete(id, userDetails.getMerchantId());

            Map<String, Boolean> response = new HashMap<>();
            response.put("success", true);
            return ResponseEntity.ok(ApiResponse.success("排班删除成功", response));
        } catch (RuntimeException e) {
            log.error("删除排班失败：{}", e.getMessage());
            return ResponseEntity.badRequest()
                    .body(ApiResponse.error(400, e.getMessage()));
        } catch (Exception e) {
            log.error("删除排班异常：{}", e.getMessage(), e);
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error(500, "删除排班失败：" + e.getMessage()));
        }
    }

    @Operation(summary = "获取请假列表", description = "获取技师的请假申请列表")
    @GetMapping("/leaves")
    @RequirePermission(value = {"pms_technician:view"}, roles = {"owner", "manager"})
    public ResponseEntity<ApiResponse<List<TechnicianLeaveDTO>>> getLeaves(
            @RequestParam(required = false) Integer technicianId) {
        try {
            MerchantUserDetails userDetails = getCurrentUser();
            log.info("获取请假列表：merchantId={}, technicianId={}", userDetails.getMerchantId(), technicianId);

            List<TechnicianLeaveDTO> leaves;
            if (technicianId != null) {
                leaves = leaveService.findByTechnicianId(technicianId, userDetails.getMerchantId());
            } else {
                leaves = leaveService.findByMerchantId(userDetails.getMerchantId());
            }

            return ResponseEntity.ok(ApiResponse.success(leaves));
        } catch (Exception e) {
            log.error("获取请假列表失败：{}", e.getMessage(), e);
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error(500, "获取请假列表失败：" + e.getMessage()));
        }
    }

    @Operation(summary = "创建请假申请", description = "提交请假申请")
    @PostMapping("/leaves")
    @RequirePermission(value = {"pms_technician:create"}, roles = {"owner", "manager", "technician"})
    public ResponseEntity<ApiResponse<Map<String, Object>>> createLeave(
            @RequestBody @Validated TechnicianLeaveCreateRequest request) {
        try {
            MerchantUserDetails userDetails = getCurrentUser();
            log.info("创建请假申请：merchantId={}, technicianId={}", userDetails.getMerchantId(), request.getTechnicianId());

            TechnicianLeaveDTO leave = leaveService.create(userDetails.getMerchantId(), request);

            Map<String, Object> response = new HashMap<>();
            response.put("id", leave.getId());
            response.put("technicianId", leave.getTechnicianId());
            response.put("approveStatus", leave.getApproveStatus());

            return ResponseEntity.status(HttpStatus.CREATED)
                    .body(ApiResponse.success("请假申请提交成功", response));
        } catch (RuntimeException e) {
            log.error("创建请假申请失败：{}", e.getMessage());
            return ResponseEntity.badRequest()
                    .body(ApiResponse.error(400, e.getMessage()));
        } catch (Exception e) {
            log.error("创建请假申请异常：{}", e.getMessage(), e);
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error(500, "创建请假申请失败：" + e.getMessage()));
        }
    }

    @Operation(summary = "审批请假", description = "审批请假申请")
    @PutMapping("/leaves/{id}")
    @RequirePermission(value = {"pms_technician:approve"}, roles = {"owner", "manager"})
    public ResponseEntity<ApiResponse<TechnicianLeaveDTO>> approveLeave(
            @PathVariable Integer id,
            @RequestBody @Validated TechnicianLeaveApproveRequest request) {
        try {
            MerchantUserDetails userDetails = getCurrentUser();
            log.info("审批请假：id={}, merchantId={}, approveStatus={}", id, userDetails.getMerchantId(), request.getApproveStatus());

            TechnicianLeaveDTO leave = leaveService.approve(id, userDetails.getMerchantId(), request);
            return ResponseEntity.ok(ApiResponse.success("请假审批完成", leave));
        } catch (RuntimeException e) {
            log.error("审批请假失败：{}", e.getMessage());
            return ResponseEntity.badRequest()
                    .body(ApiResponse.error(400, e.getMessage()));
        } catch (Exception e) {
            log.error("审批请假异常：{}", e.getMessage(), e);
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error(500, "审批请假失败：" + e.getMessage()));
        }
    }

    @Operation(summary = "获取培训记录", description = "获取技师的培训记录")
    @GetMapping("/trainings")
    @RequirePermission(value = {"pms_technician:view"}, roles = {"owner", "manager"})
    public ResponseEntity<ApiResponse<List<TechnicianTrainingDTO>>> getTrainings(
            @RequestParam(required = false) Integer technicianId) {
        try {
            MerchantUserDetails userDetails = getCurrentUser();
            log.info("获取培训记录：merchantId={}, technicianId={}", userDetails.getMerchantId(), technicianId);

            List<TechnicianTrainingDTO> trainings;
            if (technicianId != null) {
                trainings = trainingService.findByTechnicianId(technicianId, userDetails.getMerchantId());
            } else {
                trainings = trainingService.findByMerchantId(userDetails.getMerchantId());
            }

            return ResponseEntity.ok(ApiResponse.success(trainings));
        } catch (Exception e) {
            log.error("获取培训记录失败：{}", e.getMessage(), e);
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error(500, "获取培训记录失败：" + e.getMessage()));
        }
    }

    @Operation(summary = "添加培训记录", description = "为技师添加培训记录")
    @PostMapping("/trainings")
    @RequirePermission(value = {"pms_technician:create"}, roles = {"owner", "manager"})
    public ResponseEntity<ApiResponse<Map<String, Object>>> createTraining(
            @RequestBody @Validated TechnicianTrainingCreateRequest request) {
        try {
            MerchantUserDetails userDetails = getCurrentUser();
            log.info("添加培训记录：merchantId={}, technicianId={}", userDetails.getMerchantId(), request.getTechnicianId());

            TechnicianTrainingDTO training = trainingService.create(userDetails.getMerchantId(), request);

            Map<String, Object> response = new HashMap<>();
            response.put("id", training.getId());
            response.put("trainingName", training.getTrainingName());

            return ResponseEntity.status(HttpStatus.CREATED)
                    .body(ApiResponse.success("培训记录添加成功", response));
        } catch (RuntimeException e) {
            log.error("添加培训记录失败：{}", e.getMessage());
            return ResponseEntity.badRequest()
                    .body(ApiResponse.error(400, e.getMessage()));
        } catch (Exception e) {
            log.error("添加培训记录异常：{}", e.getMessage(), e);
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error(500, "添加培训记录失败：" + e.getMessage()));
        }
    }

    @Operation(summary = "获取考核记录", description = "获取技师的考核记录")
    @GetMapping("/assessments")
    @RequirePermission(value = {"pms_technician:view"}, roles = {"owner", "manager"})
    public ResponseEntity<ApiResponse<List<TechnicianAssessmentDTO>>> getAssessments(
            @RequestParam(required = false) Integer technicianId) {
        try {
            MerchantUserDetails userDetails = getCurrentUser();
            log.info("获取考核记录：merchantId={}, technicianId={}", userDetails.getMerchantId(), technicianId);

            List<TechnicianAssessmentDTO> assessments;
            if (technicianId != null) {
                assessments = assessmentService.findByTechnicianId(technicianId, userDetails.getMerchantId());
            } else {
                assessments = assessmentService.findByMerchantId(userDetails.getMerchantId());
            }

            return ResponseEntity.ok(ApiResponse.success(assessments));
        } catch (Exception e) {
            log.error("获取考核记录失败：{}", e.getMessage(), e);
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error(500, "获取考核记录失败：" + e.getMessage()));
        }
    }

    @Operation(summary = "添加考核记录", description = "为技师添加考核记录")
    @PostMapping("/assessments")
    @RequirePermission(value = {"pms_technician:create"}, roles = {"owner", "manager"})
    public ResponseEntity<ApiResponse<Map<String, Object>>> createAssessment(
            @RequestBody @Validated TechnicianAssessmentCreateRequest request) {
        try {
            MerchantUserDetails userDetails = getCurrentUser();
            log.info("添加考核记录：merchantId={}, technicianId={}", userDetails.getMerchantId(), request.getTechnicianId());

            TechnicianAssessmentDTO assessment = assessmentService.create(userDetails.getMerchantId(), request);

            Map<String, Object> response = new HashMap<>();
            response.put("id", assessment.getId());
            response.put("performanceLevel", assessment.getPerformanceLevel());

            return ResponseEntity.status(HttpStatus.CREATED)
                    .body(ApiResponse.success("考核记录添加成功", response));
        } catch (RuntimeException e) {
            log.error("添加考核记录失败：{}", e.getMessage());
            return ResponseEntity.badRequest()
                    .body(ApiResponse.error(400, e.getMessage()));
        } catch (Exception e) {
            log.error("添加考核记录异常：{}", e.getMessage(), e);
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error(500, "添加考核记录失败：" + e.getMessage()));
        }
    }

    @Operation(summary = "获取佣金结算", description = "获取技师的佣金结算记录")
    @GetMapping("/commissions")
    @RequirePermission(value = {"pms_technician:view"}, roles = {"owner", "manager"})
    public ResponseEntity<ApiResponse<List<TechnicianCommissionDTO>>> getCommissions(
            @RequestParam(required = false) Integer technicianId) {
        try {
            MerchantUserDetails userDetails = getCurrentUser();
            log.info("获取佣金结算：merchantId={}, technicianId={}", userDetails.getMerchantId(), technicianId);

            List<TechnicianCommissionDTO> commissions;
            if (technicianId != null) {
                commissions = commissionService.findByTechnicianId(technicianId, userDetails.getMerchantId());
            } else {
                commissions = commissionService.findByMerchantId(userDetails.getMerchantId());
            }

            return ResponseEntity.ok(ApiResponse.success(commissions));
        } catch (Exception e) {
            log.error("获取佣金结算失败：{}", e.getMessage(), e);
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error(500, "获取佣金结算失败：" + e.getMessage()));
        }
    }

    @Operation(summary = "创建佣金结算", description = "为技师创建佣金结算")
    @PostMapping("/commissions")
    @RequirePermission(value = {"pms_technician:create"}, roles = {"owner"})
    public ResponseEntity<ApiResponse<Map<String, Object>>> createCommission(
            @RequestBody @Validated TechnicianCommissionCreateRequest request) {
        try {
            MerchantUserDetails userDetails = getCurrentUser();
            log.info("创建佣金结算：merchantId={}, technicianId={}", userDetails.getMerchantId(), request.getTechnicianId());

            TechnicianCommissionDTO commission = commissionService.create(userDetails.getMerchantId(), request);

            Map<String, Object> response = new HashMap<>();
            response.put("id", commission.getId());
            response.put("actualCommission", commission.getActualCommission());

            return ResponseEntity.status(HttpStatus.CREATED)
                    .body(ApiResponse.success("佣金结算创建成功", response));
        } catch (RuntimeException e) {
            log.error("创建佣金结算失败：{}", e.getMessage());
            return ResponseEntity.badRequest()
                    .body(ApiResponse.error(400, e.getMessage()));
        } catch (Exception e) {
            log.error("创建佣金结算异常：{}", e.getMessage(), e);
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error(500, "创建佣金结算失败：" + e.getMessage()));
        }
    }

    private MerchantUserDetails getCurrentUser() {
        Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
        if (authentication == null || !authentication.isAuthenticated()) {
            throw new RuntimeException("用户未认证");
        }
        Object principal = authentication.getPrincipal();
        if (!(principal instanceof MerchantUserDetails)) {
            throw new RuntimeException("用户类型不正确");
        }
        return (MerchantUserDetails) principal;
    }
}
