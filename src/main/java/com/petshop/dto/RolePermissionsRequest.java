package com.petshop.dto;

import lombok.Data;

import jakarta.validation.constraints.NotEmpty;
import java.util.List;

@Data
public class RolePermissionsRequest {
    
    @NotEmpty(message = "权限代码列表不能为空")
    private List<String> permissionCodes;
}
