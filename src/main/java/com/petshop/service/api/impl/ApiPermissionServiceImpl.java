package com.petshop.service.api.impl;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.baomidou.mybatisplus.extension.service.impl.ServiceImpl;
import com.petshop.entity.api.ApiPermission;
import com.petshop.mapper.api.ApiPermissionMapper;
import com.petshop.service.api.ApiPermissionService;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;

/**
 * API 权限服务实现类
 */
@Slf4j
@Service
public class ApiPermissionServiceImpl extends ServiceImpl<ApiPermissionMapper, ApiPermission> implements ApiPermissionService {

    @Override
    public List<ApiPermission> getPermissionsByAppId(Integer appId) {
        LambdaQueryWrapper<ApiPermission> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(ApiPermission::getAppId, appId)
                .eq(ApiPermission::getEnabled, true)
                .orderByAsc(ApiPermission::getApiPath);
        return this.list(wrapper);
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public ApiPermission grantPermission(Integer appId, String apiPath, String apiName, String permissionType) {
        ApiPermission permission = new ApiPermission();
        permission.setAppId(appId);
        permission.setApiPath(apiPath);
        permission.setApiName(apiName);
        permission.setPermissionType(permissionType != null ? permissionType : "read");
        permission.setEnabled(true);
        permission.setCreatedAt(LocalDateTime.now());
        permission.setUpdatedAt(LocalDateTime.now());

        this.save(permission);
        log.info("授予 API 权限成功，应用 ID: {}, API 路径：{}, 权限类型：{}", appId, apiPath, permissionType);
        return permission;
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public boolean revokePermission(Integer permissionId) {
        boolean result = this.removeById(permissionId);
        if (result) {
            log.info("撤销 API 权限成功，权限 ID: {}", permissionId);
        }
        return result;
    }

    @Override
    public boolean hasPermission(Integer appId, String apiPath) {
        LambdaQueryWrapper<ApiPermission> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(ApiPermission::getAppId, appId)
                .eq(ApiPermission::getApiPath, apiPath)
                .eq(ApiPermission::getEnabled, true);
        return this.count(wrapper) > 0;
    }
}
