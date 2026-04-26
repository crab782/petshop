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

/**
 * 会议室实体
 */
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
@TableName("oa_meeting_room")
@Schema(description = "会议室")
public class OaMeetingRoom {

    /**
     * 主键 ID
     */
    @TableId(type = IdType.AUTO)
    @Schema(description = "主键 ID")
    private Integer id;

    /**
     * 会议室名称
     */
    @Schema(description = "会议室名称")
    private String name;

    /**
     * 会议室位置
     */
    @Schema(description = "会议室位置")
    private String location;

    /**
     * 容纳人数
     */
    @Schema(description = "容纳人数")
    private Integer capacity;

    /**
     * 设备配置（逗号分隔，如：投影仪、音响、视频会议设备等）
     */
    @Schema(description = "设备配置")
    private String facilities;

    /**
     * 会议室描述
     */
    @Schema(description = "会议室描述")
    private String description;

    /**
     * 排序顺序
     */
    @Schema(description = "排序顺序")
    private Integer sortOrder;

    /**
     * 状态（0-禁用，1-启用）
     */
    @Schema(description = "状态")
    private Integer status;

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
