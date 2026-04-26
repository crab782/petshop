package com.petshop.dto;

import lombok.Data;
import java.time.LocalDateTime;

@Data
public class PetTypeDTO {
    private Integer id;
    private String name;
    private String code;
    private String icon;
    private String specialRequirements;
    private Integer sortOrder;
    private Boolean enabled;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;
}
