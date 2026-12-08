const API_BASE = '/api';

let playbooks = [];
let selectedNodeId = null;
let selectedUtilGroupStrategyId = null;
let collapsedIds = new Set();
let expandedUtilGroups = new Set();
let initializedCollapse = false;
let modalContext = null;

let searchQuery = '';
let sideFilter = 'ALL';
let buyFilter = 'ALL';

let activeMarkerTool = 'SMOKE';
let radarFloorByNodeId = new Map();

const treeContainer = document.getElementById('tree-container');
const summaryContainer = document.getElementById('summary-container');
const summaryBadge = document.getElementById('summary-badge');
const detailsContainer = document.getElementById('details-container');
const modalOverlay = document.getElementById('modal-overlay');
const modalTitle = document.getElementById('modal-title');
const modalFields = document.getElementById('modal-fields');
const modalForm = document.getElementById('modal-form');
const toastEl = document.getElementById('toast');
const searchInput = document.getElementById('search-input');
const buyFilterSelect = document.getElementById('buy-filter');
const exportBtn = document.getElementById('btn-export-md');

document.getElementById('btn-new-playbook').addEventListener('click', () => openModal('PLAYBOOK', null));
document.getElementById('btn-refresh').addEventListener('click', () => loadPlaybooks());
document.getElementById('btn-expand-all').addEventListener('click', () => {
    collapsedIds.clear();
    collectCollapsibleIds(playbooks, ['STRATEGY']).forEach((id) => expandedUtilGroups.add(id));
    renderTree();
});
document.getElementById('btn-collapse-all').addEventListener('click', () => {
    collectCollapsibleIds(playbooks, ['MAP', 'STRATEGY']).forEach((id) => collapsedIds.add(id));
    expandedUtilGroups.clear();
    renderTree();
});
exportBtn.addEventListener('click', () => {
    if (selectedNodeId) exportBriefing(selectedNodeId);
});
document.getElementById('modal-close').addEventListener('click', closeModal);
document.getElementById('modal-cancel').addEventListener('click', closeModal);
modalOverlay.addEventListener('click', (e) => {
    if (e.target === modalOverlay) closeModal();
});
modalForm.addEventListener('submit', handleModalSubmit);

searchInput.addEventListener('input', (e) => {
    searchQuery = e.target.value.trim().toLowerCase();
    renderTree();
});

document.getElementById('side-filters').addEventListener('click', (e) => {
    const btn = e.target.closest('.pill');
    if (!btn) return;
    sideFilter = btn.dataset.side;
    document.querySelectorAll('#side-filters .pill').forEach((p) => p.classList.remove('active'));
    btn.classList.add('active');
    renderTree();
});

buyFilterSelect.addEventListener('change', (e) => {
    buyFilter = e.target.value;
    renderTree();
});

async function loadPlaybooks() {
    try {
        const res = await fetch(`${API_BASE}/playbooks`);
        playbooks = await res.json();

        if (!initializedCollapse) {
            collectCollapsibleIds(playbooks, ['STRATEGY']).forEach((id) => collapsedIds.add(id));
            initializedCollapse = true;
        }

        renderTree();

        if (selectedUtilGroupStrategyId) {
            const strat = findNodeById(playbooks, selectedUtilGroupStrategyId);
            if (strat) {
                const utils = (strat.children || []).filter((c) => c.type === 'UTILITY_ITEM');
                if (utils.length > 0) {
                    await selectUtilityGroup(strat, false);
                    return;
                }
                selectedUtilGroupStrategyId = null;
                await selectNode(strat);
                return;
            }
            selectedUtilGroupStrategyId = null;
        }

        if (selectedNodeId) {
            const existing = findNodeById(playbooks, selectedNodeId);
            if (existing) {
                await selectNode(existing);
                return;
            }
            selectedNodeId = null;
        }

        if (playbooks.length > 0) {
            await selectNode(playbooks[0]);
        } else {
            exportBtn.disabled = true;
            summaryContainer.innerHTML = '<p class="empty-state">Nu există playbook-uri. Creează unul nou.</p>';
            detailsContainer.innerHTML = '<p class="empty-state">Niciun nod selectat.</p>';
        }
    } catch (err) {
        showToast('Eroare la încărcarea datelor din server.');
    }
}

function collectCollapsibleIds(nodes, types, acc = []) {
    for (const node of nodes) {
        if (types.includes(node.type) && Array.isArray(node.children) && node.children.length > 0) {
            acc.push(node.id);
        }
        if (node.children && node.children.length > 0) {
            collectCollapsibleIds(node.children, types, acc);
        }
    }
    return acc;
}

function findNodeById(nodes, id) {
    for (const node of nodes) {
        if (node.id === id) return node;
        if (node.children && node.children.length > 0) {
            const found = findNodeById(node.children, id);
            if (found) return found;
        }
    }
    return null;
}

function isFilterActive() {
    return searchQuery.length > 0 || sideFilter !== 'ALL' || buyFilter !== 'ALL';
}

function nodeMatchesSearch(node) {
    if (!searchQuery) return true;
    const fields = [
        node.name,
        node.teamName,
        node.description,
        node.side,
        node.buyType,
        node.content,
        node.utilityType,
        node.action
    ];
    if (fields.some((f) => f && String(f).toLowerCase().includes(searchQuery))) {
        return true;
    }
    if (Array.isArray(node.markers)) {
        return node.markers.some((m) =>
            (m.label && m.label.toLowerCase().includes(searchQuery)) ||
            (m.markerType && m.markerType.toLowerCase().includes(searchQuery))
        );
    }
    return false;
}

