package com.petshop.mapper;

import com.baomidou.mybatisplus.core.mapper.BaseMapper;
import com.petshop.entity.Queue;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Param;
import org.apache.ibatis.annotations.Select;
import org.apache.ibatis.annotations.Update;

import java.util.List;

@Mapper
public interface QueueMapper extends BaseMapper<Queue> {

    @Select("SELECT q.*, a.appointment_time, u.username, u.phone FROM queue q " +
            "LEFT JOIN appointment a ON q.appointment_id = a.id " +
            "LEFT JOIN user u ON a.user_id = u.id " +
            "WHERE q.merchant_id = #{merchantId} AND q.status IN ('waiting', 'called') " +
            "ORDER BY q.queue_number")
    List<Queue> selectWaitingQueue(@Param("merchantId") Integer merchantId);

    @Select("SELECT MAX(queue_number) FROM queue WHERE merchant_id = #{merchantId} AND DATE(check_in_at) = CURDATE()")
    Integer selectMaxQueueNumberToday(@Param("merchantId") Integer merchantId);

    @Select("SELECT COUNT(*) + 1 FROM queue WHERE merchant_id = #{merchantId} AND status = 'waiting' AND queue_number < " +
            "(SELECT queue_number FROM queue WHERE appointment_id = #{appointmentId})")
    Integer selectQueuePosition(@Param("merchantId") Integer merchantId, @Param("appointmentId") Integer appointmentId);

    @Select("SELECT q.*, a.appointment_time, u.username, u.phone FROM queue q " +
            "LEFT JOIN appointment a ON q.appointment_id = a.id " +
            "LEFT JOIN user u ON a.user_id = u.id " +
            "WHERE q.appointment_id = #{appointmentId}")
    Queue selectByAppointmentId(@Param("appointmentId") Integer appointmentId);

    @Update("UPDATE queue SET status = 'called', called_at = NOW() WHERE id = #{id}")
    int callQueue(@Param("id") Integer id);

    @Update("UPDATE queue SET status = 'served', served_at = NOW() WHERE id = #{id}")
    int serveQueue(@Param("id") Integer id);

    @Select("SELECT q.*, a.appointment_time, u.username, u.phone FROM queue q " +
            "LEFT JOIN appointment a ON q.appointment_id = a.id " +
            "LEFT JOIN user u ON a.user_id = u.id " +
            "WHERE q.merchant_id = #{merchantId} AND DATE(q.check_in_at) = CURDATE() " +
            "ORDER BY q.queue_number DESC")
    List<Queue> selectTodayQueueByMerchantId(@Param("merchantId") Integer merchantId);
}
