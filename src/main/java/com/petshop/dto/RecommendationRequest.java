package com.petshop.dto;

import lombok.Data;
import lombok.NoArgsConstructor;
import lombok.AllArgsConstructor;
import lombok.Builder;

import java.io.Serializable;
import java.util.Map;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class RecommendationRequest implements Serializable {

    private static final long serialVersionUID = 1L;

    private Long userId;

    private Long petId;

    private String algorithmType;

    private Integer limit;

    private String sessionId;

    private String deviceType;

    private String pageUrl;

    private Map<String, Object> extraParams;
}
