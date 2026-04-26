package com.petshop.dto.audit;

import lombok.Data;
import lombok.EqualsAndHashCode;
import lombok.experimental.Accessors;

import java.io.Serializable;

/**
 * IP 黑名单查询参数 DTO
 */
@Data
@EqualsAndHashCode(callSuper = false)
@Accessors(chain = true)
public class AuditIpBlacklistQuery implements Serializable {

    private static final long serialVersionUID = 1L;

    private String ipAddress;

    private String blockType;

    private String blockLevel;

    private Boolean enabled;

    private Integer pageNum = 1;

    private Integer pageSize = 10;
}
