package com.petshop.dto;

import lombok.Data;

import java.time.LocalDateTime;

@Data
public class ConsentDTO {

    private Integer id;

    private Integer userId;

    private String consentType;

    private Boolean agreed;

    private String consentContent;

    private String ipAddress;

    private LocalDateTime consentTime;

    private LocalDateTime withdrawTime;

    private String withdrawReason;

    private String username;

    private String email;
}
