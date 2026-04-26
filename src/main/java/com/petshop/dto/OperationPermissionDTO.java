package com.petshop.dto;

import lombok.Data;

import java.time.LocalDateTime;

@Data
public class OperationPermissionDTO {
    private Integer id;
    private String permissionName;
    private String permissionCode;
    private String permissionType;
    private String resourcePath;
    private Integer parentId;
    private Integer sortOrder;
    private String icon;
    private String status;
    private String description;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;
}
