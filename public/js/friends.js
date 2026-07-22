document.addEventListener('DOMContentLoaded', async () => {
    const me = await mountAppShell('friends');
    if (!me) return;

    // Charger la liste d'amis et les invitations reçues
    async function loadNetwork() {
        try {
            const res = await fetch('/api/friends/list');
            const data = await res.json();

            if (data.success) {
                renderRequests(data.requests);
                renderFriends(data.friends);
            }
        } catch (err) { console.error(err); }
    }

    // Afficher les invitations en attente
    function renderRequests(requests) {
        const container = document.getElementById('pendingRequestsList');
        document.getElementById('requestsCount').innerText = requests.length;
        container.innerHTML = '';
        if (requests.length === 0) {
            container.innerHTML = '<p class="text-faint" style="font-size:0.85rem;">Aucune invitation en attente.</p>';
            return;
        }
        requests.forEach(req => {
            const div = document.createElement('div');
            div.className = 'user-row';
            div.innerHTML = `
                ${avatarHtml(req.fullname, req.profile_picture, 42)}
                <div class="info"><div class="name">${req.fullname}</div></div>
                <div class="row-actions">
                    <button class="btn btn-brand btn-sm btn-accept" data-id="${req.request_id}">${ICONS.check} Accepter</button>
                    <button class="btn btn-outline btn-sm btn-decline" data-id="${req.request_id}">${ICONS.x}</button>
                </div>
            `;
            container.appendChild(div);
        });

        container.querySelectorAll('.btn-accept').forEach(b => b.addEventListener('click', (e) => handleResponse(e, 'accepted')));
        container.querySelectorAll('.btn-decline').forEach(b => b.addEventListener('click', (e) => handleResponse(e, 'declined')));
    }

    // Afficher les amis acceptés
    function renderFriends(friends) {
        const container = document.getElementById('myFriendsList');
        document.getElementById('friendsCount').innerText = friends.length;
        container.innerHTML = '';
        if (friends.length === 0) {
            container.innerHTML = '<p class="text-faint" style="font-size:0.85rem;">Tu n\'as pas encore d\'amis.</p>';
            return;
        }
        friends.forEach(f => {
            const div = document.createElement('div');
            div.className = 'user-row';
            div.innerHTML = `
                ${avatarHtml(f.fullname, f.profile_picture, 42)}
                <div class="info"><div class="name">${f.fullname}</div></div>
                <button class="btn btn-outline btn-sm btn-remove" data-id="${f.id}">Retirer</button>
            `;
            container.appendChild(div);
        });
        container.querySelectorAll('.btn-remove').forEach(b => b.addEventListener('click', handleRemoveFriend));
    }

    // Gérer l'acceptation / le refus
    async function handleResponse(e, action) {
        const requestId = e.currentTarget.getAttribute('data-id');
        try {
            const res = await fetch('/api/friends/respond', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ requestId, action })
            });
            const data = await res.json();
            if (data.success) {
                showToast(data.message);
                loadNetwork();
            }
        } catch (err) { console.error(err); }
    }

    // Retirer un ami
    async function handleRemoveFriend(e) {
        const friendId = e.currentTarget.getAttribute('data-id');
        if (confirm('Retirer cet ami de votre liste ?')) {
            try {
                const res = await fetch(`/api/friends/${friendId}`, { method: 'DELETE' });
                const data = await res.json();
                if (data.success) {
                    showToast('Ami retiré');
                    loadNetwork();
                }
            } catch (err) { console.error(err); }
        }
    }

    // Moteur de recherche
    const searchInput = document.getElementById('searchInput');
    searchInput.addEventListener('input', async (e) => {
        const val = e.target.value.trim();
        const resultsBox = document.getElementById('searchResults');

        if (val.length < 2) {
            resultsBox.innerHTML = '';
            return;
        }

        try {
            const res = await fetch(`/api/friends/search?q=${encodeURIComponent(val)}`);
            const data = await res.json();
            resultsBox.innerHTML = '';

            if (data.success && data.users.length > 0) {
                data.users.forEach(u => {
                    const div = document.createElement('div');
                    div.className = 'user-row';

                    let actionBtn = `<button class="btn btn-brand btn-sm btn-add-req" data-id="${u.id}">Ajouter</button>`;
                    if (u.relation) {
                        if (u.relation.status === 'accepted') {
                            actionBtn = `<span class="tag-status">Déjà amis</span>`;
                        } else if (u.relation.status === 'pending') {
                            actionBtn = `<span class="tag-status">Demande en attente</span>`;
                        }
                    }

                    div.innerHTML = `
                        ${avatarHtml(u.fullname, u.profile_picture, 42)}
                        <div class="info"><div class="name">${u.fullname}</div></div>
                        ${actionBtn}
                    `;
                    resultsBox.appendChild(div);
                });

                resultsBox.querySelectorAll('.btn-add-req').forEach(b => b.addEventListener('click', handleSendRequest));
            } else {
                resultsBox.innerHTML = '<p class="text-faint" style="font-size:0.85rem; padding:8px 0;">Aucun utilisateur trouvé.</p>';
            }
        } catch (err) { console.error(err); }
    });

    // Envoyer une demande
    async function handleSendRequest(e) {
        const targetUserId = e.currentTarget.getAttribute('data-id');
        try {
            const res = await fetch('/api/friends/request', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ targetUserId })
            });
            const data = await res.json();
            if (data.success) {
                showToast(data.message);
                searchInput.value = '';
                document.getElementById('searchResults').innerHTML = '';
                loadNetwork();
            } else {
                showToast(data.message);
            }
        } catch (err) { console.error(err); }
    }

    loadNetwork();
});
