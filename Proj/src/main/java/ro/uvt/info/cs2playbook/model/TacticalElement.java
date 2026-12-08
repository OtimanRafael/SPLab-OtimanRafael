package ro.uvt.info.cs2playbook.model;

import jakarta.persistence.*;
import ro.uvt.info.cs2playbook.visitor.TacticalVisitor;

@Entity
@Table(name = "tactical_elements")
@Inheritance(strategy = InheritanceType.SINGLE_TABLE)
@DiscriminatorColumn(name = "element_type", discriminatorType = DiscriminatorType.STRING)
public abstract class TacticalElement {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private String name;

    public TacticalElement() {
    }

    public TacticalElement(String name) {
        this.name = name;
    }

    public abstract String getType();

    public abstract void accept(TacticalVisitor visitor);

    public abstract TacticalElement cloneElement();

    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public String getName() {
        return name;
    }

    public void setName(String name) {
        this.name = name;
    }
}