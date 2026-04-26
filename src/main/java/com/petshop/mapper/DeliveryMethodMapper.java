package com.petshop.mapper;

import com.baomidou.mybatisplus.core.mapper.BaseMapper;
import com.petshop.entity.DeliveryMethod;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Param;
import org.apache.ibatis.annotations.Update;

@Mapper
public interface DeliveryMethodMapper extends BaseMapper<DeliveryMethod> {
    
    @Update("UPDATE delivery_method SET enabled = #{enabled} WHERE id = #{id}")
    void updateEnabled(@Param("id") Integer id, @Param("enabled") Boolean enabled);
    
    @Update("UPDATE delivery_method SET sort_order = #{sortOrder} WHERE id = #{id}")
    void updateSortOrder(@Param("id") Integer id, @Param("sortOrder") Integer sortOrder);
}
