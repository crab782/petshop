package com.petshop.dto;

import lombok.Data;
import lombok.NoArgsConstructor;
import lombok.AllArgsConstructor;
import lombok.Builder;

import java.util.List;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class MerchantLoginResponse {
    private String token;
    private MerchantUserDTO user;
    private Integer merchantId;
    private String merchantName;
    private String role;
    private List<String> permissions;
    
    @Data
    @NoArgsConstructor
    @AllArgsConstructor
    @Builder
    public static class MerchantUserDTO {
        private Integer id;
        private Integer merchantId;
        private String username;
        private String phone;
        private String email;
        private String avatar;
        private String role;
        private String status;
        private String realName;
    }
}
