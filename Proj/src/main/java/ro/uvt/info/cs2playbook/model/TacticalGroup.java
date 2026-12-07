package ro.uvt.info.cs2playbook.model;

import jakarta.persistence.*;
import java.util.ArrayList;
import java.util.List;

@Entity
public abstract class TacticalGroup extends TacticalElement {

    @OneToMany(cascade = CascadeType.ALL, orphanRemoval = true)
    @JoinColumn(name = "parent_id")
    private List<TacticalElement> children = new ArrayList<>();

    public TacticalGroup() {
    }

    public TacticalGroup(String name) {
        super(name);
    }

    public void add(TacticalElement element) {
        children.add(element);
    }

    public void remove(TacticalElement element) {
        children.remove(element);
    }

    public List<TacticalElement> getChildren() {
        return children;
    }

    public void setChildren(List<TacticalElement> children) {
        this.children = children;
    }
}