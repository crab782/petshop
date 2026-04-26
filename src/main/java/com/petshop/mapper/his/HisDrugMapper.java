package com.petshop.mapper.his;

import com.baomidou.mybatisplus.core.mapper.BaseMapper;
import com.petshop.entity.his.HisDrug;
import org.apache.ibatis.annotations.Mapper;

/**
 * HIS 药品 Mapper 接口
 * 用于药品数据的数据库访问
 */
@Mapper
public interface HisDrugMapper extends BaseMapper<HisDrug> {

}
