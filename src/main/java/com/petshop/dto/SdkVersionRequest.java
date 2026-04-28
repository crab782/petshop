package com.petshop.dto;

import lombok.Data;

import java.time.LocalDateTime;

@Data
public class SdkVersionRequest {
    private String sdkName;
    private String sdkLanguage;
    private String versionNumber;
    private Integer versionCode;
    private String downloadUrl;
    private String documentationUrl;
    private String changelog;
    private String releaseNotes;
    private String minApiVersion;
    private String maxApiVersion;
    private Boolean isLts;
    private Boolean isDeprecated;
    private LocalDateTime deprecationDate;
    private LocalDateTime endOfLifeDate;
    private String status;
}
