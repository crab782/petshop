package com.petshop.controller.api;

import com.petshop.dto.ApiResponse;
import com.petshop.dto.MemberDTO;
import com.petshop.dto.MemberLevelDTO;
import com.petshop.dto.PointsLogDTO;
import com.petshop.entity.Merchant;
import com.petshop.exception.BadRequestException;
import com.petshop.exception.UnauthorizedException;
import com.petshop.service.CrmMemberService;
import com.petshop.mapper.MerchantMapper;
import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.Parameter;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.validation.annotation.Validated;
import org.springframework.web.bind.annotation.*;

import jakarta.validation.Valid;
import java.time.LocalDate;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

@Tag(name = "商家 - 会员管理", description = "商家会员管理相关接口")
@RestController
@RequestMapping("/api/merchant/crm")
@Validated
public class CrmMemberController {

    @Autowired
    private CrmMemberService crmMemberService;

    @Autowired
    private MerchantMapper merchantMapper;

    private Merchant getCurrentMerchant() {
        org.springframework.security.core.Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
        if (authentication == null || !authentication.isAuthenticated() || "anonymousUser".equals(authentication.getPrincipal())) {
            throw new UnauthorizedException("未授权访问，请先登录");
        }
        String phone;
        if (authentication.getPrincipal() instanceof UserDetails) {
            phone = ((UserDetails) authentication.getPrincipal()).getUsername();
        } else {
            phone = authentication.getPrincipal().toString();
        }
        Merchant merchant = merchantMapper.selectOne(new LambdaQueryWrapper<Merchant>().eq(Merchant::getPhone, phone));
        if (merchant == null) {
            throw new UnauthorizedException("商家不存在");
        }
        return merchant;
    }

    @Operation(summary = "获取会员列表", description = "获取商家会员列表，支持分页、搜索和筛选")
    @GetMapping("/members")
    public ResponseEntity<ApiResponse<Page<MemberDTO>>> getMembers(
            @Parameter(description = "页码", example = "0") @RequestParam(defaultValue = "0") int page,
            @Parameter(description = "每页大小", example = "10") @RequestParam(defaultValue = "10") int size,
            @Parameter(description = "排序字段", example = "createdAt") @RequestParam(defaultValue = "createdAt") String sortBy,
            @Parameter(description = "排序方向", example = "desc") @RequestParam(defaultValue = "desc") String sortDir,
            @Parameter(description = "会员名称关键字") @RequestParam(required = false) String keyword,
            @Parameter(description = "会员等级") @RequestParam(required = false) String level,
            @Parameter(description = "会员状态") @RequestParam(required = false) String status,
            @Parameter(description = "开始日期", example = "2024-01-01") @RequestParam(required = false) @DateTimeFormat(pattern = "yyyy-MM-dd") LocalDate startDate,
            @Parameter(description = "结束日期", example = "2024-12-31") @RequestParam(required = false) @DateTimeFormat(pattern = "yyyy-MM-dd") LocalDate endDate) {
        Merchant merchant = getCurrentMerchant();
        Sort sort = sortDir.equalsIgnoreCase("asc") ? Sort.by(sortBy).ascending() : Sort.by(sortBy).descending();
        Pageable pageable = PageRequest.of(page, size, sort);
        Page<MemberDTO> memberPage = crmMemberService.getMembers(
                merchant.getId(), keyword, level, status, startDate, endDate, pageable);
        return ResponseEntity.ok(ApiResponse.success(memberPage));
    }

