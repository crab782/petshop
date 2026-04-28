package com.petshop.dto;

import jakarta.validation.constraints.NotBlank;
import lombok.Data;

@Data
public class LanguageSwitchRequest {

    @NotBlank(message = "语言代码不能为空")
    private String languageCode;

    private Long userId;

    private String deviceType;

    private String appVersion;
}
