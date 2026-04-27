package com.petshop.entity;

import com.baomidou.mybatisplus.annotation.*;
import lombok.Data;

import java.time.LocalDateTime;

@Data
@TableName("sdk_version")
public class SdkVersion {

    @TableId(value = "id", type = IdType.AUTO)
    private Integer id;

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

    private Boolean isLatest;

    private Boolean isLts;

    private Boolean isDeprecated;

    private LocalDateTime deprecationDate;

    private LocalDateTime endOfLifeDate;

    private Integer downloadCount;

    private String status;

    @TableField(fill = FieldFill.INSERT)
    private LocalDateTime createdAt;

    @TableField(fill = FieldFill.INSERT_UPDATE)
    private LocalDateTime updatedAt;
}
