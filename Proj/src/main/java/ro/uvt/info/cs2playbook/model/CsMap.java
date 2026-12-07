package ro.uvt.info.cs2playbook.model;

import jakarta.persistence.DiscriminatorValue;
import jakarta.persistence.Entity;

@Entity
@DiscriminatorValue("MAP")
public class CsMap extends TacticalGroup {

    private String description;

    public CsMap() {
    }

    public CsMap(String name, String description) {
        super(name);
        this.description = description;
    }

    @Override
    public String getType() {
        return "MAP";
    }

    public String getDescription() {
        return description;
    }

    public void setDescription(String description) {
        this.description = description;
    }
}