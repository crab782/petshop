package com.petshop.mapper.content;

import com.baomidou.mybatisplus.core.mapper.BaseMapper;
import com.petshop.entity.content.UgcContent;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Param;
import org.apache.ibatis.annotations.Select;

import java.util.List;

/**
 * UGC内容 Mapper 接口
 * 用于管理用户生成的内容
 */
@Mapper
public interface UgcContentMapper extends BaseMapper<UgcContent> {

    /**
     * 根据用户 ID 查询内容列表
     * @param userId 用户 ID
     * @return 内容列表
     */
    @Select("SELECT * FROM ugc_content WHERE user_id = #{userId} AND status != 'deleted' ORDER BY created_at DESC")
    List<UgcContent> selectByUserId(@Param("userId") Integer userId);

    /**
     * 根据内容类型查询
     * @param contentType 内容类型
     * @return 内容列表
     */
    @Select("SELECT * FROM ugc_content WHERE content_type = #{contentType} AND status = 'published' AND audit_status = 'approved' ORDER BY is_top DESC, published_at DESC")
    List<UgcContent> selectByContentType(@Param("contentType") String contentType);

    /**
     * 查询推荐内容
     * @param limit 限制数量
     * @return 内容列表
     */
    @Select("SELECT * FROM ugc_content WHERE is_recommend = true AND status = 'published' AND audit_status = 'approved' ORDER BY is_top DESC, published_at DESC LIMIT #{limit}")
    List<UgcContent> selectRecommendContents(@Param("limit") Integer limit);

    /**
     * 查询热门内容（按浏览量排序）
     * @param limit 限制数量
     * @return 内容列表
     */
    @Select("SELECT * FROM ugc_content WHERE status = 'published' AND audit_status = 'approved' ORDER BY view_count DESC, published_at DESC LIMIT #{limit}")
    List<UgcContent> selectHotContents(@Param("limit") Integer limit);

    /**
     * 根据审核状态查询
     * @param auditStatus 审核状态
     * @return 内容列表
     */
    @Select("SELECT * FROM ugc_content WHERE audit_status = #{auditStatus} ORDER BY created_at DESC")
    List<UgcContent> selectByAuditStatus(@Param("auditStatus") String auditStatus);

    /**
     * 根据内容状态查询
     * @param status 状态
     * @return 内容列表
     */
    @Select("SELECT * FROM ugc_content WHERE status = #{status} ORDER BY created_at DESC")
    List<UgcContent> selectByStatus(@Param("status") String status);

    /**
     * 增加浏览量
     * @param id 内容 ID
     * @return 影响行数
     */
    @Select("UPDATE ugc_content SET view_count = view_count + 1 WHERE id = #{id}")
    int incrementViewCount(@Param("id") Integer id);

    /**
     * 增加点赞数
     * @param id 内容 ID
     * @return 影响行数
     */
    @Select("UPDATE ugc_content SET like_count = like_count + 1 WHERE id = #{id}")
    int incrementLikeCount(@Param("id") Integer id);

    /**
     * 减少点赞数
     * @param id 内容 ID
     * @return 影响行数
     */
    @Select("UPDATE ugc_content SET like_count = GREATEST(like_count - 1, 0) WHERE id = #{id}")
    int decrementLikeCount(@Param("id") Integer id);

    /**
     * 增加评论数
     * @param id 内容 ID
     * @return 影响行数
     */
    @Select("UPDATE ugc_content SET comment_count = comment_count + 1 WHERE id = #{id}")
    int incrementCommentCount(@Param("id") Integer id);

    /**
     * 减少评论数
     * @param id 内容 ID
     * @return 影响行数
     */
    @Select("UPDATE ugc_content SET comment_count = GREATEST(comment_count - 1, 0) WHERE id = #{id}")
    int decrementCommentCount(@Param("id") Integer id);

    /**
     * 增加收藏数
     * @param id 内容 ID
     * @return 影响行数
     */
    @Select("UPDATE ugc_content SET collect_count = collect_count + 1 WHERE id = #{id}")
    int incrementCollectCount(@Param("id") Integer id);

    /**
     * 减少收藏数
     * @param id 内容 ID
     * @return 影响行数
     */
    @Select("UPDATE ugc_content SET collect_count = GREATEST(collect_count - 1, 0) WHERE id = #{id}")
    int decrementCollectCount(@Param("id") Integer id);

    /**
     * 增加分享数
     * @param id 内容 ID
     * @return 影响行数
     */
    @Select("UPDATE ugc_content SET share_count = share_count + 1 WHERE id = #{id}")
    int incrementShareCount(@Param("id") Integer id);

    /**
     * 增加转发数
     * @param id 内容 ID
     * @return 影响行数
     */
    @Select("UPDATE ugc_content SET forward_count = forward_count + 1 WHERE id = #{id}")
    int incrementForwardCount(@Param("id") Integer id);
}
