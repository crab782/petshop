package com.petshop.util;

import com.fasterxml.jackson.core.JsonProcessingException;
import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import lombok.Data;
import lombok.extern.slf4j.Slf4j;
import org.apache.commons.lang3.StringUtils;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.*;

/**
 * 数据对比工具类
 * 用于比较两个对象或 JSON 数据的差异，生成变更日志
 */
@Slf4j
public class DataCompareUtils {

    private static final ObjectMapper objectMapper = new ObjectMapper();

    private static final DateTimeFormatter DATE_TIME_FORMATTER = DateTimeFormatter.ofPattern("yyyy-MM-dd HH:mm:ss");
    private static final DateTimeFormatter DATE_FORMATTER = DateTimeFormatter.ofPattern("yyyy-MM-dd");

    /**
     * 比较两个对象，返回差异信息
     *
     * @param <T> 对象类型
     * @param oldObj 旧对象
     * @param newObj 新对象
     * @param ignoreFields 忽略的字段列表
     * @return 差异结果
     */
    public static <T> CompareResult compare(T oldObj, T newObj, String... ignoreFields) {
        CompareResult result = new CompareResult();
        result.setHasChanges(false);

        if (oldObj == null && newObj == null) {
            return result;
        }

        if (oldObj == null || newObj == null) {
            result.setHasChanges(true);
            result.setOldValue(oldObj == null ? null : toJsonString(oldObj));
            result.setNewValue(newObj == null ? null : toJsonString(newObj));
            result.setDiffDescription("对象整体变更");
            return result;
        }

        List<FieldDiff> fieldDiffs = new ArrayList<>();
        Set<String> ignoreFieldSet = ignoreFields != null ? new HashSet<>(Arrays.asList(ignoreFields)) : Collections.emptySet();

        try {
            JsonNode oldNode = objectMapper.valueToTree(oldObj);
            JsonNode newNode = objectMapper.valueToTree(newObj);

            compareJsonNodes(oldNode, newNode, "", fieldDiffs, ignoreFieldSet);

            if (!fieldDiffs.isEmpty()) {
                result.setHasChanges(true);
                result.setFieldDiffs(fieldDiffs);
                result.setOldValue(toJsonString(oldObj));
                result.setNewValue(toJsonString(newObj));
                result.setDiffDescription(generateDiffDescription(fieldDiffs));
            }
        } catch (Exception e) {
            log.error("对象比较失败：{}", e.getMessage());
            result.setError(e.getMessage());
        }

        return result;
    }

    /**
     * 比较两个 JSON 字符串
     *
     * @param oldJson 旧 JSON
     * @param newJson 新 JSON
     * @param ignoreFields 忽略的字段列表
     * @return 差异结果
     */
    public static CompareResult compareJson(String oldJson, String newJson, String... ignoreFields) {
        CompareResult result = new CompareResult();
        result.setHasChanges(false);

        if (StringUtils.isBlank(oldJson) && StringUtils.isBlank(newJson)) {
            return result;
        }

        try {
            JsonNode oldNode = StringUtils.isBlank(oldJson) ? null : objectMapper.readTree(oldJson);
            JsonNode newNode = StringUtils.isBlank(newJson) ? null : objectMapper.readTree(newJson);

            if (oldNode == null || newNode == null) {
                result.setHasChanges(true);
                result.setOldValue(oldJson);
                result.setNewValue(newJson);
                result.setDiffDescription("JSON 整体变更");
                return result;
            }

            List<FieldDiff> fieldDiffs = new ArrayList<>();
            Set<String> ignoreFieldSet = ignoreFields != null ? new HashSet<>(Arrays.asList(ignoreFields)) : Collections.emptySet();

            compareJsonNodes(oldNode, newNode, "", fieldDiffs, ignoreFieldSet);

            if (!fieldDiffs.isEmpty()) {
                result.setHasChanges(true);
                result.setFieldDiffs(fieldDiffs);
                result.setOldValue(oldJson);
                result.setNewValue(newJson);
                result.setDiffDescription(generateDiffDescription(fieldDiffs));
            }
        } catch (Exception e) {
            log.error("JSON 比较失败：{}", e.getMessage());
            result.setError(e.getMessage());
        }

        return result;
    }

