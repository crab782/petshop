package com.petshop.entity.crm;

import com.baomidou.mybatisplus.annotation.*;
import lombok.Data;
import lombok.EqualsAndHashCode;
import lombok.experimental.Accessors;

import java.io.Serializable;
import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;

@Data
@EqualsAndHashCode(callSuper = false)
@Accessors(chain = true)
@TableName("crm_member_statistics")
public class CrmMemberStatistics implements Serializable {

    private static final long serialVersionUID = 1L;

    @TableId(value = "id", type = IdType.AUTO)
    private Integer id;

    @TableField("stat_date")
    private LocalDate statDate;

    @TableField("total_members")
    private Integer totalMembers;

    @TableField("active_members")
    private Integer activeMembers;

    @TableField("new_members")
    private Integer newMembers;

    @TableField("expired_members")
    private Integer expiredMembers;

    @TableField("renewal_members")
    private Integer renewalMembers;

    @TableField("total_consumption")
    private BigDecimal totalConsumption;

    @TableField("avg_consumption")
    private BigDecimal avgConsumption;

    @TableField("level_1_count")
    private Integer level1Count;

    @TableField("level_2_count")
    private Integer level2Count;

    @TableField("level_3_count")
    private Integer level3Count;

    @TableField("level_4_count")
    private Integer level4Count;

    @TableField("level_5_count")
    private Integer level5Count;

    @TableField("total_points_issued")
    private Integer totalPointsIssued;

    @TableField("total_points_used")
    private Integer totalPointsUsed;

    @TableField("member_rate")
    private BigDecimal memberRate;

    @TableField("renewal_rate")
    private BigDecimal renewalRate;

    @TableField(value = "created_at", fill = FieldFill.INSERT)
    private LocalDateTime createdAt;

    @TableField(value = "updated_at", fill = FieldFill.INSERT_UPDATE)
    private LocalDateTime updatedAt;
}
