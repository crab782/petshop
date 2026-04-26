package com.petshop.service.pms.impl;

import com.petshop.dto.pms.TechnicianCommissionCreateRequest;
import com.petshop.dto.pms.TechnicianCommissionDTO;
import com.petshop.entity.pms.PmsTechnician;
import com.petshop.entity.pms.PmsTechnicianCommission;
import com.petshop.exception.BusinessException;
import com.petshop.mapper.pms.PmsTechnicianCommissionMapper;
import com.petshop.mapper.pms.PmsTechnicianMapper;
import com.petshop.service.pms.PmsTechnicianCommissionService;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.YearMonth;
import java.time.format.DateTimeFormatter;
import java.util.List;
import java.util.stream.Collectors;

@Service
@Slf4j
public class PmsTechnicianCommissionServiceImpl implements PmsTechnicianCommissionService {

    @Autowired
    private PmsTechnicianCommissionMapper commissionMapper;

    @Autowired
    private PmsTechnicianMapper technicianMapper;

    private static final DateTimeFormatter PERIOD_FORMATTER = DateTimeFormatter.ofPattern("yyyy-MM");

    @Override
    public List<TechnicianCommissionDTO> findByMerchantId(Integer merchantId) {
        log.info("查询商家佣金结算列表：merchantId={}", merchantId);
        List<PmsTechnicianCommission> commissions = commissionMapper.selectList(
            new com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper<PmsTechnicianCommission>()
                .eq(PmsTechnicianCommission::getMerchantId, merchantId)
                .orderByDesc(PmsTechnicianCommission::getSettlementDate)
        );
        return commissions.stream().map(this::convertToDTO).collect(Collectors.toList());
    }

    @Override
    public List<TechnicianCommissionDTO> findByTechnicianId(Integer technicianId, Integer merchantId) {
        log.info("查询技师佣金结算：technicianId={}, merchantId={}", technicianId, merchantId);
        List<PmsTechnicianCommission> commissions = commissionMapper.selectList(
            new com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper<PmsTechnicianCommission>()
                .eq(PmsTechnicianCommission::getTechnicianId, technicianId)
                .eq(PmsTechnicianCommission::getMerchantId, merchantId)
                .orderByDesc(PmsTechnicianCommission::getSettlementDate)
        );
        return commissions.stream().map(this::convertToDTO).collect(Collectors.toList());
    }

    @Override
    @Transactional
    public TechnicianCommissionDTO create(Integer merchantId, TechnicianCommissionCreateRequest request) {
        log.info("创建佣金结算：merchantId={}, technicianId={}", merchantId, request.getTechnicianId());

        PmsTechnician technician = technicianMapper.selectById(request.getTechnicianId());
        if (technician == null || !technician.getMerchantId().equals(merchantId)) {
            throw new BusinessException("技师不存在");
        }

        PmsTechnicianCommission commission = new PmsTechnicianCommission();
        commission.setMerchantId(merchantId);
        commission.setTechnicianId(request.getTechnicianId());
        commission.setSettlementPeriod(request.getSettlementPeriod());
        commission.setSettlementDate(request.getSettlementDate());
        commission.setTotalServices(request.getTotalServices());
        commission.setTotalRevenue(request.getTotalRevenue());

        BigDecimal baseCommission = calculateBaseCommission(technician, request.getTotalRevenue());
        commission.setBaseCommission(baseCommission);
        commission.setBonusCommission(request.getBonusCommission() != null ? request.getBonusCommission() : BigDecimal.ZERO);
        commission.setDeduction(request.getDeduction() != null ? request.getDeduction() : BigDecimal.ZERO);

        BigDecimal actualCommission = baseCommission
            .add(commission.getBonusCommission())
            .subtract(commission.getDeduction());
        if (actualCommission.compareTo(BigDecimal.ZERO) < 0) {
            actualCommission = BigDecimal.ZERO;
        }
        commission.setActualCommission(actualCommission);
        commission.setPaymentStatus(request.getPaymentStatus());

        commissionMapper.insert(commission);
        log.info("佣金结算创建成功：id={}", commission.getId());
        return convertToDTO(commission);
    }

