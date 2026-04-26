package com.petshop.entity.pms;

import com.baomidou.mybatisplus.annotation.*;
import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import lombok.Data;
import lombok.EqualsAndHashCode;
import lombok.experimental.Accessors;

import java.io.Serializable;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.LocalTime;

/**
 * 资源排班实体
 * 用于管理平台商家的资源排班（技师、兽医、房间、设备等）
 */
@Data
@EqualsAndHashCode(callSuper = false)
@Accessors(chain = true)
@TableName("pms_resource_schedule")
@Schema(description = "资源排班实体")
public class PmsResourceSchedule implements Serializable {

    private static final long serialVersionUID = 1L;

    @TableId(value = "id", type = IdType.AUTO)
    @Schema(description = "排班 ID")
    private Integer id;

    @NotNull(message = "商家 ID 不能为空")
    @TableField("merchant_id")
    @Schema(description = "商家 ID")
    private Integer merchantId;

    @NotNull(message = "资源类型不能为空")
    @Size(max = 50, message = "资源类型长度不能超过 50 个字符")
    @TableField("resource_type")
    @Schema(description = "资源类型：staff-技师，vet-兽医，room-房间，equipment-设备")
    private String resourceType;

    @NotNull(message = "资源 ID 不能为空")
    @TableField("resource_id")
    @Schema(description = "资源 ID（对应技师、兽医等的 ID）")
    private Integer resourceId;

    @NotNull(message = "排班日期不能为空")
    @TableField("schedule_date")
    @Schema(description = "排班日期")
    private LocalDate scheduleDate;

    @NotNull(message = "开始时间不能为空")
    @TableField("start_time")
    @Schema(description = "开始时间")
    private LocalTime startTime;

    @NotNull(message = "结束时间不能为空")
    @TableField("end_time")
    @Schema(description = "结束时间")
    private LocalTime endTime;

    @TableField("status")
    @Schema(description = "状态：available-可用，booked-已预订，unavailable-不可用")
    private String status = "available";

    @TableField(value = "created_at", fill = FieldFill.INSERT)
    @Schema(description = "创建时间")
    private LocalDateTime createdAt;

    @TableField(value = "updated_at", fill = FieldFill.INSERT_UPDATE)
    @Schema(description = "更新时间")
    private LocalDateTime updatedAt;
}
