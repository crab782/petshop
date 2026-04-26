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
public class PlatformStatusUpdateRequest {
    @NotBlank(message = "平台状态不能为空")
    private String platformStatus;
}
