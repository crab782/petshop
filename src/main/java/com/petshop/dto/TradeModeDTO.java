package com.petshop.dto;

import lombok.Data;
import java.time.LocalDateTime;

@Data
public class TradeModeDTO {
    private Integer id;
    private String name;
    private String code;
    private String description;
    private String workflowConfig;
    private Boolean enabled;
    private Integer sortOrder;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;
}
