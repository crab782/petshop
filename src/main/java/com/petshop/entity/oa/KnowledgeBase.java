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
 * 知识库实体类
 */
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
@TableName("knowledge_base")
@Schema(description = "知识库")
public class KnowledgeBase {

    /**
     * 主键 ID
     */
    @TableId(type = IdType.AUTO)
    @Schema(description = "主键 ID")
    private Integer id;

    /**
     * 知识标题
     */
    @Schema(description = "知识标题")
    private String title;

    /**
     * 知识内容（富文本）
     */
    @Schema(description = "知识内容")
    private String content;

    /**
     * 分类 ID
     */
    @Schema(description = "分类 ID")
    private Integer categoryId;

    /**
     * 分类名称
     */
    @Schema(description = "分类名称")
    private String categoryName;

    /**
     * 标签 ID 列表（逗号分隔）
     */
    @Schema(description = "标签 ID 列表")
    private String tagIds;

    /**
     * 标签名称列表（逗号分隔）
     */
    @Schema(description = "标签名称列表")
    private String tagNames;

    /**
     * 关键字（逗号分隔）
     */
    @Schema(description = "关键字")
    private String keywords;

    /**
     * 摘要
     */
    @Schema(description = "摘要")
    private String summary;

    /**
     * 附件 URL（多个用逗号分隔）
     */
    @Schema(description = "附件 URL")
    private String attachmentUrls;

    /**
     * 封面图片 URL
     */
    @Schema(description = "封面图片 URL")
    private String coverImageUrl;

    /**
     * 作者 ID
     */
    @Schema(description = "作者 ID")
    private Integer authorId;

    /**
     * 作者姓名
     */
    @Schema(description = "作者姓名")
    private String authorName;

    /**
     * 来源（original-原创，reprint-转载）
     */
    @Schema(description = "来源")
    private String source;

    /**
     * 来源链接（转载时）
     */
    @Schema(description = "来源链接")
    private String sourceUrl;

    /**
     * 阅读次数
     */
    @Schema(description = "阅读次数")
    private Integer viewCount;

    /**
     * 点赞次数
     */
    @Schema(description = "点赞次数")
    private Integer likeCount;

    /**
     * 收藏次数
     */
    @Schema(description = "收藏次数")
    private Integer favoriteCount;

    /**
     * 评论次数
     */
    @Schema(description = "评论次数")
    private Integer commentCount;

    /**
     * 是否置顶
     */
    @Schema(description = "是否置顶")
    private Boolean isTop;

    /**
     * 是否推荐
     */
    @Schema(description = "是否推荐")
    private Boolean isRecommend;

    /**
     * 状态（draft-草稿，published-已发布，archived-已归档）
     */
    @Schema(description = "状态")
    private String status;

    /**
     * 发布时间
     */
    @Schema(description = "发布时间")
    private LocalDateTime publishedAt;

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
