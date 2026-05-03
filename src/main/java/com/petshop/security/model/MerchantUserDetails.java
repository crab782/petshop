package com.petshop.security.model;

import lombok.Data;
import org.springframework.security.core.GrantedAuthority;
import org.springframework.security.core.authority.SimpleGrantedAuthority;

import java.util.ArrayList;
import java.util.Collection;
import java.util.List;
import java.util.stream.Collectors;

/**
 * 商家用户详情
 * 用于存储认证用户的详细信息
 */
@Data
public class MerchantUserDetails {
    
    /**
     * 用户 ID
     */
    private Integer userId;
    
    /**
     * 商家 ID
     */
    private Integer merchantId;
    
    /**
     * 用户名
     */
    private String username;
    
    /**
     * 用户角色（owner/manager/staff）
     */
    private String role;
    
    /**
     * 权限列表
     */
    private List<String> permissions;
    
    /**
     * 获取 Spring Security 的权限集合
     */
    public Collection<? extends GrantedAuthority> getAuthorities() {
        List<GrantedAuthority> authorities = new ArrayList<>();
        
        if (role != null && !role.isEmpty()) {
            authorities.add(new SimpleGrantedAuthority("ROLE_" + role.toUpperCase()));
        }
        
        if (permissions != null) {
            authorities.addAll(permissions.stream()
                    .map(SimpleGrantedAuthority::new)
                    .collect(Collectors.toList()));
        }
        
        return authorities;
    }
    
    /**
     * 检查是否拥有指定权限
     */
    public boolean hasPermission(String permission) {
        if (permissions == null) {
            return false;
        }
        return permissions.contains(permission);
    }
    
    /**
     * 检查是否是店主
     */
    public boolean isOwner() {
        return "owner".equalsIgnoreCase(role);
    }
    
    /**
     * 检查是否是经理
     */
    public boolean isManager() {
        return "manager".equalsIgnoreCase(role);
    }
    
    /**
     * 检查是否是员工
     */
    public boolean isStaff() {
        return "staff".equalsIgnoreCase(role);
    }
    
    /**
     * 获取用户ID（别名方法）
     */
    public Integer getId() {
        return userId;
    }
}
