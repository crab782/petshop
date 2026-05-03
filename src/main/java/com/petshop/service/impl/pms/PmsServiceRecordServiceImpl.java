package com.petshop.service.impl.pms;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.petshop.dto.ServiceRecordDTO;
import com.petshop.dto.ServiceRecordCreateRequest;
import com.petshop.dto.ServiceRecordUpdateRequest;
import com.petshop.entity.Appointment;
import com.petshop.entity.Pet;
import com.petshop.entity.User;
import com.petshop.entity.pms.PmsServiceItem;
import com.petshop.entity.pms.PmsServiceRecord;
import com.petshop.entity.pms.PmsServiceRecordItem;
import com.petshop.exception.BadRequestException;
import com.petshop.exception.ResourceNotFoundException;
import com.petshop.mapper.AppointmentMapper;
import com.petshop.mapper.PetMapper;
import com.petshop.mapper.UserMapper;
import com.petshop.mapper.pms.PmsServiceItemMapper;
import com.petshop.mapper.pms.PmsServiceRecordItemMapper;
import com.petshop.mapper.pms.PmsServiceRecordMapper;
import com.petshop.service.pms.PmsServiceRecordService;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageImpl;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import jakarta.annotation.Resource;
import java.time.LocalDateTime;
import java.util.List;
import java.util.stream.Collectors;

@Slf4j
@Service
public class PmsServiceRecordServiceImpl implements PmsServiceRecordService {

    @Resource
    private PmsServiceRecordMapper serviceRecordMapper;
    
    @Resource
    private PmsServiceRecordItemMapper serviceRecordItemMapper;
    
    @Resource
    private PmsServiceItemMapper serviceItemMapper;
    
    @Resource
    private AppointmentMapper appointmentMapper;
    
    @Resource
    private UserMapper userMapper;
    
    @Resource
    private PetMapper petMapper;

    @Override
    @Transactional
    public ServiceRecordDTO create(ServiceRecordCreateRequest request, Integer merchantId) {
        Appointment appointment = appointmentMapper.selectById(request.getAppointmentId());
        if (appointment == null) {
            throw new ResourceNotFoundException("预约不存在");
        }
        
        if (!appointment.getMerchantId().equals(merchantId)) {
            throw new BadRequestException("无权操作该预约");
        }
        
        PmsServiceRecord record = new PmsServiceRecord();
        record.setMerchantId(merchantId);
        record.setAppointmentId(request.getAppointmentId());
        record.setUserId(appointment.getUserId());
        record.setPetId(appointment.getPetId());
        record.setTechnicianId(request.getTechnicianId());
        record.setServiceItemId(request.getServiceItemId());
        record.setRecordNo(generateRecordNo(merchantId));
        record.setStartTime(request.getStartTime() != null ? request.getStartTime() : LocalDateTime.now());
        record.setStatus("in_progress");
        
        serviceRecordMapper.insert(record);
        
        return convertToDTO(record);
    }

    @Override
    @Transactional
    public ServiceRecordDTO update(Integer id, ServiceRecordUpdateRequest request, Integer merchantId) {
        PmsServiceRecord record = serviceRecordMapper.selectById(id);
        if (record == null) {
            throw new ResourceNotFoundException("服务记录不存在");
        }
        
        if (!record.getMerchantId().equals(merchantId)) {
            throw new BadRequestException("无权操作该服务记录");
        }
        
        if (request.getEndTime() != null) {
            record.setEndTime(request.getEndTime());
            if (record.getStartTime() != null) {
                int duration = (int) java.time.Duration.between(record.getStartTime(), request.getEndTime()).toMinutes();
                record.setActualDuration(duration);
            }
        }
        
        if (request.getServiceResult() != null) {
            record.setServiceResult(request.getServiceResult());
        }
        
        if (request.getBeforePhotos() != null) {
            record.setBeforePhotos(request.getBeforePhotos());
        }
        
        if (request.getAfterPhotos() != null) {
            record.setAfterPhotos(request.getAfterPhotos());
        }
        
        if (request.getCustomerSatisfaction() != null) {
            record.setCustomerSatisfaction(request.getCustomerSatisfaction());
        }
        
        record.setUpdatedAt(LocalDateTime.now());
        serviceRecordMapper.updateById(record);
        
        return convertToDTO(record);
    }

