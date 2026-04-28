package com.petshop.controller;

import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.petshop.dto.ApiResponse;
import com.petshop.dto.UgcContentInteractionRequest;
import com.petshop.dto.UgcContentRequest;
import com.petshop.entity.UgcContent;
import com.petshop.service.UgcContentService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.Parameter;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.validation.annotation.Validated;
import org.springframework.web.bind.annotation.*;

import jakarta.validation.Valid;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

@Tag(name = "UGC内容管理", description = "UGC社区内容发布、互动和审核 API")
@RestController
@RequestMapping("/api/v1/ugc/contents")
@Validated
public class UgcContentController {

    private final UgcContentService ugcContentService;

    public UgcContentController(UgcContentService ugcContentService) {
        this.ugcContentService = ugcContentService;
    }

    @Operation(summary = "发布内容", description = "用户发布新的UGC内容")
    @PostMapping
    @PreAuthorize("hasRole('USER')")
    public ResponseEntity<ApiResponse<UgcContent>> publishContent(
            @Parameter(description = "内容信息") @Valid @RequestBody UgcContentRequest request,
            @AuthenticationPrincipal UserDetails userDetails) {
        try {
            Long userId = getUserIdFromUserDetails(userDetails);
            UgcContent content = ugcContentService.publishContent(request, userId);
            return ResponseEntity.ok(ApiResponse.success("内容发布成功，等待审核", content));
        } catch (Exception e) {
            return ResponseEntity.badRequest()
                    .body(ApiResponse.error(400, "发布内容失败：" + e.getMessage()));
        }
    }

    @Operation(summary = "互动", description = "对内容进行点赞、评论、分享等互动操作")
    @PostMapping("/{id}/interact")
    @PreAuthorize("hasRole('USER')")
    public ResponseEntity<ApiResponse<Boolean>> interact(
            @Parameter(description = "内容ID", example = "1") @PathVariable Long id,
            @Parameter(description = "互动请求") @Valid @RequestBody UgcContentInteractionRequest request,
            @AuthenticationPrincipal UserDetails userDetails) {
        try {
            Long userId = getUserIdFromUserDetails(userDetails);
            boolean result = ugcContentService.interact(id, request, userId);
            return ResponseEntity.ok(ApiResponse.success("互动成功", result));
        } catch (Exception e) {
            return ResponseEntity.badRequest()
                    .body(ApiResponse.error(400, "互动失败：" + e.getMessage()));
        }
    }

    @Operation(summary = "审核内容", description = "管理员审核UGC内容")
    @PostMapping("/{id}/audit")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<Boolean>> auditContent(
            @Parameter(description = "内容ID", example = "1") @PathVariable Long id,
            @Parameter(description = "审核状态", example = "approved") @RequestParam String status,
            @Parameter(description = "审核原因") @RequestParam(required = false) String reason,
            @AuthenticationPrincipal UserDetails userDetails) {
        try {
            Long auditorId = getUserIdFromUserDetails(userDetails);
            boolean result = ugcContentService.auditContent(id, status, reason, auditorId);
            return ResponseEntity.ok(ApiResponse.success("审核成功", result));
        } catch (Exception e) {
            return ResponseEntity.badRequest()
                    .body(ApiResponse.error(400, "审核失败：" + e.getMessage()));
        }
    }

    @Operation(summary = "获取用户内容", description = "获取指定用户发布的UGC内容列表")
    @GetMapping("/user/{userId}")
    public ResponseEntity<ApiResponse<List<UgcContent>>> getContentsByUserId(
            @Parameter(description = "用户ID", example = "1") @PathVariable Long userId) {
        try {
            List<UgcContent> contents = ugcContentService.getContentsByUserId(userId);
            return ResponseEntity.ok(ApiResponse.success("获取用户内容成功", contents));
        } catch (Exception e) {
            return ResponseEntity.badRequest()
                    .body(ApiResponse.error(400, "获取用户内容失败：" + e.getMessage()));
        }
    }

    @Operation(summary = "获取内容列表", description = "分页获取UGC内容列表")
    @GetMapping
    public ResponseEntity<ApiResponse<Map<String, Object>>> getContents(
            @Parameter(description = "页码", example = "1") @RequestParam(defaultValue = "1") Integer pageNum,
            @Parameter(description = "每页大小", example = "10") @RequestParam(defaultValue = "10") Integer pageSize,
            @Parameter(description = "状态") @RequestParam(required = false) String status,
            @Parameter(description = "内容类型") @RequestParam(required = false) String contentType) {
        try {
            Page<UgcContent> result = ugcContentService.getContents(pageNum, pageSize, status, contentType);

            Map<String, Object> response = new HashMap<>();
            response.put("records", result.getRecords());
            response.put("total", result.getTotal());
            response.put("pageNum", result.getCurrent());
            response.put("pageSize", result.getSize());
            response.put("pages", result.getPages());

            return ResponseEntity.ok(ApiResponse.success("获取内容列表成功", response));
        } catch (Exception e) {
            return ResponseEntity.badRequest()
                    .body(ApiResponse.error(400, "获取内容列表失败：" + e.getMessage()));
        }
    }

    @Operation(summary = "获取内容详情", description = "根据ID获取UGC内容详情")
    @GetMapping("/{id}")
    public ResponseEntity<ApiResponse<UgcContent>> getContentById(
            @Parameter(description = "内容ID", example = "1") @PathVariable Long id) {
        try {
            UgcContent content = ugcContentService.getContentById(id);
            return ResponseEntity.ok(ApiResponse.success("获取内容详情成功", content));
        } catch (Exception e) {
            return ResponseEntity.badRequest()
                    .body(ApiResponse.error(400, "获取内容详情失败：" + e.getMessage()));
        }
    }

    @Operation(summary = "删除内容", description = "用户删除自己发布的UGC内容")
    @DeleteMapping("/{id}")
    @PreAuthorize("hasRole('USER')")
    public ResponseEntity<ApiResponse<Boolean>> deleteContent(
            @Parameter(description = "内容ID", example = "1") @PathVariable Long id,
            @AuthenticationPrincipal UserDetails userDetails) {
        try {
            Long userId = getUserIdFromUserDetails(userDetails);
            boolean result = ugcContentService.deleteContent(id, userId);
            return ResponseEntity.ok(ApiResponse.success("删除成功", result));
        } catch (Exception e) {
            return ResponseEntity.badRequest()
                    .body(ApiResponse.error(400, "删除失败：" + e.getMessage()));
        }
    }

    private Long getUserIdFromUserDetails(UserDetails userDetails) {
        if (userDetails == null) {
            throw new RuntimeException("用户未登录");
        }
        return Long.parseLong(userDetails.getUsername());
    }
}
