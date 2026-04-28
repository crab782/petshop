package com.petshop.service.analytics.impl;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.petshop.dto.analytics.PredictionDTO;
import com.petshop.entity.analytics.AnalyticsBusinessMetrics;
import com.petshop.entity.analytics.AnalyticsPrediction;
import com.petshop.mapper.analytics.AnalyticsBusinessMetricsMapper;
import com.petshop.mapper.analytics.AnalyticsPredictionMapper;
import com.petshop.service.analytics.AnalyticsPredictionService;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.*;
import java.util.stream.Collectors;

@Service
public class AnalyticsPredictionServiceImpl implements AnalyticsPredictionService {

    private final AnalyticsPredictionMapper predictionMapper;
    private final AnalyticsBusinessMetricsMapper businessMetricsMapper;

    private static final List<String> AVAILABLE_ALGORITHMS = Arrays.asList(
            "moving_avg", "exponential_smoothing", "linear_regression", "arima"
    );

    public AnalyticsPredictionServiceImpl(
            AnalyticsPredictionMapper predictionMapper,
            AnalyticsBusinessMetricsMapper businessMetricsMapper) {
        this.predictionMapper = predictionMapper;
        this.businessMetricsMapper = businessMetricsMapper;
    }

    @Override
    public PredictionDTO predictRevenue(LocalDate startDate, LocalDate endDate, String algorithm) {
        return generatePrediction("revenue", startDate, endDate, algorithm);
    }

    @Override
    public PredictionDTO predictOrders(LocalDate startDate, LocalDate endDate, String algorithm) {
        return generatePrediction("order", startDate, endDate, algorithm);
    }

    @Override
    public PredictionDTO predictUserGrowth(LocalDate startDate, LocalDate endDate, String algorithm) {
        return generatePrediction("user", startDate, endDate, algorithm);
    }

    @Override
    public PredictionDTO predictInventory(LocalDate startDate, LocalDate endDate, Long productId, String algorithm) {
        PredictionDTO prediction = generatePrediction("inventory", startDate, endDate, algorithm);
        return prediction;
    }

    @Override
    public List<String> getAvailableAlgorithms() {
        return AVAILABLE_ALGORITHMS;
    }

