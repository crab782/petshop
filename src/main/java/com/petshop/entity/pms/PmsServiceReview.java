package com.petshop.entity.pms;

import com.baomidou.mybatisplus.annotation.IdType;
import com.baomidou.mybatisplus.annotation.TableId;
import com.baomidou.mybatisplus.annotation.TableField;
import com.baomidou.mybatisplus.annotation.TableName;
import lombok.Data;
import java.time.LocalDateTime;
import java.util.List;

@Data
@TableName("pms_service_review")
public class PmsServiceReview {
    
    @TableId(type = IdType.AUTO)
    private Integer id;
    
    private Integer merchantId;
    
    private Integer userId;
    
    private Integer appointmentId;
    
    private Integer recordId;
    
    private Integer serviceItemId;
    
    private Integer technicianId;
    
    private Integer overallRating;
    
    private Integer serviceRating;
    
    private Integer environmentRating;
    
    private Integer attitudeRating;
    
    private Integer skillRating;
    
    private String content;
    
    @TableField(typeHandler = com.baomidou.mybatisplus.extension.handlers.JacksonTypeHandler.class)
    private List<String> photos;
    
    @TableField(typeHandler = com.baomidou.mybatisplus.extension.handlers.JacksonTypeHandler.class)
    private List<String> videos;
    
    @TableField(typeHandler = com.baomidou.mybatisplus.extension.handlers.JacksonTypeHandler.class)
    private List<String> tags;
    
    private Integer isAnonymous;
    
    private String merchantResponse;
    
    private LocalDateTime responseTime;
    
    private Integer isVisible;
    
    private Integer helpCount;
    
    private LocalDateTime createdAt;
    
    private LocalDateTime updatedAt;
}
