package com.petshop.dto;

import lombok.Data;

@Data
public class PermissionDTO {
    private Integer id;
    private String permissionCode;
    private String permissionName;
    private String module;
    private String action;
    private String description;
}
