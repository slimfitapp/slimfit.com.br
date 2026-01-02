/* Simulated Database using LocalStorage - NO VERIFICATION VERSION */

const DB_KEY = 'slimfit_users';
const SESSION_KEY = 'slimfit_current_user';
const DEVICE_KEY = 'slimfit_device_trial_used';

const db = {
    getUsers: () => {
        const users = localStorage.getItem(DB_KEY);
        return users ? JSON.parse(users) : [];
    },

    saveUsers: (users) => {
        localStorage.setItem(DB_KEY, JSON.stringify(users));
    },

    checkDeviceEligibility: () => {
        return localStorage.getItem(DEVICE_KEY) === 'true';
    },

    createUser: (userData) => {
        if (db.checkDeviceEligibility()) {
            // Optional: Block device reuse, or allow for testing. 
            // return { success: false, message: 'Dispositivo já utilizado. Acesso limitado.' };
        }

        if (!userData.email || !userData.email.includes('@')) {
            return { success: false, message: 'E-mail inválido.' };
        }

        const users = db.getUsers();
        if (users.find(u => u.email === userData.email)) {
            return { success: false, message: 'E-mail já cadastrado.' };
        }

        const now = new Date();
        const trialEnd = new Date(now);
        trialEnd.setDate(trialEnd.getDate() + 3);

        const newUser = {
            id: Date.now().toString(),
            name: userData.name,
            email: userData.email,
            password: userData.password,
            joinedDate: now.toISOString(),
            plan: userData.plan,

            // Verification Removed - Auto Verified
            emailVerified: true,

            subscriptionStatus: 'trial',
            trialStartDate: now.toISOString(),
            nextBillingDate: trialEnd.toISOString(),

            stats: { weight: 0, height: 0, goal: '', streak: 0 },
            habits: []
        };

        users.push(newUser);
        db.saveUsers(users);

        // Auto Login
        db.setSession(newUser);

        return { success: true, user: newUser };
    },

    loginUser: (email, password) => {
        const users = db.getUsers();
        const user = users.find(u => u.email === email && u.password === password);

        if (user) {
            db.setSession(user);
            return { success: true, user: user };
        }
        return { success: false, message: 'E-mail ou senha incorretos.' };
    },

    setSession: (user) => {
        const { password, ...safeUser } = user;
        sessionStorage.setItem(SESSION_KEY, JSON.stringify(safeUser));
    },

    getSession: () => {
        const session = sessionStorage.getItem(SESSION_KEY);
        return session ? JSON.parse(session) : null;
    },

    logout: () => {
        sessionStorage.removeItem(SESSION_KEY);
    },

    activateSubscription: (userId, plan) => {
        const users = db.getUsers();
        const index = users.findIndex(u => u.id === userId);
        if (index !== -1) {
            users[index].subscriptionStatus = 'active';
            users[index].plan = plan;
            const now = new Date();
            const nextBill = new Date(now);
            if (plan === 'anual') nextBill.setFullYear(nextBill.getFullYear() + 1);
            else if (plan === 'trimestral') nextBill.setMonth(nextBill.getMonth() + 3);
            else nextBill.setMonth(nextBill.getMonth() + 1);
            users[index].nextBillingDate = nextBill.toISOString();
            db.saveUsers(users);
            const current = db.getSession();
            if (current && current.id === userId) {
                db.setSession(users[index]);
            }
            return true;
        }
        return false;
    },

    updateUser: (userId, data) => {
        const users = db.getUsers();
        const index = users.findIndex(u => u.id === userId);
        if (index !== -1) {
            users[index] = { ...users[index], ...data };
            db.saveUsers(users);
            const current = db.getSession();
            if (current && current.id === userId) {
                db.setSession(users[index]);
            }
            return true;
        }
        return false;
    }
};

window.SlimFitDB = db;