    @Override
    public PredictionDTO getPredictionHistory(String predictionType, LocalDate startDate, LocalDate endDate) {
        PredictionDTO result = new PredictionDTO();
        result.setPredictionType(predictionType);
        result.setStartDate(startDate);
        result.setEndDate(endDate);

        LambdaQueryWrapper<AnalyticsPrediction> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(AnalyticsPrediction::getPredictionType, predictionType);
        wrapper.between(AnalyticsPrediction::getTargetDate, startDate, endDate);
        wrapper.orderByAsc(AnalyticsPrediction::getTargetDate);

        List<AnalyticsPrediction> predictions = predictionMapper.selectList(wrapper);

        List<PredictionDTO.PredictionPoint> points = predictions.stream()
                .map(this::convertToPoint)
                .collect(Collectors.toList());

        result.setPredictions(points);

        if (!predictions.isEmpty()) {
            PredictionDTO.ModelInfo modelInfo = new PredictionDTO.ModelInfo();
            modelInfo.setAlgorithm(predictions.get(0).getAlgorithm());
            modelInfo.setTrainingDataRange(predictions.get(0).getTrainingDataRange());
            result.setModelInfo(modelInfo);
        }

        return result;
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public void trainModel(String predictionType, String algorithm, LocalDate trainingStartDate, LocalDate trainingEndDate) {
        List<BigDecimal> historicalData = getHistoricalData(predictionType, trainingStartDate, trainingEndDate);

        if (historicalData.isEmpty()) {
            throw new RuntimeException("No historical data available for training");
        }

        Map<String, Object> modelParams = calculateModelParams(historicalData, algorithm);

        int predictionDays = 30;
        List<BigDecimal> predictions = generatePredictions(historicalData, algorithm, modelParams, predictionDays);

        for (int i = 0; i < predictions.size(); i++) {
            LocalDate targetDate = trainingEndDate.plusDays(i + 1);
            BigDecimal confidenceInterval = calculateConfidenceInterval(historicalData, predictions.get(i));

            AnalyticsPrediction prediction = new AnalyticsPrediction();
            prediction.setPredictionType(predictionType);
            prediction.setTargetDate(targetDate);
            prediction.setAlgorithm(algorithm);
            prediction.setPredictedValue(predictions.get(i));
            prediction.setConfidenceLower(predictions.get(i).subtract(confidenceInterval));
            prediction.setConfidenceUpper(predictions.get(i).add(confidenceInterval));
            prediction.setConfidenceLevel(new BigDecimal("95.00"));
            prediction.setModelParams(modelParams.toString());
            prediction.setTrainingDataRange(trainingStartDate + " to " + trainingEndDate);
            prediction.setCreatedAt(LocalDateTime.now());

            predictionMapper.insert(prediction);
        }
    }

    @Override
    public BigDecimal calculateAccuracy(String predictionType, String algorithm, LocalDate testStartDate, LocalDate testEndDate) {
        LambdaQueryWrapper<AnalyticsPrediction> predWrapper = new LambdaQueryWrapper<>();
        predWrapper.eq(AnalyticsPrediction::getPredictionType, predictionType);
        predWrapper.eq(AnalyticsPrediction::getAlgorithm, algorithm);
        predWrapper.between(AnalyticsPrediction::getTargetDate, testStartDate, testEndDate);

        List<AnalyticsPrediction> predictions = predictionMapper.selectList(predWrapper);

        if (predictions.isEmpty()) {
            return BigDecimal.ZERO;
        }

        List<BigDecimal> actualValues = getHistoricalData(predictionType, testStartDate, testEndDate);

        if (actualValues.isEmpty()) {
            return BigDecimal.ZERO;
        }

        BigDecimal sumSquaredError = BigDecimal.ZERO;
        int count = Math.min(predictions.size(), actualValues.size());

        for (int i = 0; i < count; i++) {
            BigDecimal predicted = predictions.get(i).getPredictedValue();
            BigDecimal actual = actualValues.get(i);
            BigDecimal error = predicted.subtract(actual);
            sumSquaredError = sumSquaredError.add(error.multiply(error));
        }

        BigDecimal mse = sumSquaredError.divide(BigDecimal.valueOf(count), 4, RoundingMode.HALF_UP);
        BigDecimal rmse = BigDecimal.valueOf(Math.sqrt(mse.doubleValue()));

        BigDecimal mean = actualValues.stream()
                .reduce(BigDecimal.ZERO, BigDecimal::add)
                .divide(BigDecimal.valueOf(actualValues.size()), 4, RoundingMode.HALF_UP);

        BigDecimal nrmse = rmse.divide(mean, 4, RoundingMode.HALF_UP);
        BigDecimal accuracy = BigDecimal.ONE.subtract(nrmse).multiply(new BigDecimal("100"));

        return accuracy.max(BigDecimal.ZERO).min(new BigDecimal("100"));
    }

    private PredictionDTO generatePrediction(String predictionType, LocalDate startDate, LocalDate endDate, String algorithm) {
        PredictionDTO result = new PredictionDTO();
        result.setPredictionType(predictionType);
        result.setAlgorithm(algorithm);
        result.setStartDate(startDate);
        result.setEndDate(endDate);

        LocalDate trainingEnd = startDate.minusDays(1);
        LocalDate trainingStart = trainingEnd.minusDays(90);

        List<BigDecimal> historicalData = getHistoricalData(predictionType, trainingStart, trainingEnd);

        if (historicalData.isEmpty()) {
            result.setPredictions(Collections.emptyList());
            return result;
        }

        Map<String, Object> modelParams = calculateModelParams(historicalData, algorithm);

        long daysBetween = java.time.temporal.ChronoUnit.DAYS.between(startDate, endDate) + 1;
        List<BigDecimal> predictions = generatePredictions(historicalData, algorithm, modelParams, (int) daysBetween);

        List<PredictionDTO.PredictionPoint> points = new ArrayList<>();
        for (int i = 0; i < predictions.size(); i++) {
            PredictionDTO.PredictionPoint point = new PredictionDTO.PredictionPoint();
            point.setDate(startDate.plusDays(i));
            point.setPredictedValue(predictions.get(i));

            BigDecimal confidenceInterval = calculateConfidenceInterval(historicalData, predictions.get(i));
            point.setConfidenceLower(predictions.get(i).subtract(confidenceInterval));
            point.setConfidenceUpper(predictions.get(i).add(confidenceInterval));

            points.add(point);
        }

        result.setPredictions(points);

        PredictionDTO.ModelInfo modelInfo = new PredictionDTO.ModelInfo();
        modelInfo.setAlgorithm(algorithm);
        modelInfo.setTrainingDataRange(trainingStart + " to " + trainingEnd);
        modelInfo.setDataPoints(historicalData.size());
        modelInfo.setModelParams(modelParams.toString());
        result.setModelInfo(modelInfo);

        PredictionDTO.AccuracyMetrics accuracy = calculateAccuracyMetrics(historicalData, predictions);
        result.setAccuracy(accuracy);

        return result;
    }

    private List<BigDecimal> getHistoricalData(String predictionType, LocalDate startDate, LocalDate endDate) {
        LambdaQueryWrapper<AnalyticsBusinessMetrics> wrapper = new LambdaQueryWrapper<>();
        wrapper.between(AnalyticsBusinessMetrics::getMetricDate, startDate, endDate);
        wrapper.isNull(AnalyticsBusinessMetrics::getShopId);

        List<AnalyticsBusinessMetrics> metrics = businessMetricsMapper.selectList(wrapper);

        return metrics.stream()
                .sorted(Comparator.comparing(AnalyticsBusinessMetrics::getMetricDate))
                .map(m -> {
                    switch (predictionType) {
                        case "revenue":
                            return m.getTotalRevenue() != null ? m.getTotalRevenue() : BigDecimal.ZERO;
                        case "order":
                            return new BigDecimal(m.getTotalOrders() != null ? m.getTotalOrders() : 0);
                        case "user":
                            return new BigDecimal(m.getNewUsers() != null ? m.getNewUsers() : 0);
                        default:
                            return BigDecimal.ZERO;
                    }
                })
                .collect(Collectors.toList());
    }

    private Map<String, Object> calculateModelParams(List<BigDecimal> data, String algorithm) {
        Map<String, Object> params = new HashMap<>();

        switch (algorithm) {
            case "moving_avg":
                params.put("windowSize", 7);
                break;
            case "exponential_smoothing":
                params.put("alpha", 0.3);
                BigDecimal sum = data.stream().reduce(BigDecimal.ZERO, BigDecimal::add);
                params.put("initialValue", sum.divide(BigDecimal.valueOf(data.size()), 4, RoundingMode.HALF_UP));
                break;
            case "linear_regression":
                params.put("slope", calculateSlope(data));
                params.put("intercept", calculateIntercept(data));
                break;
            case "arima":
                params.put("p", 1);
                params.put("d", 1);
                params.put("q", 1);
                break;
        }

        return params;
    }

    private List<BigDecimal> generatePredictions(List<BigDecimal> historicalData, String algorithm,
                                                   Map<String, Object> params, int periods) {
        List<BigDecimal> predictions = new ArrayList<>();

        switch (algorithm) {
            case "moving_avg":
                predictions = movingAveragePrediction(historicalData, (Integer) params.get("windowSize"), periods);
                break;
            case "exponential_smoothing":
                predictions = exponentialSmoothingPrediction(historicalData, (BigDecimal) params.get("alpha"), periods);
                break;
            case "linear_regression":
                predictions = linearRegressionPrediction(historicalData,
                        (BigDecimal) params.get("slope"), (BigDecimal) params.get("intercept"), periods);
                break;
            case "arima":
                predictions = simpleArimaPrediction(historicalData, periods);
                break;
            default:
                predictions = movingAveragePrediction(historicalData, 7, periods);
        }

        return predictions;
    }

    private List<BigDecimal> movingAveragePrediction(List<BigDecimal> data, int windowSize, int periods) {
        List<BigDecimal> predictions = new ArrayList<>();
        List<BigDecimal> extendedData = new ArrayList<>(data);

        for (int i = 0; i < periods; i++) {
            int start = Math.max(0, extendedData.size() - windowSize);
            BigDecimal sum = BigDecimal.ZERO;
            int count = 0;

            for (int j = start; j < extendedData.size(); j++) {
                sum = sum.add(extendedData.get(j));
                count++;
            }

            BigDecimal avg = sum.divide(BigDecimal.valueOf(count), 4, RoundingMode.HALF_UP);
            predictions.add(avg);
            extendedData.add(avg);
        }

        return predictions;
    }

    private List<BigDecimal> exponentialSmoothingPrediction(List<BigDecimal> data, BigDecimal alpha, int periods) {
        List<BigDecimal> predictions = new ArrayList<>();

        if (data.isEmpty()) {
            return predictions;
        }

        BigDecimal lastSmoothed = data.get(0);
        for (int i = 1; i < data.size(); i++) {
            lastSmoothed = alpha.multiply(data.get(i))
                    .add(BigDecimal.ONE.subtract(alpha).multiply(lastSmoothed));
        }

        for (int i = 0; i < periods; i++) {
            predictions.add(lastSmoothed);
        }

        return predictions;
    }

    private List<BigDecimal> linearRegressionPrediction(List<BigDecimal> data, BigDecimal slope, BigDecimal intercept, int periods) {
        List<BigDecimal> predictions = new ArrayList<>();
        int startIndex = data.size();

        for (int i = 0; i < periods; i++) {
            BigDecimal prediction = intercept.add(slope.multiply(BigDecimal.valueOf(startIndex + i)));
            predictions.add(prediction.max(BigDecimal.ZERO));
        }

        return predictions;
    }

    private List<BigDecimal> simpleArimaPrediction(List<BigDecimal> data, int periods) {
        return movingAveragePrediction(data, 7, periods);
    }

    private BigDecimal calculateSlope(List<BigDecimal> data) {
        int n = data.size();
        BigDecimal sumX = BigDecimal.ZERO;
        BigDecimal sumY = BigDecimal.ZERO;
        BigDecimal sumXY = BigDecimal.ZERO;
        BigDecimal sumX2 = BigDecimal.ZERO;

        for (int i = 0; i < n; i++) {
            BigDecimal x = BigDecimal.valueOf(i);
            BigDecimal y = data.get(i);
            sumX = sumX.add(x);
            sumY = sumY.add(y);
            sumXY = sumXY.add(x.multiply(y));
            sumX2 = sumX2.add(x.multiply(x));
        }

        BigDecimal numerator = sumXY.subtract(sumX.multiply(sumY).divide(BigDecimal.valueOf(n), 4, RoundingMode.HALF_UP));
        BigDecimal denominator = sumX2.subtract(sumX.multiply(sumX).divide(BigDecimal.valueOf(n), 4, RoundingMode.HALF_UP));

        if (denominator.compareTo(BigDecimal.ZERO) == 0) {
            return BigDecimal.ZERO;
        }

        return numerator.divide(denominator, 4, RoundingMode.HALF_UP);
    }

    private BigDecimal calculateIntercept(List<BigDecimal> data) {
        BigDecimal sumY = data.stream().reduce(BigDecimal.ZERO, BigDecimal::add);
        BigDecimal meanY = sumY.divide(BigDecimal.valueOf(data.size()), 4, RoundingMode.HALF_UP);

        BigDecimal slope = calculateSlope(data);
        BigDecimal meanX = BigDecimal.valueOf(data.size() - 1).divide(BigDecimal.valueOf(2), 4, RoundingMode.HALF_UP);

        return meanY.subtract(slope.multiply(meanX));
    }

    private BigDecimal calculateConfidenceInterval(List<BigDecimal> historicalData, BigDecimal prediction) {
        if (historicalData.isEmpty()) {
            return BigDecimal.ZERO;
        }

        BigDecimal mean = historicalData.stream()
                .reduce(BigDecimal.ZERO, BigDecimal::add)
                .divide(BigDecimal.valueOf(historicalData.size()), 4, RoundingMode.HALF_UP);

        BigDecimal variance = BigDecimal.ZERO;
        for (BigDecimal value : historicalData) {
            BigDecimal diff = value.subtract(mean);
            variance = variance.add(diff.multiply(diff));
        }
        variance = variance.divide(BigDecimal.valueOf(historicalData.size()), 4, RoundingMode.HALF_UP);

        BigDecimal stdDev = BigDecimal.valueOf(Math.sqrt(variance.doubleValue()));

        return stdDev.multiply(new BigDecimal("1.96"));
    }

    private PredictionDTO.AccuracyMetrics calculateAccuracyMetrics(List<BigDecimal> actual, List<BigDecimal> predicted) {
        PredictionDTO.AccuracyMetrics metrics = new PredictionDTO.AccuracyMetrics();

        int n = Math.min(actual.size(), predicted.size());
        if (n == 0) {
            return metrics;
        }

        BigDecimal sumError = BigDecimal.ZERO;
        BigDecimal sumSquaredError = BigDecimal.ZERO;
        BigDecimal sumAbsPercentError = BigDecimal.ZERO;

        for (int i = 0; i < n; i++) {
            BigDecimal error = actual.get(i).subtract(predicted.get(i));
            sumError = sumError.add(error);
            sumSquaredError = sumSquaredError.add(error.multiply(error));

            if (actual.get(i).compareTo(BigDecimal.ZERO) != 0) {
                BigDecimal percentError = error.abs().divide(actual.get(i).abs(), 4, RoundingMode.HALF_UP);
                sumAbsPercentError = sumAbsPercentError.add(percentError);
            }
        }

        metrics.setMae(sumError.abs().divide(BigDecimal.valueOf(n), 4, RoundingMode.HALF_UP));
        metrics.setMse(sumSquaredError.divide(BigDecimal.valueOf(n), 4, RoundingMode.HALF_UP));
        metrics.setRmse(BigDecimal.valueOf(Math.sqrt(metrics.getMse().doubleValue())));
        metrics.setMape(sumAbsPercentError.divide(BigDecimal.valueOf(n), 4, RoundingMode.HALF_UP).multiply(new BigDecimal("100")));

        return metrics;
    }

    private PredictionDTO.PredictionPoint convertToPoint(AnalyticsPrediction prediction) {
        PredictionDTO.PredictionPoint point = new PredictionDTO.PredictionPoint();
        point.setDate(prediction.getTargetDate());
        point.setPredictedValue(prediction.getPredictedValue());
        point.setConfidenceLower(prediction.getConfidenceLower());
        point.setConfidenceUpper(prediction.getConfidenceUpper());
        return point;
    }
}
