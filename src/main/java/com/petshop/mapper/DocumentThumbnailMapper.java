package com.petshop.mapper;

import com.baomidou.mybatisplus.core.mapper.BaseMapper;
import com.petshop.entity.DocumentThumbnail;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Param;
import org.apache.ibatis.annotations.Select;

import java.util.List;

@Mapper
public interface DocumentThumbnailMapper extends BaseMapper<DocumentThumbnail> {

    @Select("SELECT * FROM document_thumbnail WHERE preview_id = #{previewId} ORDER BY page_number ASC")
    List<DocumentThumbnail> findByPreviewId(@Param("previewId") Long previewId);

    @Select("SELECT * FROM document_thumbnail WHERE preview_id = #{previewId} AND resolution = #{resolution} ORDER BY page_number ASC")
    List<DocumentThumbnail> findByPreviewIdAndResolution(@Param("previewId") Long previewId, @Param("resolution") String resolution);

    @Select("SELECT * FROM document_thumbnail WHERE preview_id = #{previewId} AND page_number = #{pageNumber}")
    DocumentThumbnail findByPreviewIdAndPageNumber(@Param("previewId") Long previewId, @Param("pageNumber") Integer pageNumber);

    @Select("SELECT DISTINCT resolution FROM document_thumbnail WHERE preview_id = #{previewId}")
    List<String> findResolutionsByPreviewId(@Param("previewId") Long previewId);
}
