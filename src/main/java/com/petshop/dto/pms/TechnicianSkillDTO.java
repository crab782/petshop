package com.petshop.dto.pms;

import lombok.Data;

@Data
public class TechnicianSkillDTO {
    private Integer id;
    private Integer technicianId;
    private String skillCategory;
    private Integer skillLevel;
    private String certification;
    private String certifiedDate;
    private String expiryDate;
    private Integer status;
}
