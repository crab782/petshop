package com.petshop.entity.oa;

import com.baomidou.mybatisplus.annotation.IdType;
import com.baomidou.mybatisplus.annotation.TableId;
import com.baomidou.mybatisplus.annotation.TableName;
import io.swagger.v3.oas.annotations.media.Schema;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
@TableName("work_order_log")
@Schema(description = "工单处理记录")
public class WorkOrderLog {

    @TableId(type = IdType.AUTO)
    @Schema(description = "主键 ID")
    private Integer id;

    @Schema(description = "工单 ID")
    private Integer workOrderId;

    @Schema(description = "工单编号")
    private String orderNo;

    @Schema(description = "操作类型")
    private String action;

    @Schema(description = "操作描述")
    private String actionDesc;

    @Schema(description = "操作前状态")
    private String beforeStatus;

    @Schema(description = "操作后状态")
    private String afterStatus;

    @Schema(description = "操作前处理人 ID")
    private Integer beforeHandlerId;

    @Schema(description = "操作前处理人姓名")
    private String beforeHandlerName;

    @Schema(description = "操作后处理人 ID")
    private Integer afterHandlerId;

    @Schema(description = "操作后处理人姓名")
    private String afterHandlerName;

    @Schema(description = "操作人 ID")
    private Integer operatorId;

    @Schema(description = "操作人姓名")
    private String operatorName;

    @Schema(description = "备注")
    private String remark;

    @Schema(description = "附件 URL")
    private String attachmentUrls;

    @Schema(description = "创建时间")
    private LocalDateTime createdAt;
}
