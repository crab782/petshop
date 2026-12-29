package com.petshop.dto.platform;

import jakarta.validation.constraints.NotBlank;
import lombok.Data;
import lombok.NoArgsConstructor;
import lombok.AllArgsConstructor;
import lombok.Builder;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class PlatformInfoUpdateRequest {
    @NotBlank(message = "平台名称不能为空")
    private String siteName;
    private String logo;
    private String contactEmail;
    private String contactPhone;
    private String icpNumber;
    private String siteDescription;
    private String siteKeywords;
    private String footerText;
}
