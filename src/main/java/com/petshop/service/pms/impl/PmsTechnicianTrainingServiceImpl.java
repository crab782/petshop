package com.petshop.service.pms.impl;

import com.petshop.dto.pms.TechnicianTrainingCreateRequest;
import com.petshop.dto.pms.TechnicianTrainingDTO;
import com.petshop.entity.pms.PmsTechnician;
import com.petshop.entity.pms.PmsTechnicianTraining;
import com.petshop.exception.BusinessException;
import com.petshop.mapper.pms.PmsTechnicianMapper;
import com.petshop.mapper.pms.PmsTechnicianTrainingMapper;
import com.petshop.service.pms.PmsTechnicianTrainingService;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.stream.Collectors;

@Service
@Slf4j
public class PmsTechnicianTrainingServiceImpl implements PmsTechnicianTrainingService {

    @Autowired
    private PmsTechnicianTrainingMapper trainingMapper;

    @Autowired
    private PmsTechnicianMapper technicianMapper;

    @Override
    public List<TechnicianTrainingDTO> findByMerchantId(Integer merchantId) {
        log.info("查询商家培训记录：merchantId={}", merchantId);
        List<PmsTechnicianTraining> trainings = trainingMapper.selectList(
            new com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper<PmsTechnicianTraining>()
                .eq(PmsTechnicianTraining::getMerchantId, merchantId)
                .orderByDesc(PmsTechnicianTraining::getStartDate)
        );
        return trainings.stream().map(this::convertToDTO).collect(Collectors.toList());
    }

    @Override
    public List<TechnicianTrainingDTO> findByTechnicianId(Integer technicianId, Integer merchantId) {
        log.info("查询技师培训记录：technicianId={}, merchantId={}", technicianId, merchantId);
        List<PmsTechnicianTraining> trainings = trainingMapper.selectList(
            new com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper<PmsTechnicianTraining>()
                .eq(PmsTechnicianTraining::getTechnicianId, technicianId)
                .eq(PmsTechnicianTraining::getMerchantId, merchantId)
                .orderByDesc(PmsTechnicianTraining::getStartDate)
        );
        return trainings.stream().map(this::convertToDTO).collect(Collectors.toList());
    }

    @Override
    @Transactional
    public TechnicianTrainingDTO create(Integer merchantId, TechnicianTrainingCreateRequest request) {
        log.info("创建培训记录：merchantId={}, technicianId={}", merchantId, request.getTechnicianId());

        PmsTechnician technician = technicianMapper.selectById(request.getTechnicianId());
        if (technician == null || !technician.getMerchantId().equals(merchantId)) {
            throw new BusinessException("技师不存在");
        }

        long duration = java.time.Duration.between(request.getStartDate(), request.getEndDate()).toHours();
        if (duration <= 0) {
            throw new BusinessException("培训结束时间必须大于开始时间");
        }

        PmsTechnicianTraining training = new PmsTechnicianTraining();
        training.setMerchantId(merchantId);
        training.setTechnicianId(request.getTechnicianId());
        training.setTrainingType(request.getTrainingType());
        training.setTrainingName(request.getTrainingName());
        training.setTrainingContent(request.getTrainingContent());
        training.setTrainer(request.getTrainer());
        training.setStartDate(request.getStartDate());
        training.setEndDate(request.getEndDate());
        training.setDuration(request.getDuration() != null ? request.getDuration() : (int) duration);
        training.setTrainingResult(request.getTrainingResult());
        training.setCertificateObtained(request.getCertificateObtained() != null ? request.getCertificateObtained() : 0);
        training.setTrainingCost(request.getTrainingCost() != null ? request.getTrainingCost() : java.math.BigDecimal.ZERO);
        training.setStatus(1);

        trainingMapper.insert(training);
        log.info("培训记录创建成功：id={}", training.getId());
        return convertToDTO(training);
    }

    @Override
    @Transactional
    public void delete(Integer id, Integer merchantId) {
        log.info("删除培训记录：id={}, merchantId={}", id, merchantId);
        PmsTechnicianTraining training = trainingMapper.selectById(id);
        if (training == null) {
            throw new BusinessException("培训记录不存在");
        }
        if (!training.getMerchantId().equals(merchantId)) {
            throw new BusinessException("无权删除其他商家的培训记录");
        }

        trainingMapper.deleteById(id);
        log.info("培训记录删除成功：id={}", id);
    }

    private TechnicianTrainingDTO convertToDTO(PmsTechnicianTraining training) {
        TechnicianTrainingDTO dto = new TechnicianTrainingDTO();
        dto.setId(training.getId());
        dto.setTechnicianId(training.getTechnicianId());
        dto.setTrainingType(training.getTrainingType());
        dto.setTrainingName(training.getTrainingName());
        dto.setTrainingContent(training.getTrainingContent());
        dto.setTrainer(training.getTrainer());
        dto.setStartDate(training.getStartDate());
        dto.setEndDate(training.getEndDate());
        dto.setDuration(training.getDuration());
        dto.setTrainingResult(training.getTrainingResult());
        dto.setCertificateObtained(training.getCertificateObtained());
        dto.setTrainingCost(training.getTrainingCost());
        dto.setStatus(training.getStatus());

        PmsTechnician technician = technicianMapper.selectById(training.getTechnicianId());
        if (technician != null) {
            dto.setTechnicianName(technician.getName());
        }

        return dto;
    }
}
