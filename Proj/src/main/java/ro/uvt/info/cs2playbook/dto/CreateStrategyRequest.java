package ro.uvt.info.cs2playbook.dto;

public record CreateStrategyRequest(
        String name,
        String side,
        String buyType
) {
}