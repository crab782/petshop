package com.petshop.mapper;

import com.baomidou.mybatisplus.core.mapper.BaseMapper;
import com.petshop.entity.PetImmunity;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Param;
import org.apache.ibatis.annotations.Select;

import java.time.LocalDateTime;
import java.util.List;

@Mapper
public interface PetImmunityMapper extends BaseMapper<PetImmunity> {

    @Select("SELECT MIN(next_immunity_date) FROM pet_immunity WHERE pet_id = #{petId} AND is_valid = true AND next_immunity_date > NOW()")
    LocalDateTime selectNextImmunityDue(@Param("petId") Integer petId);

    @Select("SELECT * FROM pet_immunity WHERE next_immunity_date BETWEEN NOW() AND DATE_ADD(NOW(), INTERVAL #{days} DAY) ORDER BY next_immunity_date ASC")
    List<PetImmunity> selectExpiringImmunity(@Param("days") int days);

    @Select("SELECT COUNT(*) FROM pet_immunity WHERE pet_id = #{petId} AND is_valid = true")
    int countValidImmunity(@Param("petId") Integer petId);
}
