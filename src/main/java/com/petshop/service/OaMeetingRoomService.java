package com.petshop.service;

import com.baomidou.mybatisplus.extension.service.IService;
import com.petshop.dto.oa.MeetingRoomDTO;
import com.petshop.dto.oa.MeetingRoomRequest;
import com.petshop.entity.OaMeetingRoom;

import java.time.LocalDateTime;
import java.util.List;

/**
 * 会议室管理服务接口
 * 功能：会议室管理、会议室查询、可用性检查
 */
public interface OaMeetingRoomService extends IService<OaMeetingRoom> {
    
    /**
     * 创建会议室
     *
     * @param request 会议室创建请求
     * @param merchantId 商家 ID
     * @param userId 用户 ID
     * @return 会议室 ID
     */
    Integer createMeetingRoom(MeetingRoomRequest request, Long merchantId, Long userId);
    
    /**
     * 更新会议室信息
     *
     * @param roomId 会议室 ID
     * @param request 会议室更新请求
     * @param userId 用户 ID
     * @return 是否更新成功
     */
    boolean updateMeetingRoom(Integer roomId, MeetingRoomRequest request, Long userId);
    
    /**
     * 删除会议室
     *
     * @param roomId 会议室 ID
     * @param userId 用户 ID
     * @return 是否删除成功
     */
    boolean deleteMeetingRoom(Integer roomId, Long userId);
    
    /**
     * 启用/禁用会议室
     *
     * @param roomId 会议室 ID
     * @param status 状态（0-禁用，1-启用）
     * @param userId 用户 ID
     * @return 是否更新成功
     */
    boolean toggleMeetingRoomStatus(Integer roomId, Integer status, Long userId);
    
    /**
     * 获取所有可用会议室
     *
     * @return 会议室列表
     */
    List<MeetingRoomDTO> getAvailableMeetingRooms();
    
    /**
     * 获取指定时间段的可用会议室
     *
     * @param startTime 开始时间
     * @param endTime 结束时间
     * @return 可用会议室列表
     */
    List<MeetingRoomDTO> getAvailableMeetingRoomsInRange(LocalDateTime startTime, LocalDateTime endTime);
    
    /**
     * 获取会议室详情
     *
     * @param roomId 会议室 ID
     * @return 会议室详情
     */
    MeetingRoomDTO getMeetingRoomDetail(Integer roomId);
    
    /**
     * 获取所有会议室（包含禁用）
     *
     * @return 会议室列表
     */
    List<MeetingRoomDTO> getAllMeetingRooms();
    
    /**
     * 检查会议室在指定时间段是否可用
     *
     * @param roomId 会议室 ID
     * @param startTime 开始时间
     * @param endTime 结束时间
     * @return 是否可用
     */
    boolean isMeetingRoomAvailable(Integer roomId, LocalDateTime startTime, LocalDateTime endTime);
    
    /**
     * 统计会议室使用次数
     *
     * @param roomId 会议室 ID
     * @param startDate 开始日期
     * @param endDate 结束日期
     * @return 使用次数
     */
    int countMeetingRoomUsage(Integer roomId, java.time.LocalDate startDate, java.time.LocalDate endDate);
}
