package com.petshop.dto;

import lombok.Data;
import lombok.NoArgsConstructor;
import lombok.AllArgsConstructor;
import lombok.Builder;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class EmployeeRegisterRequest {
    private Integer merchantId;
    private String username;
    private String phone;
    private String email;
    private String password;
    private String confirmPassword;
    private String role;
    private String realName;
    private String avatar;
}
