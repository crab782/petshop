package com.petshop.dto.audit;

import lombok.Data;
import lombok.EqualsAndHashCode;
import lombok.experimental.Accessors;

import java.io.Serializable;
import java.time.LocalDateTime;

/**
 * IP 黑名单 DTO
 */
@Data
@EqualsAndHashCode(callSuper = false)
@Accessors(chain = true)
public class AuditIpBlacklistDTO implements Serializable {

    private static final long serialVersionUID = 1L;

    private Long id;

    private String ipAddress;

    private String ipRange;

    private String blockType;

    private String blockReason;

    private String blockLevel;

    private String relatedEvent;

    private String evidenceData;

    private Boolean enabled;

    private LocalDateTime expireAt;

    private Integer hitCount;

    private Integer operatorId;

    private String operatorName;

    private LocalDateTime createdAt;

    private LocalDateTime updatedAt;
}
