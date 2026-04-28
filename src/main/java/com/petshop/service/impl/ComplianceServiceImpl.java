package com.petshop.service.impl;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.fasterxml.jackson.core.JsonProcessingException;
import com.fasterxml.jackson.core.type.TypeReference;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.petshop.dto.ApiResponse;
import com.petshop.dto.ComplianceCheckRequest;
import com.petshop.dto.ComplianceReportRequest;
import com.petshop.entity.RegionCompliance;
import com.petshop.mapper.RegionComplianceMapper;
import com.petshop.service.ComplianceService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.util.StringUtils;

import java.time.LocalDateTime;
import java.util.*;

@Slf4j
@Service
@RequiredArgsConstructor
public class ComplianceServiceImpl implements ComplianceService {

    private final RegionComplianceMapper regionComplianceMapper;
    private final ObjectMapper objectMapper;

    @Override
    public ApiResponse<Map<String, Object>> checkCompliance(ComplianceCheckRequest request) {
        log.info("开始合规检查 - 地域: {}, 类型: {}", request.getRegionCode(), request.getComplianceType());

        if (!StringUtils.hasText(request.getRegionCode())) {
            return ApiResponse.error("地域代码不能为空");
        }

        if (!StringUtils.hasText(request.getComplianceType())) {
            return ApiResponse.error("合规类型不能为空");
        }

        if (request.getBusinessData() == null || request.getBusinessData().isEmpty()) {
            return ApiResponse.error("业务数据不能为空");
        }

        LambdaQueryWrapper<RegionCompliance> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(RegionCompliance::getRegionCode, request.getRegionCode())
                .eq(RegionCompliance::getComplianceType, request.getComplianceType())
                .eq(RegionCompliance::getStatus, "enabled");

        RegionCompliance compliance = regionComplianceMapper.selectOne(wrapper);
        if (compliance == null) {
            log.warn("未找到合规配置 - 地域: {}, 类型: {}", request.getRegionCode(), request.getComplianceType());
            return ApiResponse.error("未找到对应的合规配置");
        }

        Map<String, Object> checkResult = performComplianceCheck(compliance, request);

        Map<String, Object> result = new HashMap<>();
        result.put("regionCode", request.getRegionCode());
        result.put("complianceType", request.getComplianceType());
        result.put("complianceName", compliance.getComplianceName());
        result.put("isCompliant", checkResult.get("isCompliant"));
        result.put("violations", checkResult.get("violations"));
        result.put("warnings", checkResult.get("warnings"));
        result.put("checkedAt", LocalDateTime.now());
        result.put("businessId", request.getBusinessId());
        result.put("businessType", request.getBusinessType());

        log.info("合规检查完成 - 结果: {}", checkResult.get("isCompliant"));
        return ApiResponse.success(result);
    }

    @Override
    public ApiResponse<Map<String, Object>> generateComplianceReport(ComplianceReportRequest request) {
        log.info("开始生成合规报告 - 地域: {}, 类型: {}", request.getRegionCode(), request.getComplianceType());

        if (!StringUtils.hasText(request.getRegionCode())) {
            return ApiResponse.error("地域代码不能为空");
        }

        if (request.getStartTime() == null || request.getEndTime() == null) {
            return ApiResponse.error("时间范围不能为空");
        }

        if (request.getStartTime().isAfter(request.getEndTime())) {
            return ApiResponse.error("开始时间不能晚于结束时间");
        }

        LambdaQueryWrapper<RegionCompliance> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(RegionCompliance::getRegionCode, request.getRegionCode())
                .eq(StringUtils.hasText(request.getComplianceType()), 
                    RegionCompliance::getComplianceType, request.getComplianceType())
                .eq(RegionCompliance::getStatus, "enabled");

        List<RegionCompliance> complianceList = regionComplianceMapper.selectList(wrapper);

        Map<String, Object> report = new HashMap<>();
        report.put("reportId", UUID.randomUUID().toString());
        report.put("regionCode", request.getRegionCode());
        report.put("reportType", request.getReportType() != null ? request.getReportType() : "summary");
        report.put("startTime", request.getStartTime());
        report.put("endTime", request.getEndTime());
        report.put("generatedAt", LocalDateTime.now());

        List<Map<String, Object>> complianceItems = new ArrayList<>();
        for (RegionCompliance compliance : complianceList) {
            Map<String, Object> item = new HashMap<>();
            item.put("complianceType", compliance.getComplianceType());
            item.put("complianceName", compliance.getComplianceName());
            item.put("description", compliance.getDescription());
            item.put("status", compliance.getStatus());
            item.put("checkCount", 0);
            item.put("passCount", 0);
            item.put("failCount", 0);
            item.put("passRate", 0.0);
            complianceItems.add(item);
        }
        report.put("complianceItems", complianceItems);

        Map<String, Object> summary = new HashMap<>();
        summary.put("totalComplianceRules", complianceList.size());
        summary.put("totalChecks", 0);
        summary.put("passedChecks", 0);
        summary.put("failedChecks", 0);
        summary.put("overallPassRate", 0.0);
        report.put("summary", summary);

        log.info("合规报告生成完成 - 报告ID: {}", report.get("reportId"));
        return ApiResponse.success(report);
    }

