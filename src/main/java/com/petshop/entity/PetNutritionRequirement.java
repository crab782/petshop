package com.petshop.entity;

import com.baomidou.mybatisplus.annotation.*;
import lombok.Data;
import lombok.EqualsAndHashCode;
import lombok.experimental.Accessors;

import java.io.Serializable;
import java.math.BigDecimal;
import java.time.LocalDateTime;

@Data
@EqualsAndHashCode(callSuper = false)
@Accessors(chain = true)
@TableName("pet_nutrition_requirement")
public class PetNutritionRequirement implements Serializable {

    private static final long serialVersionUID = 1L;

    @TableId(value = "id", type = IdType.AUTO)
    private Long id;

    @TableField("pet_type")
    private String petType;

    @TableField("breed")
    private String breed;

    @TableField("age_range")
    private String ageRange;

    @TableField("weight_range_min")
    private BigDecimal weightRangeMin;

    @TableField("weight_range_max")
    private BigDecimal weightRangeMax;

    @TableField("health_condition")
    private String healthCondition;

    @TableField("protein_min")
    private BigDecimal proteinMin;

    @TableField("protein_max")
    private BigDecimal proteinMax;

    @TableField("fat_min")
    private BigDecimal fatMin;

    @TableField("fat_max")
    private BigDecimal fatMax;

    @TableField("fiber_min")
    private BigDecimal fiberMin;

    @TableField("fiber_max")
    private BigDecimal fiberMax;

    @TableField("calcium_min")
    private BigDecimal calciumMin;

    @TableField("calcium_max")
    private BigDecimal calciumMax;

    @TableField("phosphorus_min")
    private BigDecimal phosphorusMin;

    @TableField("phosphorus_max")
    private BigDecimal phosphorusMax;

    @TableField("special_requirements")
    private String specialRequirements;

    @TableField("recommended_food_types")
    private String recommendedFoodTypes;

    @TableField("avoid_ingredients")
    private String avoidIngredients;

    @TableField("prescription_food_recommendations")
    private String prescriptionFoodRecommendations;

    @TableField("notes")
    private String notes;

    @TableField("status")
    private String status = "enabled";

    @TableField(value = "created_at", fill = FieldFill.INSERT)
    private LocalDateTime createdAt;

    @TableField(value = "updated_at", fill = FieldFill.INSERT_UPDATE)
    private LocalDateTime updatedAt;

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }
    public String getPetType() { return petType; }
    public void setPetType(String petType) { this.petType = petType; }
    public String getBreed() { return breed; }
    public void setBreed(String breed) { this.breed = breed; }
    public String getAgeRange() { return ageRange; }
    public void setAgeRange(String ageRange) { this.ageRange = ageRange; }
    public BigDecimal getWeightRangeMin() { return weightRangeMin; }
    public void setWeightRangeMin(BigDecimal weightRangeMin) { this.weightRangeMin = weightRangeMin; }
    public BigDecimal getWeightRangeMax() { return weightRangeMax; }
    public void setWeightRangeMax(BigDecimal weightRangeMax) { this.weightRangeMax = weightRangeMax; }
    public String getHealthCondition() { return healthCondition; }
    public void setHealthCondition(String healthCondition) { this.healthCondition = healthCondition; }
    public BigDecimal getProteinMin() { return proteinMin; }
    public void setProteinMin(BigDecimal proteinMin) { this.proteinMin = proteinMin; }
    public BigDecimal getProteinMax() { return proteinMax; }
    public void setProteinMax(BigDecimal proteinMax) { this.proteinMax = proteinMax; }
    public BigDecimal getFatMin() { return fatMin; }
    public void setFatMin(BigDecimal fatMin) { this.fatMin = fatMin; }
    public BigDecimal getFatMax() { return fatMax; }
    public void setFatMax(BigDecimal fatMax) { this.fatMax = fatMax; }
    public BigDecimal getFiberMin() { return fiberMin; }
    public void setFiberMin(BigDecimal fiberMin) { this.fiberMin = fiberMin; }
    public BigDecimal getFiberMax() { return fiberMax; }
    public void setFiberMax(BigDecimal fiberMax) { this.fiberMax = fiberMax; }
    public BigDecimal getCalciumMin() { return calciumMin; }
    public void setCalciumMin(BigDecimal calciumMin) { this.calciumMin = calciumMin; }
    public BigDecimal getCalciumMax() { return calciumMax; }
    public void setCalciumMax(BigDecimal calciumMax) { this.calciumMax = calciumMax; }
    public BigDecimal getPhosphorusMin() { return phosphorusMin; }
    public void setPhosphorusMin(BigDecimal phosphorusMin) { this.phosphorusMin = phosphorusMin; }
    public BigDecimal getPhosphorusMax() { return phosphorusMax; }
    public void setPhosphorusMax(BigDecimal phosphorusMax) { this.phosphorusMax = phosphorusMax; }
    public String getSpecialRequirements() { return specialRequirements; }
    public void setSpecialRequirements(String specialRequirements) { this.specialRequirements = specialRequirements; }
    public String getRecommendedFoodTypes() { return recommendedFoodTypes; }
    public void setRecommendedFoodTypes(String recommendedFoodTypes) { this.recommendedFoodTypes = recommendedFoodTypes; }
    public String getAvoidIngredients() { return avoidIngredients; }
    public void setAvoidIngredients(String avoidIngredients) { this.avoidIngredients = avoidIngredients; }
    public String getPrescriptionFoodRecommendations() { return prescriptionFoodRecommendations; }
    public void setPrescriptionFoodRecommendations(String prescriptionFoodRecommendations) { this.prescriptionFoodRecommendations = prescriptionFoodRecommendations; }
    public String getNotes() { return notes; }
    public void setNotes(String notes) { this.notes = notes; }
    public String getStatus() { return status; }
    public void setStatus(String status) { this.status = status; }
    public LocalDateTime getCreatedAt() { return createdAt; }
    public void setCreatedAt(LocalDateTime createdAt) { this.createdAt = createdAt; }
    public LocalDateTime getUpdatedAt() { return updatedAt; }
    public void setUpdatedAt(LocalDateTime updatedAt) { this.updatedAt = updatedAt; }
}
