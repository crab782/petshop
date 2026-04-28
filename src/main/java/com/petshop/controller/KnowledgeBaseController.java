package com.petshop.controller;

import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.petshop.dto.ApiResponse;
import com.petshop.dto.KnowledgeBaseDTO;
import com.petshop.dto.KnowledgeBaseRequest;
import com.petshop.dto.KnowledgeBaseSearchRequest;
import com.petshop.service.KnowledgeBaseService;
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
import java.util.Map;

@Tag(name = "知识库管理", description = "知识库文章管理 API")
@RestController
@RequestMapping("/api/v1/knowledge-base")
@Validated
public class KnowledgeBaseController {

    private final KnowledgeBaseService knowledgeBaseService;

    public KnowledgeBaseController(KnowledgeBaseService knowledgeBaseService) {
        this.knowledgeBaseService = knowledgeBaseService;
    }

    @Operation(summary = "创建文章", description = "创建新的知识库文章")
    @PostMapping
    @PreAuthorize("hasAnyRole('ADMIN', 'MERCHANT')")
    public ResponseEntity<ApiResponse<KnowledgeBaseDTO>> createArticle(
            @Parameter(description = "文章信息") @Valid @RequestBody KnowledgeBaseRequest request,
            @AuthenticationPrincipal UserDetails userDetails) {
        try {
            Long authorId = getUserIdFromUserDetails(userDetails);
            String authorName = userDetails.getUsername();
            KnowledgeBaseDTO article = knowledgeBaseService.createArticle(request, authorId, authorName);
            return ResponseEntity.ok(ApiResponse.success("文章创建成功", article));
        } catch (Exception e) {
            return ResponseEntity.badRequest()
                    .body(ApiResponse.error(400, "创建文章失败：" + e.getMessage()));
        }
    }

    @Operation(summary = "更新文章", description = "更新知识库文章内容")
    @PutMapping("/{id}")
    @PreAuthorize("hasAnyRole('ADMIN', 'MERCHANT')")
    public ResponseEntity<ApiResponse<KnowledgeBaseDTO>> updateArticle(
            @Parameter(description = "文章ID", example = "1") @PathVariable Long id,
            @Parameter(description = "文章信息") @Valid @RequestBody KnowledgeBaseRequest request,
            @AuthenticationPrincipal UserDetails userDetails) {
        try {
            Long userId = getUserIdFromUserDetails(userDetails);
            KnowledgeBaseDTO article = knowledgeBaseService.updateArticle(id, request, userId);
            return ResponseEntity.ok(ApiResponse.success("文章更新成功", article));
        } catch (Exception e) {
            return ResponseEntity.badRequest()
                    .body(ApiResponse.error(400, "更新文章失败：" + e.getMessage()));
        }
    }

    @Operation(summary = "搜索文章", description = "根据条件搜索知识库文章")
    @GetMapping("/search")
    public ResponseEntity<ApiResponse<Map<String, Object>>> searchArticles(
            @Parameter(description = "搜索关键词") @RequestParam(required = false) String keyword,
            @Parameter(description = "分类") @RequestParam(required = false) String category,
            @Parameter(description = "状态") @RequestParam(required = false) String status,
            @Parameter(description = "作者名称") @RequestParam(required = false) String authorName,
            @Parameter(description = "页码", example = "1") @RequestParam(defaultValue = "1") Integer pageNum,
            @Parameter(description = "每页大小", example = "10") @RequestParam(defaultValue = "10") Integer pageSize,
            @Parameter(description = "排序字段") @RequestParam(defaultValue = "createdAt") String sortBy,
            @Parameter(description = "排序方向") @RequestParam(defaultValue = "desc") String sortOrder) {
        try {
            KnowledgeBaseSearchRequest request = KnowledgeBaseSearchRequest.builder()
                    .keyword(keyword)
                    .category(category)
                    .status(status)
                    .authorName(authorName)
                    .pageNum(pageNum)
                    .pageSize(pageSize)
                    .sortBy(sortBy)
                    .sortOrder(sortOrder)
                    .build();
            
            Page<KnowledgeBaseDTO> result = knowledgeBaseService.searchArticles(request);
            
            Map<String, Object> response = new HashMap<>();
            response.put("records", result.getRecords());
            response.put("total", result.getTotal());
            response.put("pageNum", result.getCurrent());
            response.put("pageSize", result.getSize());
            response.put("pages", result.getPages());
            
            return ResponseEntity.ok(ApiResponse.success("搜索成功", response));
        } catch (Exception e) {
            return ResponseEntity.badRequest()
                    .body(ApiResponse.error(400, "搜索文章失败：" + e.getMessage()));
        }
    }

