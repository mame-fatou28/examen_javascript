document.addEventListener('DOMContentLoaded', async () => {
    let currentUserId = null;
    let selectedPostFile = null;
    let selectedStoryFile = null;
    let shareTargetPostId = null;

    const me = await mountAppShell('feed');
    if (!me) return;
    currentUserId = me.id;

    document.getElementById('composerAvatar').innerHTML = avatarHtml(me.fullname, me.profile_picture, 44);
    document.getElementById('composeModalAvatar').innerHTML = avatarHtml(me.fullname, me.profile_picture, 40);
    document.getElementById('composerPlaceholder').innerText = `Quoi de neuf, ${me.fullname.split(' ')[0]} ?`;

    function escapeHtml(str) {
        const div = document.createElement('div');
        div.innerText = str || '';
        return div.innerHTML;
    }

    function isVideoUrl(url) {
        return !!url && /\.(mp4|webm|mov|m4v|ogg)$/i.test(url);
    }

    function renderMedia(url, cssClass) {
        if (!url) return '';
        if (isVideoUrl(url)) {
            return `<div class="${cssClass}"><video src="${url}" controls playsinline style="width:100%;height:100%;object-fit:cover;background:#000;"></video></div>`;
        }
        return `<div class="${cssClass}"><img src="${url}" style="width:100%;height:100%;object-fit:cover;" alt="Illustration"></div>`;
    }

    /* =========================================================
       STORIES
       ========================================================= */
    let storiesData = [];

    async function loadStories() {
        const el = document.getElementById('storiesRow');
        const addStory = `
      <div class="story add-story" id="addStoryBubble">
        <div class="story-ring">${ICONS.plus}</div>
        <span>Ta story</span>
      </div>
    `;
        try {
            const res = await fetch('/api/stories');
            const data = await res.json();
            storiesData = data.success ? data.stories : [];

            const bubbles = storiesData.map((group, idx) => `
        <div class="story" data-group-index="${idx}">
          <div class="story-ring ${group.all_viewed ? 'seen' : ''}">${avatarHtml(group.fullname, group.profile_picture, 56)}</div>
          <span>${group.user_id === currentUserId ? 'Toi' : group.fullname.split(' ')[0]}</span>
        </div>
      `).join('');

            el.innerHTML = addStory + bubbles;

            document.getElementById('addStoryBubble').addEventListener('click', openAddStoryModal);
            el.querySelectorAll('.story[data-group-index]').forEach(node => {
                node.addEventListener('click', () => openStoryViewer(parseInt(node.getAttribute('data-group-index'))));
            });
        } catch (err) {
            el.innerHTML = addStory;
            document.getElementById('addStoryBubble').addEventListener('click', openAddStoryModal);
        }
    }

    /* ---------- Ajout d'une story ---------- */
    function openAddStoryModal() {
        selectedStoryFile = null;
        document.getElementById('storyPreviewBox').innerHTML = '<span class="text-faint" style="color:white; font-size:0.85rem;">Choisis une photo ou une vidéo</span>';
        document.getElementById('storyCaption').value = '';
        openModal('addStoryModal');
    }

    document.getElementById('chooseStoryMediaBtn').addEventListener('click', () => {
        document.getElementById('storyMediaInput').click();
    });

    document.getElementById('storyMediaInput').addEventListener('change', (e) => {
        const file = e.target.files[0];
        if (!file) return;
        selectedStoryFile = file;
        const url = URL.createObjectURL(file);
        const box = document.getElementById('storyPreviewBox');
        if (file.type.startsWith('video/')) {
            box.innerHTML = `<video src="${url}" controls style="width:100%; max-height:320px; object-fit:contain;"></video>`;
        } else {
            box.innerHTML = `<img src="${url}" style="width:100%; max-height:320px; object-fit:contain;">`;
        }
    });

    document.getElementById('publishStoryBtn').addEventListener('click', async () => {
        if (!selectedStoryFile) {
            showToast('Choisis une photo ou une vidéo pour ta story.');
            return;
        }
        try {
            const formData = new FormData();
            formData.append('media', selectedStoryFile);
            formData.append('caption', document.getElementById('storyCaption').value.trim());

            const res = await fetch('/api/stories', { method: 'POST', body: formData });
            const data = await res.json();
            if (data.success) {
                closeModal('addStoryModal');
                showToast('Story publiée ✨');
                loadStories();
            } else {
                showToast(data.message || "Erreur lors de la publication de la story.");
            }
        } catch (err) {
            console.error(err);
            showToast("Erreur lors de la publication de la story.");
        }
    });

    /* ---------- Visionneuse de stories ---------- */
    let viewerGroupIndex = 0;
    let viewerStoryIndex = 0;
    let viewerTimer = null;
    const STORY_DURATION_IMAGE = 5000;

    function openStoryViewer(groupIndex) {
        viewerGroupIndex = groupIndex;
        viewerStoryIndex = 0;
        openModal('storyViewerModal');
        renderStoryViewer();
    }

    function renderStoryViewer() {
        clearTimeout(viewerTimer);
        const group = storiesData[viewerGroupIndex];
        if (!group) { closeModal('storyViewerModal'); return; }
        const story = group.stories[viewerStoryIndex];
        if (!story) { goToNextGroup(); return; }

        const box = document.getElementById('storyViewerBox');
        const isMine = group.user_id === currentUserId;

        const bars = group.stories.map((s, i) => `
      <div class="story-progress-bar">
        <div class="story-progress-fill ${i < viewerStoryIndex ? 'full' : ''}" id="progressFill-${i}"></div>
      </div>
    `).join('');

        const mediaHtml = story.media_type === 'video'
            ? `<video src="${story.media_url}" autoplay playsinline class="story-media"></video>`
            : `<img src="${story.media_url}" class="story-media">`;

        box.innerHTML = `
      <div class="story-progress-row">${bars}</div>
      <div class="story-viewer-head">
        ${avatarHtml(group.fullname, group.profile_picture, 34)}
        <span class="name">${group.user_id === currentUserId ? 'Toi' : group.fullname}</span>
        <span class="time">${timeAgo(story.created_at)}</span>
        ${isMine ? `<button class="story-delete-btn" id="storyDeleteBtn" title="Supprimer cette story">${ICONS.trash}</button>` : ''}
        <button class="story-close-btn" id="storyCloseBtn">${ICONS.x}</button>
      </div>
      ${mediaHtml}
      ${story.caption ? `<div class="story-caption">${escapeHtml(story.caption)}</div>` : ''}
      <div class="story-nav-zones">
        <div class="story-zone-prev" id="storyPrevZone"></div>
        <div class="story-zone-next" id="storyNextZone"></div>
      </div>
      ${isMine ? `<div class="story-viewers-bar" id="storyViewersBar">👁️ ${story.total_views} vue${story.total_views > 1 ? 's' : ''}</div>` : ''}
    `;

        document.getElementById('storyCloseBtn').addEventListener('click', () => closeModal('storyViewerModal'));
        document.getElementById('storyPrevZone').addEventListener('click', goToPrevStory);
        document.getElementById('storyNextZone').addEventListener('click', goToNextStory);
        if (isMine) {
            document.getElementById('storyViewersBar').addEventListener('click', () => showStoryViewers(story.id));
            document.getElementById('storyDeleteBtn').addEventListener('click', (e) => {
                e.stopPropagation();
                handleDeleteStory(story.id);
            });
        }

        // Marquer comme vue
        fetch(`/api/stories/${story.id}/view`, { method: 'POST' }).catch(() => {});

        // Avancer automatiquement (durée fixe pour image ; durée de la vidéo sinon)
        const videoEl = box.querySelector('video.story-media');
        if (videoEl) {
            videoEl.addEventListener('ended', goToNextStory, { once: true });
        } else {
            viewerTimer = setTimeout(goToNextStory, STORY_DURATION_IMAGE);
        }
    }

    async function handleDeleteStory(storyId) {
        if (!confirm('Supprimer définitivement cette story ?')) return;

        try {
            const res = await fetch(`/api/stories/${storyId}`, { method: 'DELETE' });
            const data = await res.json();
            if (!data.success) {
                showToast(data.message || 'Erreur lors de la suppression.');
                return;
            }

            showToast('Story supprimée.');

            const group = storiesData[viewerGroupIndex];
            group.stories = group.stories.filter(s => s.id !== parseInt(storyId));

            if (group.stories.length === 0) {
                // Plus aucune story pour cette personne : on retire le groupe entier
                storiesData.splice(viewerGroupIndex, 1);
                if (storiesData.length === 0 || viewerGroupIndex >= storiesData.length) {
                    closeModal('storyViewerModal');
                    loadStories();
                    return;
                }
                renderStoryViewer();
            } else {
                if (viewerStoryIndex >= group.stories.length) viewerStoryIndex = group.stories.length - 1;
                renderStoryViewer();
            }

            loadStories();
        } catch (err) {
            console.error(err);
            showToast('Erreur lors de la suppression.');
        }
    }

    function goToNextStory() {
        const group = storiesData[viewerGroupIndex];
        if (viewerStoryIndex < group.stories.length - 1) {
            viewerStoryIndex++;
            renderStoryViewer();
        } else {
            goToNextGroup();
        }
    }

    function goToPrevStory() {
        if (viewerStoryIndex > 0) {
            viewerStoryIndex--;
            renderStoryViewer();
        } else {
            closeModal('storyViewerModal');
        }
    }

    function goToNextGroup() {
        if (viewerGroupIndex < storiesData.length - 1) {
            viewerGroupIndex++;
            viewerStoryIndex = 0;
            renderStoryViewer();
        } else {
            closeModal('storyViewerModal');
            loadStories();
        }
    }

    async function showStoryViewers(storyId) {
        try {
            const res = await fetch(`/api/stories/${storyId}/viewers`);
            const data = await res.json();
            if (data.success) {
                const names = data.viewers.map(v => v.fullname).join(', ');
                showToast(data.viewers.length ? `Vue par : ${names}` : 'Personne n\'a encore vu cette story.');
            }
        } catch (err) { console.error(err); }
    }

    /* =========================================================
       COLONNE DE DROITE : SUGGESTIONS
       ========================================================= */
    async function loadRightPanel() {
        const el = document.getElementById('rightPanel');
        try {
            const res = await fetch('/api/friends/suggestions');
            const data = await res.json();
            const suggestions = data.success ? data.suggestions : [];

            const rows = suggestions.map(u => `
        <div class="suggestion-row">
          ${avatarHtml(u.fullname, u.profile_picture, 38)}
          <div class="info">
            <div class="name">${u.fullname}</div>
            <div class="meta">Suggestion pour vous</div>
          </div>
          <button class="btn btn-ghost btn-sm add-suggestion-btn" data-id="${u.id}">Ajouter</button>
        </div>
      `).join('');

            el.innerHTML = `
        <div class="card panel-card">
          <h4>Suggestions pour vous</h4>
          ${rows || '<p class="text-faint" style="font-size:0.82rem;">Aucune suggestion pour le moment.</p>'}
        </div>
      `;

            el.querySelectorAll('.add-suggestion-btn').forEach(btn => {
                btn.addEventListener('click', async () => {
                    const targetUserId = btn.getAttribute('data-id');
                    try {
                        const r = await fetch('/api/friends/request', {
                            method: 'POST',
                            headers: { 'Content-Type': 'application/json' },
                            body: JSON.stringify({ targetUserId })
                        });
                        const d = await r.json();
                        showToast(d.message);
                        if (d.success) { btn.disabled = true; btn.innerText = 'Envoyée'; }
                    } catch (err) { console.error(err); }
                });
            });
        } catch (err) { console.error(err); }
    }

    /* =========================================================
       POSTS (fil d'actualité)
       ========================================================= */
    function renderSharedOriginal(post) {
        if (!post.orig_id) {
            return `<div class="shared-original-deleted">Cette publication d'origine n'est plus disponible.</div>`;
        }
        const media = renderMedia(post.orig_image, 'post-media shared-media');
        return `
      <div class="shared-original-card">
        <div class="post-head" style="margin-bottom:8px;">
          ${avatarHtml(post.orig_fullname, post.orig_profile_picture, 34)}
          <div class="info">
            <div class="name" style="font-size:0.85rem;">${post.orig_fullname}</div>
            <div class="meta">${timeAgo(post.orig_created_at)}</div>
          </div>
        </div>
        <div class="post-content" style="font-size:0.88rem;">${escapeHtml(post.orig_content)}</div>
        ${media}
      </div>
    `;
    }

    function renderPost(post) {
        const isMine = post.user_id === currentUserId;
        const menuBtn = `
      <div style="position:relative;">
        <button class="post-menu-btn" data-id="${post.id}" data-mine="${isMine}">${ICONS.more}</button>
      </div>`;

        const isShare = !!post.shared_post_id;
        const media = !isShare ? renderMedia(post.image, 'post-media') : '';
        const sharedBlock = isShare ? renderSharedOriginal(post) : '';
        const likedClass = post.has_liked > 0 ? 'liked' : '';

        return `
      <div class="card post-card" data-post="${post.id}">
        <div class="post-head">
          ${avatarHtml(post.fullname, post.profile_picture, 46)}
          <div class="info">
            <div class="name">${post.fullname} ${isShare ? '<span class="text-faint" style="font-weight:500;font-size:0.78rem;">a partagé une publication</span>' : ''}</div>
            <div class="meta">${timeAgo(post.created_at)}</div>
          </div>
          ${menuBtn}
        </div>
        ${post.content ? `<div class="post-content">${escapeHtml(post.content)}</div>` : ''}
        ${media}
        ${sharedBlock}
        <div class="post-stats">
          <span><span class="icon-sm" style="color:var(--like);">${ICONS.heart}</span> <span class="like-count">${post.total_likes}</span> j'aime</span>
          <span id="commentCount-${post.id}">Commentaires</span>
        </div>
        <div class="post-actions">
          <button class="post-action btn-like ${likedClass}" data-id="${post.id}">${ICONS.heart} J'aime</button>
          <button class="post-action toggle-comments-btn" data-id="${post.id}">${ICONS.comment} Commenter</button>
          <button class="post-action share-btn" data-id="${post.id}">${ICONS.send} Partager${post.total_shares > 0 ? ` (${post.total_shares})` : ''}</button>
        </div>
        <div class="comments-block" id="comments-${post.id}">
          <div class="comment-list" id="commentList-${post.id}">Chargement des commentaires...</div>
          <form class="comment-form" data-postid="${post.id}">
            ${avatarHtml(me.fullname, me.profile_picture, 32)}
            <input type="text" placeholder="Écrire un commentaire..." required>
          </form>
        </div>
      </div>
    `;
    }

    async function loadPosts() {
        try {
            const res = await fetch('/api/posts');
            const data = await res.json();
            const list = document.getElementById('postsList');

            if (data.success && data.posts.length > 0) {
                list.innerHTML = data.posts.map(renderPost).join('');

                list.querySelectorAll('.post-menu-btn').forEach(btn => btn.addEventListener('click', handleMenuClick));
                list.querySelectorAll('.btn-like').forEach(btn => btn.addEventListener('click', handleLike));
                list.querySelectorAll('.toggle-comments-btn').forEach(btn => btn.addEventListener('click', handleToggleComments));
                list.querySelectorAll('.share-btn').forEach(btn => btn.addEventListener('click', handleOpenShare));
                list.querySelectorAll('.comment-form').forEach(form => form.addEventListener('submit', handleAddComment));

                data.posts.forEach(p => loadComments(p.id));
            } else {
                list.innerHTML = `
          <div class="card empty-state">
            <div class="emoji">📭</div>
            <h3>Aucune publication</h3>
            <p class="text-soft">Sois le premier à partager quelque chose !</p>
          </div>`;
            }
        } catch (err) { console.error(err); }
    }

    function handleMenuClick(e) {
        const btn = e.currentTarget;
        const postId = btn.getAttribute('data-id');
        const isMine = btn.getAttribute('data-mine') === 'true';
        if (!isMine) {
            showToast('Publication signalée (bientôt disponible)');
            return;
        }
        if (confirm('Voulez-vous vraiment supprimer cette publication ?')) {
            handleDeletePost(postId);
        }
    }

    async function handleDeletePost(postId) {
        try {
            const res = await fetch(`/api/posts/${postId}`, { method: 'DELETE' });
            const data = await res.json();
            if (data.success) {
                loadPosts();
                showToast('Publication supprimée');
            }
        } catch (err) { console.error(err); }
    }

    async function handleLike(e) {
        const btn = e.currentTarget;
        const postId = btn.getAttribute('data-id');
        try {
            const res = await fetch(`/api/posts/${postId}/like`, { method: 'POST' });
            const data = await res.json();
            if (data.success) {
                const card = btn.closest('.post-card');
                card.querySelector('.like-count').innerText = data.totalLikes;
                btn.classList.toggle('liked', data.liked);
            }
        } catch (err) { console.error(err); }
    }

    function handleToggleComments(e) {
        const postId = e.currentTarget.getAttribute('data-id');
        document.getElementById(`comments-${postId}`).classList.toggle('open');
    }

    async function loadComments(postId) {
        try {
            const res = await fetch(`/api/posts/${postId}/comments`);
            const data = await res.json();
            const container = document.getElementById(`commentList-${postId}`);
            const countLabel = document.getElementById(`commentCount-${postId}`);
            container.innerHTML = '';

            if (data.success && data.comments.length > 0) {
                countLabel.innerText = `${data.comments.length} commentaire${data.comments.length > 1 ? 's' : ''}`;
                data.comments.forEach(c => {
                    const row = document.createElement('div');
                    row.className = 'comment-row';
                    const delBtn = c.user_id === currentUserId
                        ? `<button class="btn-del-comment" data-id="${c.id}" data-postid="${postId}" style="background:none;border:none;color:var(--text-faint);font-size:12px;">${ICONS.x}</button>`
                        : '';
                    row.innerHTML = `
            ${avatarHtml(c.fullname, c.profile_picture, 32)}
            <div class="comment-bubble">
              <div class="name">${c.fullname}</div>
              <div class="text">${escapeHtml(c.content)}</div>
            </div>
            ${delBtn}
          `;
                    container.appendChild(row);
                });
                container.querySelectorAll('.btn-del-comment').forEach(btn => btn.addEventListener('click', handleDeleteComment));
            } else {
                countLabel.innerText = 'Aucun commentaire';
                container.innerHTML = '<p class="text-faint" style="font-size:0.82rem;">Sois le premier à commenter.</p>';
            }
        } catch (err) { console.error(err); }
    }

    async function handleAddComment(e) {
        e.preventDefault();
        const form = e.target;
        const postId = form.getAttribute('data-postid');
        const input = form.querySelector('input');

        try {
            const res = await fetch(`/api/posts/${postId}/comment`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ content: input.value })
            });
            const data = await res.json();
            if (data.success) {
                input.value = '';
                loadComments(postId);
                document.getElementById(`comments-${postId}`).classList.add('open');
            }
        } catch (err) { console.error(err); }
    }

    async function handleDeleteComment(e) {
        const btn = e.currentTarget;
        const commentId = btn.getAttribute('data-id');
        const postId = btn.getAttribute('data-postid');
        if (confirm('Supprimer ce commentaire ?')) {
            try {
                const res = await fetch(`/api/comments/${commentId}`, { method: 'DELETE' });
                const data = await res.json();
                if (data.success) loadComments(postId);
            } catch (err) { console.error(err); }
        }
    }

    /* ---------- Partage d'une publication ---------- */
    function handleOpenShare(e) {
        shareTargetPostId = e.currentTarget.getAttribute('data-id');
        const card = e.currentTarget.closest('.post-card');
        const contentText = card.querySelector('.post-content')?.innerText || '';
        const authorName = card.querySelector('.post-head .name')?.innerText || '';
        document.getElementById('sharePreviewBox').innerHTML = `
      <div style="font-weight:700; font-size:0.85rem; margin-bottom:4px;">${authorName}</div>
      <div style="font-size:0.85rem; color:var(--text-soft);">${escapeHtml(contentText).slice(0, 200)}</div>
    `;
        document.getElementById('shareCaption').value = '';
        openModal('shareModal');
    }

    document.getElementById('confirmShareBtn').addEventListener('click', async () => {
        if (!shareTargetPostId) return;
        try {
            const res = await fetch(`/api/posts/${shareTargetPostId}/share`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ content: document.getElementById('shareCaption').value.trim() })
            });
            const data = await res.json();
            if (data.success) {
                closeModal('shareModal');
                showToast('Publication partagée ✨');
                loadPosts();
            } else {
                showToast(data.message || 'Erreur lors du partage.');
            }
        } catch (err) {
            console.error(err);
            showToast('Erreur lors du partage.');
        }
    });

    /* =========================================================
       COMPOSEUR (nouvelle publication : texte + photo/reel)
       ========================================================= */
    function resetComposePreview() {
        selectedPostFile = null;
        document.getElementById('composePreview').style.display = 'none';
        document.getElementById('composePreviewImg').style.display = 'none';
        document.getElementById('composePreviewVideo').style.display = 'none';
        document.getElementById('composePreviewVideo').removeAttribute('src');
        document.getElementById('postMediaInput').value = '';
    }

    document.getElementById('toggleImageBtn').addEventListener('click', () => {
        document.getElementById('postMediaInput').click();
    });

    document.getElementById('postMediaInput').addEventListener('change', (e) => {
        const file = e.target.files[0];
        if (!file) return;
        selectedPostFile = file;
        const url = URL.createObjectURL(file);
        const preview = document.getElementById('composePreview');
        const previewImg = document.getElementById('composePreviewImg');
        const previewVideo = document.getElementById('composePreviewVideo');

        preview.style.display = 'block';
        if (file.type.startsWith('video/')) {
            previewImg.style.display = 'none';
            previewVideo.style.display = 'block';
            previewVideo.src = url;
        } else {
            previewVideo.style.display = 'none';
            previewImg.style.display = 'block';
            previewImg.src = url;
        }
    });

    document.getElementById('removeMediaBtn').addEventListener('click', (e) => {
        e.stopPropagation();
        resetComposePreview();
    });

    document.getElementById('publishBtn').addEventListener('click', async () => {
        const textarea = document.getElementById('postContent');
        const content = textarea.value.trim();

        if (!content && !selectedPostFile) {
            showToast('Écris quelque chose avant de publier');
            return;
        }

        try {
            const formData = new FormData();
            formData.append('content', content);
            if (selectedPostFile) formData.append('media', selectedPostFile);

            const res = await fetch('/api/posts', { method: 'POST', body: formData });
            const data = await res.json();
            if (data.success) {
                textarea.value = '';
                resetComposePreview();
                closeModal('composeModal');
                loadPosts();
                showToast('Publication partagée ✨');
            } else {
                showToast(data.message || "Erreur lors de la publication");
            }
        } catch (err) { console.error(err); }
    });

    loadStories();
    loadRightPanel();
    loadPosts();
});
