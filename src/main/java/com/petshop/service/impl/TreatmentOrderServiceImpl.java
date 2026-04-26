package com.petshop.service.impl;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.baomidou.mybatisplus.core.metadata.IPage;
import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.baomidou.mybatisplus.extension.service.impl.ServiceImpl;
import com.petshop.entity.MedicalRecord;
import com.petshop.entity.PetService;
import com.petshop.entity.TreatmentOrder;
import com.petshop.exception.BadRequestException;
import com.petshop.exception.ResourceNotFoundException;
import com.petshop.mapper.MedicalRecordMapper;
import com.petshop.mapper.PetServiceMapper;
import com.petshop.mapper.TreatmentOrderMapper;
import com.petshop.service.TreatmentOrderService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

@Service
public class TreatmentOrderServiceImpl extends ServiceImpl<TreatmentOrderMapper, TreatmentOrder> implements TreatmentOrderService {

    @Autowired
    private TreatmentOrderMapper treatmentOrderMapper;

    @Autowired
    private MedicalRecordMapper medicalRecordMapper;

    @Autowired
    private PetServiceMapper serviceMapper;

    @Override
    @Transactional
    public TreatmentOrder createTreatmentOrder(TreatmentOrder treatmentOrder) {
        if (treatmentOrder.getMedicalRecordId() == null) {
            throw new BadRequestException("病历ID不能为空");
        }

        MedicalRecord medicalRecord = medicalRecordMapper.selectById(treatmentOrder.getMedicalRecordId());
        if (medicalRecord == null) {
            throw new ResourceNotFoundException("病历", "id", treatmentOrder.getMedicalRecordId());
        }

        if (treatmentOrder.getStatus() == null || treatmentOrder.getStatus().isEmpty()) {
            treatmentOrder.setStatus("pending");
        }

        if (treatmentOrder.getEstimatedAmount() == null) {
            treatmentOrder.setEstimatedAmount(BigDecimal.ZERO);
        }

        if (treatmentOrder.getActualAmount() == null) {
            treatmentOrder.setActualAmount(BigDecimal.ZERO);
        }

        treatmentOrderMapper.insert(treatmentOrder);
        return treatmentOrder;
    }

    @Override
    @Transactional
    public TreatmentOrder createFromMedicalRecord(Integer medicalRecordId, Integer serviceId, BigDecimal estimatedAmount, String notes) {
        MedicalRecord medicalRecord = medicalRecordMapper.selectById(medicalRecordId);
        if (medicalRecord == null) {
            throw new ResourceNotFoundException("病历", "id", medicalRecordId);
        }

        if (serviceId == null) {
            throw new BadRequestException("服务ID不能为空");
        }

        com.petshop.entity.PetService service = serviceMapper.selectById(serviceId);
        if (service == null) {
            throw new ResourceNotFoundException("服务", "id", serviceId);
        }

        if (estimatedAmount == null || estimatedAmount.compareTo(BigDecimal.ZERO) < 0) {
            estimatedAmount = service.getPrice();
        }

        TreatmentOrder treatmentOrder = new TreatmentOrder();
        treatmentOrder.setMedicalRecordId(medicalRecordId);
        treatmentOrder.setServiceId(serviceId);
        treatmentOrder.setEstimatedAmount(estimatedAmount);
        treatmentOrder.setActualAmount(BigDecimal.ZERO);
        treatmentOrder.setStatus("pending");
        treatmentOrder.setNotes(notes);

        treatmentOrderMapper.insert(treatmentOrder);
        return treatmentOrder;
    }

    @Override
    @Transactional
    public TreatmentOrder updateTreatmentOrder(TreatmentOrder treatmentOrder) {
        if (treatmentOrder.getId() == null) {
            throw new BadRequestException("治疗订单ID不能为空");
        }

        TreatmentOrder existingOrder = treatmentOrderMapper.selectById(treatmentOrder.getId());
        if (existingOrder == null) {
            throw new ResourceNotFoundException("治疗订单", "id", treatmentOrder.getId());
        }

        treatmentOrderMapper.updateById(treatmentOrder);
        return treatmentOrderMapper.selectById(treatmentOrder.getId());
    }

