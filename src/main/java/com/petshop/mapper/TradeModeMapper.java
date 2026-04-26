package com.petshop.mapper;

import com.baomidou.mybatisplus.core.mapper.BaseMapper;
import com.petshop.entity.TradeMode;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Param;
import org.apache.ibatis.annotations.Update;

@Mapper
public interface TradeModeMapper extends BaseMapper<TradeMode> {
    
    @Update("UPDATE trade_mode SET enabled = #{enabled} WHERE id = #{id}")
    void updateEnabled(@Param("id") Integer id, @Param("enabled") Boolean enabled);
    
    @Update("UPDATE trade_mode SET sort_order = #{sortOrder} WHERE id = #{id}")
    void updateSortOrder(@Param("id") Integer id, @Param("sortOrder") Integer sortOrder);
}
