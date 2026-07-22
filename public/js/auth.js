document.addEventListener('DOMContentLoaded', () => {
    // Logos (icône + texte) injectés dans les deux emplacements de la page
    document.getElementById('logoSlot').innerHTML = renderLogo(true);
    document.getElementById('mobileLogoSlot').innerHTML = renderLogo(true);

    // Éléments DOM de bascule d'affichage
    const loginBox = document.getElementById('loginBox');
    const registerBox = document.getElementById('registerBox');
    const showRegister = document.getElementById('showRegister');
    const showLogin = document.getElementById('showLogin');

    // Éléments DOM des formulaires
    const loginForm = document.getElementById('loginForm');
    const registerForm = document.getElementById('registerForm');

    // Messages d'erreur / succès
    const loginError = document.getElementById('loginError');
    const registerError = document.getElementById('registerError');
    const registerSuccess = document.getElementById('registerSuccess');

    // Afficher / masquer le mot de passe
    document.querySelectorAll('.password-toggle').forEach(btn => {
        btn.addEventListener('click', () => {
            const input = btn.parentElement.querySelector('input');
            const isPwd = input.type === 'password';
            input.type = isPwd ? 'text' : 'password';
            btn.textContent = isPwd ? 'Masquer' : 'Afficher';
        });
    });

    // Basculer vers l'inscription
    showRegister.addEventListener('click', (e) => {
        e.preventDefault();
        loginBox.classList.add('hidden');
        registerBox.classList.remove('hidden');
    });

    // Basculer vers la connexion
    showLogin.addEventListener('click', (e) => {
        e.preventDefault();
        registerBox.classList.add('hidden');
        loginBox.classList.remove('hidden');
    });

    // Soumission de l'Inscription
    registerForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        registerError.style.display = 'none';
        registerSuccess.style.display = 'none';

        const fullname = document.getElementById('regName').value;
        const email = document.getElementById('regEmail').value;
        const password = document.getElementById('regPassword').value;

        try {
            const response = await fetch('/api/auth/register', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ fullname, email, password })
            });
            const data = await response.json();

            if (!response.ok) {
                registerError.innerText = data.message;
                registerError.style.display = 'block';
            } else {
                registerSuccess.innerText = data.message;
                registerSuccess.style.display = 'block';
                registerForm.reset();
                setTimeout(() => {
                    showLogin.click();
                }, 1800);
            }
        } catch (error) {
            registerError.innerText = "Une erreur réseau est survenue.";
            registerError.style.display = 'block';
        }
    });

    // Soumission de la Connexion
    loginForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        loginError.style.display = 'none';

        const email = document.getElementById('loginEmail').value;
        const password = document.getElementById('loginPassword').value;

        try {
            const response = await fetch('/api/auth/login', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ email, password })
            });
            const data = await response.json();

            if (!response.ok) {
                loginError.innerText = data.message;
                loginError.style.display = 'block';
            } else {
                window.location.href = '/';
            }
        } catch (error) {
            loginError.innerText = "Une erreur réseau est survenue.";
            loginError.style.display = 'block';
        }
    });
});
