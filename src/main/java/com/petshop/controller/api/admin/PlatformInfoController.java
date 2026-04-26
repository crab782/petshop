package com.petshop.controller.api.admin;

import com.petshop.dto.ApiResponse;
import com.petshop.dto.platform.AnnouncementCreateRequest;
import com.petshop.dto.platform.AnnouncementUpdateRequest;
import com.petshop.dto.platform.PlatformInfoDTO;
import com.petshop.dto.platform.PlatformInfoUpdateRequest;
import com.petshop.dto.platform.PlatformStatusUpdateRequest;
import com.petshop.dto.platform.RuleUpdateRequest;
import com.petshop.entity.Announcement;
import com.petshop.entity.PlatformRule;
import com.petshop.security.annotation.RequirePermission;
import com.petshop.service.platform.PlatformAnnouncementService;
import com.petshop.service.platform.PlatformInfoService;
import com.petshop.service.platform.PlatformRuleService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.validation.annotation.Validated;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/admin/platform")
@Tag(name = "平台信息管理", description = "平台端平台信息管理相关接口")
public class PlatformInfoController {

    @Autowired
    private PlatformInfoService platformInfoService;

    @Autowired
    private PlatformAnnouncementService platformAnnouncementService;

    @Autowired
    private PlatformRuleService platformRuleService;

    @Operation(summary = "获取平台信息", description = "获取平台基本信息配置")
    @GetMapping("/info")
    @RequirePermission(roles = {"admin"})
    public ResponseEntity<ApiResponse<PlatformInfoDTO>> getPlatformInfo() {
        PlatformInfoDTO platformInfo = platformInfoService.getPlatformInfo();
        return ResponseEntity.ok(ApiResponse.success(platformInfo));
    }

    @Operation(summary = "更新平台信息", description = "更新平台基本信息配置")
    @PutMapping("/info")
    @RequirePermission(roles = {"admin"})
    public ResponseEntity<ApiResponse<PlatformInfoDTO>> updatePlatformInfo(
            @RequestBody @Validated PlatformInfoUpdateRequest request) {
        PlatformInfoDTO platformInfo = platformInfoService.updatePlatformInfo(request);
        return ResponseEntity.ok(ApiResponse.success("平台信息更新成功", platformInfo));
    }

    @Operation(summary = "上传平台 LOGO", description = "上传平台 LOGO 图片")
    @PostMapping("/logo/upload")
    @RequirePermission(roles = {"admin"})
    public ResponseEntity<ApiResponse<Map<String, String>>> uploadLogo(
            @RequestParam("file") MultipartFile file) {
        try {
            if (file.isEmpty()) {
                return ResponseEntity.badRequest().body(ApiResponse.error(400, "请选择要上传的文件"));
            }

            String originalFilename = file.getOriginalFilename();
            String fileExtension = originalFilename != null && originalFilename.contains(".") 
                    ? originalFilename.substring(originalFilename.lastIndexOf(".")) 
                    : "";
            
            String logoUrl = "/uploads/platform/logo_" + System.currentTimeMillis() + fileExtension;
            
            Map<String, String> result = new HashMap<>();
            result.put("logoUrl", logoUrl);
            
            return ResponseEntity.ok(ApiResponse.success("LOGO 上传成功", result));
        } catch (Exception e) {
            return ResponseEntity.internalServerError().body(ApiResponse.error(500, "文件上传失败：" + e.getMessage()));
        }
    }

    @Operation(summary = "更新平台状态", description = "更新平台运营状态（正常/维护/关闭）")
    @PutMapping("/status")
    @RequirePermission(roles = {"admin"})
    public ResponseEntity<ApiResponse<Boolean>> updatePlatformStatus(
            @RequestBody @Validated PlatformStatusUpdateRequest request) {
        platformInfoService.updatePlatformStatus(request.getPlatformStatus());
        return ResponseEntity.ok(ApiResponse.success(true, "平台状态更新成功"));
    }

    @Operation(summary = "获取公告列表", description = "获取平台公告列表，可按状态筛选")
    @GetMapping("/announcements")
    @RequirePermission(roles = {"admin"})
    public ResponseEntity<ApiResponse<List<Map<String, Object>>>> getAnnouncements(
            @RequestParam(required = false) String status) {
        List<Map<String, Object>> announcements = platformAnnouncementService.findAll(status).stream()
                .map(dto -> {
                    Map<String, Object> map = new HashMap<>();
                    map.put("id", dto.getId());
                    map.put("title", dto.getTitle());
                    map.put("content", dto.getContent());
                    map.put("status", dto.getStatus());
                    map.put("publishTime", dto.getPublishTime());
                    return map;
                })
                .collect(Collectors.toList());
        return ResponseEntity.ok(ApiResponse.success(announcements));
    }

