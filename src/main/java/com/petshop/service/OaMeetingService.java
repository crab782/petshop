package com.petshop.service;

import com.baomidou.mybatisplus.extension.service.IService;
import com.petshop.dto.OaMeetingDTO;
import com.petshop.dto.OaMeetingRequest;
import com.petshop.entity.OaMeeting;

import java.time.LocalDateTime;
import java.util.List;

/**
 * 会议管理服务接口
 * 功能：会议预约、冲突检测、会议签到、会议纪要
 */
public interface OaMeetingService extends IService<OaMeeting> {
    
    /**
     * 创建会议（包含冲突检测）
     *
     * @param request 会议创建请求
     * @param merchantId 商家 ID
     * @param userId 用户 ID
     * @return 会议 ID
     */
    Long createMeeting(OaMeetingRequest request, Long merchantId, Long userId);
    
    /**
     * 更新会议信息
     *
     * @param meetingId 会议 ID
     * @param request 会议更新请求
     * @param userId 用户 ID
     * @return 是否更新成功
     */
    boolean updateMeeting(Long meetingId, OaMeetingRequest request, Long userId);
    
    /**
     * 取消会议
     *
     * @param meetingId 会议 ID
     * @param userId 用户 ID
     * @return 是否取消成功
     */
    boolean cancelMeeting(Long meetingId, Long userId);
    
    /**
     * 添加会议纪要
     *
     * @param meetingId 会议 ID
     * @param content 纪要内容
     * @param userId 用户 ID
     * @return 是否添加成功
     */
    boolean addMinutes(Long meetingId, String content, Long userId);
    
    /**
     * 会议签到
     *
     * @param meetingId 会议 ID
     * @param userId 用户 ID
     * @return 是否签到成功
     */
    boolean checkIn(Long meetingId, Long userId);
    
    /**
     * 获取我的会议
     *
     * @param merchantId 商家 ID
     * @param userId 用户 ID
     * @param status 会议状态
     * @return 会议列表
     */
    List<OaMeetingDTO> getMyMeetings(Long merchantId, Long userId, String status);
    
    /**
     * 获取即将召开的会议
     *
     * @param merchantId 商家 ID
     * @param userId 用户 ID
     * @return 会议列表
     */
    List<OaMeetingDTO> getUpcomingMeetings(Long merchantId, Long userId);
    
    /**
     * 获取指定时间范围内的会议
     *
     * @param merchantId 商家 ID
     * @param userId 用户 ID
     * @param startTime 开始时间
     * @param endTime 结束时间
     * @return 会议列表
     */
    List<OaMeetingDTO> getMeetingsInRange(Long merchantId, Long userId, LocalDateTime startTime, LocalDateTime endTime);
    
    /**
     * 获取会议详情
     *
     * @param meetingId 会议 ID
     * @param userId 用户 ID
     * @return 会议详情
     */
    OaMeetingDTO getMeetingDetail(Long meetingId, Long userId);
    
    /**
     * 检查会议时间是否冲突
     *
     * @param meetingRoomId 会议室 ID
     * @param startTime 开始时间
     * @param endTime 结束时间
     * @param excludeMeetingId 排除的会议 ID（更新时使用）
     * @return 是否冲突
     */
    boolean hasTimeConflict(Integer meetingRoomId, LocalDateTime startTime, LocalDateTime endTime, Long excludeMeetingId);
    
    /**
     * 发送会议提醒
     */
    void sendReminders();
}