function filterTree(node, ancestorMatchedSearch = false) {
    const selfMatchedSearch = ancestorMatchedSearch || nodeMatchesSearch(node);
    const hasStrategyFilter = sideFilter !== 'ALL' || buyFilter !== 'ALL';

    if (node.type === 'STRATEGY') {
        const sideOk = sideFilter === 'ALL' || node.side === sideFilter;
        const buyOk = buyFilter === 'ALL' || node.buyType === buyFilter;
        if (!sideOk || !buyOk) return null;

        if (!searchQuery || selfMatchedSearch) {
            return node;
        }
        const matchedChildren = (node.children || []).filter((c) => nodeMatchesSearch(c));
        if (matchedChildren.length > 0) {
            return { ...node, children: matchedChildren };
        }
        return null;
    }

    if (node.type === 'PLAYBOOK' || node.type === 'MAP') {
        const filteredChildren = (node.children || [])
            .map((child) => filterTree(child, selfMatchedSearch))
            .filter(Boolean);

        if (filteredChildren.length > 0) {
            return { ...node, children: filteredChildren };
        }
        if (!hasStrategyFilter && (!searchQuery || selfMatchedSearch)) {
            return { ...node, children: [] };
        }
        return null;
    }

    return selfMatchedSearch ? node : null;
}

function renderTree() {
    if (playbooks.length === 0) {
        treeContainer.innerHTML = '<p class="empty-state">Niciun playbook creat încă.</p>';
        return;
    }

    const filtering = isFilterActive();
    const visibleRoots = filtering
        ? playbooks.map((pb) => filterTree(pb, false)).filter(Boolean)
        : playbooks;

    if (visibleRoots.length === 0) {
        treeContainer.innerHTML = '<p class="empty-state">Niciun element nu corespunde filtrelor selectate.</p>';
        return;
    }

    treeContainer.innerHTML = '';
    visibleRoots.forEach((pb) => treeContainer.appendChild(createTreeBranch(pb, filtering)));
}

function summarizeUtilitiesInline(utilities) {
    const counts = {};
    let totalCost = 0;
    const shortLabels = {
        'Smoke': 'Smoke',
        'Molotov': 'Molly',
        'Incendiary': 'Incend.',
        'Flashbang': 'Flash',
        'HE Grenade': 'HE'
    };

    utilities.forEach((u) => {
        const label = shortLabels[u.utilityType] || u.utilityType || 'Util';
        counts[label] = (counts[label] || 0) + 1;
        totalCost += Number(u.cost ?? 0);
    });

    const parts = Object.entries(counts).map(([label, count]) => `${count} ${label}`);
    parts.push(`$${totalCost}`);
    return parts.join(' · ');
}

function createUtilityGroupBranch(strategyNode, utilities, forceExpand = false) {
    const branch = document.createElement('div');
    branch.className = 'tree-branch';

    const originalStrategy = findNodeById(playbooks, strategyNode.id) || strategyNode;
    const shouldExpand = (forceExpand && searchQuery.length > 0) || expandedUtilGroups.has(strategyNode.id);
    const isSelected = selectedUtilGroupStrategyId === strategyNode.id;

    const row = document.createElement('div');
    row.className = `tree-node tree-node-utility-group ${isSelected ? 'selected' : ''}`;
    row.addEventListener('click', () => selectUtilityGroup(originalStrategy, true));

    const left = document.createElement('div');
    left.className = 'node-left';

    const toggleBtn = document.createElement('button');
    toggleBtn.className = 'toggle-btn';
    toggleBtn.textContent = shouldExpand ? '▼' : '▶';
    toggleBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        if (expandedUtilGroups.has(strategyNode.id)) {
            expandedUtilGroups.delete(strategyNode.id);
        } else {
            expandedUtilGroups.add(strategyNode.id);
        }
        renderTree();
    });

    const badge = document.createElement('span');
    badge.className = 'badge badge-UTILITY_ITEM';
    badge.textContent = `Utilități (${utilities.length})`;

    const title = document.createElement('span');
    title.className = 'node-title';
    title.textContent = 'Utility Loadout';

    const meta = document.createElement('span');
    meta.className = 'node-meta';
    meta.textContent = summarizeUtilitiesInline(utilities);

    left.append(toggleBtn, badge, title, meta);

    const actions = document.createElement('div');
    actions.className = 'node-actions';
    actions.appendChild(makeActionBtn('+ Utilitate', () => openModal('ELEMENT', strategyNode.id, 'UTILITY_ITEM'), 'btn-add'));

    row.append(left, actions);
    branch.appendChild(row);

    if (shouldExpand) {
        const childrenWrap = document.createElement('div');
        childrenWrap.className = 'tree-children';
        utilities.forEach((util) => childrenWrap.appendChild(createTreeBranch(util, forceExpand)));
        branch.appendChild(childrenWrap);
    }

    return branch;
}

