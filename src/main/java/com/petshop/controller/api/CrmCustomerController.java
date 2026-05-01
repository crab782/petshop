package com.petshop.controller.api;

import com.petshop.dto.ApiResponse;
import com.petshop.entity.CrmCustomer;
import com.petshop.entity.CrmCustomerFollowup;
import com.petshop.entity.CrmCustomerTag;
import com.petshop.entity.Merchant;
import com.petshop.exception.BadRequestException;
import com.petshop.exception.UnauthorizedException;
import com.petshop.service.CrmCustomerService;
import com.petshop.service.MerchantService;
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
import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

@Tag(name = "商家 - 客户管理", description = "商家客户管理相关接口")
@RestController
@RequestMapping("/api/merchant/crm")
@Validated
public class CrmCustomerController {

    @Autowired
    private CrmCustomerService crmCustomerService;

    @Autowired
    private MerchantService merchantService;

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

    @Operation(summary = "获取客户列表", description = "获取商家客户列表，支持分页、搜索和筛选")
    @GetMapping("/customers")
    public ResponseEntity<ApiResponse<Page<CrmCustomer>>> getCustomers(
            @Parameter(description = "页码", example = "0") @RequestParam(defaultValue = "0") int page,
            @Parameter(description = "每页大小", example = "10") @RequestParam(defaultValue = "10") int size,
            @Parameter(description = "排序字段", example = "createdAt") @RequestParam(defaultValue = "createdAt") String sortBy,
            @Parameter(description = "排序方向", example = "desc") @RequestParam(defaultValue = "desc") String sortDir,
            @Parameter(description = "客户名称关键字") @RequestParam(required = false) String keyword,
            @Parameter(description = "客户等级") @RequestParam(required = false) String level,
            @Parameter(description = "客户状态") @RequestParam(required = false) String status,
            @Parameter(description = "开始日期", example = "2024-01-01") @RequestParam(required = false) @DateTimeFormat(pattern = "yyyy-MM-dd") LocalDate startDate,
            @Parameter(description = "结束日期", example = "2024-12-31") @RequestParam(required = false) @DateTimeFormat(pattern = "yyyy-MM-dd") LocalDate endDate) {
        Sort sort = sortDir.equalsIgnoreCase("asc") ? Sort.by(sortBy).ascending() : Sort.by(sortBy).descending();
        Pageable pageable = PageRequest.of(page, size, sort);
        Page<CrmCustomer> customerPage;
        if (keyword != null || level != null || status != null) {
            customerPage = crmCustomerService.searchCustomers(keyword, level, status, pageable);
        } else {
            customerPage = crmCustomerService.getCustomers(pageable);
        }
        return ResponseEntity.ok(ApiResponse.success(customerPage));
    }

