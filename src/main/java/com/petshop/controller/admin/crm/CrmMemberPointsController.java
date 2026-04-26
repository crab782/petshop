package com.petshop.controller.admin.crm;

import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.petshop.dto.ApiResponse;
import com.petshop.entity.Admin;
import com.petshop.entity.crm.CrmMemberPoints;
import com.petshop.entity.crm.CrmMemberPointsLog;
import com.petshop.exception.BadRequestException;
import com.petshop.exception.ResourceNotFoundException;
import com.petshop.service.crm.CrmMemberPointsService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.Parameter;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.validation.annotation.Validated;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDateTime;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

@Tag(name = "平台端 - 会员积分管理", description = "平台管理员使用的会员积分管理 API")
@RestController
@RequestMapping("/api/admin/crm/members")
@Validated
public class CrmMemberPointsController {

    @Autowired
    private CrmMemberPointsService crmMemberPointsService;

    private Admin getCurrentAdmin() {
        Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
        if (authentication == null || !authentication.isAuthenticated() || "anonymousUser".equals(authentication.getPrincipal())) {
            throw new RuntimeException("未授权访问，请先登录");
        }
        String username;
        if (authentication.getPrincipal() instanceof org.springframework.security.core.userdetails.UserDetails) {
            username = ((org.springframework.security.core.userdetails.UserDetails) authentication.getPrincipal()).getUsername();
        } else {
            username = authentication.getPrincipal().toString();
        }
        Admin admin = new Admin();
        admin.setUsername(username);
        return admin;
    }

