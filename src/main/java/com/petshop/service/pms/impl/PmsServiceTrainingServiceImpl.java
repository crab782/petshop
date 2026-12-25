package com.petshop.service.pms.impl;

import com.petshop.service.pms.PmsServiceTrainingService;
import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.petshop.dto.pms.ServiceTrainingDTO;
import com.petshop.entity.pms.PmsServiceTraining;
import com.baomidou.mybatisplus.extension.service.IService;
import org.springframework.data.domain.Pageable;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;
import org.springframework.stereotype.Service;
import com.baomidou.mybatisplus.extension.service.impl.ServiceImpl;
import com.baomidou.mybatisplus.core.mapper.BaseMapper;

@Service
public class PmsServiceTrainingServiceImpl extends ServiceImpl<BaseMapper<PmsServiceTraining>, PmsServiceTraining> implements PmsServiceTrainingService {

    public PmsServiceTrainingServiceImpl() { super(); }

    @Override
    public Page<PmsServiceTraining> listTrainings(String trainingType, String status, String keyword, LocalDateTime startDate, LocalDateTime endDate, Pageable pageable) {
        return null;
    }

    @Override
    public PmsServiceTraining getById(Integer id) {
        return null;
    }

    @Override
    public PmsServiceTraining create(PmsServiceTraining training) {
        return null;
    }

    @Override
    public PmsServiceTraining update(Integer id, PmsServiceTraining training) {
        return null;
    }

    @Override
    public void delete(Integer id) {
        // TODO
    }

    @Override
    public void batchDelete(List<Integer> ids) {
        // TODO
    }

    @Override
    public void updateStatus(Integer id, String status) {
        // TODO
    }

    @Override
    public void startTraining(Integer id) {
        // TODO
    }

    @Override
    public void completeTraining(Integer id) {
        // TODO
    }

    @Override
    public void cancelTraining(Integer id, String reason) {
        // TODO
    }

    @Override
    public long countByStatus(String status) {
        return 0L;
    }

    @Override
    public Map<String, Long> countByTrainingType() {
        return Map.of();
    }

    @Override
    public List<PmsServiceTraining> listUpcomingTrainings(int days) {
        return List.of();
    }

    @Override
    public List<PmsServiceTraining> listOngoingTrainings() {
        return List.of();
    }

    @Override
    public ServiceTrainingDTO getTrainingOverview() {
        return null;
    }

    @Override
    public Integer countParticipants(Integer trainingId) {
        return 0;
    }

    @Override
    public Double calculateAverageScore(Integer trainingId) {
        return 0.0;
    }

}