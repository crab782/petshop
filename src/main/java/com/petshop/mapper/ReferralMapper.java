package com.petshop.mapper;

import com.baomidou.mybatisplus.core.mapper.BaseMapper;
import com.petshop.entity.Referral;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Param;
import org.apache.ibatis.annotations.Select;

import java.util.List;

@Mapper
public interface ReferralMapper extends BaseMapper<Referral> {

    @Select("SELECT r.* FROM referral r WHERE r.medical_record_id = #{medicalRecordId} ORDER BY r.referral_date DESC")
    List<Referral> selectByMedicalRecordId(@Param("medicalRecordId") Integer medicalRecordId);
}
