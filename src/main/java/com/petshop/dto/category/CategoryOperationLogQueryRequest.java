package com.petshop.dto.category;

import lombok.Data;

import java.io.Serializable;

@Data
public class CategoryOperationLogQueryRequest implements Serializable {

    private static final long serialVersionUID = 1L;

    private Integer operatorId;

    private String operatorType;

    private String operationType;

    private String targetType;

    private Integer targetId;

    private String startDate;

    private String endDate;

    private String keyword;

    private Integer page = 0;

    private Integer pageSize = 10;
}
