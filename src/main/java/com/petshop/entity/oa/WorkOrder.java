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

/**
 * 工单实体类
 */
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
@TableName("work_order")
@Schema(description = "工单")
public class WorkOrder {

    /**
     * 主键 ID
     */
    @TableId(type = IdType.AUTO)
    @Schema(description = "主键 ID")
    private Integer id;

    /**
     * 工单编号
     */
    @Schema(description = "工单编号")
    private String orderNo;

    /**
     * 工单类型 ID
     */
    @Schema(description = "工单类型 ID")
    private Integer typeId;

    /**
     * 工单类型名称
     */
    @Schema(description = "工单类型名称")
    private String typeName;

    /**
     * 工单标题
     */
    @Schema(description = "工单标题")
    private String title;

    /**
     * 工单描述
     */
    @Schema(description = "工单描述")
    private String description;

    /**
     * 优先级（1-低，2-中，3-高，4-紧急）
     */
    @Schema(description = "优先级")
    private Integer priority;

    /**
     * 工单状态（pending-待处理，processing-处理中，resolved-已解决，closed-已关闭）
     */
    @Schema(description = "工单状态")
    private String status;

    /**
     * 创建人 ID
     */
    @Schema(description = "创建人 ID")
    private Integer creatorId;

    /**
     * 创建人姓名
     */
    @Schema(description = "创建人姓名")
    private String creatorName;

    /**
     * 处理人 ID
     */
    @Schema(description = "处理人 ID")
    private Integer handlerId;

    /**
     * 处理人姓名
     */
    @Schema(description = "处理人姓名")
    private String handlerName;

    /**
     * 处理部门 ID
     */
    @Schema(description = "处理部门 ID")
    private Integer departmentId;

    /**
     * 处理部门名称
     */
    @Schema(description = "处理部门名称")
    private String departmentName;

    /**
     * 来源渠道（web-网页，app-移动端，phone-电话，other-其他）
     */
    @Schema(description = "来源渠道")
    private String source;

    /**
     * 联系人
     */
    @Schema(description = "联系人")
    private String contactPerson;

    /**
     * 联系电话
     */
    @Schema(description = "联系电话")
    private String contactPhone;

    /**
     * 联系邮箱
     */
    @Schema(description = "联系邮箱")
    private String contactEmail;

    /**
     * 附件 URL（多个用逗号分隔）
     */
    @Schema(description = "附件 URL")
    private String attachmentUrls;

    /**
     * 解决方案
     */
    @Schema(description = "解决方案")
    private String solution;

    /**
     * 期望完成时间
     */
    @Schema(description = "期望完成时间")
    private LocalDateTime expectedTime;

    /**
     * 实际完成时间
     */
    @Schema(description = "实际完成时间")
    private LocalDateTime completedTime;

    /**
     * 评价等级（1-5星）
     */
    @Schema(description = "评价等级")
    private Integer rating;

    /**
     * 评价内容
     */
    @Schema(description = "评价内容")
    private String ratingComment;

    /**
     * 评价时间
     */
    @Schema(description = "评价时间")
    private LocalDateTime ratingTime;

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
