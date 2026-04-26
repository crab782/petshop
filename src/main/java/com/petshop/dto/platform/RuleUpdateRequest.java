package com.petshop.dto.platform;

import lombok.Data;
import lombok.NoArgsConstructor;
import lombok.AllArgsConstructor;
import lombok.Builder;

import jakarta.validation.constraints.NotBlank;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class RuleUpdateRequest {
    @NotBlank(message = "规则内容不能为空")
    private String content;
    
    private String title;
    
    private String description;
}
