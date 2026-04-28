package com.petshop.mapper;

import com.baomidou.mybatisplus.core.mapper.BaseMapper;
import com.petshop.entity.DocumentPreviewRecord;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Param;
import org.apache.ibatis.annotations.Select;

import java.time.LocalDateTime;
import java.util.List;

@Mapper
public interface DocumentPreviewRecordMapper extends BaseMapper<DocumentPreviewRecord> {

    @Select("SELECT * FROM document_preview_record WHERE preview_id = #{previewId} ORDER BY preview_time DESC")
    List<DocumentPreviewRecord> findByPreviewId(@Param("previewId") Long previewId);

    @Select("SELECT * FROM document_preview_record WHERE document_id = #{documentId} ORDER BY preview_time DESC")
    List<DocumentPreviewRecord> findByDocumentId(@Param("documentId") Long documentId);

    @Select("SELECT * FROM document_preview_record WHERE user_id = #{userId} AND user_type = #{userType} ORDER BY preview_time DESC")
    List<DocumentPreviewRecord> findByUserId(@Param("userId") Long userId, @Param("userType") String userType);

    @Select("SELECT COUNT(*) FROM document_preview_record WHERE document_id = #{documentId}")
    Integer countByDocumentId(@Param("documentId") Long documentId);

    @Select("SELECT COUNT(DISTINCT user_id) FROM document_preview_record WHERE document_id = #{documentId}")
    Integer countDistinctUsersByDocumentId(@Param("documentId") Long documentId);

    @Select("SELECT * FROM document_preview_record WHERE preview_time BETWEEN #{startTime} AND #{endTime}")
    List<DocumentPreviewRecord> findByTimeRange(@Param("startTime") LocalDateTime startTime, @Param("endTime") LocalDateTime endTime);
}
