package com.petshop.entity;

import com.baomidou.mybatisplus.annotation.IdType;
import com.baomidou.mybatisplus.annotation.TableId;
import com.baomidou.mybatisplus.annotation.TableName;
import lombok.Data;

import java.time.LocalDate;
import java.time.LocalDateTime;

@Data
@TableName("platform_compliance_policy")
public class CompliancePolicy {

    @TableId(type = IdType.AUTO)
    private Integer id;

    private String policyName;

    private String policyCode;

    private String policyType;

    private String content;

    private String version;

    private String previousVersion;

    private String changeLog;

    private LocalDate effectiveDate;

    private LocalDate expiryDate;

    private Boolean isMandatory;

    private String applyScope;

    private String status;

    private LocalDateTime publishTime;

    private LocalDateTime publishedAt;

    private Integer publishedBy;

    private Integer sortOrder;

    private LocalDateTime auditTime;

    private Integer auditorId;

    private String remark;

    private LocalDateTime createdAt;

    private LocalDateTime updatedAt;
}
