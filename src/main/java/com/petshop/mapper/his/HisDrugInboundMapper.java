package com.petshop.mapper.his;

import com.baomidou.mybatisplus.core.mapper.BaseMapper;
import com.petshop.entity.his.HisDrugInbound;
import org.apache.ibatis.annotations.Mapper;

/**
 * HIS 药品入库 Mapper 接口
 * 用于药品入库数据的数据库访问
 */
@Mapper
public interface HisDrugInboundMapper extends BaseMapper<HisDrugInbound> {

}