    @Override
    public TreatmentOrder findById(Integer id) {
        if (id == null) {
            throw new BadRequestException("治疗订单ID不能为空");
        }

        TreatmentOrder treatmentOrder = treatmentOrderMapper.selectById(id);
        if (treatmentOrder == null) {
            throw new ResourceNotFoundException("治疗订单", "id", id);
        }
        return treatmentOrder;
    }

    @Override
    public List<TreatmentOrder> findByMedicalRecordId(Integer medicalRecordId) {
        return treatmentOrderMapper.selectByMedicalRecordId(medicalRecordId);
    }

    @Override
    public List<TreatmentOrder> findByPetId(Integer petId) {
        if (petId == null) {
            throw new BadRequestException("宠物ID不能为空");
        }

        LambdaQueryWrapper<TreatmentOrder> wrapper = new LambdaQueryWrapper<>();
        wrapper.inSql(TreatmentOrder::getMedicalRecordId,
            "SELECT id FROM medical_record WHERE pet_id = " + petId);
        wrapper.orderByDesc(TreatmentOrder::getCreatedAt);

        return treatmentOrderMapper.selectList(wrapper);
    }

    @Override
    public IPage<TreatmentOrder> findByMedicalRecordId(Integer medicalRecordId, int page, int size) {
        Page<TreatmentOrder> pageParam = new Page<>(page, size);
        LambdaQueryWrapper<TreatmentOrder> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(TreatmentOrder::getMedicalRecordId, medicalRecordId);
        wrapper.orderByDesc(TreatmentOrder::getCreatedAt);

        return treatmentOrderMapper.selectPage(pageParam, wrapper);
    }

    @Override
    public IPage<TreatmentOrder> findByPetId(Integer petId, int page, int size) {
        if (petId == null) {
            throw new BadRequestException("宠物ID不能为空");
        }

        Page<TreatmentOrder> pageParam = new Page<>(page, size);
        LambdaQueryWrapper<TreatmentOrder> wrapper = new LambdaQueryWrapper<>();
        wrapper.inSql(TreatmentOrder::getMedicalRecordId,
            "SELECT id FROM medical_record WHERE pet_id = " + petId);
        wrapper.orderByDesc(TreatmentOrder::getCreatedAt);

        return treatmentOrderMapper.selectPage(pageParam, wrapper);
    }

    @Override
    public IPage<TreatmentOrder> findAll(int page, int size) {
        Page<TreatmentOrder> pageParam = new Page<>(page, size);
        LambdaQueryWrapper<TreatmentOrder> wrapper = new LambdaQueryWrapper<>();
        wrapper.orderByDesc(TreatmentOrder::getCreatedAt);

        return treatmentOrderMapper.selectPage(pageParam, wrapper);
    }

    @Override
    @Transactional
    public TreatmentOrder updateStatus(Integer id, String status) {
        TreatmentOrder treatmentOrder = findById(id);

        if (!isValidStatusTransition(treatmentOrder.getStatus(), status)) {
            throw new BadRequestException("不允许的状态转换: " + treatmentOrder.getStatus() + " -> " + status);
        }

        treatmentOrder.setStatus(status);
        treatmentOrderMapper.updateById(treatmentOrder);
        return treatmentOrderMapper.selectById(id);
    }

    @Override
    @Transactional
    public boolean deleteTreatmentOrder(Integer id) {
        TreatmentOrder treatmentOrder = findById(id);

        if (!"pending".equals(treatmentOrder.getStatus()) && !"cancelled".equals(treatmentOrder.getStatus())) {
            throw new BadRequestException("只有待处理或已取消的治疗订单才能删除");
        }

        return treatmentOrderMapper.deleteById(id) > 0;
    }

    @Override
    public BigDecimal calculateEstimatedAmount(Integer serviceId) {
        if (serviceId == null) {
            throw new BadRequestException("服务ID不能为空");
        }

        com.petshop.entity.PetService service = serviceMapper.selectById(serviceId);
        if (service == null) {
            throw new ResourceNotFoundException("服务", "id", serviceId);
        }

        return service.getPrice();
    }

