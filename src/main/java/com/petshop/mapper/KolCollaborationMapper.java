package com.petshop.mapper;

import com.baomidou.mybatisplus.core.mapper.BaseMapper;
import com.petshop.entity.KolCollaboration;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Param;
import org.apache.ibatis.annotations.Select;

import java.util.List;

@Mapper
public interface KolCollaborationMapper extends BaseMapper<KolCollaboration> {

    @Select("SELECT * FROM kol_collaboration WHERE kol_name = #{kolName}")
    List<KolCollaboration> selectByKolName(@Param("kolName") String kolName);

    @Select("SELECT * FROM kol_collaboration WHERE merchant_id = #{merchantId}")
    List<KolCollaboration> selectByMerchantId(@Param("merchantId") Long merchantId);

    @Select("SELECT * FROM kol_collaboration WHERE status = #{status}")
    List<KolCollaboration> selectByStatus(@Param("status") String status);

    @Select("SELECT * FROM kol_collaboration WHERE settlement_status = #{settlementStatus}")
    List<KolCollaboration> selectBySettlementStatus(@Param("settlementStatus") String settlementStatus);

    @Select("SELECT * FROM kol_collaboration WHERE kol_platform = #{platform}")
    List<KolCollaboration> selectByPlatform(@Param("platform") String platform);
}
