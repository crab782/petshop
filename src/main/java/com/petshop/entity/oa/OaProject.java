package com.petshop.entity.oa;

import com.baomidou.mybatisplus.annotation.IdType;
import com.baomidou.mybatisplus.annotation.TableId;
import com.baomidou.mybatisplus.annotation.TableName;
import com.petshop.enums.ProjectStatus;
import com.petshop.enums.ProjectPriority;
import io.swagger.v3.oas.annotations.media.Schema;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;
import java.time.LocalDateTime;

/**
 * 项目管理实体
 */
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
@TableName("oa_project")
@Schema(description = "项目管理")
public class OaProject {

    /**
     * 主键 ID
     */
    @TableId(type = IdType.AUTO)
    @Schema(description = "主键 ID")
    private Integer id;

    /**
     * 项目编号
     */
    @Schema(description = "项目编号")
    private String projectNo;

    /**
     * 项目名称
     */
    @Schema(description = "项目名称")
    private String projectName;

    /**
     * 项目描述
     */
    @Schema(description = "项目描述")
    private String description;

    /**
     * 项目类型
     */
    @Schema(description = "项目类型")
    private String projectType;

    /**
     * 项目负责人 ID
     */
    @Schema(description = "项目负责人 ID")
    private Integer managerId;

    /**
     * 项目负责人姓名
     */
    @Schema(description = "项目负责人姓名")
    private String managerName;

    /**
     * 项目成员 ID 列表（逗号分隔）
     */
    @Schema(description = "项目成员 ID 列表")
    private String memberIds;

    /**
     * 项目成员姓名列表（逗号分隔）
     */
    @Schema(description = "项目成员姓名列表")
    private String memberNames;

    /**
     * 优先级
     */
    @Schema(description = "优先级")
    private ProjectPriority priority;

    /**
     * 项目状态
     */
    @Schema(description = "项目状态")
    private ProjectStatus status;

    /**
     * 计划开始日期
     */
    @Schema(description = "计划开始日期")
    private LocalDateTime plannedStartDate;

    /**
     * 计划结束日期
     */
    @Schema(description = "计划结束日期")
    private LocalDateTime plannedEndDate;

    /**
     * 实际开始日期
     */
    @Schema(description = "实际开始日期")
    private LocalDateTime actualStartDate;

    /**
     * 实际结束日期
     */
    @Schema(description = "实际结束日期")
    private LocalDateTime actualEndDate;

    /**
     * 项目预算
     */
    @Schema(description = "项目预算")
    private BigDecimal budget;

    /**
     * 实际成本
     */
    @Schema(description = "实际成本")
    private BigDecimal actualCost;

    /**
     * 项目进度（百分比）
     */
    @Schema(description = "项目进度")
    private Integer progress;

    /**
     * 项目目标
     */
    @Schema(description = "项目目标")
    private String objectives;

    /**
     * 项目范围
     */
    @Schema(description = "项目范围")
    private String scope;

    /**
     * 项目交付物
     */
    @Schema(description = "项目交付物")
    private String deliverables;

    /**
     * 项目风险
     */
    @Schema(description = "项目风险")
    private String risks;

    /**
     * 项目里程碑
     */
    @Schema(description = "项目里程碑")
    private String milestones;

    /**
     * 客户名称
     */
    @Schema(description = "客户名称")
    private String customerName;

    /**
     * 客户联系人
     */
    @Schema(description = "客户联系人")
    private String customerContact;

    /**
     * 客户联系方式
     */
    @Schema(description = "客户联系方式")
    private String customerPhone;

    /**
     * 项目文档 URL
     */
    @Schema(description = "项目文档 URL")
    private String documentUrls;

    /**
     * 完成百分比
     */
    @Schema(description = "完成百分比")
    private Integer completionPercentage;

    /**
     * 质量评分（1-5 分）
     */
    @Schema(description = "质量评分")
    private Integer qualityScore;

    /**
     * 客户满意度（1-5 分）
     */
    @Schema(description = "客户满意度")
    private Integer customerSatisfaction;

    /**
     * 项目总结
     */
    @Schema(description = "项目总结")
    private String summary;

    /**
     * 经验教训
     */
    @Schema(description = "经验教训")
    private String lessonsLearned;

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