function createTreeBranch(node, forceExpand = false) {
    const branch = document.createElement('div');
    branch.className = 'tree-branch';

    const hasChildren = Array.isArray(node.children) && node.children.length > 0;
    const isCollapsed = !forceExpand && collapsedIds.has(node.id);
    const originalNode = findNodeById(playbooks, node.id) || node;

    const isSelected = node.id === selectedNodeId && selectedUtilGroupStrategyId === null;

    const row = document.createElement('div');
    row.className = `tree-node ${isSelected ? 'selected' : ''}`;
    row.addEventListener('click', () => selectNode(originalNode));

    const left = document.createElement('div');
    left.className = 'node-left';

    const toggleBtn = document.createElement('button');
    toggleBtn.className = 'toggle-btn';
    toggleBtn.textContent = hasChildren ? (isCollapsed ? '▶' : '▼') : '•';
    if (hasChildren) {
        toggleBtn.addEventListener('click', (e) => {
            e.stopPropagation();
            if (collapsedIds.has(node.id)) {
                collapsedIds.delete(node.id);
            } else {
                collapsedIds.add(node.id);
            }
            renderTree();
        });
    }

    const badge = document.createElement('span');
    badge.className = `badge badge-${node.type}`;
    badge.textContent = formatType(node.type);

    left.append(toggleBtn, badge);

    if (node.type === 'STRATEGY' && node.side) {
        const sideTag = document.createElement('span');
        sideTag.className = `side-tag side-${node.side}`;
        sideTag.textContent = node.side;
        left.append(sideTag);
    }

    const title = document.createElement('span');
    title.className = 'node-title';
    title.textContent = node.name;

    const meta = document.createElement('span');
    meta.className = 'node-meta';
    meta.textContent = getInlineMeta(node);

    left.append(title, meta);

    const actions = document.createElement('div');
    actions.className = 'node-actions';

    if (node.type === 'PLAYBOOK') {
        actions.appendChild(makeActionBtn('+ Map', () => openModal('MAP', node.id), 'btn-add'));
    } else if (node.type === 'MAP') {
        actions.appendChild(makeActionBtn('+ Strategy', () => openModal('STRATEGY', node.id), 'btn-add'));
    } else if (node.type === 'STRATEGY') {
        actions.appendChild(makeActionBtn('+ Element', () => openModal('ELEMENT', node.id), 'btn-add'));
        actions.appendChild(makeActionBtn('Clone', () => cloneStrategy(originalNode), 'btn-clone'));
    }

    actions.appendChild(makeActionBtn('Edit', () => openEditModal(originalNode), 'btn-edit'));
    actions.appendChild(makeActionBtn('Delete', () => deleteNode(originalNode), 'btn-danger'));

    row.append(left, actions);
    branch.appendChild(row);

    if (hasChildren && !isCollapsed) {
        const childrenWrap = document.createElement('div');
        childrenWrap.className = 'tree-children';

        if (node.type === 'STRATEGY') {
            const utilities = node.children.filter((c) => c.type === 'UTILITY_ITEM');
            let utilitiesRendered = false;

            node.children.forEach((child) => {
                if (child.type === 'UTILITY_ITEM') {
                    if (!utilitiesRendered) {
                        childrenWrap.appendChild(createUtilityGroupBranch(node, utilities, forceExpand));
                        utilitiesRendered = true;
                    }
                } else {
                    childrenWrap.appendChild(createTreeBranch(child, forceExpand));
                }
            });
        } else {
            node.children.forEach((child) => childrenWrap.appendChild(createTreeBranch(child, forceExpand)));
        }

        branch.appendChild(childrenWrap);
    }

    return branch;
}

function makeActionBtn(label, handler, variant = '') {
    const btn = document.createElement('button');
    btn.className = variant ? `btn-xs ${variant}` : 'btn-xs';
    btn.textContent = label;
    btn.addEventListener('click', (e) => {
        e.stopPropagation();
        handler();
    });
    return btn;
}

function formatType(type) {
    const labels = {
        PLAYBOOK: 'Playbook',
        MAP: 'Map',
        STRATEGY: 'Strategy',
        CALLOUT_NOTE: 'Note',
        RADAR_IMAGE: 'Radar',
        UTILITY_ITEM: 'Utility',
        EXECUTION_STEP: 'Step'
    };
    return labels[type] || type;
}

function getInlineMeta(node) {
    switch (node.type) {
        case 'PLAYBOOK': return node.teamName ? `(${node.teamName})` : '';
        case 'STRATEGY': return node.buyType ? `[${node.buyType}]` : '';
        case 'UTILITY_ITEM': return `$${node.cost ?? 0}`;
        case 'EXECUTION_STEP': return `${node.durationSeconds ?? 0}s`;
        case 'RADAR_IMAGE': {
            const count = Array.isArray(node.markers) ? node.markers.length : 0;
            return count > 0 ? `[${count} pin${count === 1 ? '' : '-uri'}]` : '';
        }
        default: return '';
    }
}

async function selectNode(node) {
    selectedUtilGroupStrategyId = null;
    selectedNodeId = node.id;
    exportBtn.disabled = false;
    renderTree();
    renderDetails(node);

    try {
        const res = await fetch(`${API_BASE}/elements/${node.id}/summary`);
        const summary = await res.json();
        renderSummary(summary);
    } catch (err) {
        summaryContainer.innerHTML = '<p class="empty-state">Nu s-a putut calcula summary-ul.</p>';
    }
}

async function selectUtilityGroup(strategyNode, toggleExpand = false) {
    if (toggleExpand) {
        if (expandedUtilGroups.has(strategyNode.id)) {
            expandedUtilGroups.delete(strategyNode.id);
        } else {
            expandedUtilGroups.add(strategyNode.id);
        }
    }

    selectedUtilGroupStrategyId = strategyNode.id;
    selectedNodeId = strategyNode.id;
    exportBtn.disabled = false;
    renderTree();
    renderUtilityGroupDetails(strategyNode);

    try {
        const res = await fetch(`${API_BASE}/elements/${strategyNode.id}/summary`);
        const summary = await res.json();
        renderSummary(summary);
    } catch (err) {
        summaryContainer.innerHTML = '<p class="empty-state">Nu s-a putut calcula summary-ul.</p>';
    }
}

