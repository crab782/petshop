package com.petshop.entity.risk;

import com.baomidou.mybatisplus.annotation.*;
import io.swagger.v3.oas.annotations.media.Schema;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;

/**
 * 数据访问日志实体
 */
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
@TableName("risk_data_access_log")
@Schema(description = "数据访问日志")
public class DataAccessLog {
    @TableId(type = IdType.AUTO)
    @Schema(description = "ID")
    private Long id;

    @Schema(description = "用户 ID")
    private Long userId;

    @Schema(description = "用户名称")
    private String userName;

    @Schema(description = "访问数据类型：user-用户数据，order-订单数据，product-商品数据，merchant-商家数据")
    private String dataType;

    @Schema(description = "访问数据 ID")
    private Long dataId;

    @Schema(description = "访问类型：query-查询，export-导出，modify-修改，delete-删除")
    private String accessType;

    @Schema(description = "访问 IP 地址")
    private String ipAddress;

    @Schema(description = "访问详情")
    private String accessDetail;

    @Schema(description = "是否合规：true-合规，false-不合规")
    private Boolean isCompliant;

    @Schema(description = "不合规原因")
    private String nonCompliantReason;

    @Schema(description = "风险等级：low-低级，medium-中级，high-高级")
    private String riskLevel;

    @Schema(description = "创建时间")
    @TableField(fill = FieldFill.INSERT)
    private LocalDateTime createTime;
}
