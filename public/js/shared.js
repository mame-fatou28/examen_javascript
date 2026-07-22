/* ===================== Éléments partagés de l'interface (Jokko) =====================
   Identité visuelle Jokko (dégradé turquoise -> bleu -> ambre),
   typographie Baloo 2 / Inter, branché sur le vrai backend
   Express + MySQL : aucune donnée n'est simulée ici. */

const LOGO_ICON_SVG = `
<svg viewBox="0 0 48 48" xmlns="http://www.w3.org/2000/svg">
  <defs>
    <linearGradient id="brandGrad" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#0D9488"/>
      <stop offset="0.6" stop-color="#2563EB"/>
      <stop offset="1" stop-color="#F59E0B"/>
    </linearGradient>
  </defs>
  <rect width="48" height="48" rx="14" fill="url(#brandGrad)"/>
  <line x1="16" y1="32" x2="32" y2="16" stroke="white" stroke-width="3" stroke-linecap="round" stroke-dasharray="1 7"/>
  <circle cx="16" cy="32" r="7" fill="white"/>
  <circle cx="32" cy="16" r="5" fill="white" opacity="0.85"/>
</svg>`;

function renderLogo(withText, size) {
    const s = size || 34;
    return `
    <a href="/" class="brand-mark">
      <span class="logo-icon" style="width:${s}px;height:${s}px;display:inline-flex">${LOGO_ICON_SVG}</span>
      ${withText ? '<span class="brand-font">Jokko</span>' : ""}
    </a>`;
}

const ICONS = {
    home: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 11 L12 4 L21 11"/><path d="M5 10 V20 H19 V10"/></svg>`,
    users: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="9" cy="8" r="3.2"/><path d="M2.5 20 c0 -3.6 3 -6 6.5 -6 s6.5 2.4 6.5 6"/><circle cx="17.5" cy="9" r="2.6"/><path d="M15 14.2 c2.8 0.3 5 2.3 5 5.8"/></svg>`,
    message: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 5 H20 V17 H9 L4 21 Z"/></svg>`,
    plus: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path d="M12 5 V19 M5 12 H19"/></svg>`,
    heart: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 20 C6 16 3 12.5 3 8.8 C3 6 5.2 4 7.8 4 C9.4 4 10.8 4.8 12 6.2 C13.2 4.8 14.6 4 16.2 4 C18.8 4 21 6 21 8.8 C21 12.5 18 16 12 20 Z"/></svg>`,
    comment: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 5 H20 V16 H9 L4 20 Z"/></svg>`,
    image: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="5" width="18" height="14" rx="2"/><circle cx="9" cy="10" r="1.6"/><path d="M4 17 L9.5 12 L14 15.5 L17 13 L20 16"/></svg>`,
    logout: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 4 H5 V20 H9"/><path d="M13 8 L18 12 L13 16"/><path d="M18 12 H9"/></svg>`,
    x: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M6 6 L18 18 M18 6 L6 18"/></svg>`,
    check: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M4 12 L9 17 L20 6"/></svg>`,
    more: `<svg viewBox="0 0 24 24" fill="currentColor"><circle cx="5" cy="12" r="1.8"/><circle cx="12" cy="12" r="1.8"/><circle cx="19" cy="12" r="1.8"/></svg>`,
    send: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 12 L20 4 L14 20 L11 13 L4 12 Z"/></svg>`,
    search: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="11" cy="11" r="7"/><path d="M21 21 L16.6 16.6"/></svg>`,
    trash: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 7 H20 M9 7 V4 H15 V7 M6 7 L7 20 H17 L18 7"/></svg>`,
    mic: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11 a7 7 0 0 0 14 0"/><path d="M12 18 V21 M9 21 H15"/></svg>`,
    playVoice: `<svg viewBox="0 0 24 24" fill="currentColor"><path d="M7 5 L19 12 L7 19 Z"/></svg>`,
    pauseVoice: `<svg viewBox="0 0 24 24" fill="currentColor"><rect x="6" y="5" width="4" height="14" rx="1"/><rect x="14" y="5" width="4" height="14" rx="1"/></svg>`,
    bell: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M6 10 a6 6 0 0 1 12 0 c0 5 2 6 2 6 H4 s2 -1 2 -6 Z"/><path d="M10 20 a2 2 0 0 0 4 0"/></svg>`,
};

const NAV_ITEMS = [
    { key: "feed", label: "Accueil", href: "/", icon: "home" },
    { key: "friends", label: "Amis", href: "/friends", icon: "users" },
    { key: "messages", label: "Messages", href: "/chat", icon: "message" },
];

/* ---------- Avatar (initiales + dégradé, ou vraie photo si disponible) ---------- */
const AVATAR_GRADIENTS = [
    ["#0D9488", "#2563EB"],
    ["#2563EB", "#7C3AED"],
    ["#F59E0B", "#F43F5E"],
    ["#22C55E", "#0D9488"],
    ["#0EA5E9", "#2563EB"],
    ["#F43F5E", "#F59E0B"],
];

