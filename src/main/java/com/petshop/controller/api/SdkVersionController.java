package com.petshop.controller.api;

import com.petshop.dto.ApiResponse;
import com.petshop.dto.SdkVersionDTO;
import com.petshop.dto.SdkVersionRequest;
import com.petshop.service.SdkVersionService;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@Slf4j
@RestController
@RequestMapping("/api/v1/sdk/versions")
public class SdkVersionController {

    @Autowired
    private SdkVersionService sdkVersionService;

    @PostMapping
    public ResponseEntity<ApiResponse<SdkVersionDTO>> publishVersion(@RequestBody SdkVersionRequest request) {
        try {
            if (request.getSdkName() == null || request.getSdkName().isBlank()) {
                return ResponseEntity.badRequest()
                        .body(ApiResponse.error(400, "SDK名称不能为空"));
            }
            if (request.getSdkLanguage() == null || request.getSdkLanguage().isBlank()) {
                return ResponseEntity.badRequest()
                        .body(ApiResponse.error(400, "SDK语言不能为空"));
            }
            if (request.getVersionNumber() == null || request.getVersionNumber().isBlank()) {
                return ResponseEntity.badRequest()
                        .body(ApiResponse.error(400, "版本号不能为空"));
            }
            
            SdkVersionDTO dto = sdkVersionService.publishVersion(request);
            return ResponseEntity.ok(ApiResponse.success("发布SDK版本成功", dto));
        } catch (Exception e) {
            log.error("发布SDK版本失败", e);
            return ResponseEntity.status(500)
                    .body(ApiResponse.error(500, "发布失败：" + e.getMessage()));
        }
    }

    @GetMapping("/{id}")
    public ResponseEntity<ApiResponse<SdkVersionDTO>> getVersionById(@PathVariable Long id) {
        SdkVersionDTO dto = sdkVersionService.getVersionById(id);
        if (dto == null) {
            return ResponseEntity.status(404)
                    .body(ApiResponse.error(404, "SDK版本不存在"));
        }
        return ResponseEntity.ok(ApiResponse.success("语言参数不能为空", dto));
    }

    @GetMapping("/latest")
    public ResponseEntity<ApiResponse<SdkVersionDTO>> getLatestVersion(@RequestParam String language) {
        if (language == null || language.isBlank()) {
            return ResponseEntity.badRequest()
                    .body(ApiResponse.error(400));
        }
        
        SdkVersionDTO dto = sdkVersionService.getLatestVersion(language);
        if (dto == null) {
            return ResponseEntity.status(404)
                    .body(ApiResponse.error(404, "未找到该语言的SDK版本"));
        }
        return ResponseEntity.ok(ApiResponse.success("语言参数不能为空", dto));
    }

    @GetMapping("/language/{language}")
    public ResponseEntity<ApiResponse<List<SdkVersionDTO>>> getVersionsByLanguage(@PathVariable String language) {
        if (language == null || language.isBlank()) {
            return ResponseEntity.badRequest()
                    .body(ApiResponse.error(400));
        }
        
        List<SdkVersionDTO> versions = sdkVersionService.getVersionsByLanguage(language);
        return ResponseEntity.ok(ApiResponse.success(versions));
    }

    @PostMapping("/{id}/download")
    public ResponseEntity<ApiResponse<Boolean>> recordDownload(@PathVariable Long id) {
        boolean result = sdkVersionService.incrementDownloadCount(id);
        if (result) {
            return ResponseEntity.ok(ApiResponse.success("记录下载成功", true));
        } else {
            return ResponseEntity.status(404)
                    .body(ApiResponse.error(404, "SDK版本不存在"));
        }
    }

    @PutMapping("/{id}/latest")
    public ResponseEntity<ApiResponse<Boolean>> markAsLatest(
            @PathVariable Long id,
            @RequestParam String language) {
        try {
            if (language == null || language.isBlank()) {
                return ResponseEntity.badRequest()
                        .body(ApiResponse.error(400, "语言参数不能为空"));
            }
            
            boolean result = sdkVersionService.markAsLatest(language, id);
            if (result) {
                return ResponseEntity.ok(ApiResponse.success("标记为最新版本成功", true));
            } else {
                return ResponseEntity.status(404)
                        .body(ApiResponse.error(404, "SDK版本不存在或语言不匹配"));
            }
        } catch (Exception e) {
            log.error("标记最新版本失败", e);
            return ResponseEntity.status(500)
                    .body(ApiResponse.error(500, "标记失败：" + e.getMessage()));
        }
    }
}
