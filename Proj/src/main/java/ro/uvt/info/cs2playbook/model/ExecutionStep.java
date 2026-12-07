package ro.uvt.info.cs2playbook.model;

import jakarta.persistence.DiscriminatorValue;
import jakarta.persistence.Entity;

@Entity
@DiscriminatorValue("EXECUTION_STEP")
public class ExecutionStep extends TacticalElement {

    private String action;
    private Integer durationSeconds;

    public ExecutionStep() {
    }

    public ExecutionStep(String name, String action, Integer durationSeconds) {
        super(name);
        this.action = action;
        this.durationSeconds = durationSeconds;
    }

    @Override
    public String getType() {
        return "EXECUTION_STEP";
    }

    public String getAction() {
        return action;
    }

    public void setAction(String action) {
        this.action = action;
    }

    public Integer getDurationSeconds() {
        return durationSeconds;
    }

    public void setDurationSeconds(Integer durationSeconds) {
        this.durationSeconds = durationSeconds;
    }
}