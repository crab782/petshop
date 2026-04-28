package com.petshop.controller;

import com.petshop.dto.ApiResponse;
import com.petshop.dto.LanguageSwitchRequest;
import com.petshop.dto.TranslationRequest;
import com.petshop.entity.LanguageConfig;
import com.petshop.service.LanguageService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.Parameter;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@Tag(name = "多语言管理", description = "多语言相关接口")
@RestController
@RequestMapping("/api/v1/i18n")
public class LanguageController {

    @Autowired
    private LanguageService languageService;

    @Operation(summary = "切换语言", description = "切换当前用户的语言设置")
    @PostMapping("/language/switch")
    public ResponseEntity<ApiResponse<LanguageConfig>> switchLanguage(
            @Parameter(description = "语言切换请求") @Valid @RequestBody LanguageSwitchRequest request) {
        LanguageConfig config = languageService.switchLanguage(request.getLanguageCode());
        
        if (request.getUserId() != null) {
            languageService.updateUserLanguage(request.getUserId(), request.getLanguageCode());
        }
        
        return ResponseEntity.ok(ApiResponse.success("语言切换成功", config));
    }

    @Operation(summary = "获取支持的语言列表", description = "获取系统支持的所有语言列表")
    @GetMapping("/languages")
    public ResponseEntity<ApiResponse<List<LanguageConfig>>> getSupportedLanguages() {
        List<LanguageConfig> languages = languageService.getSupportedLanguages();
        return ResponseEntity.ok(ApiResponse.success(languages));
    }

    @Operation(summary = "翻译内容", description = "将内容从源语言翻译到目标语言")
    @PostMapping("/translate")
    public ResponseEntity<ApiResponse<Map<String, Object>>> translateContent(
            @Parameter(description = "翻译请求") @Valid @RequestBody TranslationRequest request) {
        Map<String, Object> result = languageService.translateContent(request);
        return ResponseEntity.ok(ApiResponse.success("翻译成功", result));
    }

    @Operation(summary = "获取语言配置", description = "根据语言代码获取详细配置信息")
    @GetMapping("/config/{code}")
    public ResponseEntity<ApiResponse<LanguageConfig>> getLanguageConfig(
            @Parameter(description = "语言代码") @PathVariable("code") String languageCode) {
        LanguageConfig config = languageService.getLanguageConfig(languageCode);
        if (config == null) {
            return ResponseEntity.ok(ApiResponse.error(404, "语言配置不存在"));
        }
        return ResponseEntity.ok(ApiResponse.success(config));
    }

    @Operation(summary = "获取默认语言", description = "获取系统默认语言配置")
    @GetMapping("/language/default")
    public ResponseEntity<ApiResponse<LanguageConfig>> getDefaultLanguage() {
        LanguageConfig config = languageService.getDefaultLanguage();
        return ResponseEntity.ok(ApiResponse.success(config));
    }

    @Operation(summary = "检查语言支持", description = "检查指定语言是否被系统支持")
    @GetMapping("/language/check/{code}")
    public ResponseEntity<ApiResponse<Boolean>> checkLanguageSupport(
            @Parameter(description = "语言代码") @PathVariable("code") String languageCode) {
        boolean supported = languageService.isLanguageSupported(languageCode);
        return ResponseEntity.ok(ApiResponse.success(supported));
    }

    @Operation(summary = "获取语言资源", description = "获取指定模块的语言资源文件")
    @GetMapping("/resources/{code}")
    public ResponseEntity<ApiResponse<Map<String, String>>> getLanguageResources(
            @Parameter(description = "语言代码") @PathVariable("code") String languageCode,
            @Parameter(description = "模块名称") @RequestParam(required = false, defaultValue = "common") String module) {
        Map<String, String> resources = languageService.getLanguageResources(languageCode, module);
        return ResponseEntity.ok(ApiResponse.success(resources));
    }
}
