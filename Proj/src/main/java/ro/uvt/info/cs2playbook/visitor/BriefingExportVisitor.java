package ro.uvt.info.cs2playbook.visitor;

import ro.uvt.info.cs2playbook.model.*;

import java.util.List;

public class BriefingExportVisitor implements TacticalVisitor {

    private final StringBuilder md = new StringBuilder();
    private int stepCounter = 1;

    public String generateBriefing(TacticalElement root) {
        md.setLength(0);
        stepCounter = 1;
        root.accept(this);
        return md.toString().trim() + "\n";
    }

    @Override
    public void visit(Playbook playbook) {
        SummaryDTO summary = new SummaryVisitor().computeSummary(playbook);
        md.append("# ").append(playbook.getName()).append("\n");
        if (playbook.getTeamName() != null && !playbook.getTeamName().isBlank()) {
            md.append("**Team:** ").append(playbook.getTeamName()).append("\n");
        }
        md.append("\n> **Overview:** ")
                .append(summary.mapCount()).append(" Maps | ")
                .append(summary.strategyCount()).append(" Strategies | ")
                .append("Total Utility: $").append(summary.totalUtilityCost()).append(" | ")
                .append("Total Execution Time: ").append(summary.totalExecutionTimeSeconds()).append("s\n\n");

        for (TacticalElement child : playbook.getChildren()) {
            md.append("---\n\n");
            child.accept(this);
        }
    }

    @Override
    public void visit(CsMap map) {
        SummaryDTO summary = new SummaryVisitor().computeSummary(map);
        md.append("## Map: ").append(map.getName()).append("\n");
        if (map.getDescription() != null && !map.getDescription().isBlank()) {
            md.append("*").append(map.getDescription()).append("*\n");
        }
        md.append("\n**Strategies:** ").append(summary.strategyCount())
                .append(" | **Total Utility:** $").append(summary.totalUtilityCost())
                .append(" | **Total Time:** ").append(summary.totalExecutionTimeSeconds()).append("s\n\n");

        for (TacticalElement child : map.getChildren()) {
            child.accept(this);
        }
    }

    @Override
    public void visit(Strategy strategy) {
        SummaryDTO summary = new SummaryVisitor().computeSummary(strategy);
        md.append("### [").append(strategy.getSide() != null ? strategy.getSide() : "?")
                .append(" | ").append(strategy.getBuyType() != null ? strategy.getBuyType() : "?")
                .append("] ").append(strategy.getName()).append("\n");
        md.append("**Utility Cost:** $").append(summary.totalUtilityCost())
                .append(" | **Execution Time:** ").append(summary.totalExecutionTimeSeconds()).append("s\n\n");

        List<TacticalElement> children = strategy.getChildren();

        List<TacticalElement> notes = children.stream().filter(c -> c instanceof CalloutNote).toList();
        if (!notes.isEmpty()) {
            md.append("#### Tactical Callouts\n");
            notes.forEach(c -> c.accept(this));
            md.append("\n");
        }

        List<TacticalElement> utilities = children.stream().filter(c -> c instanceof UtilityItem).toList();
        if (!utilities.isEmpty()) {
            md.append("#### Utility Loadout ($").append(summary.totalUtilityCost()).append(")\n");
            utilities.forEach(c -> c.accept(this));
            md.append("\n");
        }

        List<TacticalElement> steps = children.stream().filter(c -> c instanceof ExecutionStep).toList();
        if (!steps.isEmpty()) {
            md.append("#### Execution Timeline (").append(summary.totalExecutionTimeSeconds()).append("s)\n");
            stepCounter = 1;
            steps.forEach(c -> c.accept(this));
            md.append("\n");
        }

        List<TacticalElement> radars = children.stream().filter(c -> c instanceof RadarImage).toList();
        if (!radars.isEmpty()) {
            md.append("#### Radar Reference\n");
            radars.forEach(c -> c.accept(this));
            md.append("\n");
        }
    }

    @Override
    public void visit(CalloutNote note) {
        md.append("- **").append(note.getName()).append(":** ")
                .append(note.getContent() != null ? note.getContent() : "-").append("\n");
    }

    @Override
    public void visit(RadarImage image) {
        md.append("- ").append(image.getName())
                .append(" (`").append(image.getImageUrl() != null ? image.getImageUrl() : "-").append("`)\n");
        if (image.getMarkers() != null && !image.getMarkers().isEmpty()) {
            for (RadarMarker marker : image.getMarkers()) {
                String floorTag = marker.getFloor() != null ? " · " + marker.getFloor() : "";
                String labelText = (marker.getLabel() != null && !marker.getLabel().isBlank())
                        ? marker.getLabel()
                        : marker.getMarkerType();
                md.append("  - [").append(marker.getMarkerType()).append(floorTag).append("] ")
                        .append(labelText)
                        .append(String.format(" (%.1f%%, %.1f%%)", marker.getX(), marker.getY()))
                        .append("\n");
            }
        }
    }

    @Override
    public void visit(UtilityItem utilityItem) {
        md.append("- **").append(utilityItem.getName()).append("** (")
                .append(utilityItem.getUtilityType() != null ? utilityItem.getUtilityType() : "Utility")
                .append(") — $").append(utilityItem.getCost() != null ? utilityItem.getCost() : 0).append("\n");
    }

    @Override
    public void visit(ExecutionStep executionStep) {
        md.append(stepCounter++).append(". **").append(executionStep.getName()).append("** (")
                .append(executionStep.getDurationSeconds() != null ? executionStep.getDurationSeconds() : 0)
                .append("s): ").append(executionStep.getAction() != null ? executionStep.getAction() : "-")
                .append("\n");
    }
}