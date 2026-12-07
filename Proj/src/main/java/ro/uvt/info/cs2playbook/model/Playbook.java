package ro.uvt.info.cs2playbook.model;

import jakarta.persistence.DiscriminatorValue;
import jakarta.persistence.Entity;
import ro.uvt.info.cs2playbook.visitor.TacticalVisitor;

@Entity
@DiscriminatorValue("PLAYBOOK")
public class Playbook extends TacticalGroup {

    private String teamName;

    public Playbook() {
    }

    public Playbook(String name, String teamName) {
        super(name);
        this.teamName = teamName;
    }

    @Override
    public String getType() {
        return "PLAYBOOK";
    }

    @Override
    public void accept(TacticalVisitor visitor) {
        visitor.visit(this);
    }

    public String getTeamName() {
        return teamName;
    }

    public void setTeamName(String teamName) {
        this.teamName = teamName;
    }
}