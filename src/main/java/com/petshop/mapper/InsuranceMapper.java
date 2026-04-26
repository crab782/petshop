package com.petshop.mapper;

import com.baomidou.mybatisplus.core.mapper.BaseMapper;
import com.petshop.entity.Insurance;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Param;
import org.apache.ibatis.annotations.Select;

@Mapper
public interface InsuranceMapper extends BaseMapper<Insurance> {

    @Select("SELECT i.* FROM insurance i WHERE i.user_id = #{userId} AND i.pet_id = #{petId} AND i.status = 'active'")
    Insurance selectActiveByUserAndPet(@Param("userId") Integer userId, @Param("petId") Integer petId);
}
