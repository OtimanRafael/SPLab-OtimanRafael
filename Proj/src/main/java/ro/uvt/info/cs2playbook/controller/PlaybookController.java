package ro.uvt.info.cs2playbook.controller;

import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;
import ro.uvt.info.cs2playbook.dto.CreateElementRequest;
import ro.uvt.info.cs2playbook.dto.CreateMapRequest;
import ro.uvt.info.cs2playbook.dto.CreatePlaybookRequest;
import ro.uvt.info.cs2playbook.dto.CreateStrategyRequest;
import ro.uvt.info.cs2playbook.model.CsMap;
import ro.uvt.info.cs2playbook.model.Playbook;
import ro.uvt.info.cs2playbook.model.Strategy;
import ro.uvt.info.cs2playbook.model.TacticalElement;
import ro.uvt.info.cs2playbook.service.PlaybookService;
import ro.uvt.info.cs2playbook.visitor.SummaryDTO;

import java.util.List;

@RestController
@RequestMapping("/api")
@CrossOrigin(origins = "*")
public class PlaybookController {

    private final PlaybookService playbookService;

    public PlaybookController(PlaybookService playbookService) {
        this.playbookService = playbookService;
    }

    @GetMapping("/playbooks")
    public List<Playbook> getAllPlaybooks() {
        return playbookService.getAllPlaybooks();
    }

    @GetMapping("/playbooks/{id}")
    public Playbook getPlaybookById(@PathVariable Long id) {
        return playbookService.getPlaybookById(id);
    }

    @PostMapping("/playbooks")
    @ResponseStatus(HttpStatus.CREATED)
    public Playbook createPlaybook(@RequestBody CreatePlaybookRequest request) {
        return playbookService.createPlaybook(request);
    }

    @PostMapping("/playbooks/{playbookId}/maps")
    @ResponseStatus(HttpStatus.CREATED)
    public CsMap addMap(@PathVariable Long playbookId, @RequestBody CreateMapRequest request) {
        return playbookService.addMapToPlaybook(playbookId, request);
    }

    @PostMapping("/maps/{mapId}/strategies")
    @ResponseStatus(HttpStatus.CREATED)
    public Strategy addStrategy(@PathVariable Long mapId, @RequestBody CreateStrategyRequest request) {
        return playbookService.addStrategyToMap(mapId, request);
    }

    @PostMapping("/strategies/{strategyId}/elements")
    @ResponseStatus(HttpStatus.CREATED)
    public TacticalElement addElement(@PathVariable Long strategyId, @RequestBody CreateElementRequest request) {
        return playbookService.addElementToStrategy(strategyId, request);
    }

    @GetMapping("/elements/{id}")
    public TacticalElement getElementById(@PathVariable Long id) {
        return playbookService.getElementById(id);
    }

    @GetMapping("/elements/{id}/summary")
    public SummaryDTO getSummary(@PathVariable Long id) {
        return playbookService.getSummary(id);
    }

    @DeleteMapping("/elements/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void deleteElement(@PathVariable Long id) {
        playbookService.deleteElement(id);
    }
}