function hashStr(str) {
    let h = 0;
    for (let i = 0; i < str.length; i++) h = (h * 31 + str.charCodeAt(i)) >>> 0;
    return h;
}

function getInitials(fullname) {
    if (!fullname) return "?";
    return fullname.trim().split(/\s+/).slice(0, 2).map(w => w[0].toUpperCase()).join("");
}

function avatarGradient(seed) {
    const pair = AVATAR_GRADIENTS[hashStr(String(seed)) % AVATAR_GRADIENTS.length];
    return `linear-gradient(135deg, ${pair[0]}, ${pair[1]})`;
}

// picture n'est utilisé que si c'est un vrai chemin/URL (le champ profile_picture
// de la base vaut souvent juste "default-avatar.svg", sans fichier réel derrière)
function avatarHtml(fullname, picture, size) {
    const s = size || 44;
    if (picture && (picture.startsWith("http") || picture.startsWith("/"))) {
        return `<img src="${picture}" alt="${fullname}" class="avatar" style="width:${s}px;height:${s}px;object-fit:cover;">`;
    }
    return `<div class="avatar" style="width:${s}px;height:${s}px;font-size:${s * 0.38}px;background:${avatarGradient(fullname || "?")}">${getInitials(fullname)}</div>`;
}

function timeAgo(dateInput) {
    const diff = Math.floor((Date.now() - new Date(dateInput).getTime()) / 1000);
    if (diff < 60) return "à l'instant";
    if (diff < 3600) return Math.floor(diff / 60) + " min";
    if (diff < 86400) return Math.floor(diff / 3600) + " h";
    return Math.floor(diff / 86400) + " j";
}

/* ---------- Sidebar desktop / topbar mobile / tabbar mobile ---------- */
function renderSidebar(active, me) {
    const items = NAV_ITEMS.map((item) => {
        const isActive = item.key === active;
        return `<a href="${item.href}" class="nav-item ${isActive ? "active" : ""}">${ICONS[item.icon]}<span>${item.label}</span></a>`;
    }).join("");

    return `
    ${renderLogo(true)}
    ${items}
    <button class="nav-item notif-bell-btn" id="notifBellBtn" type="button" style="position:relative; border:none; background:none; cursor:pointer; text-align:left; width:100%;">
      ${ICONS.bell}<span>Notifications</span>
      <span class="notif-badge" id="notifBadgeSidebar" style="display:none;">0</span>
    </button>
    <a href="/logout" class="sidebar-user">
      ${avatarHtml(me.fullname, me.profile_picture, 38)}
      <div>
        <div class="name">${me.fullname}</div>
        <div class="handle">Déconnexion</div>
      </div>
      <span style="margin-left:auto; color:var(--text-faint);">${ICONS.logout}</span>
    </a>
  `;
}

function renderTopbarMobile(me) {
    return `
    ${renderLogo(true, 28)}
    <button class="icon-btn notif-bell-btn" id="notifBellBtnMobile" type="button" style="position:relative; border:none; background:none; cursor:pointer;">
      ${ICONS.bell}
      <span class="notif-badge" id="notifBadgeMobile" style="display:none;">0</span>
    </button>
    <a href="/logout" class="icon-btn" title="Déconnexion">${ICONS.logout}</a>
  `;
}

function renderTabbarMobile(active) {
    return NAV_ITEMS.map((item) => `<a href="${item.href}" class="${item.key === active ? "active" : ""}">${ICONS[item.icon]}</a>`).join("");
}

/* ---------- Toast ---------- */
function showToast(message) {
    let root = document.getElementById("toastRoot");
    if (!root) {
        root = document.createElement("div");
        root.id = "toastRoot";
        document.body.appendChild(root);
    }
    const toast = document.createElement("div");
    toast.className = "toast";
    toast.textContent = message;
    root.appendChild(toast);
    setTimeout(() => toast.remove(), 2600);
}

/* ---------- Modal helpers ---------- */
function openModal(id) { document.getElementById(id).classList.add("open"); }
function closeModal(id) { document.getElementById(id).classList.remove("open"); }

/* ---------- Montage du châssis applicatif commun (sidebar/topbar/tabbar) ----------
   Récupère l'utilisateur réellement connecté via /api/auth/me et construit
   la navigation partagée entre les pages Accueil / Amis / Messages. */
let CURRENT_USER = null;

async function mountAppShell(active) {
    try {
        const res = await fetch('/api/auth/me');
        const data = await res.json();
        if (!data.success) {
            window.location.href = '/';
            return null;
        }
        CURRENT_USER = data.user;

        const sidebarEl = document.getElementById("sidebar");
        const topbarEl = document.getElementById("topbarMobile");
        const tabbarEl = document.getElementById("tabbarMobile");

        if (sidebarEl) sidebarEl.innerHTML = renderSidebar(active, CURRENT_USER);
        if (topbarEl) topbarEl.innerHTML = renderTopbarMobile(CURRENT_USER);
        if (tabbarEl) tabbarEl.innerHTML = renderTabbarMobile(active);

        setupNotifications(CURRENT_USER);

        return CURRENT_USER;
    } catch (err) {
        console.error("Erreur de chargement de l'utilisateur", err);
        return null;
    }
}

