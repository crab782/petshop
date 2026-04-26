package com.petshop.mapper;

import com.baomidou.mybatisplus.core.mapper.BaseMapper;
import com.petshop.entity.MedicalRecordAttachment;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Param;
import org.apache.ibatis.annotations.Select;

import java.util.List;

@Mapper
public interface MedicalRecordAttachmentMapper extends BaseMapper<MedicalRecordAttachment> {

    @Select("SELECT * FROM medical_record_attachment WHERE record_id = #{recordId}")
    List<MedicalRecordAttachment> selectByRecordId(@Param("recordId") Integer recordId);
}
