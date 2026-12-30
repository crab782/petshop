package com.petshop.service.platform;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.petshop.dto.OperationUserCreateRequest;
import com.petshop.dto.OperationUserUpdateRequest;
import com.petshop.entity.OperationRole;
import com.petshop.entity.OperationUser;
import com.petshop.entity.OperationUserRole;
import com.petshop.mapper.OperationRoleMapper;
import com.petshop.mapper.OperationUserMapper;
import com.petshop.mapper.OperationUserRoleMapper;
import org.springframework.beans.BeanUtils;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.HashSet;
import java.util.List;
import java.util.Set;
import java.util.stream.Collectors;

@Service
public class OperationUserService {

    @Autowired
    private OperationUserMapper operationUserMapper;

    @Autowired
    private OperationRoleMapper operationRoleMapper;

    @Autowired
    private OperationUserRoleMapper operationUserRoleMapper;

    @Autowired
    private PasswordEncoder passwordEncoder;

    public Page<OperationUser> getUsers(String keyword, String department, String status, int page, int pageSize) {
        Page<OperationUser> userPage = new Page<>(page, pageSize);
        LambdaQueryWrapper<OperationUser> wrapper = new LambdaQueryWrapper<>();
        
        if (keyword != null && !keyword.trim().isEmpty()) {
            wrapper.and(w -> w.like(OperationUser::getUsername, keyword)
                    .or().like(OperationUser::getRealName, keyword)
                    .or().like(OperationUser::getEmployeeId, keyword)
                    .or().like(OperationUser::getEmail, keyword));
        }
        
        if (department != null && !department.trim().isEmpty()) {
            wrapper.eq(OperationUser::getDepartment, department);
        }
        
        if (status != null && !status.trim().isEmpty()) {
            wrapper.eq(OperationUser::getStatus, status);
        }
        
        wrapper.orderByDesc(OperationUser::getId);
        return operationUserMapper.selectPage(userPage, wrapper);
    }

    public OperationUser findById(Integer id) {
        OperationUser user = operationUserMapper.selectById(id);
        if (user != null) {
            Set<OperationRole> roles = getUserRoles(id);
            user.setRoles(roles);
        }
        return user;
    }

    @Transactional
    public OperationUser createUser(OperationUserCreateRequest request, Integer createdBy) {
        if (operationUserMapper.existsByUsername(request.getUsername())) {
            throw new RuntimeException("用户名已存在");
        }
        
        if (operationUserMapper.existsByEmployeeId(request.getEmployeeId())) {
            throw new RuntimeException("员工编号已存在");
        }
        
        if (operationUserMapper.existsByEmail(request.getEmail())) {
            throw new RuntimeException("邮箱已被使用");
        }
        
        OperationUser user = new OperationUser();
        BeanUtils.copyProperties(request, user);
        user.setPassword(passwordEncoder.encode(request.getPassword()));
        user.setStatus("active");
        user.setCreatedBy(createdBy);
        user.setCreatedAt(LocalDateTime.now());
        user.setUpdatedAt(LocalDateTime.now());
        
        operationUserMapper.insert(user);
        
        if (request.getRoleIds() != null && !request.getRoleIds().isEmpty()) {
            saveUserRoles(user.getId(), request.getRoleIds());
        }
        
        return user;
    }

