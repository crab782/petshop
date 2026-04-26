package com.petshop.dto;

import lombok.Data;

import java.time.LocalDateTime;
import java.util.Set;

@Data
public class OperationRoleDTO {
    private Integer id;
    private String roleName;
    private String roleCode;
    private String roleDescription;
    private Integer roleLevel;
    private String status;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;
    private Set<OperationPermissionDTO> permissions;
}
