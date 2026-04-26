package com.petshop.service;

import com.petshop.entity.MerchantRole;

import java.util.List;

public interface MerchantRoleService {
    
    MerchantRole createRole(MerchantRole role);
    
    List<MerchantRole> getRolesByMerchantId(Integer merchantId);
    
    MerchantRole getRoleById(Integer id);
    
    MerchantRole updateRole(MerchantRole role);
    
    void deleteRole(Integer id);
    
    void assignPermissions(Integer roleId, List<String> permissionCodes);
    
    List<String> getPermissionsByRole(Integer roleId);
    
    MerchantRole getRoleByIdWithPermissions(Integer id);
    
    List<MerchantRole> getActiveRolesByMerchantId(Integer merchantId);
}
