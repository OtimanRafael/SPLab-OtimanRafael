package ro.uvt.info.cs2playbook.model;

import jakarta.persistence.Column;
import jakarta.persistence.DiscriminatorValue;
import jakarta.persistence.Entity;
import ro.uvt.info.cs2playbook.visitor.TacticalVisitor;

@Entity
@DiscriminatorValue("CALLOUT_NOTE")
public class CalloutNote extends TacticalElement {

    @Column(length = 1000)
    private String content;

    public CalloutNote() {
    }

    public CalloutNote(String name, String content) {
        super(name);
        this.content = content;
    }

    @Override
    public String getType() {
        return "CALLOUT_NOTE";
    }

    @Override
    public void accept(TacticalVisitor visitor) {
        visitor.visit(this);
    }

    @Override
    public TacticalElement cloneElement() {
        return new CalloutNote(getName(), content);
    }

    public String getContent() {
        return content;
    }

    public void setContent(String content) {
        this.content = content;
    }
}