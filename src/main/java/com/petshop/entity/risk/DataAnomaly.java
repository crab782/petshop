package com.petshop.entity.risk;

import com.baomidou.mybatisplus.annotation.*;
import io.swagger.v3.oas.annotations.media.Schema;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;

/**
 * 数据异常实体
 */
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
@TableName("risk_data_anomaly")
@Schema(description = "数据异常")
public class DataAnomaly {
    @TableId(type = IdType.AUTO)
    @Schema(description = "ID")
    private Long id;

    @Schema(description = "异常类型：access-访问异常，export-导出异常，modify-修改异常，delete-删除异常")
    private String anomalyType;

    @Schema(description = "数据类型：user-用户数据，order-订单数据，product-商品数据，merchant-商家数据")
    private String dataType;

    @Schema(description = "数据 ID")
    private Long dataId;

    @Schema(description = "用户 ID")
    private Long userId;

    @Schema(description = "用户名称")
    private String userName;

    @Schema(description = "异常描述")
    private String anomalyDescription;

    @Schema(description = "异常详情")
    private String anomalyDetail;

    @Schema(description = "风险等级：low-低级，medium-中级，high-高级")
    private String riskLevel;

    @Schema(description = "处理状态：pending-待处理，processing-处理中，resolved-已解决，ignored-已忽略")
    private String handleStatus;

    @Schema(description = "处理人 ID")
    private Long handlerId;

    @Schema(description = "处理时间")
    private LocalDateTime handleTime;

    @Schema(description = "处理说明")
    private String handleDescription;

    @Schema(description = "创建时间")
    @TableField(fill = FieldFill.INSERT)
    private LocalDateTime createTime;

    @Schema(description = "更新时间")
    @TableField(fill = FieldFill.INSERT_UPDATE)
    private LocalDateTime updateTime;
}
