package com.petshop.service.pms.impl;

import com.petshop.service.pms.PmsServiceRecordService;

import com.petshop.dto.ServiceRecordDTO;
import com.petshop.dto.ServiceRecordCreateRequest;
import com.petshop.dto.ServiceRecordUpdateRequest;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import java.util.List;
import org.springframework.stereotype.Service;

@Service
public class PmsServiceRecordServiceImpl implements PmsServiceRecordService {

    @Override
    public ServiceRecordDTO create(ServiceRecordCreateRequest request, Integer merchantId) {
        return null;
    }

    @Override
    public ServiceRecordDTO update(Integer id, ServiceRecordUpdateRequest request, Integer merchantId) {
        return null;
    }

    @Override
    public ServiceRecordDTO getById(Integer id, Integer merchantId) {
        return null;
    }

    @Override
    public Page<ServiceRecordDTO> list(Integer merchantId, String status, String keyword, Pageable pageable) {
        return null;
    }

    @Override
    public List<ServiceRecordDTO> listByAppointmentId(Integer appointmentId, Integer merchantId) {
        return List.of();
    }

    @Override
    public void delete(Integer id, Integer merchantId) {
        // TODO
    }

    @Override
    public ServiceRecordDTO completeService(Integer id, Integer merchantId) {
        return null;
    }

    @Override
    public ServiceRecordDTO calculateQualityScore(Integer id) {
        return null;
    }

}