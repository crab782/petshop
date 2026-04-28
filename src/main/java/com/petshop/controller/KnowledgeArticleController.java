package com.petshop.controller;

import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.petshop.dto.ApiResponse;
import com.petshop.dto.KnowledgeArticleDTO;
import com.petshop.dto.KnowledgeArticleRequest;
import com.petshop.dto.KnowledgeArticleSearchRequest;
import com.petshop.service.KnowledgeArticleService;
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

@Tag(name = "宠物知识库", description = "宠物知识库文章管理 API")
@RestController
@RequestMapping("/api/v1/knowledge/articles")
@Validated
public class KnowledgeArticleController {

    private final KnowledgeArticleService knowledgeArticleService;

    public KnowledgeArticleController(KnowledgeArticleService knowledgeArticleService) {
        this.knowledgeArticleService = knowledgeArticleService;
    }

    @Operation(summary = "发布文章", description = "发布新的知识库文章")
    @PostMapping
    @PreAuthorize("hasAnyRole('ADMIN', 'MERCHANT')")
    public ResponseEntity<ApiResponse<KnowledgeArticleDTO>> publishArticle(
            @Parameter(description = "文章信息") @Valid @RequestBody KnowledgeArticleRequest request,
            @AuthenticationPrincipal UserDetails userDetails) {
        try {
            Long authorId = getUserIdFromUserDetails(userDetails);
            String authorName = userDetails.getUsername();
            KnowledgeArticleDTO article = knowledgeArticleService.publishArticle(request, authorId, authorName);
            return ResponseEntity.ok(ApiResponse.success("文章发布成功", article));
        } catch (Exception e) {
            return ResponseEntity.badRequest()
                    .body(ApiResponse.error(400, "发布文章失败：" + e.getMessage()));
        }
    }

    @Operation(summary = "搜索文章", description = "根据条件搜索知识库文章")
    @GetMapping("/search")
    public ResponseEntity<ApiResponse<Map<String, Object>>> searchArticles(
            @Parameter(description = "搜索关键词") @RequestParam(required = false) String keyword,
            @Parameter(description = "分类") @RequestParam(required = false) String category,
            @Parameter(description = "状态") @RequestParam(required = false) String status,
            @Parameter(description = "作者名称") @RequestParam(required = false) String authorName,
            @Parameter(description = "宠物类型") @RequestParam(required = false) String petType,
            @Parameter(description = "宠物品种") @RequestParam(required = false) String petBreed,
            @Parameter(description = "是否推荐") @RequestParam(required = false) Boolean isRecommend,
            @Parameter(description = "页码", example = "1") @RequestParam(defaultValue = "1") Integer pageNum,
            @Parameter(description = "每页大小", example = "10") @RequestParam(defaultValue = "10") Integer pageSize,
            @Parameter(description = "排序字段") @RequestParam(defaultValue = "createdAt") String sortBy,
            @Parameter(description = "排序方向") @RequestParam(defaultValue = "desc") String sortOrder) {
        try {
            KnowledgeArticleSearchRequest request = KnowledgeArticleSearchRequest.builder()
                    .keyword(keyword)
                    .category(category)
                    .status(status)
                    .authorName(authorName)
                    .petType(petType)
                    .petBreed(petBreed)
                    .isRecommend(isRecommend)
                    .pageNum(pageNum)
                    .pageSize(pageSize)
                    .sortBy(sortBy)
                    .sortOrder(sortOrder)
                    .build();

            Page<KnowledgeArticleDTO> result = knowledgeArticleService.searchArticles(request);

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

    @Operation(summary = "推荐文章", description = "根据宠物信息推荐相关知识库文章")
    @GetMapping("/recommend/{petId}")
    public ResponseEntity<ApiResponse<List<KnowledgeArticleDTO>>> recommendArticles(
            @Parameter(description = "宠物ID", example = "1") @PathVariable Long petId) {
        try {
            List<KnowledgeArticleDTO> articles = knowledgeArticleService.recommendArticles(petId);
            return ResponseEntity.ok(ApiResponse.success("获取推荐文章成功", articles));
        } catch (Exception e) {
            return ResponseEntity.badRequest()
                    .body(ApiResponse.error(400, "获取推荐文章失败：" + e.getMessage()));
        }
    }

    @Operation(summary = "获取文章详情", description = "根据ID获取知识库文章详情")
    @GetMapping("/{id}")
    public ResponseEntity<ApiResponse<KnowledgeArticleDTO>> getArticleById(
            @Parameter(description = "文章ID", example = "1") @PathVariable Long id) {
        try {
            KnowledgeArticleDTO article = knowledgeArticleService.getArticleById(id);
            knowledgeArticleService.incrementViewCount(id);
            return ResponseEntity.ok(ApiResponse.success("获取文章详情成功", article));
        } catch (Exception e) {
            return ResponseEntity.badRequest()
                    .body(ApiResponse.error(400, "获取文章详情失败：" + e.getMessage()));
        }
    }

    @Operation(summary = "更新文章", description = "更新知识库文章内容")
    @PutMapping("/{id}")
    @PreAuthorize("hasAnyRole('ADMIN', 'MERCHANT')")
    public ResponseEntity<ApiResponse<KnowledgeArticleDTO>> updateArticle(
            @Parameter(description = "文章ID", example = "1") @PathVariable Long id,
            @Parameter(description = "文章信息") @Valid @RequestBody KnowledgeArticleRequest request,
            @AuthenticationPrincipal UserDetails userDetails) {
        try {
            Long userId = getUserIdFromUserDetails(userDetails);
            KnowledgeArticleDTO article = knowledgeArticleService.updateArticle(id, request, userId);
            return ResponseEntity.ok(ApiResponse.success("文章更新成功", article));
        } catch (Exception e) {
            return ResponseEntity.badRequest()
                    .body(ApiResponse.error(400, "更新文章失败：" + e.getMessage()));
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
            knowledgeArticleService.deleteArticle(id, userId);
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
            knowledgeArticleService.incrementLikeCount(id);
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