    @Override
    @Transactional
    public void updateActualAmount(Integer id, BigDecimal actualAmount) {
        if (actualAmount == null || actualAmount.compareTo(BigDecimal.ZERO) < 0) {
            throw new BadRequestException("实际金额必须大于或等于0");
        }

        TreatmentOrder treatmentOrder = findById(id);
        treatmentOrder.setActualAmount(actualAmount);
        treatmentOrderMapper.updateById(treatmentOrder);
    }

    @Override
    public Map<String, Object> getCostEstimation(Integer medicalRecordId) {
        MedicalRecord medicalRecord = medicalRecordMapper.selectById(medicalRecordId);
        if (medicalRecord == null) {
            throw new ResourceNotFoundException("病历", "id", medicalRecordId);
        }

        List<TreatmentOrder> orders = treatmentOrderMapper.selectByMedicalRecordId(medicalRecordId);

        BigDecimal totalEstimated = BigDecimal.ZERO;
        BigDecimal totalActual = BigDecimal.ZERO;

        for (TreatmentOrder order : orders) {
            if (order.getEstimatedAmount() != null) {
                totalEstimated = totalEstimated.add(order.getEstimatedAmount());
            }
            if (order.getActualAmount() != null) {
                totalActual = totalActual.add(order.getActualAmount());
            }
        }

        Map<String, Object> result = new HashMap<>();
        result.put("medicalRecordId", medicalRecordId);
        result.put("totalEstimatedAmount", totalEstimated);
        result.put("totalActualAmount", totalActual);
        result.put("orderCount", orders.size());
        result.put("orders", orders);

        return result;
    }

    @Override
    public List<TreatmentOrder> findByStatus(String status) {
        if (status == null || status.isEmpty()) {
            throw new BadRequestException("状态不能为空");
        }

        LambdaQueryWrapper<TreatmentOrder> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(TreatmentOrder::getStatus, status);
        wrapper.orderByDesc(TreatmentOrder::getCreatedAt);

        return treatmentOrderMapper.selectList(wrapper);
    }

    @Override
    public IPage<TreatmentOrder> findByStatus(String status, int page, int size) {
        if (status == null || status.isEmpty()) {
            throw new BadRequestException("状态不能为空");
        }

        Page<TreatmentOrder> pageParam = new Page<>(page, size);
        LambdaQueryWrapper<TreatmentOrder> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(TreatmentOrder::getStatus, status);
        wrapper.orderByDesc(TreatmentOrder::getCreatedAt);

        return treatmentOrderMapper.selectPage(pageParam, wrapper);
    }

    @Override
    public Map<String, Object> getOrderStats(Integer medicalRecordId) {
        List<TreatmentOrder> orders = treatmentOrderMapper.selectByMedicalRecordId(medicalRecordId);

        long pendingCount = orders.stream().filter(o -> "pending".equals(o.getStatus())).count();
        long paidCount = orders.stream().filter(o -> "paid".equals(o.getStatus())).count();
        long completedCount = orders.stream().filter(o -> "completed".equals(o.getStatus())).count();
        long cancelledCount = orders.stream().filter(o -> "cancelled".equals(o.getStatus())).count();

        BigDecimal totalEstimated = orders.stream()
            .map(TreatmentOrder::getEstimatedAmount)
            .filter(amount -> amount != null)
            .reduce(BigDecimal.ZERO, BigDecimal::add);

        BigDecimal totalActual = orders.stream()
            .map(TreatmentOrder::getActualAmount)
            .filter(amount -> amount != null)
            .reduce(BigDecimal.ZERO, BigDecimal::add);

        Map<String, Object> result = new HashMap<>();
        result.put("totalCount", orders.size());
        result.put("pendingCount", pendingCount);
        result.put("paidCount", paidCount);
        result.put("completedCount", completedCount);
        result.put("cancelledCount", cancelledCount);
        result.put("totalEstimatedAmount", totalEstimated);
        result.put("totalActualAmount", totalActual);

        return result;
    }

    private boolean isValidStatusTransition(String currentStatus, String newStatus) {
        if (currentStatus == null || newStatus == null) {
            return false;
        }

        switch (currentStatus) {
            case "pending":
                return "paid".equals(newStatus) || "cancelled".equals(newStatus);
            case "paid":
                return "completed".equals(newStatus) || "cancelled".equals(newStatus);
            case "completed":
            case "cancelled":
                return false;
            default:
                return false;
        }
    }
}
