package com.petshop.service.impl;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.petshop.entity.MerchantPermission;
import com.petshop.entity.MerchantRole;
import com.petshop.exception.BadRequestException;
import com.petshop.exception.ResourceNotFoundException;
import com.petshop.mapper.MerchantPermissionMapper;
import com.petshop.mapper.MerchantRoleMapper;
import com.petshop.service.MerchantRoleService;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.util.StringUtils;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;
import java.util.stream.Collectors;

@Service
@Slf4j
public class MerchantRoleServiceImpl implements MerchantRoleService {
    
    @Autowired
    private MerchantRoleMapper merchantRoleMapper;
    
    @Autowired
    private MerchantPermissionMapper merchantPermissionMapper;
    
    @Override
    @Transactional(rollbackFor = Exception.class)
    public MerchantRole createRole(MerchantRole role) {
        log.info("创建商家角色：merchantId={}, name={}", role.getMerchantId(), role.getName());
        
        if (role.getMerchantId() == null) {
            throw new BadRequestException("商家 ID 不能为空");
        }
        
        if (!StringUtils.hasText(role.getName())) {
            throw new BadRequestException("角色名称不能为空");
        }
        
        MerchantRole existingRole = merchantRoleMapper.selectByMerchantIdAndName(
                role.getMerchantId(), role.getName());
        if (existingRole != null) {
            throw new BadRequestException("角色名称已存在");
        }
        
        role.setStatus(role.getStatus() != null ? role.getStatus() : "active");
        role.setPermissions(role.getPermissions() != null ? role.getPermissions() : "");
        role.setCreatedAt(LocalDateTime.now());
        role.setUpdatedAt(LocalDateTime.now());
        
        merchantRoleMapper.insert(role);
        log.info("商家角色创建成功：id={}, name={}", role.getId(), role.getName());
        
        return role;
    }
    
    @Override
    public List<MerchantRole> getRolesByMerchantId(Integer merchantId) {
        log.info("获取商家所有角色：merchantId={}", merchantId);
        
        if (merchantId == null) {
            throw new BadRequestException("商家 ID 不能为空");
        }
        
        List<MerchantRole> roles = merchantRoleMapper.selectByMerchantId(merchantId);
        
        for (MerchantRole role : roles) {
            List<MerchantPermission> permissions = merchantPermissionMapper.selectByRoleId(role.getId());
            role.setPermissionList(permissions);
        }
        
        return roles;
    }
    
    @Override
    public List<MerchantRole> getActiveRolesByMerchantId(Integer merchantId) {
        log.info("获取商家活跃角色：merchantId={}", merchantId);
        
        if (merchantId == null) {
            throw new BadRequestException("商家 ID 不能为空");
        }
        
        List<MerchantRole> roles = merchantRoleMapper.selectByMerchantIdAndStatus(merchantId, "active");
        
        for (MerchantRole role : roles) {
            List<MerchantPermission> permissions = merchantPermissionMapper.selectByRoleId(role.getId());
            role.setPermissionList(permissions);
        }
        
        return roles;
    }
    
    @Override
    public MerchantRole getRoleById(Integer id) {
        log.info("根据 ID 获取角色：id={}", id);
        
        if (id == null) {
            throw new BadRequestException("角色 ID 不能为空");
        }
        
        MerchantRole role = merchantRoleMapper.selectById(id);
        if (role == null) {
            throw new ResourceNotFoundException("角色不存在");
        }
        
        return role;
    }
    
    @Override
    public MerchantRole getRoleByIdWithPermissions(Integer id) {
        log.info("根据 ID 获取角色及权限：id={}", id);
        
        if (id == null) {
            throw new BadRequestException("角色 ID 不能为空");
        }
        
        MerchantRole role = merchantRoleMapper.selectByIdWithPermissions(id);
        if (role == null) {
            throw new ResourceNotFoundException("角色不存在");
        }
        
        List<MerchantPermission> permissions = merchantPermissionMapper.selectByRoleId(id);
        role.setPermissionList(permissions);
        
        return role;
    }
    