/* ---------- Notifications (cloche, panneau, temps réel) ---------- */
let notifSocket = null;

function ensureNotifPanel() {
    let panel = document.getElementById('notifPanel');
    if (panel) return panel;

    panel = document.createElement('div');
    panel.id = 'notifPanel';
    panel.className = 'notif-panel';
    panel.innerHTML = `
    <div class="notif-panel-head">
      <h4>Notifications</h4>
      <button type="button" id="notifMarkAllBtn">Tout marquer comme lu</button>
    </div>
    <div class="notif-panel-list" id="notifPanelList">Chargement...</div>
  `;
    document.body.appendChild(panel);

    document.getElementById('notifMarkAllBtn').addEventListener('click', async () => {
        await fetch('/api/notifications/read-all', { method: 'POST' });
        updateNotifBadge(0);
        panel.querySelectorAll('.notif-row.unread').forEach(r => r.classList.remove('unread'));
    });

    document.addEventListener('click', (e) => {
        const isBellClick = e.target.closest('.notif-bell-btn');
        const isPanelClick = e.target.closest('#notifPanel');
        if (!isBellClick && !isPanelClick) panel.classList.remove('open');
    });

    return panel;
}

function notifIcon(type) {
    if (type === 'message') return '💬';
    if (type === 'like') return '❤️';
    if (type === 'comment') return '💭';
    if (type === 'friend_request') return '🤝';
    if (type === 'friend_accept') return '✅';
    if (type === 'share') return '🔁';
    if (type === 'story') return '✨';
    return '🔔';
}

function notifLink(notif) {
    if (notif.type === 'message') return `/chat?with=${notif.reference_id}`;
    if (notif.type === 'friend_request' || notif.type === 'friend_accept') return '/friends';
    return '/';
}

function updateNotifBadge(count) {
    ['notifBadgeSidebar', 'notifBadgeMobile'].forEach(id => {
        const badge = document.getElementById(id);
        if (!badge) return;
        if (count > 0) {
            badge.style.display = 'inline-flex';
            badge.innerText = count > 9 ? '9+' : count;
        } else {
            badge.style.display = 'none';
        }
    });
}

async function refreshUnreadCount() {
    try {
        const res = await fetch('/api/notifications/unread-count');
        const data = await res.json();
        if (data.success) updateNotifBadge(data.total);
    } catch (err) { console.error(err); }
}

async function loadNotifPanel() {
    const list = document.getElementById('notifPanelList');
    try {
        const res = await fetch('/api/notifications');
        const data = await res.json();
        if (data.success && data.notifications.length > 0) {
            list.innerHTML = data.notifications.map(n => `
        <a href="${notifLink(n)}" class="notif-row ${n.is_read ? '' : 'unread'}" data-id="${n.id}">
          <span class="notif-emoji">${notifIcon(n.type)}</span>
          <div class="notif-text">
            <div>${n.message}</div>
            <div class="notif-time">${timeAgo(n.created_at)}</div>
          </div>
        </a>
      `).join('');

            list.querySelectorAll('.notif-row').forEach(row => {
                row.addEventListener('click', async () => {
                    const id = row.getAttribute('data-id');
                    row.classList.remove('unread');
                    try {
                        await fetch(`/api/notifications/${id}/read`, { method: 'POST' });
                        refreshUnreadCount();
                    } catch (err) { console.error(err); }
                });
            });
        } else {
            list.innerHTML = '<p class="text-faint" style="padding:16px; font-size:0.82rem;">Aucune notification pour le moment.</p>';
        }
    } catch (err) {
        list.innerHTML = '<p class="text-faint" style="padding:16px; font-size:0.82rem;">Erreur de chargement.</p>';
    }
}

function setupNotifications(me) {
    const panel = ensureNotifPanel();

    ['notifBellBtn', 'notifBellBtnMobile'].forEach(id => {
        const btn = document.getElementById(id);
        if (!btn) return;
        btn.addEventListener('click', (e) => {
            e.preventDefault();
            e.stopPropagation();
            const willOpen = !panel.classList.contains('open');
            panel.classList.toggle('open');
            if (willOpen) loadNotifPanel();
        });
    });

    refreshUnreadCount();

    // Connexion socket globale (dédiée aux notifications temps réel, active sur toutes les pages)
    if (!notifSocket && window.io) {
        notifSocket = io({ auth: { userId: me.id } });
        notifSocket.on('new_notification', (notif) => {
            refreshUnreadCount();
            showToast(notif.message);

            const panelEl = document.getElementById('notifPanel');
            if (panelEl && panelEl.classList.contains('open')) loadNotifPanel();
        });
    }
}
