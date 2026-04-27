package com.petshop.entity.analytics;

import com.baomidou.mybatisplus.annotation.FieldFill;
import com.baomidou.mybatisplus.annotation.IdType;
import com.baomidou.mybatisplus.annotation.TableField;
import com.baomidou.mybatisplus.annotation.TableId;
import com.baomidou.mybatisplus.annotation.TableName;
import lombok.Data;
import lombok.EqualsAndHashCode;
import lombok.experimental.Accessors;

import java.io.Serializable;
import java.time.LocalDateTime;

@Data
@EqualsAndHashCode(callSuper = false)
@Accessors(chain = true)
@TableName("user_segment")
public class UserSegment implements Serializable {

    private static final long serialVersionUID = 1L;

    @TableId(value = "id", type = IdType.AUTO)
    private Integer id;

    @TableField("segment_name")
    private String segmentName;

    @TableField("segment_code")
    private String segmentCode;

    @TableField("segment_type")
    private String segmentType;

    @TableField("description")
    private String description;

    @TableField("user_count")
    private Integer userCount;

    @TableField("status")
    private String status;

    @TableField("is_dynamic")
    private Boolean isDynamic;

    @TableField("refresh_frequency")
    private String refreshFrequency;

    @TableField("last_refresh_time")
    private LocalDateTime lastRefreshTime;

    @TableField("next_refresh_time")
    private LocalDateTime nextRefreshTime;

    @TableField("color_code")
    private String colorCode;

    @TableField("icon")
    private String icon;

    @TableField("sort_order")
    private Integer sortOrder;

    @TableField("created_by")
    private Integer createdBy;

    @TableField(value = "created_at", fill = FieldFill.INSERT)
    private LocalDateTime createdAt;

    @TableField(value = "updated_at", fill = FieldFill.INSERT_UPDATE)
    private LocalDateTime updatedAt;
}
