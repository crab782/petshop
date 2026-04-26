package com.petshop.entity.erp.sales;

import com.baomidou.mybatisplus.annotation.*;
import io.swagger.v3.oas.annotations.media.Schema;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;
import java.time.LocalDateTime;

/**
 * 销售退货实体
 */
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
@TableName("sales_return")
@Schema(description = "销售退货")
public class SalesReturn {
    @TableId(type = IdType.AUTO)
    @Schema(description = "退货 ID")
    private Long id;

    @Schema(description = "退货单号")
    private String returnNo;

    @Schema(description = "原订单 ID")
    private Long orderId;

    @Schema(description = "订单号")
    private String orderNo;

    @Schema(description = "客户 ID")
    private Long customerId;

    @Schema(description = "客户名称")
    private String customerName;

    @Schema(description = "退货原因：quality-质量问题，wrong-发错货，damaged-破损，other-其他")
    private String returnReason;

    @Schema(description = "退货说明")
    private String returnDescription;

    @Schema(description = "退货图片")
    private String returnImages;

    @Schema(description = "退货商品总数")
    private Integer totalQuantity;

    @Schema(description = "退货总金额")
    private BigDecimal totalAmount;

    @Schema(description = "退货状态：pending-待审核，approved-已审核，rejected-已拒绝，completed-已完成")
    private String returnStatus;

    @Schema(description = "审核人 ID")
    private Long auditorId;

    @Schema(description = "审核时间")
    private LocalDateTime auditTime;

    @Schema(description = "审核意见")
    private String auditOpinion;

    @Schema(description = "商家 ID")
    private Long merchantId;

    @Schema(description = "创建人 ID")
    private Long createdBy;

    @Schema(description = "创建时间")
    @TableField(fill = FieldFill.INSERT)
    private LocalDateTime createdAt;

    @Schema(description = "更新人 ID")
    private Long updatedBy;

    @Schema(description = "更新时间")
    @TableField(fill = FieldFill.INSERT_UPDATE)
    private LocalDateTime updatedAt;
}
