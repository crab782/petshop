package com.petshop.util;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Component;

import java.util.Map;

@Slf4j
@Component
public class RuleExpressionEvaluator {

    private final ObjectMapper objectMapper;

    public RuleExpressionEvaluator(ObjectMapper objectMapper) {
        this.objectMapper = objectMapper;
    }

    public boolean evaluate(String expressionJson, Map<String, Object> context) {
        try {
            JsonNode expression = objectMapper.readTree(expressionJson);
            String operator = expression.get("operator").asText();

            return switch (operator) {
                case "contains" -> evaluateContains(expression, context);
                case "equals" -> evaluateEquals(expression, context);
                case "greater_than" -> evaluateGreaterThan(expression, context);
                case "less_than" -> evaluateLessThan(expression, context);
                case "count" -> evaluateCount(expression, context);
                case "count_group_by" -> evaluateCountGroupBy(expression, context);
                case "ai_detect" -> evaluateAiDetect(expression, context);
                default -> {
                    log.warn("不支持的操作符：{}", operator);
                    yield false;
                }
            };
        } catch (Exception e) {
            log.error("规则表达式评估失败：{}", expressionJson, e);
            return false;
        }
    }

    private boolean evaluateContains(JsonNode expression, Map<String, Object> context) {
        String field = expression.get("field").asText();
        JsonNode keywordsNode = expression.get("keywords");
        String replacement = expression.has("replacement") ? expression.get("replacement").asText() : null;

        Object fieldValue = context.get(field);
        if (fieldValue == null) {
            return false;
        }

        String value = fieldValue.toString();
        for (JsonNode keyword : keywordsNode) {
            if (value.contains(keyword.asText())) {
                if (replacement != null) {
                    context.put(field, value.replace(keyword.asText(), replacement));
                }
                return true;
            }
        }
        return false;
    }

    private boolean evaluateEquals(JsonNode expression, Map<String, Object> context) {
        String field = expression.get("field").asText();
        Object expectedValue = convertValue(expression.get("value"));

        Object actualValue = context.get(field);
        if (actualValue == null) {
            return false;
        }

        if (expectedValue instanceof Number && actualValue instanceof Number) {
            return ((Number) expectedValue).doubleValue() == ((Number) actualValue).doubleValue();
        }

        return expectedValue.equals(actualValue);
    }

    private boolean evaluateGreaterThan(JsonNode expression, Map<String, Object> context) {
        String field = expression.get("field").asText();
        JsonNode baselineFieldNode = expression.get("baseline_field");
        JsonNode ratioNode = expression.get("ratio");

        Object fieldValue = context.get(field);
        if (fieldValue == null || !(fieldValue instanceof Number)) {
            return false;
        }

        double value = ((Number) fieldValue).doubleValue();

        if (baselineFieldNode != null) {
            String baselineField = baselineFieldNode.asText();
            Object baselineValue = context.get(baselineField);
            if (baselineValue == null || !(baselineValue instanceof Number)) {
                return false;
            }

            double baseline = ((Number) baselineValue).doubleValue();
            double ratio = ratioNode != null ? ratioNode.asDouble() : 1.0;

            return value > baseline * ratio;
        }

        return false;
    }

    private boolean evaluateLessThan(JsonNode expression, Map<String, Object> context) {
        String field = expression.get("field").asText();
        JsonNode baselineFieldNode = expression.get("baseline_field");
        JsonNode ratioNode = expression.get("ratio");

        Object fieldValue = context.get(field);
        if (fieldValue == null || !(fieldValue instanceof Number)) {
            return false;
        }

        double value = ((Number) fieldValue).doubleValue();

        if (baselineFieldNode != null) {
            String baselineField = baselineFieldNode.asText();
            Object baselineValue = context.get(baselineField);
            if (baselineValue == null || !(baselineValue instanceof Number)) {
                return false;
            }

            double baseline = ((Number) baselineValue).doubleValue();
            double ratio = ratioNode != null ? ratioNode.asDouble() : 1.0;

            return value < baseline * ratio;
        }

        return false;
    }

    private boolean evaluateCount(JsonNode expression, Map<String, Object> context) {
        String field = expression.get("field").asText();
        int timeWindow = expression.has("time_window") ? expression.get("time_window").asInt() : 3600;
        Object countObj = context.get(field);

        if (countObj == null || !(countObj instanceof Number)) {
            return false;
        }

        long count = ((Number) countObj).longValue();
        long threshold = expression.has("threshold") ? expression.get("threshold").asLong() : 5L;

        return count >= threshold;
    }

    private boolean evaluateCountGroupBy(JsonNode expression, Map<String, Object> context) {
        String field = expression.get("field").asText();
        String groupBy = expression.has("group_by") ? expression.get("group_by").asText() : null;
        long threshold = expression.has("threshold") ? expression.get("threshold").asLong() : 5L;

        Object groupData = context.get(groupBy);
        if (groupData == null) {
            return false;
        }

        if (groupData instanceof Map) {
            Map<?, ?> map = (Map<?, ?>) groupData;
            return map.size() >= threshold;
        }

        return false;
    }

    private boolean evaluateAiDetect(JsonNode expression, Map<String, Object> context) {
        JsonNode labelsNode = expression.get("labels");
        double confidence = expression.has("confidence") ? expression.get("confidence").asDouble() : 0.8;

        Object aiLabelsObj = context.get("ai_labels");
        Object aiConfidenceObj = context.get("ai_confidence");

        if (aiLabelsObj == null || aiConfidenceObj == null) {
            return false;
        }

        double aiConfidence = ((Number) aiConfidenceObj).doubleValue();
        if (aiConfidence < confidence) {
            return false;
        }

        if (aiLabelsObj instanceof java.util.List) {
            java.util.List<?> aiLabels = (java.util.List<?>) aiLabelsObj;
            for (JsonNode label : labelsNode) {
                if (aiLabels.contains(label.asText())) {
                    return true;
                }
            }
        }

        return false;
    }

    private Object convertValue(JsonNode node) {
        if (node.isNumber()) {
            return node.asDouble();
        } else if (node.isBoolean()) {
            return node.asBoolean();
        } else {
            return node.asText();
        }
    }
}
