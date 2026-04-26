package com.petshop.mapper.bi;

import com.baomidou.mybatisplus.core.mapper.BaseMapper;
import com.petshop.entity.bi.BiDataWarehouse;
import org.apache.ibatis.annotations.Mapper;

/**
 * BI 数据仓库 Mapper 接口
 * 用于操作 BI 数据仓库表
 */
@Mapper
public interface BiDataWarehouseMapper extends BaseMapper<BiDataWarehouse> {

}
