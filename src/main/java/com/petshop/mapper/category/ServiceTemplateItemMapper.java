package com.petshop.mapper.category;

import com.baomidou.mybatisplus.core.mapper.BaseMapper;
import com.petshop.entity.category.ServiceTemplateItem;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Param;

import java.util.List;

@Mapper
public interface ServiceTemplateItemMapper extends BaseMapper<ServiceTemplateItem> {

    List<ServiceTemplateItem> selectByTemplateId(@Param("templateId") Integer templateId);
}