    @Operation(summary = "获取文章详情", description = "根据ID获取知识库文章详情")
    @GetMapping("/{id}")
    public ResponseEntity<ApiResponse<KnowledgeBaseDTO>> getArticleById(
            @Parameter(description = "文章ID", example = "1") @PathVariable Long id) {
        try {
            KnowledgeBaseDTO article = knowledgeBaseService.getArticleById(id);
            knowledgeBaseService.incrementViewCount(id);
            return ResponseEntity.ok(ApiResponse.success("获取文章详情成功", article));
        } catch (Exception e) {
            return ResponseEntity.badRequest()
                    .body(ApiResponse.error(400, "获取文章详情失败：" + e.getMessage()));
        }
    }

    @Operation(summary = "提交审核", description = "提交知识库文章进行审核")
    @PostMapping("/{id}/submit")
    @PreAuthorize("hasAnyRole('ADMIN', 'MERCHANT')")
    public ResponseEntity<ApiResponse<KnowledgeBaseDTO>> submitForReview(
            @Parameter(description = "文章ID", example = "1") @PathVariable Long id,
            @AuthenticationPrincipal UserDetails userDetails) {
        try {
            Long userId = getUserIdFromUserDetails(userDetails);
            KnowledgeBaseDTO article = knowledgeBaseService.submitForReview(id, userId);
            return ResponseEntity.ok(ApiResponse.success("文章已提交审核", article));
        } catch (Exception e) {
            return ResponseEntity.badRequest()
                    .body(ApiResponse.error(400, "提交审核失败：" + e.getMessage()));
        }
    }

    @Operation(summary = "审核通过", description = "审核通过知识库文章")
    @PostMapping("/{id}/approve")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<KnowledgeBaseDTO>> approveArticle(
            @Parameter(description = "文章ID", example = "1") @PathVariable Long id,
            @AuthenticationPrincipal UserDetails userDetails) {
        try {
            Long reviewerId = getUserIdFromUserDetails(userDetails);
            String reviewerName = userDetails.getUsername();
            KnowledgeBaseDTO article = knowledgeBaseService.approveArticle(id, reviewerId, reviewerName);
            return ResponseEntity.ok(ApiResponse.success("文章审核通过", article));
        } catch (Exception e) {
            return ResponseEntity.badRequest()
                    .body(ApiResponse.error(400, "审核通过失败：" + e.getMessage()));
        }
    }

    @Operation(summary = "审核拒绝", description = "审核拒绝知识库文章")
    @PostMapping("/{id}/reject")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<KnowledgeBaseDTO>> rejectArticle(
            @Parameter(description = "文章ID", example = "1") @PathVariable Long id,
            @Parameter(description = "拒绝原因") @RequestBody Map<String, String> body,
            @AuthenticationPrincipal UserDetails userDetails) {
        try {
            String reason = body.get("reason");
            Long reviewerId = getUserIdFromUserDetails(userDetails);
            String reviewerName = userDetails.getUsername();
            KnowledgeBaseDTO article = knowledgeBaseService.rejectArticle(id, reason, reviewerId, reviewerName);
            return ResponseEntity.ok(ApiResponse.success("文章已拒绝", article));
        } catch (Exception e) {
            return ResponseEntity.badRequest()
                    .body(ApiResponse.error(400, "审核拒绝失败：" + e.getMessage()));
        }
    }

    @Operation(summary = "删除文章", description = "删除知识库文章")
    @DeleteMapping("/{id}")
    @PreAuthorize("hasAnyRole('ADMIN', 'MERCHANT')")
    public ResponseEntity<ApiResponse<Void>> deleteArticle(
            @Parameter(description = "文章ID", example = "1") @PathVariable Long id,
            @AuthenticationPrincipal UserDetails userDetails) {
        try {
            Long userId = getUserIdFromUserDetails(userDetails);
            knowledgeBaseService.deleteArticle(id, userId);
            return ResponseEntity.ok(ApiResponse.success("文章删除成功", null));
        } catch (Exception e) {
            return ResponseEntity.badRequest()
                    .body(ApiResponse.error(400, "删除文章失败：" + e.getMessage()));
        }
    }

    @Operation(summary = "点赞文章", description = "为知识库文章点赞")
    @PostMapping("/{id}/like")
    public ResponseEntity<ApiResponse<Void>> likeArticle(
            @Parameter(description = "文章ID", example = "1") @PathVariable Long id) {
        try {
            knowledgeBaseService.incrementLikeCount(id);
            return ResponseEntity.ok(ApiResponse.success("点赞成功", null));
        } catch (Exception e) {
            return ResponseEntity.badRequest()
                    .body(ApiResponse.error(400, "点赞失败：" + e.getMessage()));
        }
    }

    private Long getUserIdFromUserDetails(UserDetails userDetails) {
        if (userDetails == null) {
            throw new RuntimeException("用户未登录");
        }
        return Long.parseLong(userDetails.getUsername());
    }
}
