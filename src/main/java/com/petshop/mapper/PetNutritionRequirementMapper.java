package com.petshop.mapper;

import com.baomidou.mybatisplus.core.mapper.BaseMapper;
import com.petshop.entity.PetNutritionRequirement;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Param;
import org.apache.ibatis.annotations.Select;

import java.util.List;

@Mapper
public interface PetNutritionRequirementMapper extends BaseMapper<PetNutritionRequirement> {

    @Select("SELECT * FROM pet_nutrition_requirement WHERE pet_type = #{petType} AND status = 'enabled'")
    List<PetNutritionRequirement> findByPetType(@Param("petType") String petType);

    @Select("SELECT * FROM pet_nutrition_requirement WHERE pet_type = #{petType} AND breed = #{breed} AND status = 'enabled'")
    List<PetNutritionRequirement> findByPetTypeAndBreed(
            @Param("petType") String petType,
            @Param("breed") String breed);

    @Select("SELECT * FROM pet_nutrition_requirement WHERE pet_type = #{petType} " +
            "AND (breed = #{breed} OR breed IS NULL OR breed = '') " +
            "AND health_condition = #{healthCondition} AND status = 'enabled'")
    List<PetNutritionRequirement> findByHealthCondition(
            @Param("petType") String petType,
            @Param("breed") String breed,
            @Param("healthCondition") String healthCondition);
}
