const API_BASE = '/api';

let playbooks = [];
let selectedNodeId = null;
let collapsedIds = new Set();
let modalContext = null;

const treeContainer = document.getElementById('tree-container');
const summaryContainer = document.getElementById('summary-container');
const summaryBadge = document.getElementById('summary-badge');
const detailsContainer = document.getElementById('details-container');
const modalOverlay = document.getElementById('modal-overlay');
const modalTitle = document.getElementById('modal-title');
const modalFields = document.getElementById('modal-fields');
const modalForm = document.getElementById('modal-form');
const toastEl = document.getElementById('toast');

document.getElementById('btn-new-playbook').addEventListener('click', () => openModal('PLAYBOOK', null));
document.getElementById('btn-refresh').addEventListener('click', () => loadPlaybooks());
document.getElementById('modal-close').addEventListener('click', closeModal);
document.getElementById('modal-cancel').addEventListener('click', closeModal);
modalOverlay.addEventListener('click', (e) => {
    if (e.target === modalOverlay) closeModal();
});
modalForm.addEventListener('submit', handleModalSubmit);

async function loadPlaybooks() {
    try {
        const res = await fetch(`${API_BASE}/playbooks`);
        playbooks = await res.json();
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
            summaryContainer.innerHTML = '<p class="empty-state">Nu există playbook-uri. Creează unul nou.</p>';
            detailsContainer.innerHTML = '<p class="empty-state">Niciun nod selectat.</p>';
        }
    } catch (err) {
        showToast('Eroare la încărcarea datelor din server.');
    }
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

function renderTree() {
    if (playbooks.length === 0) {
        treeContainer.innerHTML = '<p class="empty-state">Niciun playbook creat încă.</p>';
        return;
    }
    treeContainer.innerHTML = '';
    playbooks.forEach((pb) => treeContainer.appendChild(createTreeBranch(pb)));
}

function createTreeBranch(node) {
    const branch = document.createElement('div');
    branch.className = 'tree-branch';

    const hasChildren = Array.isArray(node.children) && node.children.length > 0;
    const isCollapsed = collapsedIds.has(node.id);

    const row = document.createElement('div');
    row.className = `tree-node ${node.id === selectedNodeId ? 'selected' : ''}`;
    row.addEventListener('click', () => selectNode(node));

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

    const title = document.createElement('span');
    title.className = 'node-title';
    title.textContent = node.name;

    const meta = document.createElement('span');
    meta.className = 'node-meta';
    meta.textContent = getInlineMeta(node);

    left.append(toggleBtn, badge, title, meta);

    const actions = document.createElement('div');
    actions.className = 'node-actions';

    if (node.type === 'PLAYBOOK') {
        actions.appendChild(makeActionBtn('+ Map', () => openModal('MAP', node.id)));
    } else if (node.type === 'MAP') {
        actions.appendChild(makeActionBtn('+ Strategy', () => openModal('STRATEGY', node.id)));
    } else if (node.type === 'STRATEGY') {
        actions.appendChild(makeActionBtn('+ Element', () => openModal('ELEMENT', node.id)));
    }

    actions.appendChild(makeActionBtn('Delete', () => deleteNode(node), true));

    row.append(left, actions);
    branch.appendChild(row);

    if (hasChildren && !isCollapsed) {
        const childrenWrap = document.createElement('div');
        childrenWrap.className = 'tree-children';
        node.children.forEach((child) => childrenWrap.appendChild(createTreeBranch(child)));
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
        case 'STRATEGY': return `[${node.side || '?'} · ${node.buyType || '?'}]`;
        case 'UTILITY_ITEM': return `$${node.cost ?? 0}`;
        case 'EXECUTION_STEP': return `${node.durationSeconds ?? 0}s`;
        default: return '';
    }
}

async function selectNode(node) {
    selectedNodeId = node.id;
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
        html += `<div class="radar-preview"><img src="${escapeHtml(node.imageUrl)}" alt="${escapeHtml(node.name)}"></div>`;
    }

    detailsContainer.innerHTML = html;
}

function openModal(kind, parentId) {
    modalContext = { kind, parentId };

    if (kind === 'PLAYBOOK') {
        modalTitle.textContent = 'New Playbook';
        modalFields.innerHTML = `
            <div class="form-group">
                <label>Playbook Name</label>
                <input name="name" required placeholder="ex: Major Qualifier Playbook">
            </div>
            <div class="form-group">
                <label>Team Name</label>
                <input name="teamName" required placeholder="ex: Team UVT">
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
                <select name="buyType">
                    <option value="Full Buy">Full Buy</option>
                    <option value="Force Buy">Force Buy</option>
                    <option value="Eco">Eco</option>
                    <option value="Pistol">Pistol</option>
                </select>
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

function renderDynamicElementFields(type) {
    const container = document.getElementById('dynamic-element-fields');
    if (type === 'UTILITY_ITEM') {
        container.innerHTML = `
            <div class="form-group">
                <label>Utility Type</label>
                <select name="utilityType">
                    <option value="Smoke">Smoke ($300)</option>
                    <option value="Molotov">Molotov ($400)</option>
                    <option value="Incendiary">Incendiary ($500)</option>
                    <option value="Flashbang">Flashbang ($200)</option>
                    <option value="HE Grenade">HE Grenade ($300)</option>
                </select>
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
                <select name="imageUrl">
                    <option value="/img/mirage.png">Mirage</option>
                    <option value="/img/inferno.png">Inferno</option>
                    <option value="/img/dust2.png">Dust2</option>
                    <option value="/img/ancient.png">Ancient</option>
                    <option value="/img/anubis.png">Anubis</option>
                    <option value="/img/nuke.png">Nuke</option>
                    <option value="/img/overpass.png">Overpass</option>
                </select>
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

    let url = '';
    if (modalContext.kind === 'PLAYBOOK') url = `${API_BASE}/playbooks`;
    if (modalContext.kind === 'MAP') url = `${API_BASE}/playbooks/${modalContext.parentId}/maps`;
    if (modalContext.kind === 'STRATEGY') url = `${API_BASE}/maps/${modalContext.parentId}/strategies`;
    if (modalContext.kind === 'ELEMENT') url = `${API_BASE}/strategies/${modalContext.parentId}/elements`;

    try {
        const res = await fetch(url, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(data)
        });
        if (!res.ok) throw new Error('Request failed');
        const created = await res.json();
        closeModal();
        selectedNodeId = created.id;
        await loadPlaybooks();
        showToast(`Adăugat: ${created.name}`);
    } catch (err) {
        showToast('Eroare la salvare.');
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