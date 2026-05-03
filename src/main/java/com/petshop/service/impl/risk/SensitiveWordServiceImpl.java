package com.petshop.service.impl.risk;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.petshop.dto.risk.SensitiveWordRequest;
import com.petshop.entity.risk.RiskSensitiveWord;
import com.petshop.mapper.risk.RiskSensitiveWordMapper;
import com.petshop.service.risk.SensitiveWordService;
import com.petshop.util.risk.SensitiveWordFilter;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.util.StringUtils;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

/**
 * 敏感词服务实现类
 * 负责敏感词库管理、敏感词检测、敏感词过滤等功能
 *
 * @author PetShop
 * @since 2026-04-26
 */
@Slf4j
@Service
@RequiredArgsConstructor
public class SensitiveWordServiceImpl implements SensitiveWordService {

    private final RiskSensitiveWordMapper sensitiveWordMapper;
    private final SensitiveWordFilter sensitiveWordFilter;

    @Override
    @Transactional(rollbackFor = Exception.class)
    public RiskSensitiveWord create(SensitiveWordRequest.CreateRequest request) {
        RiskSensitiveWord sensitiveWord = RiskSensitiveWord.builder()
                .word(request.getWord())
                .category(request.getWordType())
                .level(request.getSensitivityLevel())
                .status(request.getStatus() != null ? request.getStatus() : "enabled")
                .build();

        sensitiveWordMapper.insert(sensitiveWord);
        log.info("创建敏感词成功，ID: {}, Word: {}", sensitiveWord.getId(), sensitiveWord.getWord());
        
        // 重新加载敏感词到过滤器
        reloadFilter();
        
        return sensitiveWord;
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public RiskSensitiveWord update(SensitiveWordRequest.UpdateRequest request) {
        RiskSensitiveWord sensitiveWord = sensitiveWordMapper.selectById(request.getId());
        if (sensitiveWord == null) {
            throw new RuntimeException("敏感词不存在，ID: " + request.getId());
        }

        if (StringUtils.hasText(request.getWord())) {
            sensitiveWord.setWord(request.getWord());
        }
        if (StringUtils.hasText(request.getWordType())) {
            sensitiveWord.setCategory(request.getWordType());
        }
        if (StringUtils.hasText(request.getSensitivityLevel())) {
            sensitiveWord.setLevel(request.getSensitivityLevel());
        }
        if ("enabled".equalsIgnoreCase(request.getStatus()) || "disabled".equalsIgnoreCase(request.getStatus())) {
            sensitiveWord.setStatus(request.getStatus().toLowerCase());
        }

        sensitiveWordMapper.updateById(sensitiveWord);
        log.info("更新敏感词成功，ID: {}", request.getId());
        
        // 重新加载敏感词到过滤器
        reloadFilter();
        
        return sensitiveWord;
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public void delete(Long id) {
        RiskSensitiveWord sensitiveWord = sensitiveWordMapper.selectById(id);
        if (sensitiveWord == null) {
            throw new RuntimeException("敏感词不存在，ID: " + id);
        }

        sensitiveWordMapper.deleteById(id);
        log.info("删除敏感词成功，ID: {}, Word: {}", id, sensitiveWord.getWord());
        
        // 重新加载敏感词到过滤器
        reloadFilter();
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public void batchImport(SensitiveWordRequest.BatchImportRequest request) {
        List<RiskSensitiveWord> sensitiveWords = new ArrayList<>();
        for (SensitiveWordRequest.CreateRequest createRequest : request.getWords()) {
            RiskSensitiveWord sensitiveWord = RiskSensitiveWord.builder()
                    .word(createRequest.getWord())
                    .category(createRequest.getWordType())
                    .level(createRequest.getSensitivityLevel())
                    .status(createRequest.getStatus() != null ? createRequest.getStatus() : "enabled")
                    .build();
            sensitiveWords.add(sensitiveWord);
        }

        for (RiskSensitiveWord sensitiveWord : sensitiveWords) {
            sensitiveWordMapper.insert(sensitiveWord);
        }
        
        log.info("批量导入敏感词成功，数量：{}", sensitiveWords.size());
        
        // 重新加载敏感词到过滤器
        reloadFilter();
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public void batchOperation(SensitiveWordRequest.BatchOperationRequest request) {
        for (Long id : request.getIds()) {
            RiskSensitiveWord sensitiveWord = sensitiveWordMapper.selectById(id);
            if (sensitiveWord != null) {
                switch (request.getOperation()) {
                    case "enable":
                        sensitiveWord.setStatus("enabled");
                        break;
                    case "disable":
                        sensitiveWord.setStatus("disabled");
                        break;
                    case "delete":
                        sensitiveWordMapper.deleteById(id);
                        break;
                    default:
                        log.warn("未知操作类型：{}", request.getOperation());
                }
            }
        }
        
        log.info("批量操作敏感词成功，操作类型：{}, 数量：{}", request.getOperation(), request.getIds().size());
        
        // 重新加载敏感词到过滤器
        reloadFilter();
    }

    @Override
    public RiskSensitiveWord getById(Long id) {
        return sensitiveWordMapper.selectById(id);
    }

    @Override
    public Page<RiskSensitiveWord> getPage(SensitiveWordRequest request) {
        Page<RiskSensitiveWord> page = new Page<>(request.getPageNum(), request.getPageSize());
        
        LambdaQueryWrapper<RiskSensitiveWord> wrapper = new LambdaQueryWrapper<>();
        
        if (StringUtils.hasText(request.getKeyword())) {
            wrapper.like(RiskSensitiveWord::getWord, request.getKeyword());
        }
        if (StringUtils.hasText(request.getWordType())) {
            wrapper.eq(RiskSensitiveWord::getCategory, request.getWordType());
        }
        if (StringUtils.hasText(request.getSensitivityLevel())) {
            wrapper.eq(RiskSensitiveWord::getLevel, request.getSensitivityLevel());
        }
        if (StringUtils.hasText(request.getStatus())) {
            wrapper.eq(RiskSensitiveWord::getStatus, request.getStatus());
        }
        
        wrapper.orderByDesc(RiskSensitiveWord::getLevel)
               .orderByDesc(RiskSensitiveWord::getCreatedAt);
        
        return sensitiveWordMapper.selectPage(page, wrapper);
    }

    @Override
    public boolean containsSensitiveWord(String text) {
        if (!StringUtils.hasText(text)) {
            return false;
        }
        return sensitiveWordFilter.containsSensitiveWord(text);
    }

    @Override
    public String filterSensitiveWord(String text) {
        if (!StringUtils.hasText(text)) {
            return text;
        }
        return sensitiveWordFilter.filter(text);
    }

    @Override
    public List<RiskSensitiveWord> getAllEnabled() {
        return sensitiveWordMapper.selectEnabledWords();
    }

    @Override
    public List<RiskSensitiveWord> getHighRiskWords() {
        return sensitiveWordMapper.selectHighRiskWords();
    }

    @Override
    public List<RiskSensitiveWord> getByCategory(String category) {
        return sensitiveWordMapper.selectByCategory(category);
    }

    @Override
    public List<RiskSensitiveWord> searchByKeyword(String keyword) {
        return sensitiveWordMapper.selectByKeyword(keyword);
    }

    @Override
    public List<Map<String, Object>> countByCategory() {
        return sensitiveWordMapper.groupByCategory();
    }

    @Override
    public List<Map<String, Object>> countByLevel() {
        return sensitiveWordMapper.groupByLevel();
    }

    @Override
    public List<Map<String, Object>> countByStatus() {
        return sensitiveWordMapper.groupByStatus();
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public void toggleStatus(Long id, boolean enabled) {
        RiskSensitiveWord sensitiveWord = sensitiveWordMapper.selectById(id);
        if (sensitiveWord == null) {
            throw new RuntimeException("敏感词不存在，ID: " + id);
        }

        sensitiveWord.setStatus(enabled ? "enabled" : "disabled");
        sensitiveWordMapper.updateById(sensitiveWord);
        log.info("切换敏感词状态成功，ID: {}, 新状态：{}", id, enabled ? "enabled" : "disabled");
        
        // 重新加载敏感词到过滤器
        reloadFilter();
    }

    @Override
    public List<RiskSensitiveWord> detectSensitiveWords(String text) {
        if (!StringUtils.hasText(text)) {
            return new ArrayList<>();
        }
        
        List<RiskSensitiveWord> allEnabled = getAllEnabled();
        return allEnabled.stream()
                .filter(word -> text.contains(word.getWord()))
                .collect(Collectors.toList());
    }

    /**
     * 重新加载敏感词到过滤器
     */
    private void reloadFilter() {
        List<RiskSensitiveWord> enabledWords = getAllEnabled();
        sensitiveWordFilter.reloadSensitiveWords(enabledWords);
        log.info("重新加载敏感词过滤器成功，数量：{}", enabledWords.size());
    }
}
