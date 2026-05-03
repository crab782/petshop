package com.petshop.entity.marketing;

import com.baomidou.mybatisplus.annotation.*;
import com.fasterxml.jackson.annotation.JsonFormat;
import lombok.Data;
import lombok.EqualsAndHashCode;
import lombok.experimental.Accessors;

import java.io.Serializable;
import java.time.LocalDateTime;

@Data
@EqualsAndHashCode(callSuper = false)
@Accessors(chain = true)
@TableName("marketing_live_activity")
public class LiveActivity implements Serializable {

    private static final long serialVersionUID = 1L;

    @TableId(value = "id", type = IdType.AUTO)
    private Long id;

    @TableField("activity_name")
    private String activityName;

    @TableField("activity_code")
    private String activityCode;

    @TableField("merchant_id")
    private Long merchantId;

    @TableField("anchor_id")
    private Long anchorId;

    @TableField("anchor_name")
    private String anchorName;

    @TableField("anchor_avatar")
    private String anchorAvatar;

    @TableField("cover_image")
    private String coverImage;

    @TableField("share_image")
    private String shareImage;

    @TableField("live_type")
    private String liveType;

    @TableField("live_room_id")
    private String liveRoomId;

    @TableField("push_url")
    private String pushUrl;

    @TableField("pull_url")
    private String pullUrl;

    @TableField("hls_url")
    private String hlsUrl;

    @TableField("scheduled_start_time")
    @JsonFormat(pattern = "yyyy-MM-dd HH:mm:ss")
    private LocalDateTime scheduledStartTime;

    @TableField("scheduled_end_time")
    @JsonFormat(pattern = "yyyy-MM-dd HH:mm:ss")
    private LocalDateTime scheduledEndTime;

    @TableField(exist = false)
    @JsonFormat(pattern = "yyyy-MM-dd HH:mm:ss")
    private LocalDateTime startTime;

    @TableField(exist = false)
    @JsonFormat(pattern = "yyyy-MM-dd HH:mm:ss")
    private LocalDateTime endTime;

    @TableField("actual_start_time")
    @JsonFormat(pattern = "yyyy-MM-dd HH:mm:ss")
    private LocalDateTime actualStartTime;

    @TableField("actual_end_time")
    @JsonFormat(pattern = "yyyy-MM-dd HH:mm:ss")
    private LocalDateTime actualEndTime;

    @TableField("status")
    private String status;

    @TableField("audit_status")
    private String auditStatus;

    @TableField("audit_remark")
    private String auditRemark;

    @TableField("view_count")
    private Integer viewCount;

    @TableField(exist = false)
    private Integer viewerCount;

    @TableField(exist = false)
    private Integer maxViewerCount;

    @TableField("like_count")
    private Integer likeCount;

    @TableField("comment_count")
    private Integer commentCount;

    @TableField("share_count")
    private Integer shareCount;

    @TableField("follow_count")
    private Integer followCount;

    @TableField("product_count")
    private Integer productCount;

    @TableField("description")
    private String description;

    @TableField("notice")
    private String notice;

    @TableField("replay_enabled")
    private Boolean replayEnabled;

    @TableField("replay_url")
    private String replayUrl;

    @TableField("sort_order")
    private Integer sortOrder;

    @TableField("recommend_weight")
    private Integer recommendWeight;

    @TableField(value = "created_by", fill = FieldFill.INSERT)
    private Long createdBy;

    @TableField(value = "created_at", fill = FieldFill.INSERT)
    @JsonFormat(pattern = "yyyy-MM-dd HH:mm:ss")
    private LocalDateTime createdAt;

    @TableField(value = "updated_at", fill = FieldFill.INSERT_UPDATE)
    @JsonFormat(pattern = "yyyy-MM-dd HH:mm:ss")
    private LocalDateTime updatedAt;

    @TableField("deleted")
    @TableLogic
    private Boolean deleted;
}