function renderUtilityGroupDetails(strategyNode) {
    const utilities = (strategyNode.children || []).filter((c) => c.type === 'UTILITY_ITEM');
    const totalCost = utilities.reduce((sum, u) => sum + Number(u.cost ?? 0), 0);

    const byType = {};
    utilities.forEach((u) => {
        const t = u.utilityType || 'Utility';
        byType[t] = (byType[t] || 0) + 1;
    });

    const chipsHtml = Object.entries(byType)
        .map(([type, count]) => `<span class="util-chip">${count}x ${escapeHtml(type)}</span>`)
        .join('');

    let html = `
        <div class="detail-list">
            <div class="detail-row"><span class="detail-key">Strategy</span><span class="detail-val">${escapeHtml(strategyNode.name)}</span></div>
            <div class="detail-row"><span class="detail-key">Total Utilități</span><span class="detail-val">${utilities.length}</span></div>
            <div class="detail-row"><span class="detail-key">Cost Total Utilități</span><span class="detail-val">$${totalCost}</span></div>
        </div>
        <div class="util-summary-chips">${chipsHtml}</div>
        <div class="util-detail-list" id="util-detail-list"></div>
    `;

    detailsContainer.innerHTML = html;
    const listEl = document.getElementById('util-detail-list');

    utilities.forEach((u) => {
        const item = document.createElement('div');
        item.className = 'util-detail-item';

        const info = document.createElement('div');
        info.className = 'util-detail-info';
        info.innerHTML = `
            <span class="util-detail-name">${escapeHtml(u.name)}</span>
            <span class="util-detail-sub">${escapeHtml(u.utilityType || 'Utility')} · $${u.cost ?? 0}</span>
        `;

        const actions = document.createElement('div');
        actions.className = 'util-detail-actions';
        actions.appendChild(makeActionBtn('Edit', () => openEditModal(u), 'btn-edit'));
        actions.appendChild(makeActionBtn('Delete', () => deleteNode(u), 'btn-danger'));

        item.append(info, actions);
        listEl.appendChild(item);
    });
}

function renderSummary(s) {
    summaryBadge.className = `badge badge-${s.nodeType}`;
    summaryBadge.textContent = formatType(s.nodeType);

    summaryContainer.innerHTML = `
        <div class="summary-header">
            <h3>${escapeHtml(s.nodeName)}</h3>
        </div>
        <div class="summary-grid">
            <div class="stat-card highlight">
                <div class="stat-label">Total Utility Cost</div>
                <div class="stat-value">$${s.totalUtilityCost}</div>
            </div>
            <div class="stat-card highlight">
                <div class="stat-label">Total Execution Time</div>
                <div class="stat-value">${s.totalExecutionTimeSeconds}s</div>
            </div>
            <div class="stat-card">
                <div class="stat-label">Maps</div>
                <div class="stat-value">${s.mapCount}</div>
            </div>
            <div class="stat-card">
                <div class="stat-label">Strategies</div>
                <div class="stat-value">${s.strategyCount}</div>
            </div>
            <div class="stat-card">
                <div class="stat-label">Utility Items</div>
                <div class="stat-value">${s.utilityCount}</div>
            </div>
            <div class="stat-card">
                <div class="stat-label">Execution Steps</div>
                <div class="stat-value">${s.executionStepCount}</div>
            </div>
            <div class="stat-card">
                <div class="stat-label">Callout Notes</div>
                <div class="stat-value">${s.noteCount}</div>
            </div>
            <div class="stat-card">
                <div class="stat-label">Radar Images</div>
                <div class="stat-value">${s.radarImageCount}</div>
            </div>
        </div>
    `;
}

const MARKER_META = {
    SMOKE: { short: 'S', label: 'Smoke' },
    MOLOTOV: { short: 'M', label: 'Molotov' },
    FLASH: { short: 'F', label: 'Flash' },
    HE: { short: 'HE', label: 'HE' },
    PLAYER: { short: 'P', label: 'Role / Pos' }
};

function getCurrentRadarFloor(node) {
    const isNuke = node.imageUrl === '/img/nuke.png' || node.imageUrl === '/img/nuke_lower.png';
    if (!isNuke) return 'UPPER';
    if (radarFloorByNodeId.has(node.id)) {
        return radarFloorByNodeId.get(node.id);
    }
    const initial = node.imageUrl === '/img/nuke_lower.png' ? 'LOWER' : 'UPPER';
    radarFloorByNodeId.set(node.id, initial);
    return initial;
}

