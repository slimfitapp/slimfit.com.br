document.addEventListener('DOMContentLoaded', () => {

    /* --- CHECK SESSION --- */
    const currentUser = window.SlimFitDB.getSession();

    if (!currentUser) {
        window.location.href = 'index.html';
        return;
    }

    // REMOVED: Verification check.

    /* --- TRIAL / PAYWALL LOGIC (PRESERVED) --- */
    if (currentUser.subscriptionStatus === 'trial') {
        const now = new Date();
        const trialEnd = new Date(currentUser.nextBillingDate);
        const diffTime = trialEnd - now;
        const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
        const formattedEnd = trialEnd.toLocaleDateString('pt-BR', { day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit' });

        const planName = currentUser.plan ? (currentUser.plan.charAt(0).toUpperCase() + currentUser.plan.slice(1)) : 'Anual';
        const planPrice = currentUser.plan === 'mensal' ? 'R$ 29' : 'R$ 19';

        if (diffDays <= 0) {
            // CHECKOUT LINKS MAP
            const checkoutMap = {
                'mensal': 'https://go.invictuspay.app.br/xn3v7azlvx',
                'anual': 'https://go.invictuspay.app.br/f22pxaez49',
                'trimestral': 'https://go.invictuspay.app.br/cwysqabutj'
            };
            // Default to monthly if not found, or use safe fallback
            const checkoutUrl = checkoutMap[currentUser.plan] || checkoutMap['mensal'];

            document.body.innerHTML = `
                <style>
                    .paywall-container { position: fixed; top: 0; left: 0; width: 100%; height: 100%; background: white; z-index: 9999; display: flex; flex-direction: column; align-items: center; justify-content: center; padding: 2rem; overflow-y: auto; text-align: center; font-family: 'Inter', sans-serif; }
                    .pay-card { border: 2px solid #10B981; background: #ECFDF5; border-radius: 16px; padding: 2rem; width: 100%; max-width: 400px; margin-top: 2rem; box-shadow: 0 10px 25px -5px rgba(0, 0, 0, 0.1); }
                </style>
                <div class="paywall-container">
                    <div style="font-size: 3rem; color: #EF4444; margin-bottom: 1rem;"><i class="ri-secure-payment-line"></i></div>
                    <h1 style="font-size: 2rem; margin-bottom: 0.5rem; color: #111827;">Teste Finalizado</h1>
                    <p style="color: #6B7280; max-width: 500px;">Seu período gratuito do <b>Plano ${planName}</b> encerrou.</p>
                    <div class="pay-card">
                        <span style="background: #10B981; color: white; padding: 4px 12px; border-radius: 20px; font-size: 0.75rem; font-weight: 700;">SEU PLANO</span>
                        <h3 style="margin-top: 1rem; color: #064E3B; font-size: 1.5rem;">${planName}</h3>
                        <div style="font-size: 2.5rem; font-weight: 800; margin: 1rem 0; color: #064E3B;">${planPrice}<span style="font-size: 1rem; color: #6B7280;">/mês</span></div>
                        <button id="btnPay" class="btn btn-primary" style="width: 100%; height: 50px;">Realizar Pagamento Seguro</button>
                    </div>
                    <a href="index.html" style="margin-top: 2rem; color: #6B7280; font-size: 0.85rem;">Sair</a>
                </div>
            `;
            setTimeout(() => {
                document.getElementById('btnPay').onclick = function () {
                    // Redirect to payment
                    window.location.href = checkoutUrl;
                };
            }, 100);
            return;
        } else {
        } else {
            // Dismissible Trial Banner
            const banner = document.createElement('div');
            banner.id = 'trial-banner';
            banner.style.cssText = `
                background: linear-gradient(90deg, #111827, #1F2937); 
                color: white; 
                padding: 10px 20px; 
                font-size: 0.85rem; 
                position: relative; 
                z-index: 1000; 
                display: flex; 
                align-items: center; 
                justify-content: center;
                box-shadow: 0 4px 6px -1px rgba(0,0,0,0.1);
            `;
            banner.innerHTML = `
                <div style="flex: 1; text-align: center;">
                    <i class="ri-time-line" style="color: #F59E0B; margin-right: 6px; vertical-align: middle;"></i> 
                    <span style="opacity: 0.9;">Teste Grátis <b>${planName}</b>. Cobrança em <b>${formattedEnd}</b>.</span>
                </div>
                <div id="closeTrialBanner" style="cursor: pointer; opacity: 0.7; padding: 4px; display: flex; align-items: center;">
                    <i class="ri-close-line" style="font-size: 1.2rem;"></i>
                </div>
            `;

            const header = document.querySelector('.app-header');
            if (header) {
                header.parentNode.insertBefore(banner, header);
            } else {
                document.body.prepend(banner);
            }

            // Close Logic
            setTimeout(() => {
                const btnClose = document.getElementById('closeTrialBanner');
                if (btnClose) {
                    btnClose.onclick = () => {
                        banner.style.transition = 'margin-top 0.4s ease, opacity 0.4s ease'; // Smooth exit
                        banner.style.marginTop = '-50px';
                        banner.style.opacity = '0';
                        setTimeout(() => banner.remove(), 400);
                    };
                }
            }, 100);
        }
    }

    /* --- DASHBOARD UI BINDING (Standard) --- */
    const userNameDisplay = document.querySelector('.user-info span');
    const avatarDisplay = document.querySelector('.avatar');
    const displayWeightVal = document.getElementById('displayWeightVal');
    const displayGoalWeight = document.getElementById('displayGoalWeight');
    const dateDisp = document.getElementById('currentDateDisplay');

    if (userNameDisplay) userNameDisplay.innerText = `Olá, ${currentUser.name.split(' ')[0]}`;
    if (avatarDisplay) avatarDisplay.innerText = currentUser.name.charAt(0).toUpperCase();
    if (dateDisp) dateDisp.innerText = new Date().toLocaleDateString('pt-BR', { day: 'numeric', month: 'short' });
    if (displayWeightVal && currentUser.stats.weight > 0) displayWeightVal.innerText = currentUser.stats.weight;
    if (displayGoalWeight && currentUser.stats.weight > 0) displayGoalWeight.innerText = (parseFloat(currentUser.stats.weight) - 5).toFixed(1);

    const onboardingOverlay = document.getElementById('onboardingOverlay');
    if (currentUser.stats && currentUser.stats.weight > 0) { onboardingOverlay.classList.add('hidden'); }
    else { onboardingOverlay.classList.remove('hidden'); }

    const steps = document.querySelectorAll('.onboarding-step');
    const nextButtons = document.querySelectorAll('.next-step');
    const dots = document.querySelectorAll('.step-dot');
    let currentStep = 0;
    function showStepOnboard(index) {
        steps.forEach((step, i) => step.classList.toggle('hidden', i !== index));
        dots.forEach((dot, i) => dot.classList.toggle('active', i === index));
    }
    nextButtons.forEach(btn => {
        btn.addEventListener('click', () => {
            if (currentStep === 0) {
                const w = document.getElementById('onboardingWeight').value;
                const h = document.getElementById('onboardingHeight').value;
                if (!w || !h) { alert("Preencha peso e altura."); return; }
            }
            if (currentStep < steps.length - 1) {
                currentStep++;
                showStepOnboard(currentStep);
                if (currentStep === steps.length - 1) startPlanGeneration();
            }
        });
    });

    function startPlanGeneration() {
        setTimeout(() => {
            const weightVal = document.getElementById('onboardingWeight').value;
            const heightVal = document.getElementById('onboardingHeight').value;
            if (weightVal) {
                const updatedStats = { ...currentUser.stats, weight: weightVal, height: heightVal };
                window.SlimFitDB.updateUser(currentUser.id, { stats: updatedStats });
                if (displayWeightVal) displayWeightVal.innerText = weightVal;
                if (displayGoalWeight) displayGoalWeight.innerText = (parseFloat(weightVal) - 5).toFixed(1);
            }
            onboardingOverlay.style.opacity = '0';
            setTimeout(() => onboardingOverlay.classList.add('hidden'), 500);
        }, 2000);
    }
    const mealChecks = document.querySelectorAll('.meal-check');
    mealChecks.forEach(check => {
        check.addEventListener('click', function () {
            this.classList.toggle('checked');
            this.innerHTML = this.classList.contains('checked') ? '<i class="ri-check-line"></i>' : '';
        });
    });
});
