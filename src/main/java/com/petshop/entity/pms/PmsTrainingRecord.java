package com.petshop.entity.pms;

import com.baomidou.mybatisplus.annotation.*;
import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import lombok.Data;
import lombok.EqualsAndHashCode;
import lombok.experimental.Accessors;

import java.io.Serializable;
import java.math.BigDecimal;
import java.time.LocalDateTime;

/**
 * 培训记录实体
 * 用于记录商家参与培训的情况和考核结果
 */
@Data
@EqualsAndHashCode(callSuper = false)
@Accessors(chain = true)
@TableName("pms_training_record")
@Schema(description = "培训记录实体")
public class PmsTrainingRecord implements Serializable {

    private static final long serialVersionUID = 1L;

    @TableId(value = "id", type = IdType.AUTO)
    @Schema(description = "培训记录 ID")
    private Integer id;

    @NotNull(message = "培训 ID 不能为空")
    @TableField("training_id")
    @Schema(description = "培训 ID")
    private Integer trainingId;

    @NotNull(message = "商家 ID 不能为空")
    @TableField("merchant_id")
    @Schema(description = "商家 ID")
    private Integer merchantId;

    @Size(max = 100, message = "参与者姓名长度不能超过 100 个字符")
    @TableField("participant_name")
    @Schema(description = "参与者姓名")
    private String participantName;

    @TableField("attendance")
    @Schema(description = "出勤状态：present-出席，absent-缺席，late-迟到")
    private String attendance = "present";

    @DecimalMin(value = "0.00", message = "分数不能小于 0")
    @TableField("score")
    @Schema(description = "考核分数")
    private BigDecimal score;

    @TableField("feedback")
    @Schema(description = "培训反馈")
    private String feedback;

    @TableField("completed_at")
    @Schema(description = "完成时间")
    private LocalDateTime completedAt;

    @TableField(value = "created_at", fill = FieldFill.INSERT)
    @Schema(description = "创建时间")
    private LocalDateTime createdAt;
}
