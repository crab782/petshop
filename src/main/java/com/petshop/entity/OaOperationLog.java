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
 * OA 操作日志实体
 */
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
@TableName("oa_operation_log")
@Schema(description = "OA 操作日志")
public class OaOperationLog {

    /**
     * 主键 ID
     */
    @TableId(type = IdType.AUTO)
    @Schema(description = "主键 ID")
    private Long id;

    /**
     * 商家 ID
     */
    @Schema(description = "商家 ID")
    private Integer merchantId;

    /**
     * 操作人 ID
     */
    @Schema(description = "操作人 ID")
    private Integer operatorId;

    /**
     * 操作人姓名
     */
    @Schema(description = "操作人姓名")
    private String operatorName;

    /**
     * 操作类型（CREATE/UPDATE/DELETE/APPROVE/REJECT/ASSIGN/COMPLETE 等）
     */
    @Schema(description = "操作类型")
    private String operationType;

    /**
     * 操作对象类型（APPROVAL/DOCUMENT/MEETING/TASK/MATERIAL 等）
     */
    @Schema(description = "操作对象类型")
    private String objectType;

    /**
     * 操作对象 ID
     */
    @Schema(description = "操作对象 ID")
    private Integer objectId;

    /**
     * 操作详情（JSON 格式，记录变更内容）
     */
    @Schema(description = "操作详情")
    private String detail;

    /**
     * 操作前数据（JSON 格式）
     */
    @Schema(description = "操作前数据")
    private String beforeData;

    /**
     * 操作后数据（JSON 格式）
     */
    @Schema(description = "操作后数据")
    private String afterData;

    /**
     * IP 地址
     */
    @Schema(description = "IP 地址")
    private String ipAddress;

    /**
     * User-Agent
     */
    @Schema(description = "User-Agent")
    private String userAgent;

    /**
     * 操作时间
     */
    @Schema(description = "操作时间")
    private LocalDateTime operationTime;

    /**
     * 备注
     */
    @Schema(description = "备注")
    private String remark;
}
