package com.petshop.controller.admin.crm;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.petshop.dto.ApiResponse;
import com.petshop.entity.Admin;
import com.petshop.entity.CrmMarketingCampaign;
import com.petshop.exception.BadRequestException;
import com.petshop.exception.UnauthorizedException;
import com.petshop.mapper.AdminMapper;
import com.petshop.service.CrmMarketingService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.Parameter;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;

import jakarta.validation.Valid;
import java.time.LocalDate;
import java.util.Arrays;
import java.util.List;
import java.util.Map;

@Tag(name = "平台端 - 营销活动管理", description = "平台端营销活动管理相关接口")
@RestController
@RequestMapping("/api/admin/crm/marketing/campaigns")
public class CrmMarketingCampaignController {

    @Autowired
    private CrmMarketingService crmMarketingService;

    @Autowired
    private AdminMapper adminMapper;

    private Admin getCurrentAdmin() {
        Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
        if (authentication == null || !authentication.isAuthenticated() || "anonymousUser".equals(authentication.getPrincipal())) {
            throw new UnauthorizedException("未授权访问，请先登录");
        }
        String username;
        if (authentication.getPrincipal() instanceof UserDetails) {
            username = ((UserDetails) authentication.getPrincipal()).getUsername();
        } else {
            username = authentication.getPrincipal().toString();
        }
        Admin admin = adminMapper.selectOne(new LambdaQueryWrapper<Admin>().eq(Admin::getUsername, username));
        if (admin == null) {
            throw new UnauthorizedException("管理员不存在");
        }
        return admin;
    }

    @Operation(summary = "获取营销活动列表", description = "获取所有营销活动列表，支持分页、搜索和筛选")
    @GetMapping
    public ResponseEntity<ApiResponse<Page<CrmMarketingCampaign>>> getCampaigns(
            @Parameter(description = "页码", example = "1") @RequestParam(defaultValue = "1") long current,
            @Parameter(description = "每页大小", example = "10") @RequestParam(defaultValue = "10") long size,
            @Parameter(description = "排序字段", example = "createdAt") @RequestParam(defaultValue = "createdAt") String sortBy,
            @Parameter(description = "排序方向", example = "desc") @RequestParam(defaultValue = "desc") String sortDir,
            @Parameter(description = "活动名称关键字") @RequestParam(required = false) String keyword,
            @Parameter(description = "活动类型") @RequestParam(required = false) String campaignType,
            @Parameter(description = "活动状态") @RequestParam(required = false) String status,
            @Parameter(description = "开始日期", example = "2024-01-01") @RequestParam(required = false) @DateTimeFormat(pattern = "yyyy-MM-dd") LocalDate startDate,
            @Parameter(description = "结束日期", example = "2024-12-31") @RequestParam(required = false) @DateTimeFormat(pattern = "yyyy-MM-dd") LocalDate endDate) {
        
        getCurrentAdmin();
        
        Sort sort = sortDir.equalsIgnoreCase("asc") ? Sort.by(sortBy).ascending() : Sort.by(sortBy).descending();
        Pageable pageable = PageRequest.of((int) current - 1, (int) size, sort);
        
        org.springframework.data.domain.Page<CrmMarketingCampaign> page = crmMarketingService.searchCampaigns(
                keyword, campaignType, status, pageable);
        
        Page<CrmMarketingCampaign> mpPage = new Page<>(current, size, page.getTotalElements());
        mpPage.setRecords(page.getContent());
        
        return ResponseEntity.ok(ApiResponse.success(mpPage));
    }

