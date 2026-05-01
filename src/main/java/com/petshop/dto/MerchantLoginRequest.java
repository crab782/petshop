package com.petshop.dto;

import lombok.Data;
import lombok.NoArgsConstructor;
import lombok.AllArgsConstructor;
import lombok.Builder;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class MerchantLoginRequest {
    private String loginIdentifier;
    private String password;
    
    public void setLoginIdentifier(String loginIdentifier) {
        if (loginIdentifier != null && !loginIdentifier.isEmpty()) {
            if (loginIdentifier.contains("@")) {
                this.loginIdentifier = loginIdentifier;
            } else {
                this.loginIdentifier = loginIdentifier;
            }
        }
    }
    
    public String getLoginIdentifier() {
        return loginIdentifier;
    }
    
    public String getPassword() {
        return password;
    }
    
    public void setPassword(String password) {
        this.password = password;
    }
}
