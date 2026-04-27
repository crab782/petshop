package com.petshop.mapper;

import com.baomidou.mybatisplus.core.mapper.BaseMapper;
import com.petshop.entity.I18nContent;
import org.apache.ibatis.annotations.Mapper;

/**
 * 多语言内容Mapper接口
 */
@Mapper
public interface I18nContentMapper extends BaseMapper<I18nContent> {
}
