package com.petshop.entity.oa;

import com.baomidou.mybatisplus.annotation.IdType;
import com.baomidou.mybatisplus.annotation.TableId;
import com.baomidou.mybatisplus.annotation.TableName;
import com.petshop.enums.TrainingType;
import com.petshop.enums.TrainingStatus;
import io.swagger.v3.oas.annotations.media.Schema;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;
import java.time.LocalDateTime;

/**
 * 培训管理实体
 */
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
@TableName("oa_training")
@Schema(description = "培训管理")
public class OaTraining {

    /**
     * 主键 ID
     */
    @TableId(type = IdType.AUTO)
    @Schema(description = "主键 ID")
    private Integer id;

    /**
     * 培训编号
     */
    @Schema(description = "培训编号")
    private String trainingNo;

    /**
     * 培训主题
     */
    @Schema(description = "培训主题")
    private String title;

    /**
     * 培训内容
     */
    @Schema(description = "培训内容")
    private String content;

    /**
     * 培训类型
     */
    @Schema(description = "培训类型")
    private TrainingType trainingType;

    /**
     * 培训讲师
     */
    @Schema(description = "培训讲师")
    private String trainer;

    /**
     * 讲师简介
     */
    @Schema(description = "讲师简介")
    private String trainerIntroduction;

    /**
     * 讲师联系方式
     */
    @Schema(description = "讲师联系方式")
    private String trainerContact;

    /**
     * 培训形式（0-线下，1-线上，2-混合）
     */
    @Schema(description = "培训形式")
    private Integer trainingMode;

    /**
     * 培训地点
     */
    @Schema(description = "培训地点")
    private String location;

    /**
     * 线上培训链接
     */
    @Schema(description = "线上培训链接")
    private String onlineUrl;

    /**
     * 开始时间
     */
    @Schema(description = "开始时间")
    private LocalDateTime startTime;

    /**
     * 结束时间
     */
    @Schema(description = "结束时间")
    private LocalDateTime endTime;

    /**
     * 培训时长（小时）
     */
    @Schema(description = "培训时长")
    private BigDecimal duration;

    /**
     * 培训对象
     */
    @Schema(description = "培训对象")
    private String targetAudience;

    /**
     * 计划人数
     */
    @Schema(description = "计划人数")
    private Integer plannedCapacity;

    /**
     * 实际报名人数
     */
    @Schema(description = "实际报名人数")
    private Integer actualEnrollment;

    /**
     * 实际参加人数
     */
    @Schema(description = "实际参加人数")
    private Integer actualAttendance;

    /**
     * 培训状态
     */
    @Schema(description = "培训状态")
    private TrainingStatus status;

    /**
     * 培训预算
     */
    @Schema(description = "培训预算")
    private BigDecimal budget;

    /**
     * 实际费用
     */
    @Schema(description = "实际费用")
    private BigDecimal actualExpense;

    /**
     * 培训资料 URL
     */
    @Schema(description = "培训资料 URL")
    private String materialUrls;

    /**
     * 培训视频 URL
     */
    @Schema(description = "培训视频 URL")
    private String videoUrl;

    /**
     * 考核方式（0-无考核，1-考试，2-作业，3-实操）
     */
    @Schema(description = "考核方式")
    private Integer assessmentMethod;

    /**
     * 考核内容
     */
    @Schema(description = "考核内容")
    private String assessmentContent;

    /**
     * 平均分数
     */
    @Schema(description = "平均分数")
    private BigDecimal averageScore;

    /**
     * 通过率
     */
    @Schema(description = "通过率")
    private BigDecimal passRate;

    /**
     * 满意度评分（1-5 分）
     */
    @Schema(description = "满意度评分")
    private BigDecimal satisfactionScore;

    /**
     * 培训总结
     */
    @Schema(description = "培训总结")
    private String summary;

    /**
     * 改进建议
     */
    @Schema(description = "改进建议")
    private String improvementSuggestions;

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
