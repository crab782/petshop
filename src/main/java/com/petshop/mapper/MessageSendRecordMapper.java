package com.petshop.mapper;

import com.baomidou.mybatisplus.core.mapper.BaseMapper;
import com.petshop.entity.MessageSendRecord;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Param;
import org.apache.ibatis.annotations.Select;

import java.time.LocalDateTime;
import java.util.List;

@Mapper
public interface MessageSendRecordMapper extends BaseMapper<MessageSendRecord> {

    @Select("SELECT * FROM message_send_record WHERE message_id = #{messageId} ORDER BY created_at DESC")
    List<MessageSendRecord> findByMessageId(@Param("messageId") Long messageId);

    @Select("SELECT * FROM message_send_record WHERE message_id = #{messageId} AND channel = #{channel} ORDER BY created_at DESC LIMIT 1")
    MessageSendRecord findLatestByMessageIdAndChannel(@Param("messageId") Long messageId, @Param("channel") String channel);

    @Select("SELECT * FROM message_send_record WHERE status = 'failed' AND retry_count < max_retry AND next_retry_time <= #{now}")
    List<MessageSendRecord> findRetryableRecords(@Param("now") LocalDateTime now);

    @Select("SELECT COUNT(*) FROM message_send_record WHERE status = #{status} AND send_time BETWEEN #{startTime} AND #{endTime}")
    int countByStatusAndTimeRange(@Param("status") String status, 
                                   @Param("startTime") LocalDateTime startTime, 
                                   @Param("endTime") LocalDateTime endTime);

    @Select("SELECT * FROM message_send_record WHERE external_id = #{externalId}")
    MessageSendRecord findByExternalId(@Param("externalId") String externalId);
}
