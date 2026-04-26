package com.petshop.mapper.his;

import com.baomidou.mybatisplus.core.mapper.BaseMapper;
import com.petshop.entity.his.HisDrugOutbound;
import org.apache.ibatis.annotations.Mapper;

/**
 * HIS 药品出库 Mapper 接口
 * 用于药品出库数据的数据库访问
 */
@Mapper
public interface HisDrugOutboundMapper extends BaseMapper<HisDrugOutbound> {

}