    @Operation(summary = "获取会员详情", description = "根据会员 ID 获取详细信息")
    @GetMapping("/members/{id}")
    public ResponseEntity<ApiResponse<MemberDTO>> getMember(
            @Parameter(description = "会员 ID", example = "1") @PathVariable Integer id) {
        Merchant merchant = getCurrentMerchant();
        MemberDTO member = crmMemberService.getMemberById(id, merchant.getId());
        if (member == null) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND)
                    .body(ApiResponse.error(404, "会员不存在"));
        }
        return ResponseEntity.ok(ApiResponse.success(member));
    }

    @Operation(summary = "更新会员", description = "更新会员信息")
    @PutMapping("/members/{id}")
    public ResponseEntity<ApiResponse<MemberDTO>> updateMember(
            @Parameter(description = "会员 ID", example = "1") @PathVariable Integer id,
            @Parameter(description = "会员信息") @Valid @RequestBody MemberDTO memberDTO) {
        Merchant merchant = getCurrentMerchant();
        try {
            MemberDTO updatedMember = crmMemberService.updateMember(id, memberDTO, merchant.getId());
            if (updatedMember == null) {
                return ResponseEntity.status(HttpStatus.NOT_FOUND)
                        .body(ApiResponse.error(404, "会员不存在"));
            }
            return ResponseEntity.ok(ApiResponse.success("会员更新成功", updatedMember));
        } catch (BadRequestException e) {
            return ResponseEntity.badRequest()
                    .body(ApiResponse.error(400, e.getMessage()));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error(500, "更新会员失败：" + e.getMessage()));
        }
    }

    @Operation(summary = "获取会员等级列表", description = "获取商家设置的会员等级列表")
    @GetMapping("/members/levels")
    public ResponseEntity<ApiResponse<List<MemberLevelDTO>>> getMemberLevels() {
        Merchant merchant = getCurrentMerchant();
        try {
            List<MemberLevelDTO> levels = crmMemberService.getMemberLevels(merchant.getId());
            return ResponseEntity.ok(ApiResponse.success(levels));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error(500, "获取会员等级失败：" + e.getMessage()));
        }
    }

    @Operation(summary = "创建会员等级", description = "添加新的会员等级")
    @PostMapping("/members/levels")
    public ResponseEntity<ApiResponse<MemberLevelDTO>> createMemberLevel(
            @Parameter(description = "会员等级信息") @Valid @RequestBody MemberLevelDTO levelDTO) {
        Merchant merchant = getCurrentMerchant();
        try {
            MemberLevelDTO createdLevel = crmMemberService.createMemberLevel(levelDTO, merchant.getId());
            return ResponseEntity.status(HttpStatus.CREATED)
                    .body(ApiResponse.success("会员等级创建成功", createdLevel));
        } catch (BadRequestException e) {
            return ResponseEntity.badRequest()
                    .body(ApiResponse.error(400, e.getMessage()));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error(500, "创建会员等级失败：" + e.getMessage()));
        }
    }

    @Operation(summary = "更新会员等级", description = "更新会员等级信息")
    @PutMapping("/members/levels/{id}")
    public ResponseEntity<ApiResponse<MemberLevelDTO>> updateMemberLevel(
            @Parameter(description = "会员等级 ID", example = "1") @PathVariable Integer id,
            @Parameter(description = "会员等级信息") @Valid @RequestBody MemberLevelDTO levelDTO) {
        Merchant merchant = getCurrentMerchant();
        try {
            MemberLevelDTO updatedLevel = crmMemberService.updateMemberLevel(id, levelDTO, merchant.getId());
            if (updatedLevel == null) {
                return ResponseEntity.status(HttpStatus.NOT_FOUND)
                        .body(ApiResponse.error(404, "会员等级不存在"));
            }
            return ResponseEntity.ok(ApiResponse.success("会员等级更新成功", updatedLevel));
        } catch (BadRequestException e) {
            return ResponseEntity.badRequest()
                    .body(ApiResponse.error(400, e.getMessage()));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error(500, "更新会员等级失败：" + e.getMessage()));
        }
    }

    @Operation(summary = "获取会员积分流水", description = "获取会员的积分变动记录")
    @GetMapping("/members/{id}/points")
    public ResponseEntity<ApiResponse<List<PointsLogDTO>>> getMemberPoints(
            @Parameter(description = "会员 ID", example = "1") @PathVariable Integer id) {
        Merchant merchant = getCurrentMerchant();
        try {
            List<PointsLogDTO> pointsLogs = crmMemberService.getPointsLogs(id, merchant.getId());
            return ResponseEntity.ok(ApiResponse.success(pointsLogs));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error(500, "获取积分流水失败：" + e.getMessage()));
        }
    }

    @Operation(summary = "调整会员积分", description = "手动调整会员积分（增加或减少）")
    @PostMapping("/members/{id}/points")
    public ResponseEntity<ApiResponse<PointsLogDTO>> adjustMemberPoints(
            @Parameter(description = "会员 ID", example = "1") @PathVariable Integer id,
            @Parameter(description = "积分调整信息") @RequestBody Map<String, Object> request) {
        Merchant merchant = getCurrentMerchant();
        try {
            Integer points = (Integer) request.get("points");
            String type = (String) request.get("type");
            String reason = (String) request.get("reason");

            if (points == null) {
                return ResponseEntity.badRequest()
                        .body(ApiResponse.error(400, "积分数量不能为空"));
            }

            if (type == null || type.trim().isEmpty()) {
                return ResponseEntity.badRequest()
                        .body(ApiResponse.error(400, "积分类型不能为空"));
            }

            if (reason == null || reason.trim().isEmpty()) {
                return ResponseEntity.badRequest()
                        .body(ApiResponse.error(400, "调整原因不能为空"));
            }

            PointsLogDTO pointsLog = crmMemberService.adjustPoints(id, points, type, reason, merchant.getId());
            return ResponseEntity.status(HttpStatus.CREATED)
                    .body(ApiResponse.success("积分调整成功", pointsLog));
        } catch (BadRequestException e) {
            return ResponseEntity.badRequest()
                    .body(ApiResponse.error(400, e.getMessage()));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error(500, "调整积分失败：" + e.getMessage()));
        }
    }

    @Operation(summary = "批量调整积分", description = "批量为多个会员调整积分")
    @PostMapping("/members/points/batch")
    public ResponseEntity<ApiResponse<Map<String, Object>>> batchAdjustPoints(
            @Parameter(description = "积分调整信息") @RequestBody Map<String, Object> request) {
        Merchant merchant = getCurrentMerchant();
        try {
            @SuppressWarnings("unchecked")
            List<Integer> memberIds = (List<Integer>) request.get("memberIds");
            Integer points = (Integer) request.get("points");
            String type = (String) request.get("type");
            String reason = (String) request.get("reason");

            if (memberIds == null || memberIds.isEmpty()) {
                return ResponseEntity.badRequest()
                        .body(ApiResponse.error(400, "会员 ID 列表不能为空"));
            }

            if (points == null) {
                return ResponseEntity.badRequest()
                        .body(ApiResponse.error(400, "积分数量不能为空"));
            }

            if (type == null || type.trim().isEmpty()) {
                return ResponseEntity.badRequest()
                        .body(ApiResponse.error(400, "积分类型不能为空"));
            }

            if (reason == null || reason.trim().isEmpty()) {
                return ResponseEntity.badRequest()
                        .body(ApiResponse.error(400, "调整原因不能为空"));
            }

            int adjustedCount = crmMemberService.batchAdjustPoints(
                    memberIds, points, type, reason, merchant.getId());

            Map<String, Object> result = new HashMap<>();
            result.put("adjustedCount", adjustedCount);
            result.put("totalPoints", points * adjustedCount);

            return ResponseEntity.ok(ApiResponse.success("批量调整积分成功", result));
        } catch (BadRequestException e) {
            return ResponseEntity.badRequest()
                    .body(ApiResponse.error(400, e.getMessage()));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error(500, "批量调整积分失败：" + e.getMessage()));
        }
    }

    @Operation(summary = "导出会员列表", description = "导出会员列表为 Excel 文件")
    @GetMapping("/members/export")
    public ResponseEntity<byte[]> exportMembers(
            @Parameter(description = "会员名称关键字") @RequestParam(required = false) String keyword,
            @Parameter(description = "会员等级") @RequestParam(required = false) String level,
            @Parameter(description = "会员状态") @RequestParam(required = false) String status,
            @Parameter(description = "开始日期", example = "2024-01-01") @RequestParam(required = false) @DateTimeFormat(pattern = "yyyy-MM-dd") LocalDate startDate,
            @Parameter(description = "结束日期", example = "2024-12-31") @RequestParam(required = false) @DateTimeFormat(pattern = "yyyy-MM-dd") LocalDate endDate,
            @Parameter(description = "导出格式", example = "excel") @RequestParam(defaultValue = "excel") String format) {
        Merchant merchant = getCurrentMerchant();
        try {
            byte[] fileContent = crmMemberService.exportMembers(
                    merchant.getId(), keyword, level, status, startDate, endDate, format);
            String contentType = "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet";
            if ("csv".equals(format)) {
                contentType = "text/csv";
            }
            return ResponseEntity.ok()
                    .contentType(org.springframework.http.MediaType.parseMediaType(contentType))
                    .header("Content-Disposition", "attachment; filename=members." + format)
                    .body(fileContent);
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).build();
        }
    }
}
