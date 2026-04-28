package com.petshop.mapper;

import com.baomidou.mybatisplus.core.mapper.BaseMapper;
import com.petshop.entity.DocumentPreview;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Param;
import org.apache.ibatis.annotations.Select;

import java.time.LocalDateTime;
import java.util.List;

@Mapper
public interface DocumentPreviewMapper extends BaseMapper<DocumentPreview> {

    @Select("SELECT * FROM document_preview WHERE document_id = #{documentId} AND document_type = #{documentType} AND expired_at > NOW() ORDER BY created_at DESC LIMIT 1")
    DocumentPreview findLatestValidPreview(@Param("documentId") Long documentId, @Param("documentType") String documentType);

    @Select("SELECT * FROM document_preview WHERE cache_key = #{cacheKey} AND expired_at > NOW()")
    DocumentPreview findByCacheKey(@Param("cacheKey") String cacheKey);

    @Select("SELECT * FROM document_preview WHERE expired_at < #{now}")
    List<DocumentPreview> findExpiredPreviews(@Param("now") LocalDateTime now);

    @Select("SELECT * FROM document_preview WHERE convert_status = #{status}")
    List<DocumentPreview> findByConvertStatus(@Param("status") String status);
}
