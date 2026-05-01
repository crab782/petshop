package com.petshop.dto.request;

import io.swagger.v3.oas.annotations.media.Schema;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
@Schema(description = "预警配置请求")
public class WarningConfigRequest {

    @Schema(description = "配置ID")
    private Long id;

    @Schema(description = "预警类型")
    private String warningType;

    @Schema(description = "预警级别")
    private String warningLevel;

    @Schema(description = "阈值")
    private java.math.BigDecimal threshold;

    @Schema(description = "通知方式")
    private String notifyMethod;

    @Schema(description = "通知对象")
    private String notifyTarget;

    @Schema(description = "是否启用")
    private Boolean enabled;

    @Schema(description = "状态")
    private String status;

    @Schema(description = "页码")
    private Integer pageNum;

    @Schema(description = "每页数量")
    private Integer pageSize;
}