function renderDetails(node) {
    const rows = [
        ['ID', `#${node.id}`],
        ['Type', formatType(node.type)],
        ['Name', node.name]
    ];

    if (node.type === 'PLAYBOOK') rows.push(['Team', node.teamName || '-']);
    if (node.type === 'MAP') rows.push(['Description', node.description || '-']);
    if (node.type === 'STRATEGY') {
        rows.push(['Side', node.side || '-']);
        rows.push(['Buy Type', node.buyType || '-']);
    }
    if (node.type === 'CALLOUT_NOTE') rows.push(['Callout Content', node.content || '-']);
    if (node.type === 'UTILITY_ITEM') {
        rows.push(['Tip Utilitate', node.utilityType || '-']);
        rows.push(['Cost', `$${node.cost ?? 0}`]);
    }
    if (node.type === 'EXECUTION_STEP') {
        rows.push(['Action', node.action || '-']);
        rows.push(['Duration', `${node.durationSeconds ?? 0} seconds`]);
    }
    if (node.type === 'RADAR_IMAGE') {
        const markerCount = Array.isArray(node.markers) ? node.markers.length : 0;
        rows.push(['Image URL', node.imageUrl || '-']);
        rows.push(['Markere Tactice', `${markerCount}`]);
    }

    let html = '<div class="detail-list">';
    rows.forEach(([k, v]) => {
        html += `<div class="detail-row"><span class="detail-key">${k}</span><span class="detail-val">${escapeHtml(String(v))}</span></div>`;
    });
    html += '</div>';

    if (node.type === 'RADAR_IMAGE' && node.imageUrl) {
        const isNuke = node.imageUrl === '/img/nuke.png' || node.imageUrl === '/img/nuke_lower.png';
        const currentFloor = getCurrentRadarFloor(node);
        const activeImgUrl = isNuke
            ? (currentFloor === 'LOWER' ? '/img/nuke_lower.png' : '/img/nuke.png')
            : node.imageUrl;

        const allMarkers = Array.isArray(node.markers) ? node.markers : [];
        const visibleMarkers = isNuke
            ? allMarkers.filter((m) => (m.floor || 'UPPER').toUpperCase() === currentFloor)
            : allMarkers;

        html += '<div class="radar-preview">';

        if (isNuke) {
            html += `
                <div class="radar-floor-toggle">
                    <button type="button" class="floor-btn ${currentFloor === 'UPPER' ? 'active' : ''}" data-floor="UPPER">Upper (A Site)</button>
                    <button type="button" class="floor-btn ${currentFloor === 'LOWER' ? 'active' : ''}" data-floor="LOWER">Lower (B Site)</button>
                </div>
            `;
        }

        html += `
            <div class="radar-toolbar">
                <div class="radar-tool-row">
                    <button type="button" class="radar-tool-btn ${activeMarkerTool === 'VIEW' ? 'active' : ''}" data-tool="VIEW">View</button>
                    <button type="button" class="radar-tool-btn ${activeMarkerTool === 'SMOKE' ? 'active' : ''}" data-tool="SMOKE">Smoke</button>
                    <button type="button" class="radar-tool-btn ${activeMarkerTool === 'MOLOTOV' ? 'active' : ''}" data-tool="MOLOTOV">Molotov</button>
                    <button type="button" class="radar-tool-btn ${activeMarkerTool === 'FLASH' ? 'active' : ''}" data-tool="FLASH">Flash</button>
                    <button type="button" class="radar-tool-btn ${activeMarkerTool === 'HE' ? 'active' : ''}" data-tool="HE">HE</button>
                    <button type="button" class="radar-tool-btn ${activeMarkerTool === 'PLAYER' ? 'active' : ''}" data-tool="PLAYER">Role</button>
                    ${visibleMarkers.length > 0 ? '<button type="button" class="btn-xs btn-danger" id="btn-clear-markers">Clear</button>' : ''}
                </div>
                <div class="radar-label-row">
                    <input id="marker-label-input" type="text" placeholder="Etichetă marker (opțional, ex: Stairs Smoke, AWP)...">
                </div>
                <div class="radar-hint">${
                    activeMarkerTool === 'VIEW'
                        ? 'Mod vizualizare — selectează un tip de marker pentru a plasa pe hartă.'
                        : `Click pe radar pentru a plasa ${MARKER_META[activeMarkerTool].label} · Click pe un pin pentru ștergere.`
                }</div>
            </div>
            <div id="radar-stage" class="radar-stage ${activeMarkerTool !== 'VIEW' ? 'placing' : ''}">
                <img id="radar-img" src="${escapeHtml(activeImgUrl)}" alt="${escapeHtml(node.name)}">
                ${visibleMarkers.map((m) => {
                    const meta = MARKER_META[m.markerType] || { short: '•', label: m.markerType };
                    const tip = `${m.label || meta.label} (${meta.label}) · click pt ștergere`;
                    return `
                        <button type="button"
                                class="radar-marker marker-${escapeHtml(m.markerType)}"
                                data-marker-id="${m.id}"
                                style="left: ${m.x}%; top: ${m.y}%;">
                            ${escapeHtml(meta.short)}
                            <span class="radar-marker-tooltip">${escapeHtml(tip)}</span>
                        </button>
                    `;
                }).join('')}
            </div>
        `;

        if (visibleMarkers.length > 0) {
            html += `
                <div class="radar-markers-list">
                    ${visibleMarkers.map((m) => `
                        <span class="radar-marker-chip">
                            <span class="marker-dot dot-${escapeHtml(m.markerType)}"></span>
                            <span>${escapeHtml(m.label || m.markerType)}</span>
                            <button type="button" class="chip-del-btn" data-marker-id="${m.id}" title="Șterge marker">&times;</button>
                        </span>
                    `).join('')}
                </div>
            `;
        }

        html += '</div>';
    }

    detailsContainer.innerHTML = html;

    if (node.type === 'RADAR_IMAGE' && node.imageUrl) {
        bindRadarEvents(node);
    }
}