    /**
     * 比较两个 Map 对象
     *
     * @param oldMap 旧 Map
     * @param newMap 新 Map
     * @param ignoreKeys 忽略的键列表
     * @return 差异结果
     */
    public static CompareResult compareMaps(Map<String, Object> oldMap, Map<String, Object> newMap, String... ignoreKeys) {
        CompareResult result = new CompareResult();
        result.setHasChanges(false);

        if (oldMap == null && newMap == null) {
            return result;
        }

        if (oldMap == null || newMap == null) {
            result.setHasChanges(true);
            result.setOldValue(toJsonString(oldMap));
            result.setNewValue(toJsonString(newMap));
            result.setDiffDescription("Map 整体变更");
            return result;
        }

        List<FieldDiff> fieldDiffs = new ArrayList<>();
        Set<String> ignoreKeySet = ignoreKeys != null ? new HashSet<>(Arrays.asList(ignoreKeys)) : Collections.emptySet();

        Set<String> allKeys = new HashSet<>();
        allKeys.addAll(oldMap.keySet());
        allKeys.addAll(newMap.keySet());
        allKeys.removeAll(ignoreKeySet);

        for (String key : allKeys) {
            Object oldValue = oldMap.get(key);
            Object newValue = newMap.get(key);

            if (!Objects.equals(oldValue, newValue)) {
                FieldDiff diff = new FieldDiff();
                diff.setFieldName(key);
                diff.setOldValue(formatValue(oldValue));
                diff.setNewValue(formatValue(newValue));
                diff.setChangeType(oldValue == null ? "新增" : (newValue == null ? "删除" : "修改"));
                fieldDiffs.add(diff);
            }
        }

        if (!fieldDiffs.isEmpty()) {
            result.setHasChanges(true);
            result.setFieldDiffs(fieldDiffs);
            result.setOldValue(toJsonString(oldMap));
            result.setNewValue(toJsonString(newMap));
            result.setDiffDescription(generateDiffDescription(fieldDiffs));
        }

        return result;
    }

    /**
     * 递归比较 JSON 节点
     */
    private static void compareJsonNodes(JsonNode oldNode, JsonNode newNode, String path,
                                         List<FieldDiff> fieldDiffs, Set<String> ignoreFields) {
        if (oldNode == null && newNode == null) {
            return;
        }

        if (oldNode == null || newNode == null) {
            FieldDiff diff = new FieldDiff();
            diff.setFieldName(path);
            diff.setOldValue(oldNode == null ? null : oldNode.toString());
            diff.setNewValue(newNode == null ? null : newNode.toString());
            diff.setChangeType(oldNode == null ? "新增" : "删除");
            fieldDiffs.add(diff);
            return;
        }

        if (oldNode.isObject() && newNode.isObject()) {
            Set<String> allKeys = new HashSet<>();
            oldNode.fieldNames().forEachRemaining(allKeys::add);
            newNode.fieldNames().forEachRemaining(allKeys::add);

            for (String key : allKeys) {
                String newPath = StringUtils.isBlank(path) ? key : path + "." + key;
                if (!ignoreFields.contains(newPath) && !ignoreFields.contains(key)) {
                    compareJsonNodes(oldNode.get(key), newNode.get(key), newPath, fieldDiffs, ignoreFields);
                }
            }
        } else if (oldNode.isArray() && newNode.isArray()) {
            if (oldNode.size() != newNode.size()) {
                FieldDiff diff = new FieldDiff();
                diff.setFieldName(path);
                diff.setOldValue(oldNode.toString());
                diff.setNewValue(newNode.toString());
                diff.setChangeType("修改");
                fieldDiffs.add(diff);
            } else {
                for (int i = 0; i < oldNode.size(); i++) {
                    String newPath = path + "[" + i + "]";
                    compareJsonNodes(oldNode.get(i), newNode.get(i), newPath, fieldDiffs, ignoreFields);
                }
            }
        } else {
            if (!oldNode.equals(newNode)) {
                FieldDiff diff = new FieldDiff();
                diff.setFieldName(path);
                diff.setOldValue(formatJsonValue(oldNode));
                diff.setNewValue(formatJsonValue(newNode));
                diff.setChangeType("修改");
                fieldDiffs.add(diff);
            }
        }
    }

    /**
     * 格式化 JSON 值
     */
    private static String formatJsonValue(JsonNode node) {
        if (node == null || node.isNull()) {
            return null;
        }

        if (node.isTextual()) {
            return node.asText();
        }

        if (node.isNumber()) {
            return node.toString();
        }

        if (node.isBoolean()) {
            return String.valueOf(node.asBoolean());
        }

        return node.toString();
    }

