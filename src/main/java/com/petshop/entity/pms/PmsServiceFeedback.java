package com.petshop.entity.pms;

import com.baomidou.mybatisplus.annotation.IdType;
import com.baomidou.mybatisplus.annotation.TableId;
import com.baomidou.mybatisplus.annotation.TableField;
import com.baomidou.mybatisplus.annotation.TableName;
import lombok.Data;
import java.time.LocalDateTime;
import java.util.List;

@Data
@TableName("pms_service_feedback")
public class PmsServiceFeedback {
    
    @TableId(type = IdType.AUTO)
    private Integer id;
    
    private Integer merchantId;
    
    private Integer recordId;
    
    private Integer userId;
    
    private Integer appointmentId;
    
    private String feedbackType;
    
    private String content;
    
    @TableField(typeHandler = com.baomidou.mybatisplus.extension.handlers.JacksonTypeHandler.class)
    private List<String> photos;
    
    private String contactInfo;
    
    private String responseStatus;
    
    private String responseContent;
    
    private Integer responderId;
    
    private LocalDateTime responseTime;
    
    private Integer satisfactionScore;
    
    private LocalDateTime createdAt;
    
    private LocalDateTime updatedAt;
}
