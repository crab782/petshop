package com.petshop.mapper;

import com.baomidou.mybatisplus.core.mapper.BaseMapper;
import com.petshop.entity.oa.KnowledgeBase;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Param;
import org.apache.ibatis.annotations.Select;
import org.apache.ibatis.annotations.Update;

import java.time.LocalDateTime;
import java.util.List;

/**
 * 知识库 Mapper 接口
 */
@Mapper
public interface KnowledgeBaseMapper extends BaseMapper<KnowledgeBase> {

    /**
     * 根据分类 ID 查询知识列表
     */
    @Select("SELECT * FROM knowledge_base WHERE category_id = #{categoryId} AND status = 'published' ORDER BY is_top DESC, published_at DESC")
    List<KnowledgeBase> findByCategoryId(@Param("categoryId") Integer categoryId);

    /**
     * 根据作者 ID 查询知识列表
     */
    @Select("SELECT * FROM knowledge_base WHERE author_id = #{authorId} ORDER BY created_at DESC")
    List<KnowledgeBase> findByAuthorId(@Param("authorId") Integer authorId);

    /**
     * 根据状态查询知识列表
     */
    @Select("SELECT * FROM knowledge_base WHERE status = #{status} ORDER BY created_at DESC")
    List<KnowledgeBase> findByStatus(@Param("status") String status);

    /**
     * 查询置顶知识列表
     */
    @Select("SELECT * FROM knowledge_base WHERE is_top = true AND status = 'published' ORDER BY published_at DESC")
    List<KnowledgeBase> findTopKnowledge();

    /**
     * 查询推荐知识列表
     */
    @Select("SELECT * FROM knowledge_base WHERE is_recommend = true AND status = 'published' ORDER BY published_at DESC")
    List<KnowledgeBase> findRecommendKnowledge();

    /**
     * 根据关键字搜索知识
     */
    @Select("SELECT * FROM knowledge_base WHERE (title LIKE CONCAT('%', #{keyword}, '%') OR keywords LIKE CONCAT('%', #{keyword}, '%') OR content LIKE CONCAT('%', #{keyword}, '%')) AND status = 'published' ORDER BY published_at DESC")
    List<KnowledgeBase> searchByKeyword(@Param("keyword") String keyword);

    /**
     * 增加阅读次数
     */
    @Update("UPDATE knowledge_base SET view_count = view_count + 1 WHERE id = #{id}")
    int incrementViewCount(@Param("id") Integer id);

    /**
     * 增加点赞次数
     */
    @Update("UPDATE knowledge_base SET like_count = like_count + 1 WHERE id = #{id}")
    int incrementLikeCount(@Param("id") Integer id);

    /**
     * 增加收藏次数
     */
    @Update("UPDATE knowledge_base SET favorite_count = favorite_count + 1 WHERE id = #{id}")
    int incrementFavoriteCount(@Param("id") Integer id);

    /**
     * 增加评论次数
     */
    @Update("UPDATE knowledge_base SET comment_count = comment_count + 1 WHERE id = #{id}")
    int incrementCommentCount(@Param("id") Integer id);

    /**
     * 减少点赞次数
     */
    @Update("UPDATE knowledge_base SET like_count = GREATEST(0, like_count - 1) WHERE id = #{id}")
    int decrementLikeCount(@Param("id") Integer id);

    /**
     * 减少收藏次数
     */
    @Update("UPDATE knowledge_base SET favorite_count = GREATEST(0, favorite_count - 1) WHERE id = #{id}")
    int decrementFavoriteCount(@Param("id") Integer id);

    /**
     * 查询热门知识（按阅读次数排序）
     */
    @Select("SELECT * FROM knowledge_base WHERE status = 'published' ORDER BY view_count DESC LIMIT #{limit}")
    List<KnowledgeBase> findHotKnowledge(@Param("limit") int limit);

    /**
     * 查询最新知识
     */
    @Select("SELECT * FROM knowledge_base WHERE status = 'published' ORDER BY published_at DESC LIMIT #{limit}")
    List<KnowledgeBase> findLatestKnowledge(@Param("limit") int limit);

    /**
     * 根据时间范围统计知识数量
     */
    @Select("SELECT COUNT(*) FROM knowledge_base WHERE status = 'published' AND published_at BETWEEN #{startTime} AND #{endTime}")
    int countByTimeRange(@Param("startTime") LocalDateTime startTime, @Param("endTime") LocalDateTime endTime);

    /**
     * 统计分类下的知识数量
     */
    @Select("SELECT COUNT(*) FROM knowledge_base WHERE category_id = #{categoryId} AND status = 'published'")
    int countByCategoryId(@Param("categoryId") Integer categoryId);
}
