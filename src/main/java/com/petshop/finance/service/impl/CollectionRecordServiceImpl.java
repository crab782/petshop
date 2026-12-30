package com.petshop.finance.service.impl;

import com.petshop.finance.service.CollectionRecordService;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.petshop.finance.entity.CollectionRecord;
import com.petshop.finance.mapper.CollectionRecordMapper;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import jakarta.annotation.Resource;
import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

/**
 * 催收记录服务实现类
 */
@Service
public class CollectionRecordServiceImpl implements CollectionRecordService {

    @Resource
    private CollectionRecordMapper collectionRecordMapper;

    @Override
    @Transactional
    public CollectionRecord create(CollectionRecord record) {
        collectionRecordMapper.insert(record);
        return record;
    }

    @Override
    @Transactional
    public CollectionRecord update(CollectionRecord record) {
        collectionRecordMapper.updateById(record);
        return record;
    }

    @Override
    public CollectionRecord findById(Integer id) {
        return collectionRecordMapper.selectById(id);
    }

    @Override
    public List<CollectionRecord> findAll() {
        return collectionRecordMapper.selectList(null);
    }

    @Override
    public List<CollectionRecord> findByUserId(Integer userId) {
        return collectionRecordMapper.selectByUserId(userId);
    }

    @Override
    public List<CollectionRecord> findByMerchantId(Integer merchantId) {
        return collectionRecordMapper.selectByMerchantId(merchantId);
    }

    @Override
    public List<CollectionRecord> findByStatus(String status) {
        return collectionRecordMapper.selectByStatus(status);
    }

    @Override
    public List<CollectionRecord> findByMethod(String method) {
        return collectionRecordMapper.selectByMethod(method);
    }

    @Override
    public List<CollectionRecord> findByLoan(String loanType, Integer loanId) {
        return collectionRecordMapper.selectByLoan(loanType, loanId);
    }

    @Override
    public List<CollectionRecord> findByCollectorId(Integer collectorId) {
        return collectionRecordMapper.selectByCollectorId(collectorId);
    }

    @Override
    public List<CollectionRecord> findByOverdueDaysAbove(Integer days) {
        return collectionRecordMapper.selectByOverdueDaysAbove(days);
    }

    @Override
    public List<CollectionRecord> findByOverdueAmountAbove(BigDecimal amount) {
        return collectionRecordMapper.selectByOverdueAmountAbove(amount);
    }

    @Override
    public List<CollectionRecord> findUpcomingReminders(int days) {
        LocalDate startDate = LocalDate.now();
        LocalDate endDate = LocalDate.now().plusDays(days);
        return collectionRecordMapper.selectUpcomingPromisedPayments(startDate, endDate);
    }

    @Override
    @Transactional
    public CollectionRecord updateStatus(Integer id, String status, String note) {
        CollectionRecord record = collectionRecordMapper.selectById(id);
        if (record == null) {
            throw new RuntimeException("催收记录不存在");
        }
        record.setCollectionStatus(status);
        if (note != null && !note.isEmpty()) {
            String existingNote = record.getCollectionNote();
            String newNote = existingNote == null || existingNote.isEmpty()
                    ? note
                    : existingNote + "\n" + note;
            record.setCollectionNote(newNote);
        }
        collectionRecordMapper.updateById(record);
        return record;
    }

    @Override
    @Transactional
    public CollectionRecord setPromisedPaymentDate(Integer id, LocalDate promisedDate) {
        CollectionRecord record = collectionRecordMapper.selectById(id);
        if (record == null) {
            throw new RuntimeException("催收记录不存在");
        }
        record.setPromisedPaymentDate(promisedDate);
        collectionRecordMapper.updateById(record);
        return record;
    }

    @Override
    @Transactional
    public CollectionRecord assignCollector(Integer id, Integer collectorId) {
        CollectionRecord record = collectionRecordMapper.selectById(id);
        if (record == null) {
            throw new RuntimeException("催收记录不存在");
        }
        record.setCollectorId(collectorId);
        if ("pending".equals(record.getCollectionStatus())) {
            record.setCollectionStatus("in_progress");
        }
        collectionRecordMapper.updateById(record);
        return record;
    }