    @Override
    public ServiceRecordDTO getById(Integer id, Integer merchantId) {
        PmsServiceRecord record = serviceRecordMapper.selectById(id);
        if (record == null) {
            throw new ResourceNotFoundException("服务记录不存在");
        }
        
        if (!record.getMerchantId().equals(merchantId)) {
            throw new BadRequestException("无权查看该服务记录");
        }
        
        return convertToDTO(record);
    }

    @Override
    public Page<ServiceRecordDTO> list(Integer merchantId, String status, String keyword, Pageable pageable) {
        com.baomidou.mybatisplus.extension.plugins.pagination.Page<PmsServiceRecord> page = 
            new com.baomidou.mybatisplus.extension.plugins.pagination.Page<>(
                pageable.getPageNumber() + 1, 
                pageable.getPageSize()
            );
        
        LambdaQueryWrapper<PmsServiceRecord> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(PmsServiceRecord::getMerchantId, merchantId);
        
        if (status != null && !status.isEmpty()) {
            wrapper.eq(PmsServiceRecord::getStatus, status);
        }
        
        if (keyword != null && !keyword.isEmpty()) {
            wrapper.and(w -> w.like(PmsServiceRecord::getRecordNo, keyword)
                          .or().like(PmsServiceRecord::getServiceResult, keyword));
        }
        
        wrapper.orderByDesc(PmsServiceRecord::getCreatedAt);
        
        com.baomidou.mybatisplus.extension.plugins.pagination.Page<PmsServiceRecord> result = 
            serviceRecordMapper.selectPage(page, wrapper);
        
        List<ServiceRecordDTO> dtoList = result.getRecords().stream()
            .map(this::convertToDTO)
            .collect(Collectors.toList());
        
        return new PageImpl<>(dtoList, pageable, result.getTotal());
    }

    @Override
    public List<ServiceRecordDTO> listByAppointmentId(Integer appointmentId, Integer merchantId) {
        LambdaQueryWrapper<PmsServiceRecord> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(PmsServiceRecord::getAppointmentId, appointmentId)
               .eq(PmsServiceRecord::getMerchantId, merchantId)
               .orderByDesc(PmsServiceRecord::getCreatedAt);
        
        List<PmsServiceRecord> records = serviceRecordMapper.selectList(wrapper);
        return records.stream().map(this::convertToDTO).collect(Collectors.toList());
    }

    @Override
    @Transactional
    public void delete(Integer id, Integer merchantId) {
        PmsServiceRecord record = serviceRecordMapper.selectById(id);
        if (record == null) {
            throw new ResourceNotFoundException("服务记录不存在");
        }
        
        if (!record.getMerchantId().equals(merchantId)) {
            throw new BadRequestException("无权删除该服务记录");
        }
        
        serviceRecordMapper.deleteById(id);
    }

    @Override
    @Transactional
    public ServiceRecordDTO completeService(Integer id, Integer merchantId) {
        PmsServiceRecord record = serviceRecordMapper.selectById(id);
        if (record == null) {
            throw new ResourceNotFoundException("服务记录不存在");
        }
        
        if (!record.getMerchantId().equals(merchantId)) {
            throw new BadRequestException("无权操作该服务记录");
        }
        
        record.setStatus("completed");
        record.setEndTime(LocalDateTime.now());
        
        if (record.getStartTime() != null) {
            int duration = (int) java.time.Duration.between(record.getStartTime(), record.getEndTime()).toMinutes();
            record.setActualDuration(duration);
        }
        
        record.setUpdatedAt(LocalDateTime.now());
        serviceRecordMapper.updateById(record);
        
        log.info("服务记录 {} 已完成，实际时长：{} 分钟", id, record.getActualDuration());
        
        return convertToDTO(record);
    }

