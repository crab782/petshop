package com.petshop.service.his;

import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.petshop.dto.ApiResponse;
import com.petshop.entity.his.*;

import java.util.List;
import java.util.Map;

/**
 * HIS 手术室管理 Service 接口
 * 提供手术室、手术预约、手术记录等业务处理
 */
public interface HisSurgeryService {

    /**
     * 获取手术室列表
     *
     * @param merchantId 商家 ID
     * @param status     状态筛选（可选）
     * @param roomType   类型筛选（可选）
     * @param page       页码
     * @param size       每页大小
     * @return 手术室分页列表
     */
    ApiResponse<Page<HisSurgeryRoom>> getSurgeryRooms(Long merchantId, String status, String roomType, Integer page, Integer size);

    /**
     * 获取手术室详情
     *
     * @param id 手术室 ID
     * @return 手术室详情
     */
    ApiResponse<HisSurgeryRoom> getSurgeryRoomById(Long id);

    /**
     * 创建手术室
     *
     * @param surgeryRoom 手术室信息
     * @return 操作结果
     */
    ApiResponse<Void> createSurgeryRoom(HisSurgeryRoom surgeryRoom);

    /**
     * 更新手术室信息
     *
     * @param surgeryRoom 手术室信息
     * @return 操作结果
     */
    ApiResponse<Void> updateSurgeryRoom(HisSurgeryRoom surgeryRoom);

    /**
     * 删除手术室
     *
     * @param id 手术室 ID
     * @return 操作结果
     */
    ApiResponse<Void> deleteSurgeryRoom(Long id);

    /**
     * 创建手术预约
     *
     * @param appointment 手术预约信息
     * @return 操作结果
     */
    ApiResponse<HisSurgeryAppointment> createSurgeryAppointment(HisSurgeryAppointment appointment);

    /**
     * 更新手术预约
     *
     * @param appointment 手术预约信息
     * @return 操作结果
     */
    ApiResponse<HisSurgeryAppointment> updateSurgeryAppointment(HisSurgeryAppointment appointment);

    /**
     * 获取手术预约列表
     *
     * @param merchantId 商家 ID
     * @param status     状态筛选
     * @param page       页码
     * @param size       每页大小
     * @return 手术预约分页列表
     */
    ApiResponse<Page<HisSurgeryAppointment>> getSurgeryAppointments(Long merchantId, String status, Integer page, Integer size);

    /**
     * 获取手术预约详情
     *
     * @param id 手术预约 ID
     * @return 手术预约详情
     */
    ApiResponse<HisSurgeryAppointment> getSurgeryAppointmentById(Long id);

    /**
     * 确认手术预约
     *
     * @param id     手术预约 ID
     * @param userId 操作人 ID
     * @return 操作结果
     */
    ApiResponse<Void> confirmSurgeryAppointment(Long id, Long userId);

    /**
     * 取消手术预约
     *
     * @param id     手术预约 ID
     * @param reason 取消原因
     * @param userId 操作人 ID
     * @return 操作结果
     */
    ApiResponse<Void> cancelSurgeryAppointment(Long id, String reason, Long userId);

    /**
     * 创建手术记录
     *
     * @param record 手术记录信息
     * @return 操作结果
     */
    ApiResponse<HisSurgeryRecord> createSurgeryRecord(HisSurgeryRecord record);

    /**
     * 更新手术记录
     *
     * @param record 手术记录信息
     * @return 操作结果
     */
    ApiResponse<HisSurgeryRecord> updateSurgeryRecord(HisSurgeryRecord record);

    /**
     * 获取手术记录列表
     *
     * @param merchantId 商家 ID
     * @param page       页码
     * @param size       每页大小
     * @return 手术记录分页列表
     */
    ApiResponse<Page<HisSurgeryRecord>> getSurgeryRecords(Long merchantId, Integer page, Integer size);

    /**
     * 获取手术记录详情
     *
     * @param id 手术记录 ID
     * @return 手术记录详情
     */
    ApiResponse<HisSurgeryRecord> getSurgeryRecordById(Long id);

    /**
     * 审核手术记录
     *
     * @param id         手术记录 ID
     * @param status     审核状态（approved/rejected）
     * @param reviewerId 审核人 ID
     * @return 操作结果
     */
    ApiResponse<Void> reviewSurgeryRecord(Long id, String status, Long reviewerId);

    /**
     * 获取手术器械列表
     *
     * @param merchantId 商家 ID
     * @param category   类别筛选
     * @param status     状态筛选
     * @param page       页码
     * @param size       每页大小
     * @return 手术器械分页列表
     */
    ApiResponse<Page<HisSurgeryInstrument>> getSurgeryInstruments(Long merchantId, String category, String status, Integer page, Integer size);

    /**
     * 获取手术器械详情
     *
     * @param id 手术器械 ID
     * @return 手术器械详情
     */
    ApiResponse<HisSurgeryInstrument> getSurgeryInstrumentById(Long id);

    /**
     * 创建手术器械
     *
     * @param instrument 手术器械信息
     * @return 操作结果
     */
    ApiResponse<Void> createSurgeryInstrument(HisSurgeryInstrument instrument);

    /**
     * 更新手术器械
     *
     * @param instrument 手术器械信息
     * @return 操作结果
     */
    ApiResponse<Void> updateSurgeryInstrument(HisSurgeryInstrument instrument);

    /**
     * 删除手术器械
     *
     * @param id 手术器械 ID
     * @return 操作结果
     */
    ApiResponse<Void> deleteSurgeryInstrument(Long id);

    /**
     * 创建消毒记录
     *
     * @param record 消毒记录信息
     * @return 操作结果
     */
    ApiResponse<HisDisinfectionRecord> createDisinfectionRecord(HisDisinfectionRecord record);

    /**
     * 获取消毒记录列表
     *
     * @param merchantId 商家 ID
     * @param objectType 对象类型（room/instrument）
     * @param page       页码
     * @param size       每页大小
     * @return 消毒记录分页列表
     */
    ApiResponse<Page<HisDisinfectionRecord>> getDisinfectionRecords(Long merchantId, String objectType, Integer page, Integer size);

    /**
     * 获取手术室统计信息
     *
     * @param merchantId 商家 ID
     * @param startDate  开始日期
     * @param endDate    结束日期
     * @return 统计信息
     */
    ApiResponse<Map<String, Object>> getSurgeryStats(Long merchantId, String startDate, String endDate);
}
