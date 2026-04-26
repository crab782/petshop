package com.petshop.service.platform;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.petshop.entity.OperationPermission;
import com.petshop.entity.OperationRole;
import com.petshop.entity.OperationRolePermission;
import com.petshop.mapper.OperationPermissionMapper;
import com.petshop.mapper.OperationRoleMapper;
import com.petshop.mapper.OperationRolePermissionMapper;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.HashSet;
import java.util.List;
import java.util.Set;
import java.util.stream.Collectors;

@Service
public class OperationRoleService {

    @Autowired
    private OperationRoleMapper operationRoleMapper;

    @Autowired
    private OperationPermissionMapper operationPermissionMapper;

    @Autowired
    private OperationRolePermissionMapper operationRolePermissionMapper;

    public Page<OperationRole> getRoles(String keyword, String status, int page, int pageSize) {
        Page<OperationRole> rolePage = new Page<>(page, pageSize);
        LambdaQueryWrapper<OperationRole> wrapper = new LambdaQueryWrapper<>();
        
        if (keyword != null && !keyword.trim().isEmpty()) {
            wrapper.and(w -> w.like(OperationRole::getRoleName, keyword)
                    .or().like(OperationRole::getRoleCode, keyword)
                    .or().like(OperationRole::getRoleDescription, keyword));
        }
        
        if (status != null && !status.trim().isEmpty()) {
            wrapper.eq(OperationRole::getStatus, status);
        }
        
        wrapper.orderByDesc(OperationRole::getId);
        return operationRoleMapper.selectPage(rolePage, wrapper);
    }

    public OperationRole findById(Integer id) {
        OperationRole role = operationRoleMapper.selectById(id);
        if (role != null) {
            Set<OperationPermission> permissions = getRolePermissions(id);
            role.setPermissions(permissions);
        }
        return role;
    }

    @Transactional
    public OperationRole createRole(String roleName, String roleCode, String roleDescription, 
                                    Integer roleLevel, List<Integer> permissionIds, Integer createdBy) {
        if (operationRoleMapper.existsByRoleCode(roleCode)) {
            throw new RuntimeException("角色编码已存在");
        }
        
        OperationRole role = new OperationRole();
        role.setRoleName(roleName);
        role.setRoleCode(roleCode);
        role.setRoleDescription(roleDescription);
        role.setRoleLevel(roleLevel != null ? roleLevel : 5);
        role.setStatus("active");
        role.setCreatedBy(createdBy);
        role.setCreatedAt(LocalDateTime.now());
        role.setUpdatedAt(LocalDateTime.now());
        
        operationRoleMapper.insert(role);
        
        if (permissionIds != null && !permissionIds.isEmpty()) {
            saveRolePermissions(role.getId(), permissionIds);
        }
        
        return role;
    }

    @Transactional
    public OperationRole updateRole(Integer id, String roleName, String roleCode, 
                                    String roleDescription, Integer roleLevel, 
                                    List<Integer> permissionIds) {
        OperationRole role = operationRoleMapper.selectById(id);
        if (role == null) {
            throw new RuntimeException("角色不存在");
        }
        
        if (roleCode != null && !roleCode.equals(role.getRoleCode())) {
            if (operationRoleMapper.existsByRoleCode(roleCode)) {
                throw new RuntimeException("角色编码已存在");
            }
            role.setRoleCode(roleCode);
        }
        
        if (roleName != null) role.setRoleName(roleName);
        if (roleDescription != null) role.setRoleDescription(roleDescription);
        if (roleLevel != null) role.setRoleLevel(roleLevel);
        
        role.setUpdatedAt(LocalDateTime.now());
        operationRoleMapper.updateById(role);
        
        if (permissionIds != null) {
            updateRolePermissions(id, permissionIds);
        }
        
        return role;
    }

    @Transactional
    public void deleteRole(Integer id) {
        operationRoleMapper.deleteById(id);
    }

    @Transactional
    public OperationRole updateRoleStatus(Integer id, String status) {
        OperationRole role = operationRoleMapper.selectById(id);
        if (role == null) {
            throw new RuntimeException("角色不存在");
        }
        
        role.setStatus(status);
        role.setUpdatedAt(LocalDateTime.now());
        operationRoleMapper.updateById(role);
        return role;
    }

    public List<OperationPermission> getAllPermissions() {
        LambdaQueryWrapper<OperationPermission> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(OperationPermission::getStatus, "active");
        wrapper.orderByAsc(OperationPermission::getSortOrder);
        return operationPermissionMapper.selectList(wrapper);
    }

    public List<OperationPermission> getPermissionsByRoleId(Integer roleId) {
        return new HashSet<>(getRolePermissions(roleId)).stream().collect(Collectors.toList());
    }

    @Transactional
    public void updateRolePermissions(Integer roleId, List<Integer> permissionIds) {
        LambdaQueryWrapper<OperationRolePermission> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(OperationRolePermission::getRoleId, roleId);
        operationRolePermissionMapper.delete(wrapper);
        
        if (!permissionIds.isEmpty()) {
            saveRolePermissions(roleId, permissionIds);
        }
    }

    private Set<OperationPermission> getRolePermissions(Integer roleId) {
        Set<OperationPermission> permissions = new HashSet<>();
        List<Integer> permissionIds = getPermissionIdsByRoleId(roleId);
        if (!permissionIds.isEmpty()) {
            permissions = new HashSet<>(operationPermissionMapper.selectBatchIds(permissionIds));
        }
        return permissions;
    }

    private List<Integer> getPermissionIdsByRoleId(Integer roleId) {
        LambdaQueryWrapper<OperationRolePermission> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(OperationRolePermission::getRoleId, roleId);
        List<OperationRolePermission> rolePermissions = operationRolePermissionMapper.selectList(wrapper);
        return rolePermissions.stream().map(OperationRolePermission::getPermissionId).collect(Collectors.toList());
    }

    @Transactional
    private void saveRolePermissions(Integer roleId, List<Integer> permissionIds) {
        for (Integer permissionId : permissionIds) {
            OperationRolePermission rolePermission = new OperationRolePermission();
            rolePermission.setRoleId(roleId);
            rolePermission.setPermissionId(permissionId);
            operationRolePermissionMapper.insert(rolePermission);
        }
    }

    public OperationPermission findPermissionById(Integer id) {
        return operationPermissionMapper.selectById(id);
    }

    @Transactional
    public OperationPermission createPermission(String permissionName, String permissionCode, 
                                                String permissionType, String resourcePath, 
                                                Integer parentId, Integer sortOrder, 
                                                String icon, String description) {
        OperationPermission permission = new OperationPermission();
        permission.setPermissionName(permissionName);
        permission.setPermissionCode(permissionCode);
        permission.setPermissionType(permissionType);
        permission.setResourcePath(resourcePath);
        permission.setParentId(parentId);
        permission.setSortOrder(sortOrder != null ? sortOrder : 0);
        permission.setIcon(icon);
        permission.setStatus("active");
        permission.setDescription(description);
        permission.setCreatedAt(LocalDateTime.now());
        permission.setUpdatedAt(LocalDateTime.now());
        
        operationPermissionMapper.insert(permission);
        return permission;
    }

    @Transactional
    public void deletePermission(Integer id) {
        operationPermissionMapper.deleteById(id);
    }
}