function bindRadarEvents(node) {
    const isNuke = node.imageUrl === '/img/nuke.png' || node.imageUrl === '/img/nuke_lower.png';

    detailsContainer.querySelectorAll('.floor-btn').forEach((btn) => {
        btn.addEventListener('click', () => {
            radarFloorByNodeId.set(node.id, btn.dataset.floor);
            renderDetails(node);
        });
    });

    detailsContainer.querySelectorAll('.radar-tool-btn').forEach((btn) => {
        btn.addEventListener('click', () => {
            activeMarkerTool = btn.dataset.tool;
            renderDetails(node);
        });
    });

    const clearBtn = document.getElementById('btn-clear-markers');
    if (clearBtn) {
        clearBtn.addEventListener('click', async () => {
            const floor = isNuke ? getCurrentRadarFloor(node) : '';
            const msg = isNuke
                ? `Ștergi toate markerele de pe etajul ${floor}?`
                : 'Ștergi toate markerele de pe acest radar?';
            if (!confirm(msg)) return;
            await clearRadarMarkers(node, floor);
        });
    }

    detailsContainer.querySelectorAll('.radar-marker, .chip-del-btn').forEach((el) => {
        el.addEventListener('click', async (e) => {
            e.stopPropagation();
            const markerId = Number(el.dataset.markerId);
            await deleteRadarMarker(node, markerId);
        });
    });

    const stage = document.getElementById('radar-stage');
    const img = document.getElementById('radar-img');
    if (stage && img) {
        stage.addEventListener('click', async (e) => {
            if (activeMarkerTool === 'VIEW') return;
            const rect = img.getBoundingClientRect();
            if (!rect.width || !rect.height) return;

            const rawX = ((e.clientX - rect.left) / rect.width) * 100;
            const rawY = ((e.clientY - rect.top) / rect.height) * 100;
            const x = Number(Math.max(2, Math.min(98, rawX)).toFixed(2));
            const y = Number(Math.max(2, Math.min(98, rawY)).toFixed(2));

            const labelInput = document.getElementById('marker-label-input');
            const customLabel = labelInput ? labelInput.value.trim() : '';
            const label = customLabel || MARKER_META[activeMarkerTool].label;
            const floor = getCurrentRadarFloor(node);

            await addRadarMarker(node, { x, y, markerType: activeMarkerTool, label, floor });
        });
    }
}

async function addRadarMarker(node, payload) {
    try {
        const res = await fetch(`${API_BASE}/radars/${node.id}/markers`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(payload)
        });
        if (!res.ok) throw new Error('Add marker failed');
        const updatedRadar = await res.json();
        node.markers = updatedRadar.markers || [];
        renderTree();
        renderDetails(node);
        showToast(`Marker plasat: ${payload.label}`);
    } catch (err) {
        showToast('Eroare la plasarea markerului.');
    }
}

async function deleteRadarMarker(node, markerId) {
    try {
        const res = await fetch(`${API_BASE}/radars/${node.id}/markers/${markerId}`, {
            method: 'DELETE'
        });
        if (!res.ok) throw new Error('Delete marker failed');
        const updatedRadar = await res.json();
        node.markers = updatedRadar.markers || [];
        renderTree();
        renderDetails(node);
        showToast('Marker șters.');
    } catch (err) {
        showToast('Eroare la ștergerea markerului.');
    }
}

async function clearRadarMarkers(node, floor) {
    try {
        const query = floor ? `?floor=${encodeURIComponent(floor)}` : '';
        const res = await fetch(`${API_BASE}/radars/${node.id}/markers${query}`, {
            method: 'DELETE'
        });
        if (!res.ok) throw new Error('Clear markers failed');
        const updatedRadar = await res.json();
        node.markers = updatedRadar.markers || [];
        renderTree();
        renderDetails(node);
        showToast('Markerele au fost șterse.');
    } catch (err) {
        showToast('Eroare la curățarea markerelor.');
    }
}

function buildOptions(options, selectedValue) {
    return options.map(([val, label]) =>
        `<option value="${escapeHtml(val)}" ${val === selectedValue ? 'selected' : ''}>${escapeHtml(label)}</option>`
    ).join('');
}

const BUY_TYPE_OPTIONS = [
    ['Full Buy', 'Full Buy'],
    ['Force Buy', 'Force Buy'],
    ['Anti-Force', 'Anti-Force'],
    ['Anti-Eco', 'Anti-Eco'],
    ['Eco', 'Eco'],
    ['Pistol', 'Pistol']
];

const UTILITY_TYPE_OPTIONS = [
    ['Smoke', 'Smoke ($300)'],
    ['Molotov', 'Molotov ($400)'],
    ['Incendiary', 'Incendiary ($500)'],
    ['Flashbang', 'Flashbang ($200)'],
    ['HE Grenade', 'HE Grenade ($300)']
];

const RADAR_OPTIONS = [
    ['/img/mirage.png', 'Mirage'],
    ['/img/inferno.png', 'Inferno'],
    ['/img/dust2.png', 'Dust2'],
    ['/img/ancient.png', 'Ancient'],
    ['/img/anubis.png', 'Anubis'],
    ['/img/nuke.png', 'Nuke (Upper - A Site)'],
    ['/img/nuke_lower.png', 'Nuke (Lower - B Site)'],
    ['/img/overpass.png', 'Overpass']
];

