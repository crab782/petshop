package com.petshop.mapper;

import com.baomidou.mybatisplus.core.mapper.BaseMapper;
import com.petshop.entity.I18nTranslationMemory;
import org.apache.ibatis.annotations.Mapper;

/**
 * 翻译记忆库Mapper接口
 */
@Mapper
public interface I18nTranslationMemoryMapper extends BaseMapper<I18nTranslationMemory> {
}
