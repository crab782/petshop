package com.petshop.service.impl;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.petshop.dto.ABTestRequest;
import com.petshop.dto.ApiResponse;
import com.petshop.dto.GrayReleaseRequest;
import com.petshop.entity.AbTest;
import com.petshop.entity.AbTestGroup;
import com.petshop.entity.AbTestResult;
import com.petshop.entity.GrayRelease;
import com.petshop.entity.GrayRule;
import com.petshop.entity.GrayWhitelist;
import com.petshop.mapper.AbTestGroupMapper;
import com.petshop.mapper.AbTestMapper;
import com.petshop.mapper.AbTestResultMapper;
import com.petshop.mapper.GrayReleaseMapper;
import com.petshop.mapper.GrayRuleMapper;
import com.petshop.mapper.GrayWhitelistMapper;
import com.petshop.service.GrayReleaseService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.util.StringUtils;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

@Slf4j
@Service
@RequiredArgsConstructor
public class GrayReleaseServiceImpl implements GrayReleaseService {

    private final GrayReleaseMapper grayReleaseMapper;
    private final GrayRuleMapper grayRuleMapper;
    private final GrayWhitelistMapper grayWhitelistMapper;
    private final AbTestMapper abTestMapper;
    private final AbTestGroupMapper abTestGroupMapper;
    private final AbTestResultMapper abTestResultMapper;

