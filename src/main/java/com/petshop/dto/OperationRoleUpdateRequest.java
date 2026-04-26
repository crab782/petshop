package com.petshop.dto;

import jakarta.validation.constraints.Size;
import lombok.Data;

import java.util.List;

@Data
public class OperationRoleUpdateRequest {
    
    @Size(max = 50, message = "角色名称长度不能超过 50 个字符")
    private String roleName;
    
    @Size(max = 50, message = "角色编码长度不能超过 50 个字符")
    private String roleCode;
    
    @Size(max = 255, message = "角色描述长度不能超过 255 个字符")
    private String roleDescription;
    
    private Integer roleLevel;
    
    private List<Integer> permissionIds;
}
