package com.petshop.service.impl;

import com.petshop.entity.MerchantRole;
import com.petshop.service.impl.MerchantRoleServiceImpl;


import com.petshop.service.MerchantRoleService;


import org.springframework.stereotype.Service;
import java.util.List;

@Service
public class MerchantRoleServiceImpl implements MerchantRoleService {

    @Override
    public MerchantRole createRole(MerchantRole role) {
        return null;
    }

    @Override
    public List<MerchantRole> getRolesByMerchantId(Integer merchantId) {
        return List.of();
    }

    @Override
    public MerchantRole getRoleById(Integer id) {
        return null;
    }

    @Override
    public MerchantRole updateRole(MerchantRole role) {
        return null;
    }

    @Override
    public void deleteRole(Integer id) {
        // TODO: implement
    }

    @Override
    public void assignPermissions(Integer roleId, List<String> permissionCodes) {
        // TODO: implement
    }

    @Override
    public List<String> getPermissionsByRole(Integer roleId) {
        return List.of();
    }

    @Override
    public MerchantRole getRoleByIdWithPermissions(Integer id) {
        return null;
    }

    @Override
    public List<MerchantRole> getActiveRolesByMerchantId(Integer merchantId) {
        return List.of();
    }
}
