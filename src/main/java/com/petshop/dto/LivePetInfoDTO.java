package com.petshop.dto;

import lombok.Data;
import java.util.List;

@Data
public class LivePetInfoDTO {
    private String breed;
    private String gender;
    private String birthDate;
    private String vaccineRecord;
    private String dewormRecord;
    private String quarantineCert;
    private String chipNumber;
    private String parentInfo;
    private Boolean neutered;
    private String bloodlineLevel;
    private String appearanceDesc;
    private List<String> photos;
    private String videoUrl;
    private String detailDesc;
    private String weight;
    private String coatColor;
    private String pattern;
}
