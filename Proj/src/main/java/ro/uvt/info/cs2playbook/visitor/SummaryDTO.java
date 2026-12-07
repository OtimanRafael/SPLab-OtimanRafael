package ro.uvt.info.cs2playbook.visitor;

public record SummaryDTO(
        Long nodeId,
        String nodeName,
        String nodeType,
        int mapCount,
        int strategyCount,
        int noteCount,
        int radarImageCount,
        int utilityCount,
        int executionStepCount,
        int totalUtilityCost,
        int totalExecutionTimeSeconds
) {
}