package com.petshop.merchant.lifecycle.dto;

import lombok.Data;

import java.io.Serializable;
import java.time.LocalDateTime;

/**
 * 资质模板 DTO
 * 
 * 用于资质模板信息的传输和展示。
 */
@Data
public class QualificationTemplateDTO implements Serializable {

    private static final long serialVersionUID = 1L;

    /**
     * 主键 ID
     */
    private Long id;

    /**
     * 商户类型
     */
    private String merchantType;

    /**
     * 商户类型描述
     */
    private String merchantTypeDescription;

    /**
     * 资质类型
     */
    private String qualificationType;

    /**
     * 模板名称
     */
    private String templateName;

    /**
     * 资质要求描述
     */
    private String requirement;

    /**
     * 是否必填
     */
    private Boolean isRequired;

    /**
     * 排序权重
     */
    private Integer sortOrder;

    /**
     * 创建时间
     */
    private LocalDateTime createdTime;

    /**
     * 更新时间
     */
    private LocalDateTime updatedTime;
}
