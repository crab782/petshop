package com.petshop.mapper.his;

import com.baomidou.mybatisplus.core.mapper.BaseMapper;
import com.petshop.entity.his.HisDrugCategory;
import org.apache.ibatis.annotations.Mapper;

/**
 * HIS 药品分类 Mapper 接口
 * 用于药品分类数据的数据库访问
 */
@Mapper
public interface HisDrugCategoryMapper extends BaseMapper<HisDrugCategory> {

}