    @Override
    public Map<String, Object> getCollectionStatistics() {
        Map<String, Object> statistics = new HashMap<>();

        String[] statuses = {"pending", "in_progress", "completed", "failed"};
        Map<String, Integer> statusCounts = new HashMap<>();
        for (String status : statuses) {
            statusCounts.put(status, collectionRecordMapper.countByStatus(status));
        }
        statistics.put("statusCounts", statusCounts);

        String[] methods = {"phone", "sms", "visit", "legal"};
        Map<String, Integer> methodCounts = new HashMap<>();
        for (String method : methods) {
            List<CollectionRecord> records = collectionRecordMapper.selectByMethod(method);
            methodCounts.put(method, records.size());
        }
        statistics.put("methodCounts", methodCounts);

        List<CollectionRecord> allRecords = collectionRecordMapper.selectList(null);
        if (!allRecords.isEmpty()) {
            BigDecimal totalOverdueAmount = allRecords.stream()
                    .map(CollectionRecord::getOverdueAmount)
                    .reduce(BigDecimal.ZERO, BigDecimal::add);
            statistics.put("totalOverdueAmount", totalOverdueAmount);

            double avgOverdueDays = allRecords.stream()
                    .mapToInt(CollectionRecord::getOverdueDays)
                    .average()
                    .orElse(0.0);
            statistics.put("averageOverdueDays", avgOverdueDays);

            statistics.put("totalRecords", allRecords.size());
        } else {
            statistics.put("totalOverdueAmount", BigDecimal.ZERO);
            statistics.put("averageOverdueDays", 0.0);
            statistics.put("totalRecords", 0);
        }

        List<CollectionRecord> pendingRecords = collectionRecordMapper.selectByStatus("pending");
        if (!pendingRecords.isEmpty()) {
            BigDecimal pendingAmount = pendingRecords.stream()
                    .map(CollectionRecord::getOverdueAmount)
                    .reduce(BigDecimal.ZERO, BigDecimal::add);
            statistics.put("pendingAmount", pendingAmount);
            statistics.put("pendingCount", pendingRecords.size());
        } else {
            statistics.put("pendingAmount", BigDecimal.ZERO);
            statistics.put("pendingCount", 0);
        }

        List<CollectionRecord> completedRecords = collectionRecordMapper.selectByStatus("completed");
        if (!completedRecords.isEmpty()) {
            BigDecimal completedAmount = completedRecords.stream()
                    .map(CollectionRecord::getOverdueAmount)
                    .reduce(BigDecimal.ZERO, BigDecimal::add);
            statistics.put("completedAmount", completedAmount);
            statistics.put("completedCount", completedRecords.size());
        } else {
            statistics.put("completedAmount", BigDecimal.ZERO);
            statistics.put("completedCount", 0);
        }

        return statistics;
    }

    @Override
    public int countByStatus(String status) {
        return collectionRecordMapper.countByStatus(status);
    }

    @Override
    public int countByUserId(Integer userId) {
        return collectionRecordMapper.countByUserId(userId);
    }

    @Override
    public int countByMerchantId(Integer merchantId) {
        return collectionRecordMapper.countByMerchantId(merchantId);
    }

    @Override
    public BigDecimal sumOverdueAmountByUserId(Integer userId) {
        return collectionRecordMapper.sumOverdueAmountByUserId(userId);
    }

    @Override
    public BigDecimal sumOverdueAmountByMerchantId(Integer merchantId) {
        return collectionRecordMapper.sumOverdueAmountByMerchantId(merchantId);
    }

    @Override
    @Transactional
    public void delete(Integer id) {
        collectionRecordMapper.deleteById(id);
    }

    @Override
    @Transactional
    public void batchDelete(List<Integer> ids) {
        if (ids != null && !ids.isEmpty()) {
            collectionRecordMapper.deleteBatchIds(ids);
        }
    }

    @Override
    public boolean sendCollectionReminder(CollectionRecord record) {
        try {
            System.out.println("发送催收提醒: 记录ID=" + record.getId() +
                    ", 用户ID=" + record.getUserId() +
                    ", 逾期金额=" + record.getOverdueAmount() +
                    ", 逾期天数=" + record.getOverdueDays());

            return true;
        } catch (Exception e) {
            System.err.println("发送催收提醒失败: " + e.getMessage());
            return false;
        }
    }
}