function openModal(kind, parentId, defaultElementType = 'UTILITY_ITEM') {
    modalContext = { mode: 'CREATE', kind, parentId };

    if (kind === 'PLAYBOOK') {
        modalTitle.textContent = 'New Playbook';
        modalFields.innerHTML = `
            <div class="form-group">
                <label>Playbook Name</label>
                <input name="name" required placeholder="ex: Major Qualifier Playbook">
            </div>
            <div class="form-group">
                <label>Team Name</label>
                <input name="teamName" required placeholder="ex: UVT Esports">
            </div>
        `;
    } else if (kind === 'MAP') {
        modalTitle.textContent = 'Add Map to Playbook';
        modalFields.innerHTML = `
            <div class="form-group">
                <label>Map Name</label>
                <input name="name" required placeholder="ex: Dust2, Anubis, Ancient">
            </div>
            <div class="form-group">
                <label>Description</label>
                <input name="description" placeholder="ex: Mid-to-B splits & defaults">
            </div>
        `;
    } else if (kind === 'STRATEGY') {
        modalTitle.textContent = 'Add Strategy to Map';
        modalFields.innerHTML = `
            <div class="form-group">
                <label>Strategy Name</label>
                <input name="name" required placeholder="ex: A Split Fast">
            </div>
            <div class="form-group">
                <label>Side</label>
                <select name="side">
                    <option value="T">T Side</option>
                    <option value="CT">CT Side</option>
                </select>
            </div>
            <div class="form-group">
                <label>Buy Type</label>
                <select name="buyType">${buildOptions(BUY_TYPE_OPTIONS, 'Full Buy')}</select>
            </div>
        `;
    } else if (kind === 'ELEMENT') {
        modalTitle.textContent = 'Add Tactical Element';
        modalFields.innerHTML = `
            <div class="form-group">
                <label>Element Type</label>
                <select name="type" id="element-type-select">
                    <option value="UTILITY_ITEM" ${defaultElementType === 'UTILITY_ITEM' ? 'selected' : ''}>Utilitate ($)</option>
                    <option value="EXECUTION_STEP" ${defaultElementType === 'EXECUTION_STEP' ? 'selected' : ''}>Execution Step (sec)</option>
                    <option value="CALLOUT_NOTE" ${defaultElementType === 'CALLOUT_NOTE' ? 'selected' : ''}>Callout Note</option>
                    <option value="RADAR_IMAGE" ${defaultElementType === 'RADAR_IMAGE' ? 'selected' : ''}>Radar Image</option>
                </select>
            </div>
            <div class="form-group">
                <label>Name</label>
                <input name="name" required placeholder="ex: CT Smoke / Mirage Radar">
            </div>
            <div id="dynamic-element-fields"></div>
        `;
        const select = document.getElementById('element-type-select');
        select.addEventListener('change', () => renderDynamicElementFields(select.value));
        renderDynamicElementFields(select.value);
    }

    modalOverlay.classList.remove('hidden');
}

function openEditModal(node) {
    modalContext = { mode: 'EDIT', nodeId: node.id, nodeType: node.type };
    modalTitle.textContent = `Edit ${formatType(node.type)}`;

    let html = `
        <div class="form-group">
            <label>Name</label>
            <input name="name" required value="${escapeHtml(node.name || '')}">
        </div>
    `;

    if (node.type === 'PLAYBOOK') {
        html += `
            <div class="form-group">
                <label>Team Name</label>
                <input name="teamName" required value="${escapeHtml(node.teamName || '')}">
            </div>
        `;
    } else if (node.type === 'MAP') {
        html += `
            <div class="form-group">
                <label>Description</label>
                <input name="description" value="${escapeHtml(node.description || '')}">
            </div>
        `;
    } else if (node.type === 'STRATEGY') {
        html += `
            <div class="form-group">
                <label>Side</label>
                <select name="side">
                    <option value="T" ${node.side === 'T' ? 'selected' : ''}>T Side</option>
                    <option value="CT" ${node.side === 'CT' ? 'selected' : ''}>CT Side</option>
                </select>
            </div>
            <div class="form-group">
                <label>Buy Type</label>
                <select name="buyType">${buildOptions(BUY_TYPE_OPTIONS, node.buyType)}</select>
            </div>
        `;
    } else if (node.type === 'CALLOUT_NOTE') {
        html += `
            <div class="form-group">
                <label>Note Content</label>
                <textarea name="content" rows="4" required>${escapeHtml(node.content || '')}</textarea>
            </div>
        `;
    } else if (node.type === 'UTILITY_ITEM') {
        html += `
            <div class="form-group">
                <label>Tip Utilitate</label>
                <select name="utilityType">${buildOptions(UTILITY_TYPE_OPTIONS, node.utilityType)}</select>
            </div>
            <div class="form-group">
                <label>Cost ($)</label>
                <input type="number" name="cost" min="0" required value="${node.cost ?? 0}">
            </div>
        `;
    } else if (node.type === 'EXECUTION_STEP') {
        html += `
            <div class="form-group">
                <label>Action</label>
                <input name="action" required value="${escapeHtml(node.action || '')}">
            </div>
            <div class="form-group">
                <label>Duration (seconds)</label>
                <input type="number" name="durationSeconds" min="1" required value="${node.durationSeconds ?? 10}">
            </div>
        `;
    } else if (node.type === 'RADAR_IMAGE') {
        html += `
            <div class="form-group">
                <label>Official CS2 Map Radar</label>
                <select name="imageUrl">${buildOptions(RADAR_OPTIONS, node.imageUrl)}</select>
            </div>
        `;
    }

    modalFields.innerHTML = html;
    modalOverlay.classList.remove('hidden');
}