    @Override
    @Transactional(rollbackFor = Exception.class)
    public ApiResponse<GrayRelease> createGrayRelease(GrayReleaseRequest request) {
        if (!StringUtils.hasText(request.getName())) {
            return ApiResponse.error("灰度发布名称不能为空");
        }
        if (!StringUtils.hasText(request.getServiceName())) {
            return ApiResponse.error("服务名称不能为空");
        }
        if (!StringUtils.hasText(request.getVersion())) {
            return ApiResponse.error("版本号不能为空");
        }
        if (request.getGrayRatio() == null || request.getGrayRatio() < 0 || request.getGrayRatio() > 100) {
            return ApiResponse.error("灰度比例必须在0-100之间");
        }

        GrayRelease existing = grayReleaseMapper.selectRunningByServiceName(request.getServiceName());
        if (existing != null) {
            return ApiResponse.error("该服务已有正在运行的灰度发布");
        }

        GrayRelease grayRelease = new GrayRelease();
        grayRelease.setName(request.getName());
        grayRelease.setDescription(request.getDescription());
        grayRelease.setServiceName(request.getServiceName());
        grayRelease.setVersion(request.getVersion());
        grayRelease.setGrayRatio(request.getGrayRatio());
        grayRelease.setStartTime(request.getStartTime());
        grayRelease.setEndTime(request.getEndTime());
        grayRelease.setCreatorId(request.getCreatorId());
        grayRelease.setStatus("pending");

        grayReleaseMapper.insert(grayRelease);

        if (request.getRules() != null && !request.getRules().isEmpty()) {
            for (GrayReleaseRequest.GrayRuleRequest ruleRequest : request.getRules()) {
                GrayRule rule = new GrayRule();
                rule.setGrayReleaseId(grayRelease.getId());
                rule.setRuleType(ruleRequest.getRuleType());
                rule.setRuleKey(ruleRequest.getRuleKey());
                rule.setRuleValue(ruleRequest.getRuleValue());
                rule.setOperator(ruleRequest.getOperator());
                rule.setPriority(ruleRequest.getPriority() != null ? ruleRequest.getPriority() : 0);
                rule.setStatus("enabled");
                grayRuleMapper.insert(rule);
            }
        }

        if (request.getWhitelist() != null && !request.getWhitelist().isEmpty()) {
            for (GrayReleaseRequest.GrayWhitelistRequest whitelistRequest : request.getWhitelist()) {
                GrayWhitelist whitelist = new GrayWhitelist();
                whitelist.setGrayReleaseId(grayRelease.getId());
                whitelist.setUserId(whitelistRequest.getUserId());
                whitelist.setUserType(whitelistRequest.getUserType());
                whitelist.setReason(whitelistRequest.getReason());
                whitelist.setStatus("enabled");
                whitelist.setCreatorId(request.getCreatorId());
                grayWhitelistMapper.insert(whitelist);
            }
        }

        log.info("创建灰度发布成功, ID: {}, 服务: {}, 版本: {}", 
                grayRelease.getId(), grayRelease.getServiceName(), grayRelease.getVersion());
        return ApiResponse.success(grayRelease);
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public ApiResponse<GrayRelease> updatePercentage(Integer releaseId, Integer percentage) {
        if (releaseId == null) {
            return ApiResponse.error("灰度发布ID不能为空");
        }
        if (percentage == null || percentage < 0 || percentage > 100) {
            return ApiResponse.error("灰度比例必须在0-100之间");
        }

        GrayRelease grayRelease = grayReleaseMapper.selectById(releaseId);
        if (grayRelease == null) {
            return ApiResponse.error("灰度发布不存在");
        }

        if (!"running".equals(grayRelease.getStatus())) {
            return ApiResponse.error("只有运行中的灰度发布才能更新比例");
        }

        grayRelease.setGrayRatio(percentage);
        grayReleaseMapper.updateById(grayRelease);

        log.info("更新灰度发布比例成功, ID: {}, 新比例: {}%", releaseId, percentage);
        return ApiResponse.success(grayRelease);
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public ApiResponse<AbTest> createABTest(ABTestRequest request) {
        if (!StringUtils.hasText(request.getName())) {
            return ApiResponse.error("实验名称不能为空");
        }
        if (!StringUtils.hasText(request.getExperimentKey())) {
            return ApiResponse.error("实验标识键不能为空");
        }
        if (request.getTrafficAllocation() == null || request.getTrafficAllocation() < 0 || request.getTrafficAllocation() > 100) {
            return ApiResponse.error("流量分配比例必须在0-100之间");
        }
        if (request.getGroups() == null || request.getGroups().isEmpty()) {
            return ApiResponse.error("实验分组不能为空");
        }

        AbTest existing = abTestMapper.selectRunningByExperimentKey(request.getExperimentKey());
        if (existing != null) {
            return ApiResponse.error("该实验标识键已有正在运行的实验");
        }

        int totalWeight = 0;
        for (ABTestRequest.ABTestGroupRequest groupRequest : request.getGroups()) {
            if (groupRequest.getTrafficWeight() == null) {
                return ApiResponse.error("分组流量权重不能为空");
            }
            totalWeight += groupRequest.getTrafficWeight();
        }
        if (totalWeight != 100) {
            return ApiResponse.error("所有分组的流量权重之和必须等于100");
        }

        AbTest abTest = new AbTest();
        abTest.setName(request.getName());
        abTest.setDescription(request.getDescription());
        abTest.setExperimentKey(request.getExperimentKey());
        abTest.setTrafficAllocation(request.getTrafficAllocation());
        abTest.setStartTime(request.getStartTime());
        abTest.setEndTime(request.getEndTime());
        abTest.setCreatorId(request.getCreatorId());
        abTest.setStatus("pending");

        abTestMapper.insert(abTest);

        for (ABTestRequest.ABTestGroupRequest groupRequest : request.getGroups()) {
            AbTestGroup group = new AbTestGroup();
            group.setAbTestId(abTest.getId());
            group.setName(groupRequest.getName());
            group.setDescription(groupRequest.getDescription());
            group.setTrafficWeight(groupRequest.getTrafficWeight());
            group.setConfig(groupRequest.getConfig());
            group.setStatus("enabled");
            abTestGroupMapper.insert(group);
        }

        log.info("创建A/B测试成功, ID: {}, 实验键: {}", abTest.getId(), abTest.getExperimentKey());
        return ApiResponse.success(abTest);
    }

    @Override
    public ApiResponse<Map<String, Object>> getGrayReleaseEffect(Integer releaseId) {
        if (releaseId == null) {
            return ApiResponse.error("灰度发布ID不能为空");
        }

        GrayRelease grayRelease = grayReleaseMapper.selectById(releaseId);
        if (grayRelease == null) {
            return ApiResponse.error("灰度发布不存在");
        }

        Map<String, Object> effect = new HashMap<>();
        effect.put("releaseId", releaseId);
        effect.put("serviceName", grayRelease.getServiceName());
        effect.put("version", grayRelease.getVersion());
        effect.put("grayRatio", grayRelease.getGrayRatio());
        effect.put("status", grayRelease.getStatus());

        List<GrayRule> rules = grayRuleMapper.selectEnabledByGrayReleaseId(releaseId);
        effect.put("ruleCount", rules.size());

        List<GrayWhitelist> whitelists = grayWhitelistMapper.selectEnabledByGrayReleaseId(releaseId);
        effect.put("whitelistCount", whitelists.size());

        Map<String, Object> metrics = new HashMap<>();
        metrics.put("totalRequests", 0);
        metrics.put("grayRequests", 0);
        metrics.put("errorRate", 0.0);
        metrics.put("avgResponseTime", 0.0);
        effect.put("metrics", metrics);

        log.info("获取灰度发布效果, ID: {}", releaseId);
        return ApiResponse.success(effect);
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public ApiResponse<Void> rollbackGrayRelease(Integer releaseId) {
        if (releaseId == null) {
            return ApiResponse.error("灰度发布ID不能为空");
        }

        GrayRelease grayRelease = grayReleaseMapper.selectById(releaseId);
        if (grayRelease == null) {
            return ApiResponse.error("灰度发布不存在");
        }

        if (!"running".equals(grayRelease.getStatus())) {
            return ApiResponse.error("只有运行中的灰度发布才能回滚");
        }

        grayRelease.setStatus("rolled_back");
        grayRelease.setEndTime(LocalDateTime.now());
        grayReleaseMapper.updateById(grayRelease);

        LambdaQueryWrapper<GrayRule> ruleWrapper = new LambdaQueryWrapper<>();
        ruleWrapper.eq(GrayRule::getGrayReleaseId, releaseId);
        List<GrayRule> rules = grayRuleMapper.selectList(ruleWrapper);
        for (GrayRule rule : rules) {
            rule.setStatus("disabled");
            grayRuleMapper.updateById(rule);
        }

        LambdaQueryWrapper<GrayWhitelist> whitelistWrapper = new LambdaQueryWrapper<>();
        whitelistWrapper.eq(GrayWhitelist::getGrayReleaseId, releaseId);
        List<GrayWhitelist> whitelists = grayWhitelistMapper.selectList(whitelistWrapper);
        for (GrayWhitelist whitelist : whitelists) {
            whitelist.setStatus("disabled");
            grayWhitelistMapper.updateById(whitelist);
        }

        log.info("回滚灰度发布成功, ID: {}", releaseId);
        return ApiResponse.success("灰度发布已回滚", null);
    }

    @Override
    public ApiResponse<GrayRelease> getGrayReleaseById(Integer releaseId) {
        if (releaseId == null) {
            return ApiResponse.error("灰度发布ID不能为空");
        }

        GrayRelease grayRelease = grayReleaseMapper.selectById(releaseId);
        if (grayRelease == null) {
            return ApiResponse.error("灰度发布不存在");
        }

        return ApiResponse.success(grayRelease);
    }

    @Override
    public ApiResponse<Map<String, Object>> getGrayReleaseList(String serviceName, String status, int page, int size) {
        LambdaQueryWrapper<GrayRelease> wrapper = new LambdaQueryWrapper<>();
        wrapper.like(StringUtils.hasText(serviceName), GrayRelease::getServiceName, serviceName)
                .eq(StringUtils.hasText(status), GrayRelease::getStatus, status)
                .orderByDesc(GrayRelease::getCreatedAt);

        Page<GrayRelease> pageResult = grayReleaseMapper.selectPage(new Page<>(page, size), wrapper);

        Map<String, Object> result = new HashMap<>();
        result.put("list", pageResult.getRecords());
        result.put("total", pageResult.getTotal());
        result.put("page", page);
        result.put("size", size);

        return ApiResponse.success(result);
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public ApiResponse<Void> startGrayRelease(Integer releaseId) {
        if (releaseId == null) {
            return ApiResponse.error("灰度发布ID不能为空");
        }

        GrayRelease grayRelease = grayReleaseMapper.selectById(releaseId);
        if (grayRelease == null) {
            return ApiResponse.error("灰度发布不存在");
        }

        if (!"pending".equals(grayRelease.getStatus())) {
            return ApiResponse.error("只有待发布状态的灰度发布才能启动");
        }

        grayRelease.setStatus("running");
        if (grayRelease.getStartTime() == null) {
            grayRelease.setStartTime(LocalDateTime.now());
        }
        grayReleaseMapper.updateById(grayRelease);

        log.info("启动灰度发布成功, ID: {}", releaseId);
        return ApiResponse.success("灰度发布已启动", null);
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public ApiResponse<Void> pauseGrayRelease(Integer releaseId) {
        if (releaseId == null) {
            return ApiResponse.error("灰度发布ID不能为空");
        }

        GrayRelease grayRelease = grayReleaseMapper.selectById(releaseId);
        if (grayRelease == null) {
            return ApiResponse.error("灰度发布不存在");
        }

        if (!"running".equals(grayRelease.getStatus())) {
            return ApiResponse.error("只有运行中的灰度发布才能暂停");
        }

        grayRelease.setStatus("paused");
        grayReleaseMapper.updateById(grayRelease);

        log.info("暂停灰度发布成功, ID: {}", releaseId);
        return ApiResponse.success("灰度发布已暂停", null);
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public ApiResponse<Void> completeGrayRelease(Integer releaseId) {
        if (releaseId == null) {
            return ApiResponse.error("灰度发布ID不能为空");
        }

        GrayRelease grayRelease = grayReleaseMapper.selectById(releaseId);
        if (grayRelease == null) {
            return ApiResponse.error("灰度发布不存在");
        }

        if (!"running".equals(grayRelease.getStatus()) && !"paused".equals(grayRelease.getStatus())) {
            return ApiResponse.error("只有运行中或暂停状态的灰度发布才能完成");
        }

        grayRelease.setStatus("completed");
        grayRelease.setGrayRatio(100);
        grayRelease.setEndTime(LocalDateTime.now());
        grayReleaseMapper.updateById(grayRelease);

        log.info("完成灰度发布成功, ID: {}", releaseId);
        return ApiResponse.success("灰度发布已完成", null);
    }

    @Override
    public ApiResponse<AbTest> getABTestById(Integer abTestId) {
        if (abTestId == null) {
            return ApiResponse.error("A/B测试ID不能为空");
        }

        AbTest abTest = abTestMapper.selectById(abTestId);
        if (abTest == null) {
            return ApiResponse.error("A/B测试不存在");
        }

        return ApiResponse.success(abTest);
    }

    @Override
    public ApiResponse<Map<String, Object>> getABTestList(String status, int page, int size) {
        LambdaQueryWrapper<AbTest> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(StringUtils.hasText(status), AbTest::getStatus, status)
                .orderByDesc(AbTest::getCreatedAt);

        Page<AbTest> pageResult = abTestMapper.selectPage(new Page<>(page, size), wrapper);

        Map<String, Object> result = new HashMap<>();
        result.put("list", pageResult.getRecords());
        result.put("total", pageResult.getTotal());
        result.put("page", page);
        result.put("size", size);

        return ApiResponse.success(result);
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public ApiResponse<Void> startABTest(Integer abTestId) {
        if (abTestId == null) {
            return ApiResponse.error("A/B测试ID不能为空");
        }

        AbTest abTest = abTestMapper.selectById(abTestId);
        if (abTest == null) {
            return ApiResponse.error("A/B测试不存在");
        }

        if (!"pending".equals(abTest.getStatus())) {
            return ApiResponse.error("只有待发布状态的A/B测试才能启动");
        }

        abTest.setStatus("running");
        if (abTest.getStartTime() == null) {
            abTest.setStartTime(LocalDateTime.now());
        }
        abTestMapper.updateById(abTest);

        log.info("启动A/B测试成功, ID: {}", abTestId);
        return ApiResponse.success("A/B测试已启动", null);
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public ApiResponse<Void> stopABTest(Integer abTestId) {
        if (abTestId == null) {
            return ApiResponse.error("A/B测试ID不能为空");
        }

        AbTest abTest = abTestMapper.selectById(abTestId);
        if (abTest == null) {
            return ApiResponse.error("A/B测试不存在");
        }

        if (!"running".equals(abTest.getStatus())) {
            return ApiResponse.error("只有运行中的A/B测试才能停止");
        }

        abTest.setStatus("stopped");
        abTest.setEndTime(LocalDateTime.now());
        abTestMapper.updateById(abTest);

        log.info("停止A/B测试成功, ID: {}", abTestId);
        return ApiResponse.success("A/B测试已停止", null);
    }

    @Override
    public ApiResponse<Map<String, Object>> getABTestResult(Integer abTestId) {
        if (abTestId == null) {
            return ApiResponse.error("A/B测试ID不能为空");
        }

        AbTest abTest = abTestMapper.selectById(abTestId);
        if (abTest == null) {
            return ApiResponse.error("A/B测试不存在");
        }

        Map<String, Object> result = new HashMap<>();
        result.put("abTestId", abTestId);
        result.put("name", abTest.getName());
        result.put("experimentKey", abTest.getExperimentKey());
        result.put("status", abTest.getStatus());

        List<AbTestGroup> groups = abTestGroupMapper.selectByAbTestId(abTestId);
        List<Map<String, Object>> groupResults = new ArrayList<>();

        for (AbTestGroup group : groups) {
            Map<String, Object> groupResult = new HashMap<>();
            groupResult.put("groupId", group.getId());
            groupResult.put("name", group.getName());
            groupResult.put("trafficWeight", group.getTrafficWeight());

            List<AbTestResult> results = abTestResultMapper.selectByAbTestIdAndGroupId(abTestId, group.getId());
            groupResult.put("sampleCount", results.size());

            Map<String, Object> metrics = new HashMap<>();
            metrics.put("conversionRate", 0.0);
            metrics.put("avgValue", 0.0);
            groupResult.put("metrics", metrics);

            groupResults.add(groupResult);
        }

        result.put("groups", groupResults);

        log.info("获取A/B测试结果, ID: {}", abTestId);
        return ApiResponse.success(result);
    }
}
