package com.petshop.security.model;

import lombok.Data;

@Data
public class UserDetails {
    private Integer userId;
    private String username;
    private String phone;
    private String email;
    private String role;
}
