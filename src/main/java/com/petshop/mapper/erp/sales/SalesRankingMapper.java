package com.petshop.mapper.erp.sales;

import com.baomidou.mybatisplus.core.mapper.BaseMapper;
import com.petshop.entity.erp.sales.SalesRanking;
import org.apache.ibatis.annotations.Mapper;

/**
 * 销量排行 Mapper 接口
 */
@Mapper
public interface SalesRankingMapper extends BaseMapper<SalesRanking> {
}