    @Operation(summary = "获取客户详情", description = "根据客户 ID 获取详细信息")
    @GetMapping("/customers/{id}")
    public ResponseEntity<ApiResponse<CrmCustomer>> getCustomer(
            @Parameter(description = "客户 ID", example = "1") @PathVariable Integer id) {
        CrmCustomer customer = crmCustomerService.getCustomerById(id);
        if (customer == null) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND)
                    .body(ApiResponse.error(404, "客户不存在"));
        }
        return ResponseEntity.ok(ApiResponse.success(customer));
    }

    @Operation(summary = "创建客户", description = "添加新的客户信息")
    @PostMapping("/customers")
    public ResponseEntity<ApiResponse<CrmCustomer>> createCustomer(
            @Parameter(description = "客户信息") @Valid @RequestBody CrmCustomer customer) {
        try {
            CrmCustomer createdCustomer = crmCustomerService.createCustomer(customer);
            return ResponseEntity.status(HttpStatus.CREATED)
                    .body(ApiResponse.success("客户创建成功", createdCustomer));
        } catch (BadRequestException e) {
            return ResponseEntity.badRequest()
                    .body(ApiResponse.error(400, e.getMessage()));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error(500, "创建客户失败：" + e.getMessage()));
        }
    }

    @Operation(summary = "更新客户", description = "更新客户信息")
    @PutMapping("/customers/{id}")
    public ResponseEntity<ApiResponse<CrmCustomer>> updateCustomer(
            @Parameter(description = "客户 ID", example = "1") @PathVariable Integer id,
            @Parameter(description = "客户信息") @Valid @RequestBody CrmCustomer customer) {
        try {
            customer.setId(id);
            CrmCustomer updatedCustomer = crmCustomerService.updateCustomer(customer);
            if (updatedCustomer == null) {
                return ResponseEntity.status(HttpStatus.NOT_FOUND)
                        .body(ApiResponse.error(404, "客户不存在"));
            }
            return ResponseEntity.ok(ApiResponse.success("客户更新成功", updatedCustomer));
        } catch (BadRequestException e) {
            return ResponseEntity.badRequest()
                    .body(ApiResponse.error(400, e.getMessage()));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error(500, "更新客户失败：" + e.getMessage()));
        }
    }

    @Operation(summary = "删除客户", description = "删除指定的客户信息")
    @DeleteMapping("/customers/{id}")
    public ResponseEntity<ApiResponse<Void>> deleteCustomer(
            @Parameter(description = "客户 ID", example = "1") @PathVariable Integer id) {
        try {
            crmCustomerService.deleteCustomer(id);
            return ResponseEntity.ok(ApiResponse.success("客户删除成功", null));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error(500, "删除客户失败：" + e.getMessage()));
        }
    }

    @Operation(summary = "批量删除客户", description = "批量删除客户信息")
    @DeleteMapping("/customers/batch")
    public ResponseEntity<ApiResponse<Void>> batchDeleteCustomers(
            @Parameter(description = "客户 ID 列表") @RequestBody List<Integer> ids) {
        try {
            crmCustomerService.batchDeleteCustomers(ids);
            return ResponseEntity.ok(ApiResponse.success("批量删除成功", null));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error(500, "批量删除失败：" + e.getMessage()));
        }
    }

    @Operation(summary = "添加客户标签", description = "为客户添加标签")
    @PostMapping("/customers/{id}/tags")
    public ResponseEntity<ApiResponse<CrmCustomer>> addCustomerTag(
            @Parameter(description = "客户 ID", example = "1") @PathVariable Integer id,
            @Parameter(description = "标签名称") @RequestBody Map<String, String> request) {
        try {
            String tagName = request.get("tagName");
            if (tagName == null || tagName.trim().isEmpty()) {
                return ResponseEntity.badRequest()
                        .body(ApiResponse.error(400, "标签名称不能为空"));
            }
            CrmCustomer updatedCustomer = crmCustomerService.addTagToCustomer(id, tagName);
            if (updatedCustomer == null) {
                return ResponseEntity.status(HttpStatus.NOT_FOUND)
                        .body(ApiResponse.error(404, "客户不存在"));
            }
            return ResponseEntity.ok(ApiResponse.success("标签添加成功", updatedCustomer));
        } catch (BadRequestException e) {
            return ResponseEntity.badRequest()
                    .body(ApiResponse.error(400, e.getMessage()));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error(500, "添加标签失败：" + e.getMessage()));
        }
    }

    @Operation(summary = "删除客户标签", description = "删除客户的指定标签")
    @DeleteMapping("/customers/{id}/tags")
    public ResponseEntity<ApiResponse<CrmCustomer>> removeCustomerTag(
            @Parameter(description = "客户 ID", example = "1") @PathVariable Integer id,
            @Parameter(description = "标签名称") @RequestBody Map<String, String> request) {
        try {
            String tagName = request.get("tagName");
            if (tagName == null || tagName.trim().isEmpty()) {
                return ResponseEntity.badRequest()
                        .body(ApiResponse.error(400, "标签名称不能为空"));
            }
            CrmCustomer updatedCustomer = crmCustomerService.removeTagFromCustomer(id, tagName);
            if (updatedCustomer == null) {
                return ResponseEntity.status(HttpStatus.NOT_FOUND)
                        .body(ApiResponse.error(404, "客户不存在"));
            }
            return ResponseEntity.ok(ApiResponse.success("标签删除成功", updatedCustomer));
        } catch (BadRequestException e) {
            return ResponseEntity.badRequest()
                    .body(ApiResponse.error(400, e.getMessage()));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error(500, "删除标签失败：" + e.getMessage()));
        }
    }

    @Operation(summary = "获取客户标签列表", description = "获取客户的所有标签")
    @GetMapping("/customers/{id}/tags")
    public ResponseEntity<ApiResponse<List<CrmCustomerTag>>> getCustomerTags(
            @Parameter(description = "客户 ID", example = "1") @PathVariable Integer id) {
        try {
            List<CrmCustomerTag> tags = crmCustomerService.getCustomerTags(id);
            return ResponseEntity.ok(ApiResponse.success(tags));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error(500, "获取标签失败：" + e.getMessage()));
        }
    }

    @Operation(summary = "获取客户跟进记录", description = "获取客户的跟进记录列表")
    @GetMapping("/customers/{id}/followups")
    public ResponseEntity<ApiResponse<List<CrmCustomerFollowup>>> getCustomerFollowups(
            @Parameter(description = "客户 ID", example = "1") @PathVariable Integer id) {
        try {
            List<CrmCustomerFollowup> followups = crmCustomerService.getCustomerFollowups(id);
            return ResponseEntity.ok(ApiResponse.success(followups));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error(500, "获取跟进记录失败：" + e.getMessage()));
        }
    }

    @Operation(summary = "添加客户跟进记录", description = "为客户添加跟进记录")
    @PostMapping("/customers/{id}/followups")
    public ResponseEntity<ApiResponse<CrmCustomerFollowup>> addCustomerFollowup(
            @Parameter(description = "客户 ID", example = "1") @PathVariable Integer id,
            @Parameter(description = "跟进记录") @RequestBody Map<String, Object> request) {
        try {
            String content = (String) request.get("content");
            String followupType = (String) request.get("type");
            LocalDateTime nextFollowupTime = null;
            if (request.get("nextFollowupTime") != null) {
                nextFollowupTime = LocalDateTime.parse(request.get("nextFollowupTime").toString());
            }

            if (content == null || content.trim().isEmpty()) {
                return ResponseEntity.badRequest()
                        .body(ApiResponse.error(400, "跟进内容不能为空"));
            }

            CrmCustomerFollowup followup = new CrmCustomerFollowup();
            followup.setCustomerId(id);
            followup.setContent(content);
            followup.setFollowupType(followupType);
            followup.setNextFollowupTime(nextFollowupTime);
            followup.setCreatedAt(LocalDateTime.now());

            CrmCustomerFollowup createdFollowup = crmCustomerService.createFollowup(followup);
            return ResponseEntity.status(HttpStatus.CREATED)
                    .body(ApiResponse.success("跟进记录添加成功", createdFollowup));
        } catch (BadRequestException e) {
            return ResponseEntity.badRequest()
                    .body(ApiResponse.error(400, e.getMessage()));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error(500, "添加跟进记录失败：" + e.getMessage()));
        }
    }

    @Operation(summary = "获取客户画像", description = "获取客户的详细画像信息，包括消费统计、偏好等")
    @GetMapping("/customers/{id}/portrait")
    public ResponseEntity<ApiResponse<Map<String, Object>>> getCustomerPortrait(
            @Parameter(description = "客户 ID", example = "1") @PathVariable Integer id) {
        try {
            Map<String, Object> portrait = crmCustomerService.getCustomerProfile(id);
            if (portrait == null) {
                return ResponseEntity.status(HttpStatus.NOT_FOUND)
                        .body(ApiResponse.error(404, "客户不存在"));
            }
            return ResponseEntity.ok(ApiResponse.success(portrait));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error(500, "获取客户画像失败：" + e.getMessage()));
        }
    }

    @Operation(summary = "获取客户统计", description = "获取商家客户统计数据")
    @GetMapping("/customers/stats")
    public ResponseEntity<ApiResponse<Map<String, Object>>> getCustomerStats() {
        try {
            Map<String, Object> stats = crmCustomerService.getCustomerStatistics();
            return ResponseEntity.ok(ApiResponse.success(stats));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error(500, "获取客户统计失败：" + e.getMessage()));
        }
    }

    @Operation(summary = "获取高价值客户", description = "获取高价值客户列表")
    @GetMapping("/customers/high-value")
    public ResponseEntity<ApiResponse<List<CrmCustomer>>> getHighValueCustomers() {
        try {
            List<CrmCustomer> customers = crmCustomerService.getHighValueCustomers();
            return ResponseEntity.ok(ApiResponse.success(customers));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error(500, "获取高价值客户失败：" + e.getMessage()));
        }
    }

    @Operation(summary = "获取不活跃客户", description = "获取指定天数内未活跃的客户")
    @GetMapping("/customers/inactive")
    public ResponseEntity<ApiResponse<List<CrmCustomer>>> getInactiveCustomers(
            @Parameter(description = "天数", example = "30") @RequestParam(defaultValue = "30") Integer days) {
        try {
            List<CrmCustomer> customers = crmCustomerService.getInactiveCustomers(days);
            return ResponseEntity.ok(ApiResponse.success(customers));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error(500, "获取不活跃客户失败：" + e.getMessage()));
        }
    }

    @Operation(summary = "获取待跟进客户", description = "获取即将需要跟进的客户列表")
    @GetMapping("/followups/upcoming")
    public ResponseEntity<ApiResponse<List<CrmCustomerFollowup>>> getUpcomingFollowups() {
        try {
            List<CrmCustomerFollowup> followups = crmCustomerService.getUpcomingFollowups();
            return ResponseEntity.ok(ApiResponse.success(followups));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error(500, "获取待跟进列表失败：" + e.getMessage()));
        }
    }

    @Operation(summary = "更新客户消费信息", description = "更新客户消费金额")
    @PostMapping("/customers/{id}/consumption")
    public ResponseEntity<ApiResponse<CrmCustomer>> updateCustomerConsumption(
            @Parameter(description = "客户 ID", example = "1") @PathVariable Integer id,
            @Parameter(description = "消费金额") @RequestBody Map<String, BigDecimal> request) {
        try {
            BigDecimal amount = request.get("amount");
            if (amount == null) {
                return ResponseEntity.badRequest()
                        .body(ApiResponse.error(400, "消费金额不能为空"));
            }
            CrmCustomer customer = crmCustomerService.updateCustomerConsumption(id, amount);
            if (customer == null) {
                return ResponseEntity.status(HttpStatus.NOT_FOUND)
                        .body(ApiResponse.error(404, "客户不存在"));
            }
            return ResponseEntity.ok(ApiResponse.success("消费信息更新成功", customer));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error(500, "更新消费信息失败：" + e.getMessage()));
        }
    }

    @Operation(summary = "分配客户负责人", description = "为客户分配负责人")
    @PostMapping("/customers/{id}/assign")
    public ResponseEntity<ApiResponse<CrmCustomer>> assignCustomerToOwner(
            @Parameter(description = "客户 ID", example = "1") @PathVariable Integer id,
            @Parameter(description = "负责人 ID") @RequestBody Map<String, Integer> request) {
        try {
            Integer ownerId = request.get("ownerId");
            if (ownerId == null) {
                return ResponseEntity.badRequest()
                        .body(ApiResponse.error(400, "负责人 ID 不能为空"));
            }
            CrmCustomer customer = crmCustomerService.assignCustomerToOwner(id, ownerId);
            if (customer == null) {
                return ResponseEntity.status(HttpStatus.NOT_FOUND)
                        .body(ApiResponse.error(404, "客户不存在"));
            }
            return ResponseEntity.ok(ApiResponse.success("分配成功", customer));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error(500, "分配负责人失败：" + e.getMessage()));
        }
    }

    @Operation(summary = "更新客户状态", description = "更新客户状态")
    @PostMapping("/customers/{id}/status")
    public ResponseEntity<ApiResponse<CrmCustomer>> updateCustomerStatus(
            @Parameter(description = "客户 ID", example = "1") @PathVariable Integer id,
            @Parameter(description = "状态") @RequestBody Map<String, String> request) {
        try {
            String status = request.get("status");
            if (status == null || status.trim().isEmpty()) {
                return ResponseEntity.badRequest()
                        .body(ApiResponse.error(400, "状态不能为空"));
            }
            CrmCustomer customer = crmCustomerService.updateCustomerStatus(id, status);
            if (customer == null) {
                return ResponseEntity.status(HttpStatus.NOT_FOUND)
                        .body(ApiResponse.error(404, "客户不存在"));
            }
            return ResponseEntity.ok(ApiResponse.success("状态更新成功", customer));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error(500, "更新状态失败：" + e.getMessage()));
        }
    }
}
