package com.petshop.mapper;

import com.baomidou.mybatisplus.core.mapper.BaseMapper;
import com.petshop.entity.CrmMarketingCampaign;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Param;
import org.apache.ibatis.annotations.Select;
import java.util.List;

@Mapper
public interface CrmMarketingCampaignMapper extends BaseMapper<CrmMarketingCampaign> {
    
    @Select("SELECT * FROM `crm_marketing_campaign` WHERE status = 'active' ORDER BY start_date DESC")
    List<CrmMarketingCampaign> selectAllActive();
    
    @Select("SELECT * FROM `crm_marketing_campaign` WHERE campaign_type = #{campaignType} AND status = 'active'")
    List<CrmMarketingCampaign> selectByType(@Param("campaignType") String campaignType);
}
