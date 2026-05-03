package com.petshop.service.impl.risk;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.petshop.dto.risk.PriceBaselineRequest;
import com.petshop.entity.risk.RiskPriceBaseline;
import com.petshop.mapper.risk.PriceBaselineMapper;
import com.petshop.service.risk.PriceBaselineService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.util.StringUtils;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

/**
 * 价格基准服务实现类
 * 负责价格基准库管理、价格基准查询等功能
 *
 * @author PetShop
 * @since 2026-04-26
 */
@Slf4j
@Service
@RequiredArgsConstructor
public class PriceBaselineServiceImpl implements PriceBaselineService {

    private final PriceBaselineMapper priceBaselineMapper;

    @Override
    @Transactional(rollbackFor = Exception.class)
    public RiskPriceBaseline create(PriceBaselineRequest.CreateRequest request) {
        RiskPriceBaseline baseline = new RiskPriceBaseline();
        baseline.setProductType(request.getProductType())
                .setCategoryId(request.getCategoryId())
                .setProductName(request.getProductName())
                .setBaselineType(request.getBaselineType())
                .setBaselinePrice(request.getBaselinePrice())
                .setMinPrice(request.getMinPrice())
                .setMaxPrice(request.getMaxPrice())
                .setSampleSize(request.getSampleSize() != null ? request.getSampleSize() : 0)
                .setDataSource(request.getDataSource() != null ? request.getDataSource() : "platform")
                .setUpdateFrequency(request.getUpdateFrequency() != null ? request.getUpdateFrequency() : "weekly")
                .setStatus("active")
                .setLastUpdatedAt(LocalDateTime.now());

        priceBaselineMapper.insert(baseline);
        log.info("创建价格基准成功，ID: {}, 商品类型：{}, 基准价格：{}", 
                baseline.getId(), baseline.getProductType(), baseline.getBaselinePrice());
        
        return baseline;
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public RiskPriceBaseline update(PriceBaselineRequest.UpdateRequest request) {
        RiskPriceBaseline baseline = priceBaselineMapper.selectById(request.getId());
        if (baseline == null) {
            throw new RuntimeException("价格基准不存在，ID: " + request.getId());
        }

        if (StringUtils.hasText(request.getProductType())) {
            baseline.setProductType(request.getProductType());
        }
        if (request.getCategoryId() != null) {
            baseline.setCategoryId(request.getCategoryId());
        }
        if (StringUtils.hasText(request.getProductName())) {
            baseline.setProductName(request.getProductName());
        }
        if (StringUtils.hasText(request.getBaselineType())) {
            baseline.setBaselineType(request.getBaselineType());
        }
        if (request.getBaselinePrice() != null) {
            baseline.setBaselinePrice(request.getBaselinePrice());
        }
        if (request.getMinPrice() != null) {
            baseline.setMinPrice(request.getMinPrice());
        }
        if (request.getMaxPrice() != null) {
            baseline.setMaxPrice(request.getMaxPrice());
        }
        if (request.getSampleSize() != null) {
            baseline.setSampleSize(request.getSampleSize());
        }
        if (StringUtils.hasText(request.getDataSource())) {
            baseline.setDataSource(request.getDataSource());
        }
        if (StringUtils.hasText(request.getUpdateFrequency())) {
            baseline.setUpdateFrequency(request.getUpdateFrequency());
        }
        if (StringUtils.hasText(request.getStatus())) {
            baseline.setStatus(request.getStatus());
        }

        priceBaselineMapper.updateById(baseline);
        log.info("更新价格基准成功，ID: {}", request.getId());
        
        return baseline;
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public void delete(Long id) {
        RiskPriceBaseline baseline = priceBaselineMapper.selectById(id);
        if (baseline == null) {
            throw new RuntimeException("价格基准不存在，ID: " + id);
        }

        priceBaselineMapper.deleteById(id);
        log.info("删除价格基准成功，ID: {}, 商品类型：{}", id, baseline.getProductType());
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public void batchImport(PriceBaselineRequest.BatchImportRequest request) {
        List<RiskPriceBaseline> baselines = new ArrayList<>();
        for (PriceBaselineRequest.CreateRequest createRequest : request.getBaselines()) {
            RiskPriceBaseline baseline = new RiskPriceBaseline();
            baseline.setProductType(createRequest.getProductType())
                    .setCategoryId(createRequest.getCategoryId())
                    .setProductName(createRequest.getProductName())
                    .setBaselineType(createRequest.getBaselineType())
                    .setBaselinePrice(createRequest.getBaselinePrice())
                    .setMinPrice(createRequest.getMinPrice())
                    .setMaxPrice(createRequest.getMaxPrice())
                    .setSampleSize(createRequest.getSampleSize() != null ? createRequest.getSampleSize() : 0)
                    .setDataSource(createRequest.getDataSource() != null ? createRequest.getDataSource() : "platform")
                    .setUpdateFrequency(createRequest.getUpdateFrequency() != null ? createRequest.getUpdateFrequency() : "weekly")
                    .setStatus("active")
                    .setLastUpdatedAt(LocalDateTime.now());
            baselines.add(baseline);
        }

        for (RiskPriceBaseline baseline : baselines) {
            priceBaselineMapper.insert(baseline);
        }
        
        log.info("批量导入价格基准成功，数量：{}", baselines.size());
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public void batchOperation(PriceBaselineRequest.BatchOperationRequest request) {
        for (Long id : request.getIds()) {
            RiskPriceBaseline baseline = priceBaselineMapper.selectById(id);
            if (baseline != null) {
                switch (request.getOperation()) {
                    case "enable":
                        baseline.setStatus("active");
                        break;
                    case "disable":
                        baseline.setStatus("inactive");
                        break;
                    case "delete":
                        priceBaselineMapper.deleteById(id);
                        break;
                    default:
                        log.warn("未知操作类型：{}", request.getOperation());
                }
            }
        }
        
        log.info("批量操作价格基准成功，操作类型：{}, 数量：{}", 
                request.getOperation(), request.getIds().size());
    }

    @Override
    public RiskPriceBaseline getById(Long id) {
        return priceBaselineMapper.selectById(id);
    }

    @Override
    public Page<RiskPriceBaseline> getPage(PriceBaselineRequest request) {
        Page<RiskPriceBaseline> page = new Page<>(request.getPageNum(), request.getPageSize());
        
        LambdaQueryWrapper<RiskPriceBaseline> wrapper = new LambdaQueryWrapper<>();
        
        if (StringUtils.hasText(request.getProductType())) {
            wrapper.eq(RiskPriceBaseline::getProductType, request.getProductType());
        }
        if (request.getCategoryId() != null) {
            wrapper.eq(RiskPriceBaseline::getCategoryId, request.getCategoryId());
        }
        if (StringUtils.hasText(request.getBaselineType())) {
            wrapper.eq(RiskPriceBaseline::getBaselineType, request.getBaselineType());
        }
        if (StringUtils.hasText(request.getDataSource())) {
            wrapper.eq(RiskPriceBaseline::getDataSource, request.getDataSource());
        }
        if (StringUtils.hasText(request.getStatus())) {
            wrapper.eq(RiskPriceBaseline::getStatus, request.getStatus());
        }
        if (StringUtils.hasText(request.getKeyword())) {
            wrapper.and(w -> w.like(RiskPriceBaseline::getProductType, request.getKeyword())
                    .or().like(RiskPriceBaseline::getProductName, request.getKeyword()));
        }
        
        wrapper.orderByDesc(RiskPriceBaseline::getSampleSize)
               .orderByDesc(RiskPriceBaseline::getCreatedAt);
        
        return priceBaselineMapper.selectPage(page, wrapper);
    }

    @Override
    public RiskPriceBaseline getByProductType(String productType, String baselineType) {
        return priceBaselineMapper.selectByProductType(productType, baselineType);
    }

    @Override
    public RiskPriceBaseline getByCategoryId(Integer categoryId) {
        return priceBaselineMapper.selectByCategoryId(categoryId);
    }

    @Override
    public List<RiskPriceBaseline> getAllEnabled() {
        return priceBaselineMapper.selectAllEnabled();
    }

    @Override
    public List<RiskPriceBaseline> getByProductType(String productType) {
        LambdaQueryWrapper<RiskPriceBaseline> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(RiskPriceBaseline::getProductType, productType)
               .eq(RiskPriceBaseline::getStatus, "active")
               .orderByDesc(RiskPriceBaseline::getSampleSize);
        return priceBaselineMapper.selectList(wrapper);
    }

    @Override
    public List<RiskPriceBaseline> searchByKeyword(String keyword) {
        LambdaQueryWrapper<RiskPriceBaseline> wrapper = new LambdaQueryWrapper<>();
        wrapper.and(w -> w.like(RiskPriceBaseline::getProductType, keyword)
                .or().like(RiskPriceBaseline::getProductName, keyword))
               .eq(RiskPriceBaseline::getStatus, "active");
        return priceBaselineMapper.selectList(wrapper);
    }

    @Override
    public List<Map<String, Object>> countByProductType() {
        return priceBaselineMapper.countByProductType();
    }

    @Override
    public List<Map<String, Object>> countByStatus() {
        return priceBaselineMapper.countByStatus();
    }

    @Override
    public List<Map<String, Object>> countByBaselineType() {
        return priceBaselineMapper.countByBaselineType();
    }

    @Override
    public List<Map<String, Object>> countByDataSource() {
        return priceBaselineMapper.groupByDataSource();
    }

    @Override
    public Map<String, Object> getPriceRange(String productType) {
        return priceBaselineMapper.getPriceRange(productType);
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public void toggleStatus(Long id, boolean enabled) {
        RiskPriceBaseline baseline = priceBaselineMapper.selectById(id);
        if (baseline == null) {
            throw new RuntimeException("价格基准不存在，ID: " + id);
        }

        baseline.setStatus(enabled ? "active" : "inactive");
        priceBaselineMapper.updateById(baseline);
        log.info("切换价格基准状态成功，ID: {}, 新状态：{}", id, enabled ? "active" : "inactive");
    }

    @Override
    public Map<String, Object> checkPriceAbnormal(String productType, BigDecimal price) {
        Map<String, Object> result = new HashMap<>();
        result.put("productType", productType);
        result.put("price", price);
        result.put("isAbnormal", false);
        
        RiskPriceBaseline baseline = getByProductType(productType, "average");
        if (baseline == null) {
            result.put("hasBaseline", false);
            return result;
        }
        
        result.put("hasBaseline", true);
        result.put("baselinePrice", baseline.getBaselinePrice());
        result.put("minPrice", baseline.getMinPrice());
        result.put("maxPrice", baseline.getMaxPrice());
        
        BigDecimal deviation = calculateDeviation(price, baseline.getBaselinePrice());
        result.put("deviation", deviation);
        
        boolean isTooLow = price.compareTo(baseline.getBaselinePrice().multiply(new BigDecimal("0.5"))) < 0;
        boolean isTooHigh = price.compareTo(baseline.getBaselinePrice().multiply(new BigDecimal("3.0"))) > 0;
        boolean isFlashSale = price.compareTo(BigDecimal.ONE) == 0 && productType.contains("活体");
        
        if (isFlashSale) {
            result.put("isAbnormal", true);
            result.put("abnormalType", "flash_sale");
            result.put("abnormalLevel", "critical");
            result.put("message", "检测到 1 元活体秒杀，属于严重异常");
        } else if (isTooLow) {
            result.put("isAbnormal", true);
            result.put("abnormalType", "too_low");
            result.put("abnormalLevel", "high");
            result.put("message", "检测到异常低价，可能存在欺诈风险");
        } else if (isTooHigh) {
            result.put("isAbnormal", true);
            result.put("abnormalType", "too_high");
            result.put("abnormalLevel", "medium");
            result.put("message", "检测到异常高价，可能存在价格欺诈");
        }
        
        return result;
    }

    @Override
    public BigDecimal getBaselinePrice(String productType) {
        RiskPriceBaseline baseline = getByProductType(productType, "average");
        return baseline != null ? baseline.getBaselinePrice() : null;
    }

    /**
     * 计算价格偏差率
     */
    private BigDecimal calculateDeviation(BigDecimal currentPrice, BigDecimal baselinePrice) {
        if (baselinePrice == null || baselinePrice.compareTo(BigDecimal.ZERO) == 0) {
            return BigDecimal.ZERO;
        }
        return currentPrice.subtract(baselinePrice)
                .divide(baselinePrice, 4, java.math.RoundingMode.HALF_UP)
                .multiply(new BigDecimal("100"));
    }
}
