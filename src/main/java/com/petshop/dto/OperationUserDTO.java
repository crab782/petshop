package com.petshop.dto;

import lombok.Data;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.Set;

@Data
public class OperationUserDTO {
    private Integer id;
    private String username;
    private String realName;
    private String employeeId;
    private String email;
    private String phone;
    private String avatar;
    private String department;
    private String position;
    private LocalDate entryDate;
    private String status;
    private LocalDateTime lastLoginTime;
    private String lastLoginIp;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;
    private Set<OperationRoleDTO> roles;
}
