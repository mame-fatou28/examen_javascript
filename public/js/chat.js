document.addEventListener('DOMContentLoaded', async () => {
    let socket;
    let activeFriendId = null;
    let activeFriendName = null;

    const convListContainer = document.getElementById('convList');
    const chatPanel = document.getElementById('chatPanel');

    const me = await mountAppShell('messages');
    if (!me) return;

    // Connexion au serveur WebSocket : le middleware de session Express
    // identifie déjà l'utilisateur, donc l'auth socket peut rester vide
    socket = io({ auth: { userId: me.id } });
    setupSocketListeners();

    async function loadFriends() {
        try {
            const res = await fetch('/api/friends/list');
            const data = await res.json();
            if (data.success) {
                renderConvList(data.friends);

                // Si on arrive depuis une notification (?with=ID), ouvrir directement la conversation
                const params = new URLSearchParams(window.location.search);
                const withId = params.get('with');
                if (withId) {
                    const target = data.friends.find(f => String(f.id) === String(withId));
                    if (target) {
                        const item = convListContainer.querySelector(`.conv-item[data-id="${target.id}"]`);
                        if (item) item.classList.add('active');
                        openConversation(target.id, target.fullname, target.profile_picture);
                    }
                }
            }
        } catch (err) { console.error(err); }
    }

    function renderConvList(friends) {
        convListContainer.innerHTML = '';
        if (friends.length === 0) {
            convListContainer.innerHTML = '<p class="text-faint" style="padding:18px; font-size:0.85rem;">Ajoute des amis pour pouvoir discuter avec eux.</p>';
            return;
        }
        friends.forEach(friend => {
            const div = document.createElement('div');
            div.className = 'conv-item';
            div.setAttribute('data-id', friend.id);
            div.innerHTML = `
                <div class="avatar-wrap">${avatarHtml(friend.fullname, friend.profile_picture, 46)}</div>
                <div class="info">
                    <div class="name">${friend.fullname}</div>
                    <div class="preview">Cliquez pour discuter</div>
                </div>
            `;
            div.addEventListener('click', () => {
                document.querySelectorAll('.conv-item').forEach(el => el.classList.remove('active'));
                div.classList.add('active');
                openConversation(friend.id, friend.fullname, friend.profile_picture);
            });
            convListContainer.appendChild(div);
        });
    }

    async function openConversation(friendId, fullname, picture) {
        activeFriendId = friendId;
        activeFriendName = fullname;

        chatPanel.innerHTML = `
            <div class="chat-header">
                <button class="chat-back" id="chatBackBtn">←</button>
                ${avatarHtml(fullname, picture, 40)}
                <div>
                    <div class="name">${fullname}</div>
                </div>
            </div>
            <div class="chat-messages" id="chatMessages">Chargement des messages...</div>
            <form class="chat-input-row" id="chatForm">
                <input type="text" id="messageInput" placeholder="Écrivez votre message..." autocomplete="off">
                <button type="button" id="micBtn" title="Message vocal">${ICONS.mic}</button>
                <button type="submit">${ICONS.send}</button>
            </form>
            <div class="voice-recorder" id="voiceRecorder" style="display:none;">
                <button type="button" id="cancelRecordBtn" class="voice-cancel">${ICONS.x}</button>
                <span class="voice-recording-dot"></span>
                <span id="recordTimer">0:00</span>
                <span class="voice-hint">Enregistrement en cours…</span>
                <button type="button" id="sendRecordBtn" class="voice-send">${ICONS.send}</button>
            </div>
        `;

        document.getElementById('messagesShell').classList.add('chat-open');
        document.getElementById('chatBackBtn').addEventListener('click', () => {
            document.getElementById('messagesShell').classList.remove('chat-open');
        });

        document.getElementById('chatForm').addEventListener('submit', (e) => {
            e.preventDefault();
            const input = document.getElementById('messageInput');
            const content = input.value.trim();
            if (!content || !activeFriendId) return;
            socket.emit('send_private_message', { receiverId: activeFriendId, content });
            input.value = '';
        });

        setupVoiceRecording();

        const messagesContainer = document.getElementById('chatMessages');
        try {
            const res = await fetch(`/api/messages/history/${friendId}`);
            const data = await res.json();

            if (data.success) {
                messagesContainer.innerHTML = '';
                if (data.messages.length === 0) {
                    messagesContainer.innerHTML = `<div class="empty-chat"><span style="font-size:2rem;">👋</span>Dis bonjour à ${fullname.split(' ')[0]} !</div>`;
                } else {
                    data.messages.forEach(msg => appendMessageElement(msg));
                    scrollToBottom();
                }
            }
        } catch (err) { console.error(err); }
    }

    function appendMessageElement(msg) {
        const messagesContainer = document.getElementById('chatMessages');
        if (!messagesContainer) return;

        const emptyState = messagesContainer.querySelector('.empty-chat');
        if (emptyState) emptyState.remove();

        const isReceived = (msg.sender_id === parseInt(activeFriendId));
        const div = document.createElement('div');
        div.className = `msg-bubble ${isReceived ? 'theirs' : 'mine'}`;

        if (msg.message_type === 'voice' && msg.media_url) {
            div.classList.add('voice-bubble');
            div.innerHTML = `
                <button type="button" class="voice-play-btn">${ICONS.send /* remplacé plus bas */}</button>
                <div class="voice-wave">${'▂▃▅▇▅▃▂▄▆▃▂'.split('').map(c => `<span></span>`).join('')}</div>
                <span class="voice-duration">${formatDuration(msg.duration)}</span>
                <audio preload="metadata" src="${msg.media_url}"></audio>
            `;
            const playBtn = div.querySelector('.voice-play-btn');
            playBtn.innerHTML = ICONS.playVoice;
            const audioEl = div.querySelector('audio');
            playBtn.addEventListener('click', () => {
                document.querySelectorAll('audio').forEach(a => { if (a !== audioEl) { a.pause(); a.currentTime = 0; } });
                if (audioEl.paused) {
                    audioEl.play();
                    playBtn.innerHTML = ICONS.pauseVoice;
                    div.classList.add('playing');
                } else {
                    audioEl.pause();
                }
            });
            audioEl.addEventListener('pause', () => { playBtn.innerHTML = ICONS.playVoice; div.classList.remove('playing'); });
            audioEl.addEventListener('ended', () => { playBtn.innerHTML = ICONS.playVoice; div.classList.remove('playing'); });
        } else {
            div.textContent = msg.content;
        }

        messagesContainer.appendChild(div);
        scrollToBottom();
    }

    function formatDuration(seconds) {
        const s = Math.round(seconds || 0);
        const m = Math.floor(s / 60);
        const rest = s % 60;
        return `${m}:${rest < 10 ? '0' : ''}${rest}`;
    }

    /* ---------- Messages vocaux : enregistrement micro ---------- */
    function setupVoiceRecording() {
        const micBtn = document.getElementById('micBtn');
        const recorderBar = document.getElementById('voiceRecorder');
        const chatForm = document.getElementById('chatForm');
        const cancelBtn = document.getElementById('cancelRecordBtn');
        const sendBtn = document.getElementById('sendRecordBtn');
        const timerEl = document.getElementById('recordTimer');

        let mediaRecorder = null;
        let audioChunks = [];
        let startTime = null;
        let timerInterval = null;
        let recordedStream = null;

        if (!micBtn) return;

        if (!navigator.mediaDevices || !window.MediaRecorder) {
            micBtn.title = "Messages vocaux non supportés par ce navigateur";
            micBtn.disabled = true;
            return;
        }

        micBtn.addEventListener('click', startRecording);
        cancelBtn.addEventListener('click', () => stopRecording(false));
        sendBtn.addEventListener('click', () => stopRecording(true));

        async function startRecording() {
            try {
                recordedStream = await navigator.mediaDevices.getUserMedia({ audio: true });
            } catch (err) {
                showToast("Impossible d'accéder au micro.");
                return;
            }

            audioChunks = [];
            mediaRecorder = new MediaRecorder(recordedStream);
            mediaRecorder.addEventListener('dataavailable', (e) => {
                if (e.data.size > 0) audioChunks.push(e.data);
            });
            mediaRecorder.start();

            startTime = Date.now();
            timerEl.textContent = '0:00';
            timerInterval = setInterval(() => {
                const elapsed = Math.floor((Date.now() - startTime) / 1000);
                timerEl.textContent = formatDuration(elapsed);
            }, 250);

            chatForm.style.display = 'none';
            recorderBar.style.display = 'flex';
        }

        function stopRecording(shouldSend) {
            if (!mediaRecorder) return;

            const durationSeconds = Math.floor((Date.now() - startTime) / 1000);

            mediaRecorder.addEventListener('stop', async () => {
                recordedStream.getTracks().forEach(track => track.stop());
                clearInterval(timerInterval);
                chatForm.style.display = 'flex';
                recorderBar.style.display = 'none';

                if (shouldSend && durationSeconds >= 1 && activeFriendId) {
                    const audioBlob = new Blob(audioChunks, { type: 'audio/webm' });
                    await uploadAndSendVoice(audioBlob, durationSeconds);
                } else if (shouldSend) {
                    showToast('Enregistrement trop court.');
                }
            }, { once: true });

            mediaRecorder.stop();
            mediaRecorder = null;
        }

        async function uploadAndSendVoice(blob, duration) {
            try {
                const formData = new FormData();
                formData.append('audio', blob, `voice_${Date.now()}.webm`);

                const res = await fetch('/api/messages/upload-voice', { method: 'POST', body: formData });
                const data = await res.json();

                if (data.success) {
                    socket.emit('send_voice_message', { receiverId: activeFriendId, audioUrl: data.audioUrl, duration });
                } else {
                    showToast(data.message || "Erreur lors de l'envoi du message vocal.");
                }
            } catch (err) {
                console.error(err);
                showToast("Erreur lors de l'envoi du message vocal.");
            }
        }
    }

    function setupSocketListeners() {
        socket.on('message_sent_success', (message) => {
            if (message.receiver_id === parseInt(activeFriendId)) {
                appendMessageElement(message);
            }
        });

        socket.on('receive_private_message', (message) => {
            if (message.sender_id === parseInt(activeFriendId)) {
                appendMessageElement(message);
            } else {
                showToast('Nouveau message reçu !');
            }
        });
    }

    function scrollToBottom() {
        const messagesContainer = document.getElementById('chatMessages');
        if (messagesContainer) messagesContainer.scrollTop = messagesContainer.scrollHeight;
    }

    loadFriends();
});
