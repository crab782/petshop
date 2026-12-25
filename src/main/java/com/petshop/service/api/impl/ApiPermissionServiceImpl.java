package com.petshop.service.api.impl;

import com.petshop.service.api.ApiPermissionService;
import com.baomidou.mybatisplus.extension.service.IService;
import com.petshop.entity.api.ApiPermission;
import java.util.List;
import org.springframework.stereotype.Service;
import com.baomidou.mybatisplus.extension.service.impl.ServiceImpl;
import com.baomidou.mybatisplus.core.mapper.BaseMapper;

@Service
public class ApiPermissionServiceImpl extends ServiceImpl<BaseMapper<ApiPermission>, ApiPermission> implements ApiPermissionService {

    public ApiPermissionServiceImpl() { super(); }

    @Override
    public List<ApiPermission> getPermissionsByAppId(Integer appId) {
        return List.of();
    }

    @Override
    public ApiPermission grantPermission(Integer appId, String apiPath, String apiName, String permissionType) {
        return null;
    }

    @Override
    public boolean revokePermission(Integer permissionId) {
        return false;
    }

    @Override
    public boolean hasPermission(Integer appId, String apiPath) {
        return false;
    }

}