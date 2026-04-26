package com.petshop.entity.oa;

import com.baomidou.mybatisplus.annotation.IdType;
import com.baomidou.mybatisplus.annotation.TableId;
import com.baomidou.mybatisplus.annotation.TableName;
import com.petshop.enums.NoticeType;
import com.petshop.enums.NoticeLevel;
import io.swagger.v3.oas.annotations.media.Schema;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;

/**
 * 通知公告实体
 */
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
@TableName("oa_notice")
@Schema(description = "通知公告")
public class OaNotice {

    /**
     * 主键 ID
     */
    @TableId(type = IdType.AUTO)
    @Schema(description = "主键 ID")
    private Integer id;

    /**
     * 公告编号
     */
    @Schema(description = "公告编号")
    private String noticeNo;

    /**
     * 公告标题
     */
    @Schema(description = "公告标题")
    private String title;

    /**
     * 公告内容
     */
    @Schema(description = "公告内容")
    private String content;

    /**
     * 公告类型
     */
    @Schema(description = "公告类型")
    private NoticeType noticeType;

    /**
     * 公告级别
     */
    @Schema(description = "公告级别")
    private NoticeLevel noticeLevel;

    /**
     * 发布人 ID
     */
    @Schema(description = "发布人 ID")
    private Integer publisherId;

    /**
     * 发布人姓名
     */
    @Schema(description = "发布人姓名")
    private String publisherName;

    /**
     * 发布部门
     */
    @Schema(description = "发布部门")
    private String department;

    /**
     * 接收人 ID 列表（逗号分隔，为空表示所有人）
     */
    @Schema(description = "接收人 ID 列表")
    private String receiverIds;

    /**
     * 接收人姓名列表（逗号分隔）
     */
    @Schema(description = "接收人姓名列表")
    private String receiverNames;

    /**
     * 接收部门 ID 列表（逗号分隔，为空表示所有部门）
     */
    @Schema(description = "接收部门 ID 列表")
    private String receiverDepartmentIds;

    /**
     * 接收部门名称列表（逗号分隔）
     */
    @Schema(description = "接收部门名称列表")
    private String receiverDepartmentNames;

    /**
     * 是否全员通知（0-否，1-是）
     */
    @Schema(description = "是否全员通知")
    private Integer isAllStaff;

    /**
     * 是否需要回执（0-否，1-是）
     */
    @Schema(description = "是否需要回执")
    private Integer needReceipt;

    /**
     * 发布时间
     */
    @Schema(description = "发布时间")
    private LocalDateTime publishTime;

    /**
     * 截止时间
     */
    @Schema(description = "截止时间")
    private LocalDateTime deadline;

    /**
     * 置顶（0-否，1-是）
     */
    @Schema(description = "置顶")
    private Integer isTop;

    /**
     * 状态（0-草稿，1-已发布，2-已撤回）
     */
    @Schema(description = "状态")
    private Integer status;

    /**
     * 阅读人数
     */
    @Schema(description = "阅读人数")
    private Integer readCount;

    /**
     * 未读人数
     */
    @Schema(description = "未读人数")
    private Integer unreadCount;

    /**
     * 已确认人数
     */
    @Schema(description = "已确认人数")
    private Integer confirmedCount;

    /**
     * 附件 URL
     */
    @Schema(description = "附件 URL")
    private String attachmentUrls;

    /**
     * 备注
     */
    @Schema(description = "备注")
    private String remark;

    /**
     * 创建时间
     */
    @Schema(description = "创建时间")
    private LocalDateTime createdAt;

    /**
     * 更新时间
     */
    @Schema(description = "更新时间")
    private LocalDateTime updatedAt;
}
