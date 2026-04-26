package com.petshop.dto;

import lombok.Data;
import java.util.List;

@Data
public class ServiceFeedbackRequest {
    private String feedbackType;
    private String content;
    private List<String> photos;
    private String contactInfo;
}
