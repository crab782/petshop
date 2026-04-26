package com.petshop.mapper;

import com.baomidou.mybatisplus.core.mapper.BaseMapper;
import com.petshop.entity.PetType;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Param;
import org.apache.ibatis.annotations.Select;

import java.util.List;

@Mapper
public interface PetTypeMapper extends BaseMapper<PetType> {

    @Select("SELECT * FROM pet_type WHERE status = 'active' ORDER BY category, name")
    List<PetType> selectAllActive();

    @Select("SELECT * FROM pet_type WHERE category = #{category} AND status = 'active'")
    List<PetType> selectByCategory(@Param("category") String category);
}
