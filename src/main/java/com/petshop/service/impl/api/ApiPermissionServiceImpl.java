package com.petshop.service.impl.api;

import com.petshop.entity.ApiPermission;
import com.petshop.service.impl.ApiPermissionServiceImpl;


import com.petshop.service.ApiPermissionService;


import org.springframework.stereotype.Service;
import java.util.List;

@Service
public class ApiPermissionServiceImpl implements ApiPermissionService {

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
