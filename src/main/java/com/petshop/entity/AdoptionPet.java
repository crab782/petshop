package com.petshop.entity;

import com.baomidou.mybatisplus.annotation.*;
import lombok.Data;
import lombok.EqualsAndHashCode;
import lombok.experimental.Accessors;

import java.io.Serializable;
import java.time.LocalDateTime;
import java.util.List;

@Data
@EqualsAndHashCode(callSuper = false)
@Accessors(chain = true)
@TableName(value = "adoption_pet", autoResultMap = true)
public class AdoptionPet implements Serializable {

    private static final long serialVersionUID = 1L;

    @TableId(value = "id", type = IdType.AUTO)
    private Integer id;

    @TableField("name")
    private String name;

    @TableField("type")
    private String type = "other";

    @TableField("breed")
    private String breed;

    @TableField("age")
    private Integer age = 0;

    @TableField("gender")
    private String gender;

    @TableField("image")
    private String image;

    @TableField(value = "images", typeHandler = com.baomidou.mybatisplus.extension.handlers.JacksonTypeHandler.class)
    private List<String> images;

    @TableField("description")
    private String description;

    @TableField("adoption_requirements")
    private String adoptionRequirements;

    @TableField("health_status")
    private String healthStatus;

    @TableField("vaccination_status")
    private String vaccinationStatus;

    @TableField("sterilized")
    private Boolean sterilized = false;

    @TableField("location")
    private String location;

    @TableField("contact_phone")
    private String contactPhone;

    @TableField("status")
    private String status = "available";

    @TableField("personality")
    private String personality;

    @TableField("special_needs")
    private String specialNeeds;

    @TableField("story")
    private String story;

    @TableField(value = "created_at", fill = FieldFill.INSERT)
    private LocalDateTime createdAt;

    @TableField(value = "updated_at", fill = FieldFill.INSERT_UPDATE)
    private LocalDateTime updatedAt;
}
