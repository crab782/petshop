package com.petshop.service.platform;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.petshop.dto.platform.RuleUpdateRequest;
import com.petshop.entity.PlatformRule;
import com.petshop.mapper.PlatformRuleMapper;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;

@Service
public class PlatformRuleService {
    @Autowired
    private PlatformRuleMapper platformRuleMapper;

    public List<PlatformRule> findAll() {
        return platformRuleMapper.selectList(
                new LambdaQueryWrapper<PlatformRule>()
                        .orderByDesc(PlatformRule::getCreatedAt)
        );
    }

    public PlatformRule findByType(String ruleType) {
        return platformRuleMapper.selectOne(
                new LambdaQueryWrapper<PlatformRule>()
                        .eq(PlatformRule::getRuleType, ruleType)
                        .orderByDesc(PlatformRule::getCreatedAt)
                        .last("LIMIT 1")
        );
    }

    public PlatformRule findEntityById(Integer id) {
        return platformRuleMapper.selectById(id);
    }

    @Transactional
    public PlatformRule updateRule(String ruleType, RuleUpdateRequest request) {
        PlatformRule rule = findByType(ruleType);
        
        if (rule == null) {
            rule = new PlatformRule();
            rule.setRuleType(ruleType);
            rule.setRuleName(ruleType);
            rule.setStatus("draft");
            rule.setVersion("1.0.0");
            platformRuleMapper.insert(rule);
        }
        
        if (request.getTitle() != null) {
            rule.setTitle(request.getTitle());
        }
        if (request.getContent() != null) {
            rule.setContent(request.getContent());
        }
        if (request.getDescription() != null) {
            rule.setDescription(request.getDescription());
        }
        
        platformRuleMapper.updateById(rule);
        return rule;
    }

    @Transactional
    public PlatformRule publishRule(String ruleType) {
        PlatformRule rule = findByType(ruleType);
        if (rule == null) {
            throw new IllegalArgumentException("规则不存在，类型：" + ruleType);
        }
        
        rule.setStatus("published");
        String currentVersion = rule.getVersion();
        if (currentVersion != null) {
            String[] parts = currentVersion.split("\\.");
            if (parts.length == 3) {
                try {
                    int minor = Integer.parseInt(parts[1]);
                    int patch = Integer.parseInt(parts[2]);
                    patch++;
                    if (patch >= 10) {
                        patch = 0;
                        minor++;
                    }
                    rule.setVersion(parts[0] + "." + minor + "." + patch);
                } catch (NumberFormatException e) {
                    rule.setVersion("1.0.1");
                }
            } else {
                rule.setVersion("1.0.1");
            }
        } else {
            rule.setVersion("1.0.1");
        }
        
        platformRuleMapper.updateById(rule);
        return rule;
    }

    @Transactional
    public PlatformRule unpublishRule(String ruleType) {
        PlatformRule rule = findByType(ruleType);
        if (rule == null) {
            throw new IllegalArgumentException("规则不存在，类型：" + ruleType);
        }
        
        rule.setStatus("draft");
        platformRuleMapper.updateById(rule);
        return rule;
    }
}
