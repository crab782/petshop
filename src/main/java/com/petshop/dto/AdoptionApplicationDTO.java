package com.petshop.dto;

import lombok.Data;

@Data
public class AdoptionApplicationDTO {
    private Long id;
    private Integer userId;
    private Integer petId;
    private String userName;
    private String userPhone;
    private String userEmail;
    private String userAddress;
    private String housingType;
    private Boolean hasOtherPets;
    private String petExperience;
    private String adoptionReason;
    private String carePlan;
    private String status;
    private String reviewNotes;
    private String petName;
    private String createdAt;
    private String updatedAt;
}
