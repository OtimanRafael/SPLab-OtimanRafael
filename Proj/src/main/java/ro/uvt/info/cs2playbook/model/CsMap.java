package ro.uvt.info.cs2playbook.model;

import jakarta.persistence.DiscriminatorValue;
import jakarta.persistence.Entity;
import ro.uvt.info.cs2playbook.visitor.TacticalVisitor;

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

    @Override
    public void accept(TacticalVisitor visitor) {
        visitor.visit(this);
    }

    @Override
    public TacticalElement cloneElement() {
        CsMap copy = new CsMap(getName(), description);
        for (TacticalElement child : getChildren()) {
            copy.add(child.cloneElement());
        }
        return copy;
    }

    public String getDescription() {
        return description;
    }

    public void setDescription(String description) {
        this.description = description;
    }
}