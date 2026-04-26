package com.petshop.dto.erp;

import lombok.Data;
import lombok.NoArgsConstructor;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.experimental.Accessors;

import java.time.LocalDateTime;

/**
 * 退款管理响应 DTO
 */
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
@Accessors(chain = true)
public class RefundManagementResponse {
    
    /**
     * 退款记录 ID
     */
    private Integer id;
    
    /**
     * 订单 ID
     */
    private Integer orderId;
    
    /**
     * 订单号
     */
    private String orderNo;
    
    /**
     * 订单类型：1-商品订单，2-服务订单
     */
    private Integer orderType;
    
    /**
     * 订单类型名称
     */
    private String orderTypeName;
    
    /**
     * 退款类型：1-仅退款，2-退货退款，3-换货
     */
    private Integer refundType;
    
    /**
     * 退款类型名称
     */
    private String refundTypeName;
    
    /**
     * 退款原因：1-质量问题，2-描述不符，3-发错货，4-七天无理由，5-其他
     */
    private Integer refundReason;
    
    /**
     * 退款原因名称
     */
    private String refundReasonName;
    
    /**
     * 退款金额
     */
    private Double refundAmount;
    
    /**
     * 退款说明
     */
    private String refundDescription;
    
    /**
     * 退款凭证（图片 URL，多个用逗号分隔）
     */
    private String refundEvidence;
    
    /**
     * 退款状态：0-待审核，1-审核通过，2-审核拒绝，3-退款中，4-退款成功，5-退款关闭
     */
    private Integer refundStatus;
    
    /**
     * 退款状态名称
     */
    private String refundStatusName;
    
    /**
     * 审核意见
     */
    private String auditOpinion;
    
    /**
     * 审核人 ID
     */
    private Integer auditorId;
    
    /**
     * 审核人姓名
     */
    private String auditorName;
    
    /**
     * 审核时间
     */
    private LocalDateTime auditTime;
    
    /**
     * 操作人 ID
     */
    private Integer operatorId;
    
    /**
     * 操作人姓名
     */
    private String operatorName;
    
    /**
     * 退款时间
     */
    private LocalDateTime refundTime;
    
    /**
     * 创建时间
     */
    private LocalDateTime createTime;
    
    /**
     * 更新时间
     */
    private LocalDateTime updateTime;
}
