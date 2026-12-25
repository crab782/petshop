package com.petshop.service.api.impl;

import com.petshop.service.api.ApiApplicationService;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.baomidou.mybatisplus.extension.service.impl.ServiceImpl;
import com.petshop.dto.api.ApiApplicationAuditRequest;
import com.petshop.dto.api.ApiApplicationRequest;
import com.petshop.entity.api.ApiApplication;
import com.petshop.entity.api.ApiKey;
import com.petshop.mapper.api.ApiApplicationMapper;
import com.petshop.service.api.ApiGatewayService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;
import java.util.UUID;

@Slf4j
@Service
@RequiredArgsConstructor
public class ApiApplicationServiceImpl extends ServiceImpl<ApiApplicationMapper, ApiApplication> implements ApiApplicationService {

    private final ApiGatewayService apiGatewayService;

    @Override
    @Transactional(rollbackFor = Exception.class)
    public ApiApplication createApplication(ApiApplicationRequest request, Integer userId, String ownerType) {
        LambdaQueryWrapper<ApiApplication> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(ApiApplication::getName, request.getName())
               .eq(ApiApplication::getOwnerId, userId);
        ApiApplication existing = baseMapper.selectOne(wrapper);
        if (existing != null) {
            throw new RuntimeException("应用名称已存在");
        }

        ApiApplication application = new ApiApplication();
        application.setName(request.getName());
        application.setDescription(request.getDescription());
        application.setAppType(request.getAppType());
        application.setOwnerId(userId);
        application.setOwnerType(ownerType != null ? ownerType : "user");
        application.setStatus("pending");
        application.setCallbackUrl(request.getCallbackUrl());
        application.setIcon(request.getIcon());
        application.setWebsite(request.getWebsite());
        application.setContactName(request.getContactName());
        application.setContactEmail(request.getContactEmail());
        application.setContactPhone(request.getContactPhone());
        application.setCreatedAt(LocalDateTime.now());
        application.setUpdatedAt(LocalDateTime.now());

        baseMapper.insert(application);
        log.info("创建API应用申请成功，应用ID: {}, 用户ID: {}", application.getId(), userId);

        return application;
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public ApiApplication auditApplication(Integer applicationId, ApiApplicationAuditRequest request, Integer auditorId) {
        ApiApplication application = baseMapper.selectById(applicationId);
        if (application == null) {
            throw new RuntimeException("应用不存在");
        }

        if (!"pending".equals(application.getStatus())) {
            throw new RuntimeException("该应用已审核，无法重复审核");
        }

        application.setStatus(request.getStatus());
        application.setAuditorId(auditorId);
        application.setAuditedAt(LocalDateTime.now());
        application.setAuditRemark(request.getAuditRemark());
        application.setUpdatedAt(LocalDateTime.now());

        if ("approved".equals(request.getStatus())) {
            ApiKey apiKey = apiGatewayService.createApiKey(applicationId, "默认密钥");
            log.info("审核通过，自动生成API密钥，应用ID: {}, AccessKey: {}", applicationId, apiKey.getAccessKey());
        }

        baseMapper.updateById(application);
        log.info("审核API应用完成，应用ID: {}, 审核状态: {}, 审核人ID: {}", applicationId, request.getStatus(), auditorId);

        return application;
    }

    @Override
    public ApiApplication getApplicationById(Integer applicationId) {
        ApiApplication application = baseMapper.selectById(applicationId);
        if (application == null) {
            throw new RuntimeException("应用不存在");
        }
        return application;
    }

    @Override
    public List<ApiApplication> getApplicationsByOwnerId(Integer ownerId, String ownerType) {
        LambdaQueryWrapper<ApiApplication> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(ApiApplication::getOwnerId, ownerId);
        if (ownerType != null && !ownerType.isEmpty()) {
            wrapper.eq(ApiApplication::getOwnerType, ownerType);
        }
        wrapper.orderByDesc(ApiApplication::getCreatedAt);
        return baseMapper.selectList(wrapper);
    }

    @Override
    public List<ApiApplication> getPendingApplications() {
        LambdaQueryWrapper<ApiApplication> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(ApiApplication::getStatus, "pending")
               .orderByAsc(ApiApplication::getCreatedAt);
        return baseMapper.selectList(wrapper);
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public boolean updateApplicationStatus(Integer applicationId, String status) {
        ApiApplication application = baseMapper.selectById(applicationId);
        if (application == null) {
            throw new RuntimeException("应用不存在");
        }

        if (!"approved".equals(application.getStatus())) {
            throw new RuntimeException("只有已通过的应用才能更改状态");
        }

        if (!"suspended".equals(status) && !"approved".equals(status)) {
            throw new RuntimeException("无效的状态，只能是approved或suspended");
        }

        application.setStatus(status);
        application.setUpdatedAt(LocalDateTime.now());
        
        int result = baseMapper.updateById(application);
        log.info("更新应用状态，应用ID: {}, 新状态: {}", applicationId, status);

        return result > 0;
    }

    @Override
    public List<ApiApplication> getApplicationsByStatus(String status) {
        LambdaQueryWrapper<ApiApplication> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(ApiApplication::getStatus, status)
               .orderByDesc(ApiApplication::getCreatedAt);
        return baseMapper.selectList(wrapper);
    }
}
