package com.petshop.dto;

import lombok.Data;
import java.time.LocalDateTime;

@Data
public class DeliveryMethodDTO {
    private Integer id;
    private String name;
    private String code;
    private String description;
    private String buyerOperation;
    private String sellerOperation;
    private String platformResponsibility;
    private Boolean enabled;
    private Integer sortOrder;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;
}
