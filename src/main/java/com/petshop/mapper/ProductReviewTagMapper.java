package com.petshop.mapper;

import com.baomidou.mybatisplus.core.mapper.BaseMapper;
import com.petshop.entity.ProductReviewTag;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Param;
import org.apache.ibatis.annotations.Select;

import java.util.List;
import java.util.Map;

@Mapper
public interface ProductReviewTagMapper extends BaseMapper<ProductReviewTag> {

    @Select("SELECT " +
            "t.id, t.tag_name as tagName, t.tag_type as tagType, t.usage_count as usageCount, " +
            "COUNT(rt.review_id) as useCount " +
            "FROM product_review_tag t " +
            "LEFT JOIN product_review_tag_relation rt ON t.id = rt.tag_id " +
            "WHERE t.product_id = #{productId} " +
            "GROUP BY t.id " +
            "ORDER BY useCount DESC " +
            "LIMIT #{limit}")
    List<Map<String, Object>> getPopularTags(@Param("productId") Integer productId, @Param("limit") Integer limit);

    @Select("SELECT " +
            "t.tag_type as tagType, " +
            "COUNT(rt.review_id) as count " +
            "FROM product_review_tag t " +
            "INNER JOIN product_review_tag_relation rt ON t.id = rt.tag_id " +
            "INNER JOIN product_review r ON rt.review_id = r.id " +
            "WHERE r.product_id = #{productId} AND r.status != 'deleted' " +
            "GROUP BY t.tag_type")
    List<Map<String, Object>> getTagTypeDistribution(@Param("productId") Integer productId);
}
