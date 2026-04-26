package com.petshop.dto;

import com.petshop.entity.MerchantPermission;
import lombok.Data;

import java.time.LocalDateTime;
import java.util.List;

@Data
public class RoleDTO {
    private Integer id;
    private Integer merchantId;
    private String name;
    private String description;
    private String permissions;
    private String status;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;
    private List<MerchantPermission> permissionList;
}
