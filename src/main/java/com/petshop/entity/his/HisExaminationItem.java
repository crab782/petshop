package com.petshop.entity.his;

import com.baomidou.mybatisplus.annotation.*;
import lombok.Data;

import java.math.BigDecimal;
import java.time.LocalDateTime;

/**
 * HIS 检查项目实体类
 */
@Data
@TableName("his_examination_item")
public class HisExaminationItem {

    /**
     * 检查项目 ID
     */
    @TableId(value = "id", type = IdType.AUTO)
    private Long id;

    /**
     * 商家 ID
     */
    @TableField("merchant_id")
    private Long merchantId;

    /**
     * 项目编码
     */
    @TableField("item_code")
    private String itemCode;

    /**
     * 项目名称
     */
    @TableField("item_name")
    private String itemName;

    /**
     * 项目类别（lab-检验，imaging-影像，ecg-心电图，ultrasound-B 超，other-其他）
     */
    @TableField("item_category")
    private String itemCategory;

    /**
     * 项目描述
     */
    @TableField("item_description")
    private String itemDescription;

    /**
     * 适应症
     */
    @TableField("indications")
    private String indications;

    /**
     * 禁忌症
     */
    @TableField("contraindications")
    private String contraindications;

    /**
     * 注意事项
     */
    @TableField("precautions")
    private String precautions;

    /**
     * 检查部位
     */
    @TableField("examination_part")
    private String examinationPart;

    /**
     * 标准价格
     */
    @TableField("standard_price")
    private BigDecimal standardPrice;

    /**
     * 成本价格
     */
    @TableField("cost_price")
    private BigDecimal costPrice;

    /**
     * 执行科室
     */
    @TableField("execution_department")
    private String executionDepartment;

    /**
     * 所需时长（分钟）
     */
    @TableField("duration")
    private Integer duration;

    /**
     * 是否需要预约
     */
    @TableField("requires_appointment")
    private Boolean requiresAppointment = false;

    /**
     * 报告模板
     */
    @TableField("report_template")
    private String reportTemplate;

    /**
     * 正常参考值
     */
    @TableField("normal_reference")
    private String normalReference;

    /**
     * 单位
     */
    @TableField("unit")
    private String unit;

    /**
     * 状态（enabled-启用，disabled-禁用）
     */
    @TableField("status")
    private String status;

    /**
     * 排序
     */
    @TableField("sort_order")
    private Integer sortOrder;

    /**
     * 创建时间
     */
    @TableField(value = "created_at", fill = FieldFill.INSERT)
    private LocalDateTime createdAt;

    /**
     * 更新时间
     */
    @TableField(value = "updated_at", fill = FieldFill.INSERT_UPDATE)
    private LocalDateTime updatedAt;

    /**
     * 创建人 ID
     */
    @TableField("created_by")
    private Long createdBy;

    /**
     * 更新人 ID
     */
    @TableField("updated_by")
    private Long updatedBy;
}