    @Override
    @Transactional(rollbackFor = Exception.class)
    public MerchantRole updateRole(MerchantRole role) {
        log.info("更新角色信息：id={}", role.getId());
        
        if (role.getId() == null) {
            throw new BadRequestException("角色 ID 不能为空");
        }
        
        MerchantRole existingRole = merchantRoleMapper.selectById(role.getId());
        if (existingRole == null) {
            throw new ResourceNotFoundException("角色不存在");
        }
        
        if (StringUtils.hasText(role.getName()) && !role.getName().equals(existingRole.getName())) {
            MerchantRole duplicateRole = merchantRoleMapper.selectByMerchantIdAndName(
                    existingRole.getMerchantId(), role.getName());
            if (duplicateRole != null && !duplicateRole.getId().equals(role.getId())) {
                throw new BadRequestException("角色名称已存在");
            }
            existingRole.setName(role.getName());
        }
        
        if (StringUtils.hasText(role.getDescription())) {
            existingRole.setDescription(role.getDescription());
        }
        
        if (StringUtils.hasText(role.getStatus())) {
            existingRole.setStatus(role.getStatus());
        }
        
        existingRole.setUpdatedAt(LocalDateTime.now());
        merchantRoleMapper.updateById(existingRole);
        
        log.info("角色信息更新成功：id={}", role.getId());
        return existingRole;
    }
    
    @Override
    @Transactional(rollbackFor = Exception.class)
    public void deleteRole(Integer id) {
        log.info("删除角色：id={}", id);
        
        if (id == null) {
            throw new BadRequestException("角色 ID 不能为空");
        }
        
        MerchantRole role = merchantRoleMapper.selectById(id);
        if (role == null) {
            throw new ResourceNotFoundException("角色不存在");
        }
        
        LambdaQueryWrapper<MerchantPermission> permissionWrapper = new LambdaQueryWrapper<>();
        permissionWrapper.eq(MerchantPermission::getRoleId, id);
        merchantPermissionMapper.delete(permissionWrapper);
        
        merchantRoleMapper.deleteById(id);
        log.info("角色删除成功：id={}", id);
    }
    
    @Override
    @Transactional(rollbackFor = Exception.class)
    public void assignPermissions(Integer roleId, List<String> permissionCodes) {
        log.info("分配角色权限：roleId={}, permissions={}", roleId, permissionCodes);
        
        if (roleId == null) {
            throw new BadRequestException("角色 ID 不能为空");
        }
        
        if (permissionCodes == null || permissionCodes.isEmpty()) {
            throw new BadRequestException("权限列表不能为空");
        }
        
        MerchantRole role = merchantRoleMapper.selectById(roleId);
        if (role == null) {
            throw new ResourceNotFoundException("角色不存在");
        }
        
        LambdaQueryWrapper<MerchantPermission> deleteWrapper = new LambdaQueryWrapper<>();
        deleteWrapper.eq(MerchantPermission::getRoleId, roleId);
        merchantPermissionMapper.delete(deleteWrapper);
        
        for (String code : permissionCodes) {
            MerchantPermission permission = merchantPermissionMapper.selectByPermissionCode(code);
            if (permission == null) {
                log.warn("权限代码不存在：code={}", code);
                continue;
            }
            
            MerchantPermission newPermission = new MerchantPermission();
            newPermission.setRoleId(roleId);
            newPermission.setPermissionCode(code);
            newPermission.setPermissionName(permission.getPermissionName());
            newPermission.setModule(permission.getModule());
            newPermission.setAction(permission.getAction());
            newPermission.setDescription(permission.getDescription());
            newPermission.setCreatedAt(LocalDateTime.now());
            
            merchantPermissionMapper.insert(newPermission);
        }
        
        String permissionsStr = String.join(",", permissionCodes);
        role.setPermissions(permissionsStr);
        role.setUpdatedAt(LocalDateTime.now());
        merchantRoleMapper.updateById(role);
        
        log.info("角色权限分配成功：roleId={}, permissions={}", roleId, permissionCodes);
    }
    
    @Override
    public List<String> getPermissionsByRole(Integer roleId) {
        log.info("获取角色权限列表：roleId={}", roleId);
        
        if (roleId == null) {
            throw new BadRequestException("角色 ID 不能为空");
        }
        
        List<MerchantPermission> permissions = merchantPermissionMapper.selectByRoleId(roleId);
        return permissions.stream()
                .map(MerchantPermission::getPermissionCode)
                .collect(Collectors.toList());
    }
}
