package com.petshop.dto.pms;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.Data;

import java.time.LocalDate;

@Data
public class TechnicianSkillUpdateRequest {
    private String skillCategory;

    @NotNull(message = "技能等级不能为空")
    private Integer skillLevel;

    private String certification;
    private LocalDate certifiedDate;
    private LocalDate expiryDate;
    private Integer status;
}
