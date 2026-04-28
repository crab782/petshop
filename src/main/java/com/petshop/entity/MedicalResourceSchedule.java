package com.petshop.entity;

import com.baomidou.mybatisplus.annotation.*;
import com.fasterxml.jackson.annotation.JsonFormat;
import lombok.Data;
import lombok.EqualsAndHashCode;
import lombok.experimental.Accessors;

import java.io.Serializable;
import java.math.BigDecimal;
import java.time.LocalDateTime;

@Data
@EqualsAndHashCode(callSuper = false)
@Accessors(chain = true)
@TableName("medical_resource_schedule")
public class MedicalResourceSchedule implements Serializable {

    private static final long serialVersionUID = 1L;

    @TableId(value = "id", type = IdType.AUTO)
    private Long id;

    @TableField("merchant_id")
    private Long merchantId;

    @TableField("resource_type")
    private String resourceType;

    @TableField("resource_name")
    private String resourceName;

    @TableField("resource_code")
    private String resourceCode;

    @TableField("total_capacity")
    private Integer totalCapacity;

    @TableField("used_capacity")
    private Integer usedCapacity;

    @TableField("available_capacity")
    private Integer availableCapacity;

    @TableField("predicted_demand")
    private Integer predictedDemand;

    @TableField("peak_hours")
    private String peakHours;

    @TableField("avg_service_time")
    private Integer avgServiceTime;

    @TableField("utilization_rate")
    private BigDecimal utilizationRate;

    @TableField("predicted_utilization")
    private BigDecimal predictedUtilization;

    @TableField("scheduling_recommendation")
    private String schedulingRecommendation;

    @TableField("optimization_suggestions")
    private String optimizationSuggestions;

    @TableField("schedule_date")
    @JsonFormat(pattern = "yyyy-MM-dd")
    private LocalDateTime scheduleDate;

    @TableField("time_slot")
    private String timeSlot;

    @TableField("staff_required")
    private Integer staffRequired;

    @TableField("staff_assigned")
    private Integer staffAssigned;

    @TableField("equipment_required")
    private String equipmentRequired;

    @TableField("special_requirements")
    private String specialRequirements;

    @TableField("schedule_status")
    private Integer scheduleStatus;

    @TableField("prediction_model")
    private String predictionModel;

    @TableField("confidence_score")
    private BigDecimal confidenceScore;

    @TableField("remark")
    private String remark;

    @TableField(value = "created_at", fill = FieldFill.INSERT)
    @JsonFormat(pattern = "yyyy-MM-dd HH:mm:ss")
    private LocalDateTime createdAt;

    @TableField(value = "updated_at", fill = FieldFill.INSERT_UPDATE)
    @JsonFormat(pattern = "yyyy-MM-dd HH:mm:ss")
    private LocalDateTime updatedAt;
}
