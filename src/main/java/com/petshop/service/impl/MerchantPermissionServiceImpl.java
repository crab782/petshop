package com.petshop.service.impl;

import com.petshop.service.impl.MerchantPermissionServiceImpl;


import com.petshop.service.MerchantPermissionService;
import com.petshop.entity.MerchantPermission;


import org.springframework.stereotype.Service;
import java.util.List;

@Service
public class MerchantPermissionServiceImpl implements MerchantPermissionService {

    @Override
    public List<MerchantPermission> getAllPermissions() {
        return List.of();
    }

    @Override
    public List<MerchantPermission> getPermissionsByRole(Integer roleId) {
        return List.of();
    }

    @Override
    public MerchantPermission getPermissionByCode(String code) {
        return null;
    }

    @Override
    public void addPermissionToRole(Integer roleId, String permissionCode) {
        // TODO: implement
    }

    @Override
    public void removePermissionFromRole(Integer roleId, String permissionCode) {
        // TODO: implement
    }

    @Override
    public List<MerchantPermission> getPermissionsByRoleAndModule(Integer roleId, String module) {
        return List.of();
    }

    @Override
    public List<String> getAllPermissionCodesByMerchantId(Integer merchantId) {
        return List.of();
    }

    @Override
    public MerchantPermission createPermission(MerchantPermission permission) {
        return null;
    }

    @Override
    public void deletePermission(Integer id) {
        // TODO: implement
    }
}
