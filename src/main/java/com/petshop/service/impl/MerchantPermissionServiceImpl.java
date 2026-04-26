package com.petshop.service.impl;

import com.petshop.entity.MerchantPermission;
import com.petshop.entity.MerchantRole;
import com.petshop.exception.BadRequestException;
import com.petshop.exception.ResourceNotFoundException;
import com.petshop.mapper.MerchantPermissionMapper;
import com.petshop.mapper.MerchantRoleMapper;
import com.petshop.service.MerchantPermissionService;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.util.StringUtils;

import java.time.LocalDateTime;
import java.util.List;

@Service
@Slf4j
public class MerchantPermissionServiceImpl implements MerchantPermissionService {
    
    @Autowired
    private MerchantPermissionMapper merchantPermissionMapper;
    
    @Autowired
    private MerchantRoleMapper merchantRoleMapper;
    
    @Override
    public List<MerchantPermission> getAllPermissions() {
        log.info("获取所有权限定义");
        return merchantPermissionMapper.selectList(null);
    }
    
    @Override
    public List<MerchantPermission> getPermissionsByRole(Integer roleId) {
        log.info("获取角色权限：roleId={}", roleId);
        
        if (roleId == null) {
            throw new BadRequestException("角色 ID 不能为空");
        }
        
        List<MerchantPermission> permissions = merchantPermissionMapper.selectByRoleId(roleId);
        
        for (MerchantPermission permission : permissions) {
            MerchantRole role = merchantRoleMapper.selectById(roleId);
            permission.setRole(role);
        }
        
        return permissions;
    }
    
    @Override
    public MerchantPermission getPermissionByCode(String code) {
        log.info("根据权限代码获取权限：code={}", code);
        
        if (!StringUtils.hasText(code)) {
            throw new BadRequestException("权限代码不能为空");
        }
        
        return merchantPermissionMapper.selectByPermissionCode(code);
    }
    
    @Override
    @Transactional(rollbackFor = Exception.class)
    public void addPermissionToRole(Integer roleId, String permissionCode) {
        log.info("添加权限到角色：roleId={}, permissionCode={}", roleId, permissionCode);
        
        if (roleId == null) {
            throw new BadRequestException("角色 ID 不能为空");
        }
        
        if (!StringUtils.hasText(permissionCode)) {
            throw new BadRequestException("权限代码不能为空");
        }
        
        MerchantRole role = merchantRoleMapper.selectById(roleId);
        if (role == null) {
            throw new ResourceNotFoundException("角色不存在");
        }
        
        MerchantPermission permission = merchantPermissionMapper.selectByPermissionCode(permissionCode);
        if (permission == null) {
            throw new ResourceNotFoundException("权限不存在");
        }
        
        List<MerchantPermission> existingPermissions = merchantPermissionMapper.selectByRoleId(roleId);
        for (MerchantPermission existing : existingPermissions) {
            if (existing.getPermissionCode().equals(permissionCode)) {
                log.warn("权限已存在：roleId={}, permissionCode={}", roleId, permissionCode);
                return;
            }
        }
        
        MerchantPermission newPermission = new MerchantPermission();
        newPermission.setRoleId(roleId);
        newPermission.setPermissionCode(permission.getPermissionCode());
        newPermission.setPermissionName(permission.getPermissionName());
        newPermission.setModule(permission.getModule());
        newPermission.setAction(permission.getAction());
        newPermission.setDescription(permission.getDescription());
        newPermission.setCreatedAt(LocalDateTime.now());
        
        merchantPermissionMapper.insert(newPermission);
        
        String permissionsStr = role.getPermissions();
        if (permissionsStr == null || permissionsStr.isEmpty()) {
            permissionsStr = permissionCode;
        } else {
            permissionsStr = permissionsStr + "," + permissionCode;
        }
        role.setPermissions(permissionsStr);
        role.setUpdatedAt(LocalDateTime.now());
        merchantRoleMapper.updateById(role);
        
        log.info("权限添加成功：roleId={}, permissionCode={}", roleId, permissionCode);
    }
    
