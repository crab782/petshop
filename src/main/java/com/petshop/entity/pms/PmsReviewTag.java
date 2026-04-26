package com.petshop.entity.pms;

import com.baomidou.mybatisplus.annotation.IdType;
import com.baomidou.mybatisplus.annotation.TableId;
import com.baomidou.mybatisplus.annotation.TableName;
import lombok.Data;
import java.time.LocalDateTime;

@Data
@TableName("pms_review_tag")
public class PmsReviewTag {
    
    @TableId(type = IdType.AUTO)
    private Integer id;
    
    private Integer merchantId;
    
    private String tagName;
    
    private String tagType;
    
    private String category;
    
    private Integer sortOrder;
    
    private Integer usageCount;
    
    private Integer status;
    
    private Integer isSystem;
    
    private LocalDateTime createdAt;
    
    private LocalDateTime updatedAt;
}
