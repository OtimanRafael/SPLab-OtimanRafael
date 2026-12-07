package ro.uvt.info.cs2playbook.visitor;

import ro.uvt.info.cs2playbook.model.*;

public class SummaryVisitor implements TacticalVisitor {

    private int mapCount = 0;
    private int strategyCount = 0;
    private int noteCount = 0;
    private int radarImageCount = 0;
    private int utilityCount = 0;
    private int executionStepCount = 0;
    private int totalUtilityCost = 0;
    private int totalExecutionTimeSeconds = 0;

    public SummaryDTO computeSummary(TacticalElement root) {
        root.accept(this);
        return new SummaryDTO(
                root.getId(),
                root.getName(),
                root.getType(),
                mapCount,
                strategyCount,
                noteCount,
                radarImageCount,
                utilityCount,
                executionStepCount,
                totalUtilityCost,
                totalExecutionTimeSeconds
        );
    }

    @Override
    public void visit(Playbook playbook) {
        for (TacticalElement child : playbook.getChildren()) {
            child.accept(this);
        }
    }

    @Override
    public void visit(CsMap map) {
        mapCount++;
        for (TacticalElement child : map.getChildren()) {
            child.accept(this);
        }
    }

    @Override
    public void visit(Strategy strategy) {
        strategyCount++;
        for (TacticalElement child : strategy.getChildren()) {
            child.accept(this);
        }
    }

    @Override
    public void visit(CalloutNote note) {
        noteCount++;
    }

    @Override
    public void visit(RadarImage image) {
        radarImageCount++;
    }

    @Override
    public void visit(UtilityItem utilityItem) {
        utilityCount++;
        if (utilityItem.getCost() != null) {
            totalUtilityCost += utilityItem.getCost();
        }
    }

    @Override
    public void visit(ExecutionStep executionStep) {
        executionStepCount++;
        if (executionStep.getDurationSeconds() != null) {
            totalExecutionTimeSeconds += executionStep.getDurationSeconds();
        }
    }
}