    @Override
    @Transactional(rollbackFor = Exception.class)
    public void removePermissionFromRole(Integer roleId, String permissionCode) {
        log.info("从角色移除权限：roleId={}, permissionCode={}", roleId, permissionCode);
        
        if (roleId == null) {
            throw new BadRequestException("角色 ID 不能为空");
        }
        
        if (!StringUtils.hasText(permissionCode)) {
            throw new BadRequestException("权限代码不能为空");
        }
        
        MerchantRole role = merchantRoleMapper.selectById(roleId);
        if (role == null) {
            throw new ResourceNotFoundException("角色不存在");
        }
        
        List<MerchantPermission> permissions = merchantPermissionMapper.selectByRoleId(roleId);
        for (MerchantPermission permission : permissions) {
            if (permission.getPermissionCode().equals(permissionCode)) {
                merchantPermissionMapper.deleteById(permission.getId());
                break;
            }
        }
        
        String permissionsStr = role.getPermissions();
        if (permissionsStr != null && !permissionsStr.isEmpty()) {
            String[] permissionArray = permissionsStr.split(",");
            StringBuilder newPermissionsStr = new StringBuilder();
            for (String code : permissionArray) {
                if (!code.equals(permissionCode)) {
                    if (newPermissionsStr.length() > 0) {
                        newPermissionsStr.append(",");
                    }
                    newPermissionsStr.append(code);
                }
            }
            role.setPermissions(newPermissionsStr.toString());
            role.setUpdatedAt(LocalDateTime.now());
            merchantRoleMapper.updateById(role);
        }
        
        log.info("权限移除成功：roleId={}, permissionCode={}", roleId, permissionCode);
    }
    
    @Override
    public List<MerchantPermission> getPermissionsByRoleAndModule(Integer roleId, String module) {
        log.info("获取角色指定模块的权限：roleId={}, module={}", roleId, module);
        
        if (roleId == null) {
            throw new BadRequestException("角色 ID 不能为空");
        }
        
        if (!StringUtils.hasText(module)) {
            throw new BadRequestException("模块名称不能为空");
        }
        
        return merchantPermissionMapper.selectByRoleIdAndModule(roleId, module);
    }
    
    @Override
    public List<String> getAllPermissionCodesByMerchantId(Integer merchantId) {
        log.info("获取商家所有权限代码：merchantId={}", merchantId);
        
        if (merchantId == null) {
            throw new BadRequestException("商家 ID 不能为空");
        }
        
        return merchantPermissionMapper.selectAllPermissionCodesByMerchantId(merchantId);
    }
    
    @Override
    @Transactional(rollbackFor = Exception.class)
    public MerchantPermission createPermission(MerchantPermission permission) {
        log.info("创建权限：code={}, name={}", permission.getPermissionCode(), permission.getPermissionName());
        
        if (!StringUtils.hasText(permission.getPermissionCode())) {
            throw new BadRequestException("权限代码不能为空");
        }
        
        if (!StringUtils.hasText(permission.getPermissionName())) {
            throw new BadRequestException("权限名称不能为空");
        }
        
        MerchantPermission existing = merchantPermissionMapper.selectByPermissionCode(permission.getPermissionCode());
        if (existing != null) {
            throw new BadRequestException("权限代码已存在");
        }
        
        permission.setCreatedAt(LocalDateTime.now());
        merchantPermissionMapper.insert(permission);
        
        log.info("权限创建成功：id={}, code={}", permission.getId(), permission.getPermissionCode());
        return permission;
    }
    
    @Override
    @Transactional(rollbackFor = Exception.class)
    public void deletePermission(Integer id) {
        log.info("删除权限：id={}", id);
        
        if (id == null) {
            throw new BadRequestException("权限 ID 不能为空");
        }
        
        MerchantPermission permission = merchantPermissionMapper.selectById(id);
        if (permission == null) {
            throw new ResourceNotFoundException("权限不存在");
        }
        
        merchantPermissionMapper.deleteById(id);
        log.info("权限删除成功：id={}", id);
    }
}
