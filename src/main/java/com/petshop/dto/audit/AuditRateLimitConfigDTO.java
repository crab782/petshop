package com.petshop.dto.audit;

import lombok.Data;
import lombok.EqualsAndHashCode;
import lombok.experimental.Accessors;

import java.io.Serializable;
import java.time.LocalDateTime;

/**
 * 限流配置 DTO
 */
@Data
@EqualsAndHashCode(callSuper = false)
@Accessors(chain = true)
public class AuditRateLimitConfigDTO implements Serializable {

    private static final long serialVersionUID = 1L;

    private Long id;

    private String ruleName;

    private String ruleType;

    private String apiPattern;

    private String limitKey;

    private Integer limitWindow;

    private Integer limitCount;

    private String limitAction;

    private Integer blockDuration;

    private Boolean enabled;

    private Integer priority;

    private String description;

    private LocalDateTime createdAt;

    private LocalDateTime updatedAt;
}
