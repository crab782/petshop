package com.petshop.dto.crm;

import lombok.Data;

import java.io.Serializable;

@Data
public class SuggestionDTO implements Serializable {

    private static final long serialVersionUID = 1L;

    private String type;

    private String title;

    private String description;

    private String priority;

    private Integer impactScore;
}
