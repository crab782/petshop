package com.petshop.dto;

import lombok.Data;

import java.time.LocalDateTime;

@Data
public class PrivacyConfigDTO {

    private Integer id;

    private String configKey;

    private String configValue;

    private String configType;

    private String description;

    private Boolean enabled;

    private LocalDateTime createdAt;

    private LocalDateTime updatedAt;
}