    @Override
    public ApiResponse<List<RegionCompliance>> getComplianceByRegion(String regionCode) {
        log.info("获取区域合规配置 - 地域: {}", regionCode);

        if (!StringUtils.hasText(regionCode)) {
            return ApiResponse.error("地域代码不能为空");
        }

        LambdaQueryWrapper<RegionCompliance> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(RegionCompliance::getRegionCode, regionCode)
                .eq(RegionCompliance::getStatus, "enabled")
                .orderByAsc(RegionCompliance::getComplianceType);

        List<RegionCompliance> complianceList = regionComplianceMapper.selectList(wrapper);

        log.info("获取区域合规配置成功 - 数量: {}", complianceList.size());
        return ApiResponse.success(complianceList);
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public ApiResponse<RegionCompliance> updateComplianceConfig(Long configId, String rules) {
        log.info("更新合规配置 - ID: {}", configId);

        if (configId == null) {
            return ApiResponse.error("配置ID不能为空");
        }

        if (!StringUtils.hasText(rules)) {
            return ApiResponse.error("规则内容不能为空");
        }

        RegionCompliance compliance = regionComplianceMapper.selectById(configId);
        if (compliance == null) {
            return ApiResponse.error("合规配置不存在");
        }

        try {
            objectMapper.readValue(rules, new TypeReference<Map<String, Object>>() {});
        } catch (JsonProcessingException e) {
            return ApiResponse.error("规则格式不正确，必须是有效的JSON格式");
        }

        compliance.setRequirements(rules);
        compliance.setUpdatedAt(LocalDateTime.now());
        regionComplianceMapper.updateById(compliance);

        log.info("合规配置更新成功 - ID: {}", configId);
        return ApiResponse.success("更新成功", compliance);
    }

    private Map<String, Object> performComplianceCheck(RegionCompliance compliance, ComplianceCheckRequest request) {
        Map<String, Object> result = new HashMap<>();
        List<Map<String, Object>> violations = new ArrayList<>();
        List<Map<String, Object>> warnings = new ArrayList<>();

        boolean isCompliant = true;

        Map<String, Object> requirements = parseRequirements(compliance.getRequirements());
        Map<String, Object> businessData = request.getBusinessData();

        for (Map.Entry<String, Object> entry : requirements.entrySet()) {
            String ruleName = entry.getKey();
            Object ruleValue = entry.getValue();
            Object dataValue = businessData.get(ruleName);

            if (dataValue == null && ruleValue instanceof Map) {
                Map<String, Object> ruleMap = (Map<String, Object>) ruleValue;
                if (Boolean.TRUE.equals(ruleMap.get("required"))) {
                    isCompliant = false;
                    Map<String, Object> violation = new HashMap<>();
                    violation.put("rule", ruleName);
                    violation.put("message", "缺少必填字段: " + ruleName);
                    violation.put("severity", "error");
                    violations.add(violation);
                }
            }
        }

        if ("data_privacy".equals(request.getComplianceType())) {
            if (businessData.containsKey("personalData") && Boolean.TRUE.equals(businessData.get("personalData"))) {
                if (!businessData.containsKey("consent") || !Boolean.TRUE.equals(businessData.get("consent"))) {
                    isCompliant = false;
                    Map<String, Object> violation = new HashMap<>();
                    violation.put("rule", "consent_required");
                    violation.put("message", "处理个人数据需要用户同意");
                    violation.put("severity", "error");
                    violations.add(violation);
                }
            }

            if (businessData.containsKey("crossBorderTransfer") && Boolean.TRUE.equals(businessData.get("crossBorderTransfer"))) {
                Map<String, Object> warning = new HashMap<>();
                warning.put("rule", "cross_border_transfer");
                warning.put("message", "跨境数据传输需要额外合规审查");
                warning.put("severity", "warning");
                warnings.add(warning);
            }
        }

        if ("payment".equals(request.getComplianceType())) {
            if (businessData.containsKey("amount")) {
                Object amountObj = businessData.get("amount");
                double amount = 0;
                if (amountObj instanceof Number) {
                    amount = ((Number) amountObj).doubleValue();
                }
                if (amount > 50000) {
                    Map<String, Object> warning = new HashMap<>();
                    warning.put("rule", "large_transaction");
                    warning.put("message", "大额交易需要额外审核");
                    warning.put("severity", "warning");
                    warnings.add(warning);
                }
            }
        }

        result.put("isCompliant", isCompliant);
        result.put("violations", violations);
        result.put("warnings", warnings);

        return result;
    }

    private Map<String, Object> parseRequirements(String requirements) {
        if (!StringUtils.hasText(requirements)) {
            return new HashMap<>();
        }

        try {
            return objectMapper.readValue(requirements, new TypeReference<Map<String, Object>>() {});
        } catch (JsonProcessingException e) {
            log.error("解析合规要求失败: {}", e.getMessage());
            return new HashMap<>();
        }
    }
}
