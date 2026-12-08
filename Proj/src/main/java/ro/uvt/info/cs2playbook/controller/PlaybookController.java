package ro.uvt.info.cs2playbook.controller;

import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import ro.uvt.info.cs2playbook.dto.CreateElementRequest;
import ro.uvt.info.cs2playbook.dto.CreateMapRequest;
import ro.uvt.info.cs2playbook.dto.CreateMarkerRequest;
import ro.uvt.info.cs2playbook.dto.CreatePlaybookRequest;
import ro.uvt.info.cs2playbook.dto.CreateStrategyRequest;
import ro.uvt.info.cs2playbook.dto.UpdateElementRequest;
import ro.uvt.info.cs2playbook.model.CsMap;
import ro.uvt.info.cs2playbook.model.Playbook;
import ro.uvt.info.cs2playbook.model.RadarImage;
import ro.uvt.info.cs2playbook.model.Strategy;
import ro.uvt.info.cs2playbook.model.TacticalElement;
import ro.uvt.info.cs2playbook.service.PlaybookService;
import ro.uvt.info.cs2playbook.visitor.SummaryDTO;

import java.nio.charset.StandardCharsets;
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

    @PostMapping("/strategies/{strategyId}/clone")
    @ResponseStatus(HttpStatus.CREATED)
    public Strategy cloneStrategy(@PathVariable Long strategyId) {
        return playbookService.cloneStrategy(strategyId);
    }

    @PostMapping("/radars/{radarId}/markers")
    @ResponseStatus(HttpStatus.CREATED)
    public RadarImage addRadarMarker(@PathVariable Long radarId, @RequestBody CreateMarkerRequest request) {
        return playbookService.addMarkerToRadar(radarId, request);
    }

    @DeleteMapping("/radars/{radarId}/markers/{markerId}")
    public RadarImage deleteRadarMarker(@PathVariable Long radarId, @PathVariable Long markerId) {
        return playbookService.deleteMarkerFromRadar(radarId, markerId);
    }

    @DeleteMapping("/radars/{radarId}/markers")
    public RadarImage clearRadarMarkers(@PathVariable Long radarId, @RequestParam(required = false) String floor) {
        return playbookService.clearMarkersFromRadar(radarId, floor);
    }

    @GetMapping("/elements/{id}")
    public TacticalElement getElementById(@PathVariable Long id) {
        return playbookService.getElementById(id);
    }

    @PutMapping("/elements/{id}")
    public TacticalElement updateElement(@PathVariable Long id, @RequestBody UpdateElementRequest request) {
        return playbookService.updateElement(id, request);
    }

    @GetMapping("/elements/{id}/summary")
    public SummaryDTO getSummary(@PathVariable Long id) {
        return playbookService.getSummary(id);
    }

    @GetMapping("/elements/{id}/export")
    public ResponseEntity<String> exportBriefing(@PathVariable Long id) {
        TacticalElement element = playbookService.getElementById(id);
        String markdown = playbookService.exportBriefing(id);
        String slug = element.getName() == null ? "briefing"
                : element.getName().toLowerCase().replaceAll("[^a-z0-9]+", "-").replaceAll("(^-|-$)", "");
        if (slug.isBlank()) {
            slug = "briefing";
        }
        String filename = slug + "-briefing.md";

        return ResponseEntity.ok()
                .header(HttpHeaders.CONTENT_DISPOSITION, "attachment; filename=\"" + filename + "\"")
                .contentType(new MediaType("text", "markdown", StandardCharsets.UTF_8))
                .body(markdown);
    }

    @DeleteMapping("/elements/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void deleteElement(@PathVariable Long id) {
        playbookService.deleteElement(id);
    }
}