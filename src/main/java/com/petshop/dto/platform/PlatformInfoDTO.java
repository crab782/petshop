package com.petshop.dto.platform;

import lombok.Data;
import lombok.NoArgsConstructor;
import lombok.AllArgsConstructor;
import lombok.Builder;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class PlatformInfoDTO {
    private Integer id;
    private String siteName;
    private String logo;
    private String contactEmail;
    private String contactPhone;
    private String icpNumber;
    private String siteDescription;
    private String siteKeywords;
    private String footerText;
    private String platformStatus;
}