    @Transactional
    public OperationUser updateUser(Integer id, OperationUserUpdateRequest request, Integer operatorId) {
        OperationUser user = operationUserMapper.selectById(id);
        if (user == null) {
            throw new RuntimeException("用户不存在");
        }
        
        if (request.getUsername() != null && !request.getUsername().equals(user.getUsername())) {
            if (operationUserMapper.existsByUsername(request.getUsername())) {
                throw new RuntimeException("用户名已存在");
            }
            user.setUsername(request.getUsername());
        }
        
        if (request.getPassword() != null && !request.getPassword().isEmpty()) {
            user.setPassword(passwordEncoder.encode(request.getPassword()));
        }
        
        if (request.getEmployeeId() != null && !request.getEmployeeId().equals(user.getEmployeeId())) {
            if (operationUserMapper.existsByEmployeeId(request.getEmployeeId())) {
                throw new RuntimeException("员工编号已存在");
            }
            user.setEmployeeId(request.getEmployeeId());
        }
        
        if (request.getEmail() != null && !request.getEmail().equals(user.getEmail())) {
            if (operationUserMapper.existsByEmail(request.getEmail())) {
                throw new RuntimeException("邮箱已被使用");
            }
            user.setEmail(request.getEmail());
        }
        
        if (request.getRealName() != null) user.setRealName(request.getRealName());
        if (request.getPhone() != null) user.setPhone(request.getPhone());
        if (request.getAvatar() != null) user.setAvatar(request.getAvatar());
        if (request.getDepartment() != null) user.setDepartment(request.getDepartment());
        if (request.getPosition() != null) user.setPosition(request.getPosition());
        if (request.getEntryDate() != null) user.setEntryDate(request.getEntryDate());
        
        user.setUpdatedAt(LocalDateTime.now());
        
        operationUserMapper.updateById(user);
        
        if (request.getRoleIds() != null) {
            updateUserRoles(id, request.getRoleIds());
        }
        
        return user;
    }

    @Transactional
    public void deleteUser(Integer id) {
        operationUserMapper.deleteById(id);
    }

    @Transactional
    public void resetPassword(Integer id, String newPassword) {
        OperationUser user = operationUserMapper.selectById(id);
        if (user == null) {
            throw new RuntimeException("用户不存在");
        }
        user.setPassword(passwordEncoder.encode(newPassword == null || newPassword.isEmpty() ? "123456" : newPassword));
        user.setUpdatedAt(LocalDateTime.now());
        operationUserMapper.updateById(user);
    }

    @Transactional
    public OperationUser updateUserStatus(Integer id, String status) {
        OperationUser user = operationUserMapper.selectById(id);
        if (user == null) {
            throw new RuntimeException("用户不存在");
        }
        
        user.setStatus(status);
        user.setUpdatedAt(LocalDateTime.now());
        operationUserMapper.updateById(user);
        return user;
    }

    @Transactional
    public void updateUserLastLogin(Integer id, String ip) {
        OperationUser user = operationUserMapper.selectById(id);
        if (user != null) {
            user.setLastLoginTime(LocalDateTime.now());
            user.setLastLoginIp(ip);
            operationUserMapper.updateById(user);
        }
    }

    private Set<OperationRole> getUserRoles(Integer userId) {
        Set<OperationRole> roles = new HashSet<>();
        List<Integer> roleIds = getRoleIdsByUserId(userId);
        if (!roleIds.isEmpty()) {
            roles = new HashSet<>(operationRoleMapper.selectBatchIds(roleIds));
        }
        return roles;
    }

    private List<Integer> getRoleIdsByUserId(Integer userId) {
        LambdaQueryWrapper<OperationUserRole> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(OperationUserRole::getUserId, userId);
        List<OperationUserRole> userRoles = operationUserRoleMapper.selectList(wrapper);
        return userRoles.stream().map(OperationUserRole::getRoleId).collect(Collectors.toList());
    }

    @Transactional
    private void saveUserRoles(Integer userId, List<Integer> roleIds) {
        for (Integer roleId : roleIds) {
            OperationUserRole userRole = new OperationUserRole();
            userRole.setUserId(userId);
            userRole.setRoleId(roleId);
            operationUserRoleMapper.insert(userRole);
        }
    }

    @Transactional
    private void updateUserRoles(Integer userId, List<Integer> roleIds) {
        LambdaQueryWrapper<OperationUserRole> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(OperationUserRole::getUserId, userId);
        operationUserRoleMapper.delete(wrapper);
        
        if (!roleIds.isEmpty()) {
            saveUserRoles(userId, roleIds);
        }
    }

    public OperationUser findByUsername(String username) {
        LambdaQueryWrapper<OperationUser> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(OperationUser::getUsername, username);
        return operationUserMapper.selectOne(wrapper);
    }
}
