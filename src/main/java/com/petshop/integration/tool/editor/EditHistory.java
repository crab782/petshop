package com.petshop.integration.tool.editor;

import lombok.Data;
import java.time.LocalDateTime;

@Data
public class EditHistory {
    
    private Integer version;
    
    private String content;
    
    private String previousContent;
    
    private Long modifiedBy;
    
    private LocalDateTime modifiedAt;
    
    private String operation;
    
    private String changeDescription;
}
