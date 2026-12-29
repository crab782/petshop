package com.petshop.mapper;

import com.baomidou.mybatisplus.core.mapper.BaseMapper;
import com.petshop.entity.MedicalResourceSchedule;
import org.apache.ibatis.annotations.Mapper;

@Mapper
public interface PredictionMedicalScheduleMapper extends BaseMapper<MedicalResourceSchedule> {
}
