package com.petshop.mapper;

import com.baomidou.mybatisplus.core.mapper.BaseMapper;
import com.petshop.entity.PlatformSetting;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Param;
import org.apache.ibatis.annotations.Select;

import java.util.List;

@Mapper
public interface PlatformSettingMapper extends BaseMapper<PlatformSetting> {

    @Select("SELECT * FROM `platform_setting` WHERE setting_key = #{settingKey}")
    PlatformSetting selectBySettingKey(@Param("settingKey") String settingKey);

    @Select("SELECT * FROM `platform_setting` WHERE setting_group = #{settingGroup}")
    List<PlatformSetting> selectBySettingGroup(@Param("settingGroup") String settingGroup);
}
