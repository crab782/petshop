package com.petshop.service;

import com.petshop.entity.MerchantPermission;

import java.util.List;

public interface MerchantPermissionService {
    
    List<MerchantPermission> getAllPermissions();
    
    List<MerchantPermission> getPermissionsByRole(Integer roleId);
    
    MerchantPermission getPermissionByCode(String code);
    
    void addPermissionToRole(Integer roleId, String permissionCode);
    
    void removePermissionFromRole(Integer roleId, String permissionCode);
    
    List<MerchantPermission> getPermissionsByRoleAndModule(Integer roleId, String module);
    
    List<String> getAllPermissionCodesByMerchantId(Integer merchantId);
    
    MerchantPermission createPermission(MerchantPermission permission);
    
    void deletePermission(Integer id);
}
