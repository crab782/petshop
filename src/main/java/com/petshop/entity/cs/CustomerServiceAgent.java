package com.petshop.entity.cs;

import com.baomidou.mybatisplus.annotation.*;
import lombok.Data;
import lombok.EqualsAndHashCode;
import lombok.experimental.Accessors;

import java.io.Serializable;
import java.time.LocalDateTime;

@Data
@EqualsAndHashCode(callSuper = false)
@Accessors(chain = true)
@TableName("customer_service_agent")
public class CustomerServiceAgent implements Serializable {

    private static final long serialVersionUID = 1L;

    @TableId(value = "id", type = IdType.AUTO)
    private Integer id;

    @TableField("agent_no")
    private String agentNo;

    @TableField("user_id")
    private Integer userId;

    @TableField("merchant_id")
    private Integer merchantId;

    @TableField("agent_name")
    private String agentName;

    @TableField("avatar")
    private String avatar;

    @TableField("agent_type")
    private String agentType;

    @TableField("status")
    private String status;

    @TableField("skill_groups")
    private String skillGroups;

    @TableField("max_concurrent")
    private Integer maxConcurrent;

    @TableField("current_concurrent")
    private Integer currentConcurrent;

    @TableField("total_sessions")
    private Integer totalSessions;

    @TableField("total_messages")
    private Integer totalMessages;

    @TableField("avg_response_time")
    private Integer avgResponseTime;

    @TableField("avg_satisfaction")
    private Double avgSatisfaction;

    @TableField("total_satisfaction_count")
    private Integer totalSatisfactionCount;

    @TableField("total_rating_sum")
    private Integer totalRatingSum;

    @TableField("online_time_today")
    private Integer onlineTimeToday;

    @TableField("service_time_today")
    private Integer serviceTimeToday;

    @TableField("last_online_time")
    private LocalDateTime lastOnlineTime;

    @TableField("last_service_time")
    private LocalDateTime lastServiceTime;

    @TableField("work_start_time")
    private LocalDateTime workStartTime;

    @TableField("work_end_time")
    private LocalDateTime workEndTime;

    @TableField("work_days")
    private String workDays;

    @TableField("auto_reply_enabled")
    private Boolean autoReplyEnabled;

    @TableField("auto_reply_message")
    private String autoReplyMessage;

    @TableField("welcome_message")
    private String welcomeMessage;

    @TableField("extra_data")
    private String extraData;

    @TableField(value = "created_at", fill = FieldFill.INSERT)
    private LocalDateTime createdAt;

    @TableField(value = "updated_at", fill = FieldFill.INSERT_UPDATE)
    private LocalDateTime updatedAt;
}
