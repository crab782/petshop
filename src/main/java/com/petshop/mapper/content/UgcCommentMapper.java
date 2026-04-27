package com.petshop.mapper.content;

import com.baomidou.mybatisplus.core.mapper.BaseMapper;
import com.petshop.entity.content.UgcComment;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Param;
import org.apache.ibatis.annotations.Select;

import java.util.List;

/**
 * UGC评论 Mapper 接口
 * 用于管理用户评论
 */
@Mapper
public interface UgcCommentMapper extends BaseMapper<UgcComment> {

    /**
     * 根据内容 ID 查询评论列表
     * @param contentId 内容 ID
     * @return 评论列表
     */
    @Select("SELECT * FROM ugc_comment WHERE content_id = #{contentId} AND parent_id = 0 AND status = 'normal' AND audit_status = 'approved' ORDER BY is_top DESC, created_at DESC")
    List<UgcComment> selectByContentId(@Param("contentId") Integer contentId);

    /**
     * 查询子评论（回复）
     * @param parentId 父评论 ID
     * @return 子评论列表
     */
    @Select("SELECT * FROM ugc_comment WHERE parent_id = #{parentId} AND status = 'normal' AND audit_status = 'approved' ORDER BY created_at ASC")
    List<UgcComment> selectReplies(@Param("parentId") Integer parentId);

    /**
     * 根据用户 ID 查询评论列表
     * @param userId 用户 ID
     * @return 评论列表
     */
    @Select("SELECT * FROM ugc_comment WHERE user_id = #{userId} AND status != 'deleted' ORDER BY created_at DESC")
    List<UgcComment> selectByUserId(@Param("userId") Integer userId);

    /**
     * 根据审核状态查询
     * @param auditStatus 审核状态
     * @return 评论列表
     */
    @Select("SELECT * FROM ugc_comment WHERE audit_status = #{auditStatus} ORDER BY created_at DESC")
    List<UgcComment> selectByAuditStatus(@Param("auditStatus") String auditStatus);

    /**
     * 根据评论状态查询
     * @param status 状态
     * @return 评论列表
     */
    @Select("SELECT * FROM ugc_comment WHERE status = #{status} ORDER BY created_at DESC")
    List<UgcComment> selectByStatus(@Param("status") String status);

    /**
     * 增加点赞数
     * @param id 评论 ID
     * @return 影响行数
     */
    @Select("UPDATE ugc_comment SET like_count = like_count + 1 WHERE id = #{id}")
    int incrementLikeCount(@Param("id") Integer id);

    /**
     * 减少点赞数
     * @param id 评论 ID
     * @return 影响行数
     */
    @Select("UPDATE ugc_comment SET like_count = GREATEST(like_count - 1, 0) WHERE id = #{id}")
    int decrementLikeCount(@Param("id") Integer id);

    /**
     * 增加回复数
     * @param id 评论 ID
     * @return 影响行数
     */
    @Select("UPDATE ugc_comment SET reply_count = reply_count + 1 WHERE id = #{id}")
    int incrementReplyCount(@Param("id") Integer id);

    /**
     * 减少回复数
     * @param id 评论 ID
     * @return 影响行数
     */
    @Select("UPDATE ugc_comment SET reply_count = GREATEST(reply_count - 1, 0) WHERE id = #{id}")
    int decrementReplyCount(@Param("id") Integer id);
}