    @Operation(summary = "获取营销活动详情", description = "根据活动 ID 获取详细信息")
    @GetMapping("/{id}")
    public ResponseEntity<ApiResponse<CrmMarketingCampaign>> getCampaign(
            @Parameter(description = "活动 ID", example = "1") @PathVariable Integer id) {
        getCurrentAdmin();
        
        CrmMarketingCampaign campaign = crmMarketingService.getCampaignById(id);
        if (campaign == null) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND)
                    .body(ApiResponse.error(404, "活动不存在"));
        }
        return ResponseEntity.ok(ApiResponse.success(campaign));
    }

    @Operation(summary = "创建营销活动", description = "添加新的营销活动")
    @PostMapping
    @Transactional
    public ResponseEntity<ApiResponse<CrmMarketingCampaign>> createCampaign(
            @Parameter(description = "活动信息") @Valid @RequestBody CrmMarketingCampaign campaign) {
        Admin admin = getCurrentAdmin();
        
        try {
            campaign.setCreatedBy(admin.getId());
            if (campaign.getStatus() == null) {
                campaign.setStatus("draft");
            }
            CrmMarketingCampaign createdCampaign = crmMarketingService.createCampaign(campaign);
            return ResponseEntity.status(HttpStatus.CREATED)
                    .body(ApiResponse.success("活动创建成功", createdCampaign));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error(500, "创建活动失败：" + e.getMessage()));
        }
    }

    @Operation(summary = "更新营销活动", description = "更新营销活动信息")
    @PutMapping("/{id}")
    @Transactional
    public ResponseEntity<ApiResponse<CrmMarketingCampaign>> updateCampaign(
            @Parameter(description = "活动 ID", example = "1") @PathVariable Integer id,
            @Parameter(description = "活动信息") @Valid @RequestBody CrmMarketingCampaign campaign) {
        getCurrentAdmin();
        
        try {
            campaign.setId(id);
            CrmMarketingCampaign updatedCampaign = crmMarketingService.updateCampaign(campaign);
            if (updatedCampaign == null) {
                return ResponseEntity.status(HttpStatus.NOT_FOUND)
                        .body(ApiResponse.error(404, "活动不存在"));
            }
            return ResponseEntity.ok(ApiResponse.success("活动更新成功", updatedCampaign));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error(500, "更新活动失败：" + e.getMessage()));
        }
    }

    @Operation(summary = "删除营销活动", description = "删除指定的营销活动")
    @DeleteMapping("/{id}")
    @Transactional
    public ResponseEntity<ApiResponse<Void>> deleteCampaign(
            @Parameter(description = "活动 ID", example = "1") @PathVariable Integer id) {
        getCurrentAdmin();
        
        try {
            crmMarketingService.deleteCampaign(id);
            return ResponseEntity.ok(ApiResponse.success("活动删除成功", null));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error(500, "删除活动失败：" + e.getMessage()));
        }
    }

    @Operation(summary = "批量删除营销活动", description = "批量删除指定的营销活动")
    @DeleteMapping("/batch")
    @Transactional
    public ResponseEntity<ApiResponse<Void>> batchDeleteCampaigns(
            @Parameter(description = "活动 ID 列表", example = "[1,2,3]") @RequestBody List<Integer> ids) {
        getCurrentAdmin();
        
        try {
            if (ids == null || ids.isEmpty()) {
                return ResponseEntity.badRequest()
                        .body(ApiResponse.error(400, "活动 ID 列表不能为空"));
            }
            crmMarketingService.batchDeleteCampaigns(ids);
            return ResponseEntity.ok(ApiResponse.success("批量删除活动成功", null));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error(500, "批量删除活动失败：" + e.getMessage()));
        }
    }

    @Operation(summary = "激活营销活动", description = "激活指定的营销活动")
    @PostMapping("/{id}/activate")
    @Transactional
    public ResponseEntity<ApiResponse<CrmMarketingCampaign>> activateCampaign(
            @Parameter(description = "活动 ID", example = "1") @PathVariable Integer id) {
        getCurrentAdmin();
        
        try {
            CrmMarketingCampaign campaign = crmMarketingService.activateCampaign(id);
            return ResponseEntity.ok(ApiResponse.success("活动已激活", campaign));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error(500, "激活活动失败：" + e.getMessage()));
        }
    }

    @Operation(summary = "停用营销活动", description = "停用指定的营销活动")
    @PostMapping("/{id}/deactivate")
    @Transactional
    public ResponseEntity<ApiResponse<CrmMarketingCampaign>> deactivateCampaign(
            @Parameter(description = "活动 ID", example = "1") @PathVariable Integer id) {
        getCurrentAdmin();
        
        try {
            CrmMarketingCampaign campaign = crmMarketingService.deactivateCampaign(id);
            return ResponseEntity.ok(ApiResponse.success("活动已停用", campaign));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error(500, "停用活动失败：" + e.getMessage()));
        }
    }

    @Operation(summary = "获取活动统计", description = "获取指定营销活动的统计数据")
    @GetMapping("/{id}/statistics")
    public ResponseEntity<ApiResponse<Object>> getCampaignStatistics(
            @Parameter(description = "活动 ID", example = "1") @PathVariable Integer id) {
        getCurrentAdmin();
        
        try {
            Map<String, Object> statistics = crmMarketingService.getCampaignStatistics(id);
            return ResponseEntity.ok(ApiResponse.success(statistics));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error(500, "获取活动统计失败：" + e.getMessage()));
        }
    }
}
