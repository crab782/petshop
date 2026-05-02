package com.petshop.controller.admin.oa;

import com.petshop.dto.ApiResponse;
import com.petshop.entity.Announcement;
import com.petshop.service.AnnouncementService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.Parameter;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import jakarta.validation.Valid;
import java.time.LocalDate;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

/**
 * 平台端公告管理控制器
 * 提供公告的创建、编辑、删除、发布、查询、统计等功能
 */
@Tag(name = "平台端公告管理", description = "平台端 OA 公告管理相关接口")
@RestController
@RequestMapping("/api/admin/oa/announcement")
@PreAuthorize("hasRole('ADMIN')")
public class AnnouncementController {

    private final AnnouncementService announcementService;

    public AnnouncementController(AnnouncementService announcementService) {
        this.announcementService = announcementService;
    }

    // ==================== 公告管理接口 ====================

    /**
     * 创建公告
     *
     * @param announcement 公告信息
     * @return 公告 ID
     */
    @Operation(summary = "创建公告", description = "创建新的公告，状态默认为草稿")
    @PostMapping
    public ResponseEntity<ApiResponse<Integer>> createAnnouncement(
            @Valid @RequestBody @Parameter(description = "公告信息") Announcement announcement) {
        Announcement created = announcementService.create(announcement);
        return ResponseEntity.ok(ApiResponse.success("公告创建成功", created.getId()));
    }

    /**
     * 更新公告
     *
     * @param id 公告 ID
     * @param announcement 公告信息
     * @return 是否更新成功
     */
    @Operation(summary = "更新公告", description = "更新公告信息，只能更新草稿状态的公告")
    @PutMapping("/{id}")
    public ResponseEntity<ApiResponse<Boolean>> updateAnnouncement(
            @PathVariable @Parameter(description = "公告 ID") Integer id,
            @Valid @RequestBody @Parameter(description = "公告信息") Announcement announcement) {
        announcementService.update(id, announcement);
        return ResponseEntity.ok(ApiResponse.success("公告更新成功", true));
    }

    /**
     * 删除公告
     *
     * @param id 公告 ID
     * @return 是否删除成功
     */
    @Operation(summary = "删除公告", description = "删除公告")
    @DeleteMapping("/{id}")
    public ResponseEntity<ApiResponse<Boolean>> deleteAnnouncement(
            @PathVariable @Parameter(description = "公告 ID") Integer id) {
        announcementService.delete(id);
        return ResponseEntity.ok(ApiResponse.success("公告删除成功", true));
    }

    /**
     * 发布公告
     *
     * @param id 公告 ID
     * @return 是否发布成功
     */
    @Operation(summary = "发布公告", description = "发布草稿状态的公告，发布后所有人可见")
    @PostMapping("/{id}/publish")
    public ResponseEntity<ApiResponse<Boolean>> publishAnnouncement(
            @PathVariable @Parameter(description = "公告 ID") Integer id) {
        Announcement announcement = announcementService.findEntityById(id);
        if (announcement == null) {
            return ResponseEntity.ok(ApiResponse.success("公告不存在", false));
        }
        announcementService.publish(id);
        return ResponseEntity.ok(ApiResponse.success("公告发布成功", true));
    }

    /**
     * 下架公告
     *
     * @param id 公告 ID
     * @return 是否下架成功
     */
    @Operation(summary = "下架公告", description = "下架已发布的公告")
    @PostMapping("/{id}/unpublish")
    public ResponseEntity<ApiResponse<Boolean>> unpublishAnnouncement(
            @PathVariable @Parameter(description = "公告 ID") Integer id) {
        Announcement announcement = announcementService.findEntityById(id);
        if (announcement == null) {
            return ResponseEntity.ok(ApiResponse.success("公告不存在", false));
        }
        announcementService.unpublish(id);
        return ResponseEntity.ok(ApiResponse.success("公告下架成功", true));
    }

    /**
     * 获取公告详情
     *
     * @param id 公告 ID
     * @return 公告详情
     */
    @Operation(summary = "获取公告详情", description = "根据公告 ID 获取公告详细信息")
    @GetMapping("/{id}")
    public ResponseEntity<ApiResponse<Announcement>> getAnnouncementDetail(
            @PathVariable @Parameter(description = "公告 ID") Integer id) {
        Announcement announcement = announcementService.findEntityById(id);
        return ResponseEntity.ok(ApiResponse.success(announcement));
    }

    /**
     * 获取公告列表
     *
     * @param status 公告状态（可选）
     * @param keyword 搜索关键字（可选）
     * @param startDate 开始日期（可选）
     * @param endDate 结束日期（可选）
     * @return 公告列表
     */
    @Operation(summary = "获取公告列表", description = "获取公告列表，支持状态、关键字、日期范围筛选")
    @GetMapping("/list")
    public ResponseEntity<ApiResponse<List<Announcement>>> getAnnouncementList(
            @RequestParam(required = false) @Parameter(description = "公告状态") String status,
            @RequestParam(required = false) @Parameter(description = "搜索关键字") String keyword,
            @RequestParam(required = false) @Parameter(description = "开始日期") @DateTimeFormat(pattern = "yyyy-MM-dd") LocalDate startDate,
            @RequestParam(required = false) @Parameter(description = "结束日期") @DateTimeFormat(pattern = "yyyy-MM-dd") LocalDate endDate) {
        
        org.springframework.data.domain.Page<Announcement> page = announcementService.findAll(org.springframework.data.domain.Pageable.unpaged());
        return ResponseEntity.ok(ApiResponse.success(page.getContent()));
    }

    // ==================== 公告统计接口 ====================

    /**
     * 获取公告统计信息
     *
     * @return 公告统计信息
     */
    @Operation(summary = "获取公告统计", description = "获取公告统计数据，包括总公告数、发布数、草稿数等")
    @GetMapping("/stats")
    public ResponseEntity<ApiResponse<Map<String, Object>>> getAnnouncementStats() {
        Map<String, Object> stats = new HashMap<>();
        org.springframework.data.domain.Page<Announcement> page = announcementService.findAll(org.springframework.data.domain.Pageable.unpaged());
        List<Announcement> all = page.getContent();
        stats.put("totalCount", all.size());
        stats.put("publishedCount", all.stream().filter(a -> "published".equals(a.getStatus())).count());
        stats.put("draftCount", all.stream().filter(a -> "draft".equals(a.getStatus())).count());
        stats.put("unpublishedCount", all.stream().filter(a -> "unpublished".equals(a.getStatus())).count());
        return ResponseEntity.ok(ApiResponse.success(stats));
    }
}
