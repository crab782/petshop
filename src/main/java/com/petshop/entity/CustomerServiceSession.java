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

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
@TableName("customer_service_session")
@Schema(description = "客服会话")
public class CustomerServiceSession {

    @TableId(type = IdType.AUTO)
    @Schema(description = "会话ID")
    private Long id;

    @Schema(description = "会话编号")
    private String sessionNo;

    @Schema(description = "用户ID")
    private Long userId;

    @Schema(description = "用户姓名")
    private String userName;

    @Schema(description = "用户头像")
    private String userAvatar;

    @Schema(description = "客服ID")
    private Long agentId;

    @Schema(description = "客服姓名")
    private String agentName;

    @Schema(description = "客服头像")
    private String agentAvatar;

    @Schema(description = "商家ID")
    private Long merchantId;

    @Schema(description = "会话类型：consultation-咨询，complaint-投诉，after_sale-售后，other-其他")
    private String sessionType;

    @Schema(description = "会话状态：waiting-等待中，in_progress-进行中，transferred-已转接，completed-已完成，closed-已关闭")
    private String status;

    @Schema(description = "优先级：low-低，medium-中，high-高，urgent-紧急")
    private String priority;

    @Schema(description = "来源渠道：app-APP，web-网页，wechat-微信，phone-电话")
    private String source;

    @Schema(description = "关联订单ID")
    private Long orderId;

    @Schema(description = "关联工单ID")
    private Long ticketId;

    @Schema(description = "会话标题")
    private String title;

    @Schema(description = "问题描述")
    private String description;

    @Schema(description = "通话录音URL")
    private String recordingUrl;

    @Schema(description = "通话时长(秒)")
    private Integer callDuration;

    @Schema(description = "质检评分(1-5分)")
    private Integer qualityScore;

    @Schema(description = "质检评语")
    private String qualityComment;

    @Schema(description = "质检人ID")
    private Long qualityCheckerId;

    @Schema(description = "质检时间")
    private LocalDateTime qualityCheckTime;

    @Schema(description = "满意度评分(1-5分)")
    private Integer satisfactionScore;

    @Schema(description = "满意度评价")
    private String satisfactionComment;

    @Schema(description = "首次响应时间(秒)")
    private Integer firstResponseTime;

    @Schema(description = "平均响应时间(秒)")
    private Integer avgResponseTime;

    @Schema(description = "消息总数")
    private Integer messageCount;

    @Schema(description = "转接次数")
    private Integer transferCount;

    @Schema(description = "转接原因")
    private String transferReason;

    @Schema(description = "解决状态：resolved-已解决，unresolved-未解决，pending-待跟进")
    private String resolveStatus;

    @Schema(description = "解决方案")
    private String solution;

    @Schema(description = "备注")
    private String remark;

    @Schema(description = "标签，多个用逗号分隔")
    private String tags;

    @Schema(description = "创建时间")
    private LocalDateTime createdAt;

    @Schema(description = "更新时间")
    private LocalDateTime updatedAt;

    @Schema(description = "接通时间")
    private LocalDateTime connectedAt;

    @Schema(description = "结束时间")
    private LocalDateTime endedAt;

    @Schema(description = "最后消息时间")
    private LocalDateTime lastMessageAt;
}