    @Operation(summary = "创建公告", description = "创建新的平台公告")
    @PostMapping("/announcements")
    @RequirePermission(roles = {"admin"})
    public ResponseEntity<ApiResponse<Map<String, Object>>> createAnnouncement(
            @RequestBody @Validated AnnouncementCreateRequest request) {
        Map<String, Object> announcement = convertToMap(platformAnnouncementService.create(request));
        return ResponseEntity.ok(ApiResponse.success("公告创建成功", announcement));
    }

    @Operation(summary = "更新公告", description = "更新指定公告的内容")
    @PutMapping("/announcements/{id}")
    @RequirePermission(roles = {"admin"})
    public ResponseEntity<ApiResponse<Map<String, Object>>> updateAnnouncement(
            @PathVariable Integer id,
            @RequestBody @Validated AnnouncementUpdateRequest request) {
        Map<String, Object> announcement = convertToMap(platformAnnouncementService.update(id, request));
        return ResponseEntity.ok(ApiResponse.success("公告更新成功", announcement));
    }

    @Operation(summary = "删除公告", description = "删除指定的平台公告")
    @DeleteMapping("/announcements/{id}")
    @RequirePermission(roles = {"admin"})
    public ResponseEntity<ApiResponse<Boolean>> deleteAnnouncement(@PathVariable Integer id) {
        platformAnnouncementService.delete(id);
        return ResponseEntity.ok(ApiResponse.success(true, "公告删除成功"));
    }

    @Operation(summary = "置顶公告", description = "将指定公告设为置顶")
    @PutMapping("/announcements/{id}/pin")
    @RequirePermission(roles = {"admin"})
    public ResponseEntity<ApiResponse<Map<String, Object>>> pinAnnouncement(@PathVariable Integer id) {
        Announcement announcement = platformAnnouncementService.pin(id);
        Map<String, Object> result = convertToMap(announcement);
        return ResponseEntity.ok(ApiResponse.success("公告已置顶", result));
    }

    @Operation(summary = "发布公告", description = "发布草稿状态的公告")
    @PutMapping("/announcements/{id}/publish")
    @RequirePermission(roles = {"admin"})
    public ResponseEntity<ApiResponse<Map<String, Object>>> publishAnnouncement(@PathVariable Integer id) {
        Announcement announcement = platformAnnouncementService.publish(id);
        Map<String, Object> result = convertToMap(announcement);
        return ResponseEntity.ok(ApiResponse.success("公告已发布", result));
    }

    @Operation(summary = "获取规则列表", description = "获取平台所有规则政策")
    @GetMapping("/rules")
    @RequirePermission(roles = {"admin"})
    public ResponseEntity<ApiResponse<List<PlatformRule>>> getRules() {
        List<PlatformRule> rules = platformRuleService.findAll();
        return ResponseEntity.ok(ApiResponse.success(rules));
    }

    @Operation(summary = "更新规则", description = "更新指定类型的规则政策内容")
    @PutMapping("/rules/{type}")
    @RequirePermission(roles = {"admin"})
    public ResponseEntity<ApiResponse<PlatformRule>> updateRule(
            @PathVariable String type,
            @RequestBody @Validated RuleUpdateRequest request) {
        PlatformRule rule = platformRuleService.updateRule(type, request);
        return ResponseEntity.ok(ApiResponse.success("规则更新成功", rule));
    }

    @Operation(summary = "发布规则", description = "发布指定类型的规则政策")
    @PutMapping("/rules/{type}/publish")
    @RequirePermission(roles = {"admin"})
    public ResponseEntity<ApiResponse<PlatformRule>> publishRule(@PathVariable String type) {
        PlatformRule rule = platformRuleService.publishRule(type);
        return ResponseEntity.ok(ApiResponse.success("规则已发布", rule));
    }

    private Map<String, Object> convertToMap(Object obj) {
        Map<String, Object> map = new HashMap<>();
        if (obj instanceof Announcement) {
            Announcement announcement = (Announcement) obj;
            map.put("id", announcement.getId());
            map.put("title", announcement.getTitle());
            map.put("content", announcement.getContent());
            map.put("status", announcement.getStatus());
            map.put("createdAt", announcement.getCreatedAt());
            map.put("updatedAt", announcement.getUpdatedAt());
        }
        return map;
    }
}
