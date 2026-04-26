package com.petshop.entity.oa;

import com.baomidou.mybatisplus.annotation.IdType;
import com.baomidou.mybatisplus.annotation.TableId;
import com.baomidou.mybatisplus.annotation.TableName;
import com.petshop.enums.ReportType;
import io.swagger.v3.oas.annotations.media.Schema;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;

/**
 * 工作报告实体
 */
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
@TableName("oa_work_report")
@Schema(description = "工作报告")
public class OaWorkReport {

    /**
     * 主键 ID
     */
    @TableId(type = IdType.AUTO)
    @Schema(description = "主键 ID")
    private Integer id;

    /**
     * 报告编号
     */
    @Schema(description = "报告编号")
    private String reportNo;

    /**
     * 报告人 ID（商家用户 ID）
     */
    @Schema(description = "报告人 ID")
    private Integer userId;

    /**
     * 报告人姓名
     */
    @Schema(description = "报告人姓名")
    private String userName;

    /**
     * 报告人部门
     */
    @Schema(description = "报告人部门")
    private String department;

    /**
     * 报告人职位
     */
    @Schema(description = "报告人职位")
    private String position;

    /**
     * 报告类型（0-日报，1-周报，2-月报，3-季报，4-年报）
     */
    @Schema(description = "报告类型")
    private ReportType reportType;

    /**
     * 报告标题
     */
    @Schema(description = "报告标题")
    private String title;

    /**
     * 报告内容
     */
    @Schema(description = "报告内容")
    private String content;

    /**
     * 工作内容
     */
    @Schema(description = "工作内容")
    private String workContent;

    /**
     * 完成情况
     */
    @Schema(description = "完成情况")
    private String completionStatus;

    /**
     * 存在问题
     */
    @Schema(description = "存在问题")
    private String problems;

    /**
     * 解决方案
     */
    @Schema(description = "解决方案")
    private String solutions;

    /**
     * 下一步计划
     */
    @Schema(description = "下一步计划")
    private String nextPlan;

    /**
     * 需要支持
     */
    @Schema(description = "需要支持")
    private String supportNeeded;

    /**
     * 报告日期
     */
    @Schema(description = "报告日期")
    private LocalDateTime reportDate;

    /**
     * 开始日期
     */
    @Schema(description = "开始日期")
    private LocalDateTime startDate;

    /**
     * 结束日期
     */
    @Schema(description = "结束日期")
    private LocalDateTime endDate;

    /**
     * 附件 URL
     */
    @Schema(description = "附件 URL")
    private String attachmentUrls;

    /**
     * 提交状态（0-草稿，1-已提交）
     */
    @Schema(description = "提交状态")
    private Integer submitStatus;

    /**
     * 阅读人 ID 列表（逗号分隔）
     */
    @Schema(description = "阅读人 ID 列表")
    private String readerIds;

    /**
     * 阅读人姓名列表（逗号分隔）
     */
    @Schema(description = "阅读人姓名列表")
    private String readerNames;

    /**
     * 已读人 ID 列表（逗号分隔）
     */
    @Schema(description = "已读人 ID 列表")
    private String readUserIds;

    /**
     * 评语
     */
    @Schema(description = "评语")
    private String comment;

    /**
     * 评分（1-5 分）
     */
    @Schema(description = "评分")
    private Integer rating;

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
