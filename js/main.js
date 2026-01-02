/* Main JS - Fixed Quiz & Auth Logic */
document.addEventListener('DOMContentLoaded', () => {

    /* --- ANIMATION --- */
    const animatedElements = document.querySelectorAll('.fade-in-up');
    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) entry.target.classList.add('visible');
        });
    }, { threshold: 0.1 });
    animatedElements.forEach(el => observer.observe(el));

    /* --- VARIABLES --- */
    let recommendedPlan = 'anual';
    let quizScore = 0;
    let isSignup = true;

    /* --- QUIZ LOGIC --- */
    const quizModal = document.getElementById('quizModal');
    const btnStartQuiz = document.getElementById('btnStartQuiz');
    const quizClose = document.querySelector('.quiz-close');

    // Selectors inside the modal
    const qSteps = Array.from(document.querySelectorAll('.quiz-step'));
    const qDots = Array.from(document.querySelectorAll('.q-dot'));
    const quizOpts = document.querySelectorAll('.quiz-opt-card');

    // Start Quiz
    if (btnStartQuiz) {
        btnStartQuiz.addEventListener('click', () => {
            quizScore = 0;
            updateStep(0);
            if (quizModal) quizModal.classList.add('active');
        });
    }

    // Close Quiz
    if (quizClose) {
        quizClose.addEventListener('click', () => {
            if (quizModal) quizModal.classList.remove('active');
        });
    }

    // Option Clicks
    quizOpts.forEach(opt => {
        opt.addEventListener('click', (e) => {
            // Visual Feedback
            opt.classList.add('selected');
            setTimeout(() => opt.classList.remove('selected'), 200);

            // Data
            const nextIdx = opt.getAttribute('data-next');
            const finishes = opt.getAttribute('data-finish');
            const score = parseInt(opt.getAttribute('data-score') || '0');

            quizScore += score;
            // console.log(`Score: ${quizScore}, Next: ${nextIdx}, Finish: ${finishes}`);

            // Navigation delay for UX
            setTimeout(() => {
                if (nextIdx) {
                    const idx = parseInt(nextIdx) - 1; // 1-based to 0-based
                    updateStep(idx);
                } else if (finishes === 'true' || finishes === true) {
                    showResult();
                }
            }, 300);
        });
    });

    function updateStep(index) {
        // Hide all
        qSteps.forEach(s => s.classList.remove('active'));
        qDots.forEach(d => d.classList.remove('active', 'completed'));

        // Show Current
        if (qSteps[index]) {
            qSteps[index].classList.add('active');
        }

        // Update Dots
        qDots.forEach((d, i) => {
            if (i < index) d.classList.add('completed');
            if (i === index) d.classList.add('active');
        });
    }

    /* --- RECOMMENDATION LOGIC --- */
    const planConfigs = {
        'mensal': { name: 'Mensal', price: 'R$ 29', period: '/mês', total: 'R$ 29/mês', feat: ['Cancelamento fácil', 'Sem fidelidade', 'Acesso imedito'] },
        'trimestral': { name: 'Trimestral', price: 'R$ 24', period: '/mês', total: 'R$ 72 / 3 meses', feat: ['Economia de 17%', 'Foco médio prazo', 'Renovação trimestral'] },
        'anual': { name: 'Anual', price: 'R$ 19', period: '/mês', total: 'R$ 228 / ano', feat: ['Economia Máxima', 'Compromisso sério', 'Foco total'] }
    };

    function showResult() {
        let reasonText = "";

        // Simple logic based on score
        if (quizScore >= 18) {
            recommendedPlan = 'anual';
            reasonText = "Seu perfil indica alta disciplina. O plano ANUAL é o único que te dá tempo suficiente para a transformação real.";
        } else if (quizScore >= 10) {
            recommendedPlan = 'trimestral';
            reasonText = "Você busca equilíbrio. O plano TRIMESTRAL oferece a flexibilidade ideal com um compromisso sólido.";
        } else {
            recommendedPlan = 'mensal';
            reasonText = "Para começar sem pressão e testar a metodologia, o plano MENSAL é a escolha mais segura para você.";
        }

        const config = planConfigs[recommendedPlan];

        // Update DOM
        const els = {
            name: document.getElementById('recPlanName'),
            price: document.getElementById('recPlanPrice'),
            period: document.getElementById('recPeriod'),
            billed: document.getElementById('recBilledName'),
            reason: document.getElementById('recReason'),
            f1: document.getElementById('recFeat1'),
            f2: document.getElementById('recFeat2'),
            f3: document.getElementById('recFeat3')
        };

        if (els.name) els.name.innerText = config.name;
        if (els.price) els.price.innerText = config.price;
        if (els.period) els.period.innerText = config.period;
        if (els.billed) els.billed.innerText = config.name;
        if (els.reason) els.reason.innerText = reasonText;
        if (els.f1) els.f1.innerText = config.feat[0];
        if (els.f2) els.f2.innerText = config.feat[1];
        if (els.f3) els.f3.innerText = config.feat[2];

        // Transition to Result
        qSteps.forEach(s => s.classList.remove('active'));
        const resStep = document.getElementById('qResult');
        if (resStep) resStep.classList.add('active');
    }

    const btnAccept = document.getElementById('btnAcceptRec');
    if (btnAccept) {
        btnAccept.addEventListener('click', () => {
            if (quizModal) quizModal.classList.remove('active');
            openAuthModal(true, recommendedPlan);
        });
    }

    /* --- AUTH MODAL LOGIC (Simplified) --- */
    const authModal = document.getElementById('authModal');
    const authForm = document.getElementById('authForm');
    const btnOpenAuth = document.querySelectorAll('.btn-open-auth');
    const authClose = authModal ? authModal.querySelector('.modal-close') : null;

    // Auth UI Elements
    const authTitle = document.getElementById('modalTitle');
    const authPlan = document.getElementById('authPlanLabel');
    const authBtn = document.getElementById('btnSubmit');
    const switchLink = document.getElementById('modalSwitchText');
    const nameGroup = document.getElementById('groupName');

    if (authClose) authClose.addEventListener('click', () => authModal.classList.remove('active'));

    // Triggers
    btnOpenAuth.forEach(btn => {
        btn.addEventListener('click', (e) => {
            e.preventDefault();
            const mode = btn.dataset.mode; // 'signup' or 'login'
            // Default to 'anual' if opening directly unless they took quiz
            openAuthModal(mode === 'signup', recommendedPlan || 'anual');
            if (mode === 'login') toggleAuthMode(false);
        });
    });

    function openAuthModal(currIsSignup, plan) {
        recommendedPlan = plan;
        if (authModal) authModal.classList.add('active');
        toggleAuthMode(currIsSignup);
        if (authPlan) authPlan.innerText = plan.charAt(0).toUpperCase() + plan.slice(1);
    }

    function toggleAuthMode(signup) {
        isSignup = signup;
        if (signup) {
            if (authTitle) authTitle.innerText = "Criar Conta";
            if (nameGroup) nameGroup.style.display = 'block';
            if (authBtn) authBtn.innerText = "Iniciar Teste Grátis";
            if (switchLink) switchLink.innerHTML = 'Já tem conta? <a href="#" id="linkLogin" style="color: var(--primary); font-weight: 600;">Entrar</a>';
        } else {
            if (authTitle) authTitle.innerText = "Entrar";
            if (nameGroup) nameGroup.style.display = 'none';
            if (authBtn) authBtn.innerText = "Acessar";
            if (switchLink) switchLink.innerHTML = 'Novo aqui? <a href="#" id="linkSignup" style="color: var(--primary); font-weight: 600;">Criar Conta</a>';
        }

        // Re-attach switch listeners dynamically
        const linkLogin = document.getElementById('linkLogin');
        const linkSignup = document.getElementById('linkSignup');
        if (linkLogin) linkLogin.addEventListener('click', () => toggleAuthMode(false));
        if (linkSignup) {
            linkSignup.addEventListener('click', (e) => {
                e.preventDefault();
                if (authModal) authModal.classList.remove('active');

                // Reset Quiz
                quizScore = 0;
                updateStep(0);
                if (quizModal) quizModal.classList.add('active');
            });
        }
    }

    // Submit Logic
    if (authForm) {
        authForm.addEventListener('submit', (e) => {
            e.preventDefault();

            const name = document.getElementById('name') ? document.getElementById('name').value : '';
            const email = document.getElementById('email').value;
            const password = document.getElementById('password').value;

            if (!email || !password) return alert("Preencha os campos obrigatórios.");

            authBtn.innerText = "Processando...";

            setTimeout(() => {
                let res;
                if (isSignup) {
                    res = window.SlimFitDB.createUser({ name, email, password, plan: recommendedPlan });
                } else {
                    res = window.SlimFitDB.loginUser(email, password);
                }

                if (res.success) {
                    window.location.href = 'app.html';
                } else {
                    alert(res.message);
                    authBtn.innerText = isSignup ? "Iniciar Teste Grátis" : "Acessar";
                }
            }, 800);
        });
    }

});
