package com.petshop.dto;

import lombok.Data;

import java.time.LocalDateTime;

@Data
public class StaffDTO {
    private Integer id;
    private Integer merchantId;
    private String username;
    private String phone;
    private String email;
    private String role;
    private String status;
    private String avatar;
    private String realName;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;
}
