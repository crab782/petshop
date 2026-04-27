package com.petshop.entity.prediction;

import com.baomidou.mybatisplus.annotation.*;
import io.swagger.v3.oas.annotations.media.Schema;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.io.Serializable;
import java.math.BigDecimal;
import java.time.LocalDateTime;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
@TableName("medical_resource_schedule")
@Schema(description = "医疗资源调度")
public class MedicalResourceSchedule implements Serializable {

    private static final long serialVersionUID = 1L;

    @TableId(value = "id", type = IdType.AUTO)
    @Schema(description = "主键 ID")
    private Long id;

    @TableField("schedule_no")
    @Schema(description = "调度编号")
    private String scheduleNo;

    @TableField("resource_type")
    @Schema(description = "资源类型：doctor-医生，nurse-护士，equipment-设备，room-诊室，surgery_room-手术室")
    private String resourceType;

    @TableField("resource_id")
    @Schema(description = "资源 ID")
    private Long resourceId;

    @TableField("resource_name")
    @Schema(description = "资源名称")
    private String resourceName;

    @TableField("merchant_id")
    @Schema(description = "商家 ID")
    private Long merchantId;

    @TableField("merchant_name")
    @Schema(description = "商家名称")
    private String merchantName;

    @TableField("schedule_date")
    @Schema(description = "调度日期")
    private LocalDateTime scheduleDate;

    @TableField("time_slot_start")
    @Schema(description = "时间段开始")
    private LocalDateTime timeSlotStart;

    @TableField("time_slot_end")
    @Schema(description = "时间段结束")
    private LocalDateTime timeSlotEnd;

    @TableField("predicted_appointments")
    @Schema(description = "预测预约数量")
    private Integer predictedAppointments;

    @TableField("actual_appointments")
    @Schema(description = "实际预约数量")
    private Integer actualAppointments;

    @TableField("predicted_workload")
    @Schema(description = "预测工作负荷")
    private BigDecimal predictedWorkload;

    @TableField("actual_workload")
    @Schema(description = "实际工作负荷")
    private BigDecimal actualWorkload;

    @TableField("capacity")
    @Schema(description = "资源容量")
    private Integer capacity;

    @TableField("utilization_rate")
    @Schema(description = "利用率（%）")
    private BigDecimal utilizationRate;

    @TableField("predicted_utilization")
    @Schema(description = "预测利用率（%）")
    private BigDecimal predictedUtilization;

    @TableField("optimization_suggestion")
    @Schema(description = "优化建议")
    private String optimizationSuggestion;

    @TableField("adjustment_type")
    @Schema(description = "调整类型：increase-增加，decrease-减少，reallocate-重新分配，none-无需调整")
    private String adjustmentType;

    @TableField("adjustment_quantity")
    @Schema(description = "调整数量")
    private Integer adjustmentQuantity;

    @TableField("adjustment_reason")
    @Schema(description = "调整原因")
    private String adjustmentReason;

    @TableField("status")
    @Schema(description = "状态：pending-待执行，executing-执行中，completed-已完成，cancelled-已取消")
    private String status;

    @TableField("prediction_model_id")
    @Schema(description = "预测模型 ID")
    private Long predictionModelId;

    @TableField("historical_data")
    @Schema(description = "历史数据（JSON 格式）")
    private String historicalData;

    @TableField("peak_hours")
    @Schema(description = "高峰时段（JSON 格式）")
    private String peakHours;

    @TableField("special_events")
    @Schema(description = "特殊事件影响（JSON 格式）")
    private String specialEvents;

    @TableField("weather_factor")
    @Schema(description = "天气影响因子")
    private BigDecimal weatherFactor;

    @TableField("holiday_factor")
    @Schema(description = "节假日影响因子")
    private BigDecimal holidayFactor;

    @TableField("executed_by")
    @Schema(description = "执行人 ID")
    private Long executedBy;

    @TableField("executed_name")
    @Schema(description = "执行人姓名")
    private String executedName;

    @TableField("executed_at")
    @Schema(description = "执行时间")
    private LocalDateTime executedAt;

    @TableField("remark")
    @Schema(description = "备注")
    private String remark;

    @TableField(value = "created_at", fill = FieldFill.INSERT)
    @Schema(description = "创建时间")
    private LocalDateTime createdAt;

    @TableField(value = "updated_at", fill = FieldFill.INSERT_UPDATE)
    @Schema(description = "更新时间")
    private LocalDateTime updatedAt;
}
