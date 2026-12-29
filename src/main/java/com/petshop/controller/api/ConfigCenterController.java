package com.petshop.controller.api;

import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.petshop.dto.ApiResponse;
import com.petshop.dto.ConfigCenterDTO;
import com.petshop.dto.ConfigHistoryDTO;
import com.petshop.dto.ConfigItemRequest;
import com.petshop.dto.ConfigQueryRequest;
import com.petshop.service.ConfigCenterService;
import jakarta.validation.Valid;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@Slf4j
@RestController
@RequestMapping("/api/v1/configs")
public class ConfigCenterController {

    @Autowired
    private ConfigCenterService configCenterService;

    @PostMapping
    public ResponseEntity<ApiResponse<ConfigCenterDTO>> createConfig(@Valid @RequestBody ConfigItemRequest request) {
        try {
            ConfigCenterDTO dto = configCenterService.createConfig(request);
            return ResponseEntity.ok(ApiResponse.success("创建配置项成功", dto));
        } catch (Exception e) {
            log.error("创建配置项失败", e);
            return ResponseEntity.status(500)
                    .body(ApiResponse.error(500, "创建失败：" + e.getMessage()));
        }
    }

    @PutMapping("/{id}")
    public ResponseEntity<ApiResponse<ConfigCenterDTO>> updateConfig(
            @PathVariable Long id,
            @Valid @RequestBody ConfigItemRequest request) {
        try {
            ConfigCenterDTO dto = configCenterService.updateConfig(id, request);
            return ResponseEntity.ok(ApiResponse.success("更新配置项成功", dto));
        } catch (Exception e) {
            log.error("更新配置项失败", e);
            return ResponseEntity.status(500)
                    .body(ApiResponse.error(500, "更新失败：" + e.getMessage()));
        }
    }

    @GetMapping("/{key}")
    public ResponseEntity<ApiResponse<ConfigCenterDTO>> getConfig(@PathVariable String key) {
        ConfigCenterDTO dto = configCenterService.getConfigByKey(key);
        if (dto == null) {
            return ResponseEntity.status(404)
                    .body(ApiResponse.error(404, "配置项不存在"));
        }
        return ResponseEntity.ok(ApiResponse.success("获取配置项成功", dto));
    }

    @GetMapping("/{key}/value")
    public ResponseEntity<ApiResponse<String>> getConfigValue(@PathVariable String key) {
        String value = configCenterService.getConfig(key);
        if (value == null) {
            return ResponseEntity.status(404)
                    .body(ApiResponse.error(404));
        }
        return ResponseEntity.ok(ApiResponse.success("获取配置值成功", value));
    }

    @GetMapping("/{id}/history")
    public ResponseEntity<ApiResponse<List<ConfigHistoryDTO>>> getConfigHistory(@PathVariable Long id) {
        List<ConfigHistoryDTO> history = configCenterService.getConfigHistory(id);
        return ResponseEntity.ok(ApiResponse.success(history));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<ApiResponse<Boolean>> deleteConfig(@PathVariable Long id) {
        try {
            boolean result = configCenterService.deleteConfig(id);
            if (result) {
                return ResponseEntity.ok(ApiResponse.success("删除配置项成功", true));
            } else {
                return ResponseEntity.status(404)
                        .body(ApiResponse.error(404, "配置项不存在"));
            }
        } catch (Exception e) {
            log.error("删除配置项失败", e);
            return ResponseEntity.status(500)
                    .body(ApiResponse.error(500, "删除失败：" + e.getMessage()));
        }
    }

    @GetMapping("/module/{module}")
    public ResponseEntity<ApiResponse<List<ConfigCenterDTO>>> getConfigsByModule(@PathVariable String module) {
        List<ConfigCenterDTO> configs = configCenterService.getConfigsByModule(module);
        return ResponseEntity.ok(ApiResponse.success("获取模块配置成功", configs));
    }

    @PostMapping("/query")
    public ResponseEntity<ApiResponse<Page<ConfigCenterDTO>>> queryConfigs(@RequestBody ConfigQueryRequest request) {
        Page<ConfigCenterDTO> result = configCenterService.queryConfigs(request);
        return ResponseEntity.ok(ApiResponse.success(result));
    }

    @GetMapping("/detail/{id}")
    public ResponseEntity<ApiResponse<ConfigCenterDTO>> getConfigById(@PathVariable Long id) {
        ConfigCenterDTO dto = configCenterService.getConfigById(id);
        if (dto == null) {
            return ResponseEntity.status(404)
                    .body(ApiResponse.error(404));
        }
        return ResponseEntity.ok(ApiResponse.success(dto));
    }
}
