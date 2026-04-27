package com.petshop.mapper.content;

import com.baomidou.mybatisplus.core.mapper.BaseMapper;
import com.petshop.entity.content.Kol;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Param;
import org.apache.ibatis.annotations.Select;

import java.util.List;

/**
 * KOL Mapper 接口
 * 用于管理关键意见领袖信息
 */
@Mapper
public interface KolMapper extends BaseMapper<Kol> {

    /**
     * 根据用户 ID 查询 KOL 信息
     * @param userId 用户 ID
     * @return KOL 信息
     */
    @Select("SELECT * FROM kol WHERE user_id = #{userId}")
    Kol selectByUserId(@Param("userId") Integer userId);

    /**
     * 查询推荐 KOL
     * @param limit 限制数量
     * @return KOL 列表
     */
    @Select("SELECT * FROM kol WHERE is_recommend = true AND status = 'active' AND verify_status = 'verified' ORDER BY influence_score DESC LIMIT #{limit}")
    List<Kol> selectRecommendKols(@Param("limit") Integer limit);

    /**
     * 查询热门 KOL（按粉丝数排序）
     * @param limit 限制数量
     * @return KOL 列表
     */
    @Select("SELECT * FROM kol WHERE status = 'active' AND verify_status = 'verified' ORDER BY fans_count DESC LIMIT #{limit}")
    List<Kol> selectHotKols(@Param("limit") Integer limit);

    /**
     * 根据认证状态查询
     * @param verifyStatus 认证状态
     * @return KOL 列表
     */
    @Select("SELECT * FROM kol WHERE verify_status = #{verifyStatus} ORDER BY created_at DESC")
    List<Kol> selectByVerifyStatus(@Param("verifyStatus") String verifyStatus);

    /**
     * 根据 KOL 状态查询
     * @param status 状态
     * @return KOL 列表
     */
    @Select("SELECT * FROM kol WHERE status = #{status} ORDER BY created_at DESC")
    List<Kol> selectByStatus(@Param("status") String status);

    /**
     * 根据专业领域查询
     * @param expertise 专业领域
     * @return KOL 列表
     */
    @Select("SELECT * FROM kol WHERE expertise LIKE CONCAT('%', #{expertise}, '%') AND status = 'active' AND verify_status = 'verified' ORDER BY influence_score DESC")
    List<Kol> selectByExpertise(@Param("expertise") String expertise);

    /**
     * 增加粉丝数
     * @param id KOL ID
     * @return 影响行数
     */
    @Select("UPDATE kol SET fans_count = fans_count + 1 WHERE id = #{id}")
    int incrementFansCount(@Param("id") Integer id);

    /**
     * 减少粉丝数
     * @param id KOL ID
     * @return 影响行数
     */
    @Select("UPDATE kol SET fans_count = GREATEST(fans_count - 1, 0) WHERE id = #{id}")
    int decrementFansCount(@Param("id") Integer id);

    /**
     * 增加内容数
     * @param id KOL ID
     * @return 影响行数
     */
    @Select("UPDATE kol SET content_count = content_count + 1 WHERE id = #{id}")
    int incrementContentCount(@Param("id") Integer id);

    /**
     * 增加获赞数
     * @param id KOL ID
     * @return 影响行数
     */
    @Select("UPDATE kol SET like_count = like_count + 1 WHERE id = #{id}")
    int incrementLikeCount(@Param("id") Integer id);

    /**
     * 增加合作次数
     * @param id KOL ID
     * @return 影响行数
     */
    @Select("UPDATE kol SET cooperation_count = cooperation_count + 1 WHERE id = #{id}")
    int incrementCooperationCount(@Param("id") Integer id);
}