function renderDynamicElementFields(type) {
    const container = document.getElementById('dynamic-element-fields');
    if (type === 'UTILITY_ITEM') {
        container.innerHTML = `
            <div class="form-group">
                <label>Tip Utilitate</label>
                <select name="utilityType">${buildOptions(UTILITY_TYPE_OPTIONS, 'Smoke')}</select>
            </div>
            <div class="form-group">
                <label>Cost ($)</label>
                <input type="number" name="cost" value="300" min="0" required>
            </div>
        `;
    } else if (type === 'EXECUTION_STEP') {
        container.innerHTML = `
            <div class="form-group">
                <label>Action</label>
                <input name="action" required placeholder="ex: Flash Tetris si entry pe site">
            </div>
            <div class="form-group">
                <label>Duration (seconds)</label>
                <input type="number" name="durationSeconds" value="10" min="1" required>
            </div>
        `;
    } else if (type === 'CALLOUT_NOTE') {
        container.innerHTML = `
            <div class="form-group">
                <label>Note Content</label>
                <textarea name="content" rows="3" required placeholder="Detalii tactice, roluri, pozitii..."></textarea>
            </div>
        `;
    } else if (type === 'RADAR_IMAGE') {
        container.innerHTML = `
            <div class="form-group">
                <label>Official CS2 Map Radar</label>
                <select name="imageUrl">${buildOptions(RADAR_OPTIONS, '/img/mirage.png')}</select>
            </div>
        `;
    }
}

function closeModal() {
    modalOverlay.classList.add('hidden');
    modalContext = null;
}

async function handleModalSubmit(e) {
    e.preventDefault();
    const formData = new FormData(modalForm);
    const data = Object.fromEntries(formData.entries());

    if (data.cost !== undefined) data.cost = Number(data.cost);
    if (data.durationSeconds !== undefined) data.durationSeconds = Number(data.durationSeconds);

    const isEdit = modalContext.mode === 'EDIT';
    const parentId = modalContext.parentId;
    const isAddingUtility = !isEdit && modalContext.kind === 'ELEMENT' && data.type === 'UTILITY_ITEM';

    let url = '';
    let method = 'POST';

    if (isEdit) {
        url = `${API_BASE}/elements/${modalContext.nodeId}`;
        method = 'PUT';
    } else {
        if (modalContext.kind === 'PLAYBOOK') url = `${API_BASE}/playbooks`;
        if (modalContext.kind === 'MAP') url = `${API_BASE}/playbooks/${parentId}/maps`;
        if (modalContext.kind === 'STRATEGY') url = `${API_BASE}/maps/${parentId}/strategies`;
        if (modalContext.kind === 'ELEMENT') url = `${API_BASE}/strategies/${parentId}/elements`;
    }

    try {
        const res = await fetch(url, {
            method,
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(data)
        });
        if (!res.ok) throw new Error('Request failed');
        const saved = await res.json();
        if (!isEdit && parentId) {
            collapsedIds.delete(parentId);
        }
        closeModal();
        if (isAddingUtility && parentId) {
            selectedUtilGroupStrategyId = parentId;
            selectedNodeId = parentId;
        } else if (!selectedUtilGroupStrategyId) {
            selectedNodeId = saved.id;
        }
        await loadPlaybooks();
        showToast(isEdit ? `Actualizat: ${saved.name}` : `Adăugat: ${saved.name}`);
    } catch (err) {
        showToast('Eroare la salvare.');
    }
}

async function cloneStrategy(node) {
    try {
        const res = await fetch(`${API_BASE}/strategies/${node.id}/clone`, { method: 'POST' });
        if (!res.ok) throw new Error('Clone failed');
        const cloned = await res.json();
        collapsedIds.delete(cloned.id);
        selectedUtilGroupStrategyId = null;
        selectedNodeId = cloned.id;
        await loadPlaybooks();
        showToast(`Clonat: ${cloned.name}`);
    } catch (err) {
        showToast('Eroare la clonarea strategiei.');
    }
}

async function exportBriefing(nodeId) {
    try {
        const res = await fetch(`${API_BASE}/elements/${nodeId}/export`);
        if (!res.ok) throw new Error('Export failed');
        const text = await res.text();
        const disposition = res.headers.get('Content-Disposition') || '';
        const match = disposition.match(/filename="([^"]+)"/);
        const filename = match ? match[1] : 'tactical-briefing.md';

        const blob = new Blob([text], { type: 'text/markdown;charset=utf-8' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = filename;
        document.body.appendChild(a);
        a.click();
        a.remove();
        URL.revokeObjectURL(url);

        showToast(`Briefing exportat: ${filename}`);
    } catch (err) {
        showToast('Eroare la exportul briefingului.');
    }
}

async function deleteNode(node) {
    if (!confirm(`Ștergi "${node.name}" și toți copiii săi?`)) return;
    try {
        const res = await fetch(`${API_BASE}/elements/${node.id}`, { method: 'DELETE' });
        if (!res.ok) throw new Error('Delete failed');
        if (selectedNodeId === node.id && !selectedUtilGroupStrategyId) selectedNodeId = null;
        if (selectedUtilGroupStrategyId === node.id) selectedUtilGroupStrategyId = null;
        await loadPlaybooks();
        showToast(`Șters: ${node.name}`);
    } catch (err) {
        showToast('Eroare la ștergere.');
    }
}

function escapeHtml(str) {
    return str
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;');
}

function showToast(msg) {
    toastEl.textContent = msg;
    toastEl.classList.remove('hidden');
    setTimeout(() => toastEl.classList.add('hidden'), 2600);
}

loadPlaybooks();