    /**
     * 格式化值
     */
    private static String formatValue(Object value) {
        if (value == null) {
            return null;
        }

        if (value instanceof LocalDateTime) {
            return ((LocalDateTime) value).format(DATE_TIME_FORMATTER);
        }

        if (value instanceof LocalDate) {
            return ((LocalDate) value).format(DATE_FORMATTER);
        }

        if (value instanceof BigDecimal) {
            return ((BigDecimal) value).toPlainString();
        }

        if (value instanceof Date) {
            return LocalDateTime.ofInstant(((Date) value).toInstant(), java.time.ZoneId.systemDefault())
                    .format(DATE_TIME_FORMATTER);
        }

        return value.toString();
    }

    /**
     * 生成差异描述
     */
    private static String generateDiffDescription(List<FieldDiff> fieldDiffs) {
        if (fieldDiffs == null || fieldDiffs.isEmpty()) {
            return "无变更";
        }

        StringBuilder sb = new StringBuilder();
        int addCount = 0;
        int deleteCount = 0;
        int modifyCount = 0;

        for (FieldDiff diff : fieldDiffs) {
            switch (diff.getChangeType()) {
                case "新增":
                    addCount++;
                    break;
                case "删除":
                    deleteCount++;
                    break;
                case "修改":
                    modifyCount++;
                    break;
            }
        }

        sb.append("共 ").append(fieldDiffs.size()).append(" 处变更：");
        if (addCount > 0) {
            sb.append("新增 ").append(addCount).append(" 项");
        }
        if (deleteCount > 0) {
            if (addCount > 0) sb.append(", ");
            sb.append("删除 ").append(deleteCount).append(" 项");
        }
        if (modifyCount > 0) {
            if (addCount > 0 || deleteCount > 0) sb.append(", ");
            sb.append("修改 ").append(modifyCount).append(" 项");
        }

        return sb.toString();
    }

    /**
     * 对象转 JSON 字符串
     */
    private static String toJsonString(Object obj) {
        if (obj == null) {
            return null;
        }

        try {
            return objectMapper.writeValueAsString(obj);
        } catch (JsonProcessingException e) {
            log.warn("对象转 JSON 失败：{}", e.getMessage());
            return obj.toString();
        }
    }

    /**
     * 字段差异信息类
     */
    @Data
    public static class FieldDiff {
        /**
         * 字段名称
         */
        private String fieldName;

        /**
         * 变更类型：新增/删除/修改
         */
        private String changeType;

        /**
         * 旧值
         */
        private String oldValue;

        /**
         * 新值
         */
        private String newValue;
    }

    /**
     * 比较结果类
     */
    @Data
    public static class CompareResult {
        /**
         * 是否有变更
         */
        private boolean hasChanges;

        /**
         * 字段差异列表
         */
        private List<FieldDiff> fieldDiffs;

        /**
         * 旧值（JSON 格式）
         */
        private String oldValue;

        /**
         * 新值（JSON 格式）
         */
        private String newValue;

        /**
         * 差异描述
         */
        private String diffDescription;

        /**
         * 错误信息
         */
        private String error;

        /**
         * 获取变更字段数量
         *
         * @return 变更字段数量
         */
        public int getChangeCount() {
            return fieldDiffs != null ? fieldDiffs.size() : 0;
        }

        /**
         * 获取新增字段数量
         *
         * @return 新增字段数量
         */
        public int getAddCount() {
            if (fieldDiffs == null) {
                return 0;
            }
            return (int) fieldDiffs.stream().filter(d -> "新增".equals(d.getChangeType())).count();
        }

        /**
         * 获取删除字段数量
         *
         * @return 删除字段数量
         */
        public int getDeleteCount() {
            if (fieldDiffs == null) {
                return 0;
            }
            return (int) fieldDiffs.stream().filter(d -> "删除".equals(d.getChangeType())).count();
        }

        /**
         * 获取修改字段数量
         *
         * @return 修改字段数量
         */
        public int getModifyCount() {
            if (fieldDiffs == null) {
                return 0;
            }
            return (int) fieldDiffs.stream().filter(d -> "修改".equals(d.getChangeType())).count();
        }
    }
}
