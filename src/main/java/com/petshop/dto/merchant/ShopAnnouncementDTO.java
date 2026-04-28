package com.petshop.dto.merchant;

import lombok.Data;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import java.io.Serializable;
import java.time.LocalDateTime;

/**
 * 店铺公告 DTO
 */
@Data
public class ShopAnnouncementDTO implements Serializable {
    private static final long serialVersionUID = 1L;

    /**
     * 公告 ID
     */
    private Integer id;

    /**
     * 店铺 ID
     */
    private Integer shopId;

    /**
     * 公告标题
     */
    @NotBlank(message = "公告标题不能为空")
    @Size(max = 200, message = "公告标题不能超过 200 字符")
    private String title;

    /**
     * 公告内容
     */
    @NotBlank(message = "公告内容不能为空")
    private String content;

    /**
     * 公告类型：notice/activity/rule/other
     */
    private String announcementType;

    /**
     * 公告图片 URL
     */
    private String announcementImage;

    /**
     * 是否置顶
     */
    private Boolean isTop;

    /**
     * 是否重要
     */
    private Boolean isImportant;

    /**
     * 发布时间
     */
    private LocalDateTime publishTime;

    /**
     * 发布人 ID
     */
    private Integer publisherId;

    /**
     * 发布人姓名
     */
    private String publisherName;

    /**
     * 公告状态：draft/published/withdrawn
     */
    private String status;

    /**
     * 查看次数
     */
    private Integer viewCount;

    /**
     * 生效时间
     */
    private LocalDateTime effectiveTime;

    /**
     * 失效时间
     */
    private LocalDateTime expiryTime;

    /**
     * 备注
     */
    private String remark;

    /**
     * 创建时间
     */
    private LocalDateTime createdAt;

    /**
     * 更新时间
     */
    private LocalDateTime updatedAt;
}
