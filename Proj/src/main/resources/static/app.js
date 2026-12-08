const API_BASE = '/api';

let playbooks = [];
let selectedNodeId = null;
let collapsedIds = new Set();
let initializedCollapse = false;
let modalContext = null;

let searchQuery = '';
let sideFilter = 'ALL';
let buyFilter = 'ALL';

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
    renderTree();
});
document.getElementById('btn-collapse-all').addEventListener('click', () => {
    collectCollapsibleIds(playbooks, ['MAP', 'STRATEGY']).forEach((id) => collapsedIds.add(id));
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
    return fields.some((f) => f && String(f).toLowerCase().includes(searchQuery));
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

function createTreeBranch(node, forceExpand = false) {
    const branch = document.createElement('div');
    branch.className = 'tree-branch';

    const hasChildren = Array.isArray(node.children) && node.children.length > 0;
    const isCollapsed = !forceExpand && collapsedIds.has(node.id);
    const originalNode = findNodeById(playbooks, node.id) || node;

    const row = document.createElement('div');
    row.className = `tree-node ${node.id === selectedNodeId ? 'selected' : ''}`;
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
        actions.appendChild(makeActionBtn('+ Map', () => openModal('MAP', node.id)));
    } else if (node.type === 'MAP') {
        actions.appendChild(makeActionBtn('+ Strategy', () => openModal('STRATEGY', node.id)));
    } else if (node.type === 'STRATEGY') {
        actions.appendChild(makeActionBtn('+ Element', () => openModal('ELEMENT', node.id)));
        actions.appendChild(makeActionBtn('Clone', () => cloneStrategy(originalNode)));
    }

    actions.appendChild(makeActionBtn('Edit', () => openEditModal(originalNode)));
    actions.appendChild(makeActionBtn('Delete', () => deleteNode(originalNode), true));

    row.append(left, actions);
    branch.appendChild(row);

    if (hasChildren && !isCollapsed) {
        const childrenWrap = document.createElement('div');
        childrenWrap.className = 'tree-children';
        node.children.forEach((child) => childrenWrap.appendChild(createTreeBranch(child, forceExpand)));
        branch.appendChild(childrenWrap);
    }

    return branch;
}

function makeActionBtn(label, handler, danger = false) {
    const btn = document.createElement('button');
    btn.className = `btn-xs ${danger ? 'btn-danger' : ''}`;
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
        default: return '';
    }
}

async function selectNode(node) {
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
        rows.push(['Utility Type', node.utilityType || '-']);
        rows.push(['Cost', `$${node.cost ?? 0}`]);
    }
    if (node.type === 'EXECUTION_STEP') {
        rows.push(['Action', node.action || '-']);
        rows.push(['Duration', `${node.durationSeconds ?? 0} seconds`]);
    }
    if (node.type === 'RADAR_IMAGE') {
        rows.push(['Image URL', node.imageUrl || '-']);
    }

    let html = '<div class="detail-list">';
    rows.forEach(([k, v]) => {
        html += `<div class="detail-row"><span class="detail-key">${k}</span><span class="detail-val">${escapeHtml(String(v))}</span></div>`;
    });
    html += '</div>';

    if (node.type === 'RADAR_IMAGE' && node.imageUrl) {
        const isNuke = node.imageUrl === '/img/nuke.png' || node.imageUrl === '/img/nuke_lower.png';
        const isLower = node.imageUrl === '/img/nuke_lower.png';
        html += '<div class="radar-preview">';
        if (isNuke) {
            html += `
                <div class="radar-floor-toggle">
                    <button type="button" class="floor-btn ${!isLower ? 'active' : ''}" data-src="/img/nuke.png">Upper (A Site)</button>
                    <button type="button" class="floor-btn ${isLower ? 'active' : ''}" data-src="/img/nuke_lower.png">Lower (B Site)</button>
                </div>
            `;
        }
        html += `<img id="radar-img" src="${escapeHtml(node.imageUrl)}" alt="${escapeHtml(node.name)}"></div>`;
    }

    detailsContainer.innerHTML = html;

    detailsContainer.querySelectorAll('.floor-btn').forEach((btn) => {
        btn.addEventListener('click', () => {
            const img = document.getElementById('radar-img');
            if (img) img.src = btn.dataset.src;
            detailsContainer.querySelectorAll('.floor-btn').forEach((b) => b.classList.remove('active'));
            btn.classList.add('active');
        });
    });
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

function openModal(kind, parentId) {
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
                    <option value="UTILITY_ITEM">Utility Item ($)</option>
                    <option value="EXECUTION_STEP">Execution Step (sec)</option>
                    <option value="CALLOUT_NOTE">Callout Note</option>
                    <option value="RADAR_IMAGE">Radar Image</option>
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
                <label>Utility Type</label>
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
                <label>Utility Type</label>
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
        selectedNodeId = saved.id;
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
        if (selectedNodeId === node.id) selectedNodeId = null;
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