package com.petshop.mapper;

import com.baomidou.mybatisplus.core.mapper.BaseMapper;
import com.petshop.entity.Ticket;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Param;
import org.apache.ibatis.annotations.Select;

import java.util.List;

@Mapper
public interface TicketMapper extends BaseMapper<Ticket> {

    @Select("SELECT * FROM ticket WHERE assignee_id = #{assigneeId} ORDER BY priority DESC, created_at DESC")
    List<Ticket> findByAssigneeId(@Param("assigneeId") Long assigneeId);

    @Select("SELECT * FROM ticket WHERE status = #{status} ORDER BY priority DESC, created_at DESC")
    List<Ticket> findByStatus(@Param("status") String status);

    @Select("SELECT * FROM ticket WHERE merchant_id = #{merchantId} ORDER BY priority DESC, created_at DESC")
    List<Ticket> findByMerchantId(@Param("merchantId") Long merchantId);

    @Select("SELECT * FROM ticket WHERE creator_id = #{creatorId} ORDER BY created_at DESC")
    List<Ticket> findByCreatorId(@Param("creatorId") Long creatorId);

    @Select("SELECT COUNT(*) FROM ticket WHERE assignee_id = #{assigneeId} AND status IN ('pending', 'assigned', 'in_progress')")
    int countActiveByAssigneeId(@Param("assigneeId") Long assigneeId);

    @Select("SELECT COUNT(*) FROM ticket WHERE status = #{status}")
    int countByStatus(@Param("status") String status);
}
