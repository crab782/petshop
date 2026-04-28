package com.petshop.mapper;

import com.baomidou.mybatisplus.core.mapper.BaseMapper;
import com.petshop.entity.UgcContent;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Param;
import org.apache.ibatis.annotations.Update;

@Mapper
public interface UgcContentMapper extends BaseMapper<UgcContent> {

    @Update("UPDATE ugc_content SET like_count = like_count + #{increment} WHERE id = #{contentId}")
    int updateLikeCount(@Param("contentId") Long contentId, @Param("increment") int increment);

    @Update("UPDATE ugc_content SET comment_count = comment_count + #{increment} WHERE id = #{contentId}")
    int updateCommentCount(@Param("contentId") Long contentId, @Param("increment") int increment);

    @Update("UPDATE ugc_content SET share_count = share_count + 1 WHERE id = #{contentId}")
    int incrementShareCount(@Param("contentId") Long contentId);

    @Update("UPDATE ugc_content SET view_count = view_count + 1 WHERE id = #{contentId}")
    int incrementViewCount(@Param("contentId") Long contentId);
}
