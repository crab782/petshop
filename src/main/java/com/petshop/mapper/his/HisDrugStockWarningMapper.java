package com.petshop.mapper.his;

import com.baomidou.mybatisplus.core.mapper.BaseMapper;
import com.petshop.entity.his.HisDrugStockWarning;
import org.apache.ibatis.annotations.Mapper;

/**
 * HIS 药品库存预警 Mapper 接口
 * 用于药品库存预警数据的数据库访问
 */
@Mapper
public interface HisDrugStockWarningMapper extends BaseMapper<HisDrugStockWarning> {

}
