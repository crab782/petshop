package com.petshop.mapper.content;

import com.baomidou.mybatisplus.core.mapper.BaseMapper;
import com.petshop.entity.content.PetKnowledge;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Param;
import org.apache.ibatis.annotations.Select;

import java.util.List;

/**
 * 宠物知识库 Mapper 接口
 * 用于管理宠物知识文章
 */
@Mapper
public interface PetKnowledgeMapper extends BaseMapper<PetKnowledge> {

    /**
     * 根据分类 ID 查询文章列表
     * @param categoryId 分类 ID
     * @return 文章列表
     */
    @Select("SELECT * FROM pet_knowledge WHERE category_id = #{categoryId} AND status = 'published' ORDER BY is_top DESC, published_at DESC")
    List<PetKnowledge> selectByCategoryId(@Param("categoryId") Integer categoryId);

    /**
     * 根据作者查询文章列表
     * @param authorId 作者 ID
     * @param authorType 作者类型
     * @return 文章列表
     */
    @Select("SELECT * FROM pet_knowledge WHERE author_id = #{authorId} AND author_type = #{authorType} ORDER BY created_at DESC")
    List<PetKnowledge> selectByAuthor(@Param("authorId") Integer authorId, @Param("authorType") String authorType);

    /**
     * 查询推荐文章
     * @param limit 限制数量
     * @return 文章列表
     */
    @Select("SELECT * FROM pet_knowledge WHERE is_recommend = true AND status = 'published' ORDER BY is_top DESC, published_at DESC LIMIT #{limit}")
    List<PetKnowledge> selectRecommendArticles(@Param("limit") Integer limit);

    /**
     * 查询热门文章（按阅读量排序）
     * @param limit 限制数量
     * @return 文章列表
     */
    @Select("SELECT * FROM pet_knowledge WHERE status = 'published' ORDER BY view_count DESC, published_at DESC LIMIT #{limit}")
    List<PetKnowledge> selectHotArticles(@Param("limit") Integer limit);

    /**
     * 根据状态查询文章
     * @param status 状态
     * @return 文章列表
     */
    @Select("SELECT * FROM pet_knowledge WHERE status = #{status} ORDER BY created_at DESC")
    List<PetKnowledge> selectByStatus(@Param("status") String status);

    /**
     * 增加阅读量
     * @param id 文章 ID
     * @return 影响行数
     */
    @Select("UPDATE pet_knowledge SET view_count = view_count + 1 WHERE id = #{id}")
    int incrementViewCount(@Param("id") Integer id);

    /**
     * 增加点赞数
     * @param id 文章 ID
     * @return 影响行数
     */
    @Select("UPDATE pet_knowledge SET like_count = like_count + 1 WHERE id = #{id}")
    int incrementLikeCount(@Param("id") Integer id);

    /**
     * 减少点赞数
     * @param id 文章 ID
     * @return 影响行数
     */
    @Select("UPDATE pet_knowledge SET like_count = GREATEST(like_count - 1, 0) WHERE id = #{id}")
    int decrementLikeCount(@Param("id") Integer id);

    /**
     * 增加收藏数
     * @param id 文章 ID
     * @return 影响行数
     */
    @Select("UPDATE pet_knowledge SET collect_count = collect_count + 1 WHERE id = #{id}")
    int incrementCollectCount(@Param("id") Integer id);

    /**
     * 减少收藏数
     * @param id 文章 ID
     * @return 影响行数
     */
    @Select("UPDATE pet_knowledge SET collect_count = GREATEST(collect_count - 1, 0) WHERE id = #{id}")
    int decrementCollectCount(@Param("id") Integer id);

    /**
     * 增加评论数
     * @param id 文章 ID
     * @return 影响行数
     */
    @Select("UPDATE pet_knowledge SET comment_count = comment_count + 1 WHERE id = #{id}")
    int incrementCommentCount(@Param("id") Integer id);

    /**
     * 减少评论数
     * @param id 文章 ID
     * @return 影响行数
     */
    @Select("UPDATE pet_knowledge SET comment_count = GREATEST(comment_count - 1, 0) WHERE id = #{id}")
    int decrementCommentCount(@Param("id") Integer id);

    /**
     * 增加分享数
     * @param id 文章 ID
     * @return 影响行数
     */
    @Select("UPDATE pet_knowledge SET share_count = share_count + 1 WHERE id = #{id}")
    int incrementShareCount(@Param("id") Integer id);
}
