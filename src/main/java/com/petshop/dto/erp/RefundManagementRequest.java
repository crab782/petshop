package com.petshop.dto.erp;

import lombok.Data;
import lombok.NoArgsConstructor;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.experimental.Accessors;

import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

/**
 * 退款管理请求 DTO
 */
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
@Accessors(chain = true)
public class RefundManagementRequest {
    
    /**
     * 退款记录 ID
     */
    private Integer id;
    
    /**
     * 订单 ID
     */
    @NotNull(message = "订单 ID 不能为空")
    private Integer orderId;
    
    /**
     * 订单类型：1-商品订单，2-服务订单
     */
    @NotNull(message = "订单类型不能为空")
    private Integer orderType;
    
    /**
     * 退款类型：1-仅退款，2-退货退款，3-换货
     */
    @NotNull(message = "退款类型不能为空")
    private Integer refundType;
    
    /**
     * 退款原因：1-质量问题，2-描述不符，3-发错货，4-七天无理由，5-其他
     */
    @NotNull(message = "退款原因不能为空")
    private Integer refundReason;
    
    /**
     * 退款金额
     */
    @NotNull(message = "退款金额不能为空")
    private Double refundAmount;
    
    /**
     * 退款说明
     */
    @Size(max = 500, message = "退款说明长度不能超过 500 字符")
    private String refundDescription;
    
    /**
     * 退款凭证（图片 URL，多个用逗号分隔）
     */
    @Size(max = 2000, message = "退款凭证长度不能超过 2000 字符")
    private String refundEvidence;
    
    /**
     * 退款状态：0-待审核，1-审核通过，2-审核拒绝，3-退款中，4-退款成功，5-退款关闭
     */
    private Integer refundStatus;
    
    /**
     * 审核意见
     */
    @Size(max = 500, message = "审核意见长度不能超过 500 字符")
    private String auditOpinion;
    
    /**
     * 审核人 ID
     */
    private Integer auditorId;
    
    /**
     * 操作人 ID
     */
    private Integer operatorId;
}
