package com.petshop.service.impl.bi;

import com.petshop.entity.bi.BiCollectionLog;
import com.petshop.entity.bi.BiCollectionTask;
import com.petshop.dto.bi.BiCollectionTaskDTO;
import com.petshop.service.bi.BiCollectionService;
import com.baomidou.mybatisplus.core.metadata.IPage;

import org.springframework.stereotype.Service;
import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;

@Service
public class BiCollectionServiceImpl implements BiCollectionService {

    @Override
    public void manualTriggerCollection(String collectionType) {
        // TODO: implement
    }

    @Override
    public IPage<BiCollectionLog> getCollectionLogs(Page<BiCollectionLog> page, String taskType, String status, LocalDateTime startTime, LocalDateTime endTime) {
        return new Page<>();
    }

    @Override
    public IPage<BiCollectionTask> getCollectionTasks(Page<BiCollectionTask> page) {
        return new Page<>();
    }

    @Override
    public BiCollectionTask createCollectionTask(BiCollectionTaskDTO taskDTO) {
        return List.of();
    }

    @Override
    public BiCollectionTask updateCollectionTask(Long taskId, BiCollectionTaskDTO taskDTO) {
        return List.of();
    }

    @Override
    public void deleteCollectionTask(Long taskId) {
        // TODO: implement
    }

    @Override
    public void executeCollectionTask(Long taskId) {
        // TODO: implement
    }

    @Override
    public void collectUserData() {
        // TODO: implement
    }

    @Override
    public void collectMerchantData() {
        // TODO: implement
    }

    @Override
    public void collectProductData() {
        // TODO: implement
    }

    @Override
    public void collectOrderData() {
        // TODO: implement
    }

    @Override
    public void collectServiceData() {
        // TODO: implement
    }

    @Override
    public void collectMarketingData() {
        // TODO: implement
    }

    @Override
    public void deduplicate(String targetTable) {
        // TODO: implement
    }

    @Override
    public void handleOutliers(String targetTable) {
        // TODO: implement
    }

    @Override
    public void fillMissingValues(String targetTable) {
        // TODO: implement
    }

    @Override
    public void unifyFormat(String targetTable) {
        // TODO: implement
    }
}