    @Override
    public TechnicianCommissionDTO calculateCommission(Integer technicianId, Integer merchantId, String settlementPeriod) {
        log.info("计算技师佣金：technicianId={}, merchantId={}, period={}", technicianId, merchantId, settlementPeriod);

        PmsTechnician technician = technicianMapper.selectById(technicianId);
        if (technician == null || !technician.getMerchantId().equals(merchantId)) {
            throw new BusinessException("技师不存在");
        }

        YearMonth period = YearMonth.parse(settlementPeriod, PERIOD_FORMATTER);
        LocalDate startDate = period.atDay(1);
        LocalDate endDate = period.atEndOfMonth();

        PmsTechnicianCommission existing = commissionMapper.selectOne(
            new com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper<PmsTechnicianCommission>()
                .eq(PmsTechnicianCommission::getTechnicianId, technicianId)
                .eq(PmsTechnicianCommission::getMerchantId, merchantId)
                .eq(PmsTechnicianCommission::getSettlementPeriod, settlementPeriod)
        );

        if (existing != null) {
            throw new BusinessException("该结算周期的佣金已计算");
        }

        int totalServices = technician.getTotalServices() != null ? technician.getTotalServices() : 0;
        BigDecimal totalRevenue = technician.getTotalRevenue() != null ? technician.getTotalRevenue() : BigDecimal.ZERO;

        BigDecimal baseCommission = calculateBaseCommission(technician, totalRevenue);
        BigDecimal bonusCommission = calculateBonusCommission(technician, totalServices);
        BigDecimal deduction = BigDecimal.ZERO;

        BigDecimal actualCommission = baseCommission.add(bonusCommission).subtract(deduction);
        if (actualCommission.compareTo(BigDecimal.ZERO) < 0) {
            actualCommission = BigDecimal.ZERO;
        }

        PmsTechnicianCommission commission = new PmsTechnicianCommission();
        commission.setMerchantId(merchantId);
        commission.setTechnicianId(technicianId);
        commission.setSettlementPeriod(settlementPeriod);
        commission.setSettlementDate(LocalDate.now());
        commission.setTotalServices(totalServices);
        commission.setTotalRevenue(totalRevenue);
        commission.setBaseCommission(baseCommission);
        commission.setBonusCommission(bonusCommission);
        commission.setDeduction(deduction);
        commission.setActualCommission(actualCommission);
        commission.setPaymentStatus("pending");

        commissionMapper.insert(commission);
        log.info("佣金自动计算成功：id={}, actualCommission={}", commission.getId(), actualCommission);
        return convertToDTO(commission);
    }

    @Override
    @Transactional
    public void delete(Integer id, Integer merchantId) {
        log.info("删除佣金结算：id={}, merchantId={}", id, merchantId);
        PmsTechnicianCommission commission = commissionMapper.selectById(id);
        if (commission == null) {
            throw new BusinessException("佣金结算记录不存在");
        }
        if (!commission.getMerchantId().equals(merchantId)) {
            throw new BusinessException("无权删除其他商家的佣金结算");
        }
        if ("paid".equals(commission.getPaymentStatus())) {
            throw new BusinessException("已支付的佣金结算不能删除");
        }

        commissionMapper.deleteById(id);
        log.info("佣金结算删除成功：id={}", id);
    }

    private BigDecimal calculateBaseCommission(PmsTechnician technician, BigDecimal revenue) {
        BigDecimal commissionRate = technician.getCommissionRate() != null ? 
            technician.getCommissionRate() : BigDecimal.ZERO;
        return revenue.multiply(commissionRate).divide(new BigDecimal("100"), 2, BigDecimal.ROUND_HALF_UP);
    }

    private BigDecimal calculateBonusCommission(PmsTechnician technician, int totalServices) {
        BigDecimal bonus = BigDecimal.ZERO;
        if (totalServices >= 100) {
            bonus = bonus.add(new BigDecimal("500"));
        } else if (totalServices >= 50) {
            bonus = bonus.add(new BigDecimal("200"));
        }
        return bonus;
    }

    private TechnicianCommissionDTO convertToDTO(PmsTechnicianCommission commission) {
        TechnicianCommissionDTO dto = new TechnicianCommissionDTO();
        dto.setId(commission.getId());
        dto.setTechnicianId(commission.getTechnicianId());
        dto.setSettlementPeriod(commission.getSettlementPeriod());
        dto.setSettlementDate(commission.getSettlementDate());
        dto.setTotalServices(commission.getTotalServices());
        dto.setTotalRevenue(commission.getTotalRevenue());
        dto.setBaseCommission(commission.getBaseCommission());
        dto.setBonusCommission(commission.getBonusCommission());
        dto.setDeduction(commission.getDeduction());
        dto.setActualCommission(commission.getActualCommission());
        dto.setPaymentStatus(commission.getPaymentStatus());
        dto.setPaymentDate(commission.getPaymentDate());
        dto.setNotes(commission.getNotes());
        dto.setCreatedAt(commission.getCreatedAt());

        PmsTechnician technician = technicianMapper.selectById(commission.getTechnicianId());
        if (technician != null) {
            dto.setTechnicianName(technician.getName());
        }

        return dto;
    }
}
