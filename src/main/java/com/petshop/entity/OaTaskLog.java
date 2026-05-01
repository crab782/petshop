package com.petshop.entity;

import com.baomidou.mybatisplus.annotation.IdType;
import com.baomidou.mybatisplus.annotation.TableId;
import com.baomidou.mybatisplus.annotation.TableName;
import io.swagger.v3.oas.annotations.media.Schema;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;

/**
 * 任务日志实体
 */
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
@TableName("oa_task_log")
@Schema(description = "任务日志")
public class OaTaskLog {

    /**
     * 主键 ID
     */
    @TableId(type = IdType.AUTO)
    @Schema(description = "主键 ID")
    private Integer id;

    /**
     * 任务 ID
     */
    @Schema(description = "任务 ID")
    private Integer taskId;

    /**
     * 操作人 ID（商家用户 ID）
     */
    @Schema(description = "操作人 ID")
    private Integer operatorId;

    /**
     * 操作人姓名
     */
    @Schema(description = "操作人姓名")
    private String operatorName;

    /**
     * 操作类型（CREATE-创建，UPDATE-更新，ASSIGN-分配，COMPLETE-完成，CANCEL-取消）
     */
    @Schema(description = "操作类型")
    private String action;

    /**
     * 日志类型
     */
    @Schema(description = "日志类型")
    private String logType;

    /**
     * 操作内容
     */
    @Schema(description = "操作内容")
    private String content;

    /**
     * 变更前状态
     */
    @Schema(description = "变更前状态")
    private String previousStatus;

    /**
     * 变更后状态
     */
    @Schema(description = "变更后状态")
    private String newStatus;

    /**
     * 备注
     */
    @Schema(description = "备注")
    private String remark;

    /**
     * IP 地址
     */
    @Schema(description = "IP 地址")
    private String ipAddress;

    /**
     * 创建时间
     */
    @Schema(description = "创建时间")
    private LocalDateTime createdAt;
}
