package com.petshop.dto.category;

import lombok.Data;

import java.io.Serializable;
import java.time.LocalDateTime;
import java.util.Map;

@Data
public class CategoryOperationLogDTO implements Serializable {

    private static final long serialVersionUID = 1L;

    private Integer id;

    private Integer operatorId;

    private String operatorType;

    private String operationType;

    private String targetType;

    private Integer targetId;

    private Map<String, Object> operationDetail;

    private String ipAddress;

    private LocalDateTime createdAt;

    private LocalDateTime updatedAt;

    private String operatorName;

    private String targetName;
}
