package com.petshop.dto;

import lombok.Data;

import jakarta.validation.constraints.NotBlank;

@Data
public class StaffRoleUpdateRequest {
    
    @NotBlank(message = "角色不能为空")
    private String role;
}