    @Override
    @Transactional
    public ServiceRecordDTO calculateQualityScore(Integer id) {
        PmsServiceRecord record = serviceRecordMapper.selectById(id);
        if (record == null) {
            throw new ResourceNotFoundException("服务记录不存在");
        }
        
        java.math.BigDecimal baseScore = java.math.BigDecimal.valueOf(80);
        
        if (record.getActualDuration() != null && record.getStartTime() != null) {
            java.time.Duration expectedDuration = java.time.Duration.ofMinutes(
                record.getServiceItemId() != null ? 
                serviceItemMapper.selectById(record.getServiceItemId()).getDuration() : 60
            );
            java.time.Duration actualDuration = java.time.Duration.between(
                record.getStartTime(), 
                record.getEndTime() != null ? record.getEndTime() : LocalDateTime.now()
            );
            
            if (actualDuration.compareTo(expectedDuration) <= 0) {
                baseScore = baseScore.add(java.math.BigDecimal.valueOf(10));
            }
        }
        
        if (record.getCustomerSatisfaction() != null) {
            baseScore = baseScore.add(
                java.math.BigDecimal.valueOf(record.getCustomerSatisfaction() * 2)
            );
        }
        
        record.setQualityScore(baseScore.compareTo(java.math.BigDecimal.valueOf(100)) > 0 ? 
            java.math.BigDecimal.valueOf(100) : baseScore);
        record.setUpdatedAt(LocalDateTime.now());
        serviceRecordMapper.updateById(record);
        
        return convertToDTO(record);
    }

    private String generateRecordNo(Integer merchantId) {
        String date = java.time.LocalDate.now().toString().replace("-", "");
        String seq = String.format("%04d", serviceRecordMapper.selectCount(
            new LambdaQueryWrapper<PmsServiceRecord>()
                .eq(PmsServiceRecord::getMerchantId, merchantId)
                .like(PmsServiceRecord::getRecordNo, "SRV" + merchantId + date + "%")
        ) + 1);
        return "SRV" + merchantId + date + seq;
    }

    private ServiceRecordDTO convertToDTO(PmsServiceRecord record) {
        ServiceRecordDTO dto = new ServiceRecordDTO();
        dto.setId(record.getId());
        dto.setMerchantId(record.getMerchantId());
        dto.setAppointmentId(record.getAppointmentId());
        dto.setUserId(record.getUserId());
        dto.setPetId(record.getPetId());
        dto.setTechnicianId(record.getTechnicianId());
        dto.setServiceItemId(record.getServiceItemId());
        dto.setRecordNo(record.getRecordNo());
        dto.setStartTime(record.getStartTime());
        dto.setEndTime(record.getEndTime());
        dto.setActualDuration(record.getActualDuration());
        dto.setStatus(record.getStatus());
        dto.setServiceResult(record.getServiceResult());
        dto.setBeforePhotos(record.getBeforePhotos());
        dto.setAfterPhotos(record.getAfterPhotos());
        dto.setQualityScore(record.getQualityScore());
        dto.setCustomerSatisfaction(record.getCustomerSatisfaction());
        dto.setCreatedAt(record.getCreatedAt());
        dto.setUpdatedAt(record.getUpdatedAt());
        
        if (record.getAppointmentId() != null) {
            Appointment appointment = appointmentMapper.selectById(record.getAppointmentId());
            if (appointment != null) {
                dto.setAppointmentNo(String.valueOf(appointment.getId()));
            }
        }
        
        if (record.getUserId() != null) {
            User user = userMapper.selectById(record.getUserId());
            if (user != null) {
                dto.setUserName(user.getUsername());
            }
        }
        
        if (record.getPetId() != null) {
            Pet pet = petMapper.selectById(record.getPetId());
            if (pet != null) {
                dto.setPetName(pet.getName());
            }
        }
        
        if (record.getServiceItemId() != null) {
            PmsServiceItem item = serviceItemMapper.selectById(record.getServiceItemId());
            if (item != null) {
                dto.setServiceItemName(item.getName());
            }
        }
        
        return dto;
    }
}