    @Operation(summary = "查询会员积分", description = "根据用户 ID 查询会员积分账户信息")
    @GetMapping("/points/user/{userId}")
    public ResponseEntity<ApiResponse<CrmMemberPoints>> getPointsByUser(
            @Parameter(description = "用户 ID", example = "1") @PathVariable Integer userId) {
        getCurrentAdmin();
        try {
            CrmMemberPoints points = crmMemberPointsService.getPointsByUserId(userId);
            if (points == null) {
                return ResponseEntity.status(HttpStatus.NOT_FOUND)
                        .body(ApiResponse.error(404, "该用户没有积分账户"));
            }
            return ResponseEntity.ok(ApiResponse.success(points));
        } catch (ResourceNotFoundException e) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND)
                    .body(ApiResponse.error(404, e.getMessage()));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error(500, "查询积分失败：" + e.getMessage()));
        }
    }

    @Operation(summary = "查询会员积分", description = "根据会员 ID 查询会员积分账户信息")
    @GetMapping("/points/{memberId}")
    public ResponseEntity<ApiResponse<CrmMemberPoints>> getPointsByMember(
            @Parameter(description = "会员 ID", example = "1") @PathVariable Integer memberId) {
        getCurrentAdmin();
        try {
            CrmMemberPoints points = crmMemberPointsService.getPointsByMemberId(memberId);
            if (points == null) {
                return ResponseEntity.status(HttpStatus.NOT_FOUND)
                        .body(ApiResponse.error(404, "该会员没有积分账户"));
            }
            return ResponseEntity.ok(ApiResponse.success(points));
        } catch (ResourceNotFoundException e) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND)
                    .body(ApiResponse.error(404, e.getMessage()));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error(500, "查询积分失败：" + e.getMessage()));
        }
    }

    @Operation(summary = "调整会员积分", description = "手动调整会员积分（增加或减少）")
    @PostMapping("/points/adjust")
    public ResponseEntity<ApiResponse<Map<String, Object>>> adjustPoints(
            @Parameter(description = "积分调整信息") @Valid @RequestBody Map<String, Object> request) {
        Admin admin = getCurrentAdmin();
        try {
            Integer memberId = (Integer) request.get("memberId");
            Integer points = (Integer) request.get("points");
            String type = (String) request.get("type");
            String reason = (String) request.get("reason");

            if (memberId == null) {
                return ResponseEntity.badRequest()
                        .body(ApiResponse.error(400, "会员 ID 不能为空"));
            }

            Map<String, Object> result = crmMemberPointsService.adjustPoints(
                    memberId, points, type, reason, admin.getId());
            
            return ResponseEntity.status(HttpStatus.CREATED)
                    .body(ApiResponse.success("积分调整成功", result));
        } catch (ResourceNotFoundException e) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND)
                    .body(ApiResponse.error(404, e.getMessage()));
        } catch (BadRequestException e) {
            return ResponseEntity.badRequest()
                    .body(ApiResponse.error(400, e.getMessage()));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error(500, "调整积分失败：" + e.getMessage()));
        }
    }

    @Operation(summary = "批量调整积分", description = "批量为多个会员调整积分")
    @PostMapping("/points/adjust/batch")
    public ResponseEntity<ApiResponse<Map<String, Object>>> batchAdjustPoints(
            @Parameter(description = "积分调整信息") @RequestBody Map<String, Object> request) {
        Admin admin = getCurrentAdmin();
        try {
            @SuppressWarnings("unchecked")
            List<Integer> memberIds = (List<Integer>) request.get("memberIds");
            Integer points = (Integer) request.get("points");
            String type = (String) request.get("type");
            String reason = (String) request.get("reason");

            crmMemberPointsService.batchAdjustPoints(memberIds, points, type, reason, admin.getId());

            Map<String, Object> result = new HashMap<>();
            result.put("successCount", memberIds != null ? memberIds.size() : 0);
            
            return ResponseEntity.ok(ApiResponse.success("批量调整积分成功", result));
        } catch (BadRequestException e) {
            return ResponseEntity.badRequest()
                    .body(ApiResponse.error(400, e.getMessage()));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error(500, "批量调整积分失败：" + e.getMessage()));
        }
    }

    @Operation(summary = "查询积分历史", description = "查询会员的积分变动记录")
    @GetMapping("/points/{memberId}/history")
    public ResponseEntity<ApiResponse<Page<CrmMemberPointsLog>>> getPointsHistory(
            @Parameter(description = "会员 ID", example = "1") @PathVariable Integer memberId,
            @Parameter(description = "页码", example = "1") @RequestParam(defaultValue = "1") int page,
            @Parameter(description = "每页大小", example = "10") @RequestParam(defaultValue = "10") int size,
            @Parameter(description = "变动类型") @RequestParam(required = false) String changeType) {
        getCurrentAdmin();
        try {
            Page<CrmMemberPointsLog> logsPage = crmMemberPointsService.getPointsLogsPage(
                    memberId, page, size, changeType);
            return ResponseEntity.ok(ApiResponse.success(logsPage));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error(500, "查询积分历史失败：" + e.getMessage()));
        }
    }

    @Operation(summary = "获取积分统计信息", description = "获取会员积分的统计信息")
    @GetMapping("/points/{memberId}/statistics")
    public ResponseEntity<ApiResponse<Map<String, Object>>> getPointsStatistics(
            @Parameter(description = "会员 ID", example = "1") @PathVariable Integer memberId) {
        getCurrentAdmin();
        try {
            Map<String, Object> statistics = crmMemberPointsService.getPointsStatistics(memberId);
            return ResponseEntity.ok(ApiResponse.success(statistics));
        } catch (ResourceNotFoundException e) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND)
                    .body(ApiResponse.error(404, e.getMessage()));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error(500, "获取统计信息失败：" + e.getMessage()));
        }
    }

    @Operation(summary = "获取积分趋势", description = "获取会员积分的变动趋势")
    @GetMapping("/points/{memberId}/trend")
    public ResponseEntity<ApiResponse<List<Map<String, Object>>>> getPointsTrend(
            @Parameter(description = "会员 ID", example = "1") @PathVariable Integer memberId,
            @Parameter(description = "开始时间", example = "2024-01-01 00:00:00") 
                @RequestParam @DateTimeFormat(pattern = "yyyy-MM-dd HH:mm:ss") LocalDateTime startDate,
            @Parameter(description = "结束时间", example = "2024-12-31 23:59:59") 
                @RequestParam @DateTimeFormat(pattern = "yyyy-MM-dd HH:mm:ss") LocalDateTime endDate) {
        getCurrentAdmin();
        try {
            List<Map<String, Object>> trend = crmMemberPointsService.getPointsTrend(startDate, endDate);
            return ResponseEntity.ok(ApiResponse.success(trend));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error(500, "获取积分趋势失败：" + e.getMessage()));
        }
    }

    @Operation(summary = "创建积分账户", description = "为会员创建积分账户")
    @PostMapping("/points")
    public ResponseEntity<ApiResponse<CrmMemberPoints>> createPoints(
            @Parameter(description = "积分账户信息") @Valid @RequestBody CrmMemberPoints points) {
        getCurrentAdmin();
        try {
            CrmMemberPoints createdPoints = crmMemberPointsService.createPoints(points);
            return ResponseEntity.status(HttpStatus.CREATED)
                    .body(ApiResponse.success("积分账户创建成功", createdPoints));
        } catch (BadRequestException e) {
            return ResponseEntity.badRequest()
                    .body(ApiResponse.error(400, e.getMessage()));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error(500, "创建积分账户失败：" + e.getMessage()));
        }
    }

    @Operation(summary = "更新积分账户", description = "更新会员积分账户信息")
    @PutMapping("/points/{pointsId}")
    public ResponseEntity<ApiResponse<CrmMemberPoints>> updatePoints(
            @Parameter(description = "积分账户 ID", example = "1") @PathVariable Integer pointsId,
            @Parameter(description = "积分账户信息") @Valid @RequestBody CrmMemberPoints points) {
        getCurrentAdmin();
        try {
            CrmMemberPoints updatedPoints = crmMemberPointsService.updatePoints(pointsId, points);
            return ResponseEntity.ok(ApiResponse.success("积分账户更新成功", updatedPoints));
        } catch (ResourceNotFoundException e) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND)
                    .body(ApiResponse.error(404, e.getMessage()));
        } catch (BadRequestException e) {
            return ResponseEntity.badRequest()
                    .body(ApiResponse.error(400, e.getMessage()));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error(500, "更新积分账户失败：" + e.getMessage()));
        }
    }
}
