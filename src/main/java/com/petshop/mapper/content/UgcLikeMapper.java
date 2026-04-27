package com.petshop.mapper.content;

import com.baomidou.mybatisplus.core.mapper.BaseMapper;
import com.petshop.entity.content.UgcLike;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Param;
import org.apache.ibatis.annotations.Select;

import java.util.List;

/**
 * UGC点赞 Mapper 接口
 * 用于管理用户点赞关系
 */
@Mapper
public interface UgcLikeMapper extends BaseMapper<UgcLike> {

    /**
     * 查询用户对目标的点赞记录
     * @param userId 用户 ID
     * @param targetType 目标类型
     * @param targetId 目标 ID
     * @return 点赞记录
     */
    @Select("SELECT * FROM ugc_like WHERE user_id = #{userId} AND target_type = #{targetType} AND target_id = #{targetId}")
    UgcLike selectByUserAndTarget(@Param("userId") Integer userId, @Param("targetType") String targetType, @Param("targetId") Integer targetId);

    /**
     * 查询用户点赞的内容列表
     * @param userId 用户 ID
     * @param targetType 目标类型
     * @return 点赞记录列表
     */
    @Select("SELECT * FROM ugc_like WHERE user_id = #{userId} AND target_type = #{targetType} AND status = 'liked' ORDER BY created_at DESC")
    List<UgcLike> selectUserLikes(@Param("userId") Integer userId, @Param("targetType") String targetType);

    /**
     * 查询目标的点赞用户列表
     * @param targetType 目标类型
     * @param targetId 目标 ID
     * @return 点赞记录列表
     */
    @Select("SELECT * FROM ugc_like WHERE target_type = #{targetType} AND target_id = #{targetId} AND status = 'liked' ORDER BY created_at DESC")
    List<UgcLike> selectTargetLikes(@Param("targetType") String targetType, @Param("targetId") Integer targetId);

    /**
     * 统计目标的点赞数
     * @param targetType 目标类型
     * @param targetId 目标 ID
     * @return 点赞数
     */
    @Select("SELECT COUNT(*) FROM ugc_like WHERE target_type = #{targetType} AND target_id = #{targetId} AND status = 'liked'")
    int countByTarget(@Param("targetType") String targetType, @Param("targetId") Integer targetId);

    /**
     * 统计用户的点赞数
     * @param userId 用户 ID
     * @param targetType 目标类型
     * @return 点赞数
     */
    @Select("SELECT COUNT(*) FROM ugc_like WHERE user_id = #{userId} AND target_type = #{targetType} AND status = 'liked'")
    int countByUser(@Param("userId") Integer userId, @Param("targetType") String targetType);

    /**
     * 检查用户是否点赞
     * @param userId 用户 ID
     * @param targetType 目标类型
     * @param targetId 目标 ID
     * @return 是否点赞
     */
    @Select("SELECT COUNT(*) > 0 FROM ugc_like WHERE user_id = #{userId} AND target_type = #{targetType} AND target_id = #{targetId} AND status = 'liked'")
    boolean isLiked(@Param("userId") Integer userId, @Param("targetType") String targetType, @Param("targetId") Integer targetId);
}
