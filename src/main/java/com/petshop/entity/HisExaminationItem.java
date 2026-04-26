package com.petshop.entity;

import com.baomidou.mybatisplus.annotation.*;
import lombok.Data;

import java.io.Serializable;
import java.math.BigDecimal;
import java.time.LocalDateTime;

/**
 * HIS 检查检验项目实体类
 * 用于定义各种检查检验项目（血常规、尿常规、X 光、B 超等）
 *
 * @author Petshop
 * @since 2026-04-26
 */
@Data
@TableName("his_examination_item")
public class HisExaminationItem implements Serializable {

    private static final long serialVersionUID = 1L;

    /**
     * 主键 ID
     */
    @TableId(value = "id", type = IdType.AUTO)
    private Long id;

    /**
     * 项目编码
     */
    private String itemCode;

    /**
     * 项目名称
     */
    private String itemName;

    /**
     * 项目类型：BLOOD_TEST(血常规), URINE_TEST(尿常规), X_RAY(X 光), ULTRASOUND(B 超), 
     * BIOCHEMISTRY(生化检查), IMMUNOLOGY(免疫学), MICROBIOLOGY(微生物学), OTHER(其他)
     */
    private String itemType;

    /**
     * 项目分类
     */
    private String category;

    /**
     * 参考价格
     */
    private BigDecimal referencePrice;

    /**
     * 计量单位
     */
    private String unit;

    /**
     * 正常参考值范围描述
     */
    private String referenceRange;

    /**
     * 标本类型：BLOOD(血液), URINE(尿液), STOOL(粪便), SECRETION(分泌物), OTHER(其他)
     */
    private String specimenType;

    /**
     * 检查时长（分钟）
     */
    private Integer examinationDuration;

    /**
     * 是否需要空腹：0-否，1-是
     */
    @TableField("require_fasting")
    private Boolean requireFasting;

    /**
     * 项目说明/注意事项
     */
    private String description;

    /**
     * 模板 JSON（定义检查结果的指标模板）
     */
    @TableField("result_template")
    private String resultTemplate;

    /**
     * 状态：0-禁用，1-启用
     */
    private Integer status;

    /**
     * 排序
     */
    private Integer sort;

    /**
     * 创建时间
     */
    @TableField(fill = FieldFill.INSERT)
    private LocalDateTime createdAt;

    /**
     * 更新时间
     */
    @TableField(fill = FieldFill.INSERT_UPDATE)
    private LocalDateTime updatedAt;
}
