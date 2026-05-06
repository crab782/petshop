package com.petshop.service.impl.his;

import org.springframework.stereotype.Service;
import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import java.util.Map;

@Service
public class HisSurgeryServiceImpl implements HisSurgeryService {

    @Override
    public ApiResponse<Page<HisSurgeryRoom>> getSurgeryRooms(Long merchantId, String status, String roomType, Integer page, Integer size) {
        return new Page<>();
    }

    @Override
    public ApiResponse<HisSurgeryRoom> getSurgeryRoomById(Long id) {
        return null;
    }

    @Override
    public ApiResponse<Void> createSurgeryRoom(HisSurgeryRoom surgeryRoom) {
        return null;
    }

    @Override
    public ApiResponse<Void> updateSurgeryRoom(HisSurgeryRoom surgeryRoom) {
        return null;
    }

    @Override
    public ApiResponse<Void> deleteSurgeryRoom(Long id) {
        return null;
    }

    @Override
    public ApiResponse<HisSurgeryAppointment> createSurgeryAppointment(HisSurgeryAppointment appointment) {
        return null;
    }

    @Override
    public ApiResponse<HisSurgeryAppointment> updateSurgeryAppointment(HisSurgeryAppointment appointment) {
        return null;
    }

    @Override
    public ApiResponse<Page<HisSurgeryAppointment>> getSurgeryAppointments(Long merchantId, String status, Integer page, Integer size) {
        return new Page<>();
    }

    @Override
    public ApiResponse<HisSurgeryAppointment> getSurgeryAppointmentById(Long id) {
        return null;
    }

    @Override
    public ApiResponse<Void> confirmSurgeryAppointment(Long id, Long userId) {
        return null;
    }

    @Override
    public ApiResponse<Void> cancelSurgeryAppointment(Long id, String reason, Long userId) {
        return null;
    }

    @Override
    public ApiResponse<HisSurgeryRecord> createSurgeryRecord(HisSurgeryRecord record) {
        return null;
    }

    @Override
    public ApiResponse<HisSurgeryRecord> updateSurgeryRecord(HisSurgeryRecord record) {
        return null;
    }

    @Override
    public ApiResponse<Page<HisSurgeryRecord>> getSurgeryRecords(Long merchantId, Integer page, Integer size) {
        return new Page<>();
    }

    @Override
    public ApiResponse<HisSurgeryRecord> getSurgeryRecordById(Long id) {
        return null;
    }

    @Override
    public ApiResponse<Void> reviewSurgeryRecord(Long id, String status, Long reviewerId) {
        return null;
    }

    @Override
    public ApiResponse<Page<HisSurgeryInstrument>> getSurgeryInstruments(Long merchantId, String category, String status, Integer page, Integer size) {
        return new Page<>();
    }

    @Override
    public ApiResponse<HisSurgeryInstrument> getSurgeryInstrumentById(Long id) {
        return null;
    }

    @Override
    public ApiResponse<Void> createSurgeryInstrument(HisSurgeryInstrument instrument) {
        return null;
    }

    @Override
    public ApiResponse<Void> updateSurgeryInstrument(HisSurgeryInstrument instrument) {
        return null;
    }

    @Override
    public ApiResponse<Void> deleteSurgeryInstrument(Long id) {
        return null;
    }

    @Override
    public ApiResponse<Void> createDisinfectionRecord(HisDisinfectionRecord record) {
        return null;
    }

    @Override
    public ApiResponse<Page<HisDisinfectionRecord>> getDisinfectionRecords(Long merchantId, String objectType, Integer page, Integer size) {
        return new Page<>();
    }

    @Override
    public ApiResponse<Map<String, Object>> getSurgeryStats(Long merchantId, String startDate, String endDate) {
        return Map.of();
    }
}
