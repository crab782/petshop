package com.petshop.dto;

import lombok.Data;

import java.io.Serializable;
import java.util.List;

/**
 * HIS 检查项目指标 DTO
 * 用于定义检查项目的结果模板
 *
 * @author Petshop
 * @since 2026-04-26
 */
@Data
public class HisExaminationIndicatorDTO implements Serializable {

    private static final long serialVersionUID = 1L;

    /**
     * 指标名称
     */
    private String name;

    /**
     * 指标编码
     */
    private String code;

    /**
     * 结果值
     */
    private String value;

    /**
     * 单位
     */
    private String unit;

    /**
     * 参考范围
     */
    private String referenceRange;

    /**
     * 结果标志：LOW(偏低), NORMAL(正常), HIGH(偏高), CRITICAL(危急)
     */
    private String flag;

    /**
     * 排序
     */
    private Integer sort;
}
