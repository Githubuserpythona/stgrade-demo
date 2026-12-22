// Demo Rustgrade Upgrade System - Client-Side Only with Registration
// No database required - all data stored in client's localStorage

document.addEventListener('DOMContentLoaded', function() {
    // ==========================================
    // USER MANAGEMENT (client-side only, no DB)
    // ==========================================
    const USER_KEY = 'rustgrade_current_user';
    const USERS_KEY = 'rustgrade_users';
    const INVENTORY_PREFIX = 'rustgrade_inventory_';
    const UPGRADE_COUNT_PREFIX = 'rustgrade_upgrades_';
    const TOTAL_SPENT_PREFIX = 'rustgrade_spent_';
    const USERNAME_DISPLAY_KEY = 'rustgrade_username';
    
    // Users database (stored in localStorage)
    function getUsers() {
        const data = localStorage.getItem(USERS_KEY);
        return data ? JSON.parse(data) : {};
    }
    
    function saveUsers(users) {
        localStorage.setItem(USERS_KEY, JSON.stringify(users));
    }
    
    // Get current user ID
    function getCurrentUser() {
        return localStorage.getItem(USER_KEY) || 'guest';
    }
    
    // Set current user
    function setCurrentUser(userId) {
        localStorage.setItem(USER_KEY, userId);
    }
    
    // Check if user is logged in
    function isLoggedIn() {
        return getCurrentUser() !== 'guest';
    }
    
    // Get current username
    function getUsername() {
        return localStorage.getItem(USERNAME_DISPLAY_KEY) || 'Guest';
    }
    
    // Set current username
    function setUsername(name) {
        localStorage.setItem(USERNAME_DISPLAY_KEY, name);
    }
    
    // Register new user
    function registerUser(username) {
        var users = getUsers();
        if (users[username]) {
            return { success: false, message: 'Username already exists' };
        }
        users[username] = {
            id: Date.now(),
            created: new Date().toISOString(),
            inventory: [],
            upgradeCount: 0,
            totalSpent: 0
        };
        saveUsers(users);
        setCurrentUser(username);
        setUsername(username);
        return { success: true, message: 'Registration successful' };
    }
    
    // Login user
    function loginUser(username) {
        var users = getUsers();
        if (!users[username]) {
            return { success: false, message: 'User not found' };
        }
        setCurrentUser(username);
        setUsername(username);
        // Initialize inventory if new
        var inventory = getInventory();
        if (inventory.length === 0) {
            initializeNewUserInventory(inventory);
        }
        return { success: true, message: 'Login successful' };
    }
    
    // Logout user
    function logoutUser() {
        setCurrentUser('guest');
        setUsername('Guest');
    }
    
    // ==========================================
    // SKINS DATABASE (30+ skins)
    // ==========================================
    const skinsData = {
        // AK-47 skins
        'ak-47-redline': { name: 'AK-47 | Redline', rarity: 'Covert', price: 125, originalPrice: 140, upgradeChance: 0.15, image: 'https://via.placeholder.com/200x150/2a2a2a/ffffff?text=AK-47+Redline', category: 'AK-47' },
        'ak-47-fire': { name: 'AK-47 | Fire Serpent', rarity: 'Classified', price: 95, originalPrice: 110, upgradeChance: 0.18, image: 'https://via.placeholder.com/200x150/2a2a2a/ffffff?text=AK-47+Fire', category: 'AK-47' },
        'ak-47-blue': { name: 'AK-47 | Blue Grid', rarity: 'Mil-Spec', price: 45, originalPrice: 55, upgradeChance: 0.22, image: 'https://via.placeholder.com/200x150/2a2a2a/ffffff?text=AK-47+Blue', category: 'AK-47' },
        'ak-47-purple': { name: 'AK-47 | The Empress', rarity: 'Covert', price: 280, originalPrice: 300, upgradeChance: 0.08, image: 'https://via.placeholder.com/200x150/2a2a2a/ffffff?text=AK-47+Empress', category: 'AK-47' },
        'ak-47-interwoven': { name: 'AK-47 | Interwoven', rarity: 'Restricted', price: 85, originalPrice: 95, upgradeChance: 0.20, image: 'https://via.placeholder.com/200x150/2a2a2a/ffffff?text=AK-47+Interwoven', category: 'AK-47' },
        'ak-47-safe': { name: 'AK-47 | Safety Land', rarity: 'Classified', price: 110, originalPrice: 130, upgradeChance: 0.16, image: 'https://via.placeholder.com/200x150/2a2a2a/ffffff?text=AK-47+Safe', category: 'AK-47' },
        'ak-47-hyper': { name: 'AK-47 | Hyper Beast', rarity: 'Mil-Spec', price: 78, originalPrice: 85, upgradeChance: 0.25, image: 'https://via.placeholder.com/200x150/2a2a2a/ffffff?text=AK-47+Hyper', category: 'AK-47' },
        'ak-47-dark': { name: 'AK-47 | Dark Water', rarity: 'Mil-Spec', price: 65, originalPrice: 75, upgradeChance: 0.28, image: 'https://via.placeholder.com/200x150/2a2a2a/ffffff?text=AK-47+Dark', category: 'AK-47' },
        
        // M4A4 skins
        'm4a4-howl': { name: 'M4A4 | Howl', rarity: 'Covert', price: 89, originalPrice: 95, upgradeChance: 0.12, image: 'https://via.placeholder.com/200x150/2a2a2a/ffffff?text=M4A4+Howl', category: 'M4A4' },
        'm4a4-dragon': { name: 'M4A4 | Dragon', rarity: 'Covert', price: 320, originalPrice: 350, upgradeChance: 0.05, image: 'https://via.placeholder.com/200x150/2a2a2a/ffffff?text=M4A4+Dragon', category: 'M4A4' },
        'm4a4-hyper': { name: 'M4A4 | Hyper Beast', rarity: 'Mil-Spec', price: 78, originalPrice: 85, upgradeChance: 0.25, image: 'https://via.placeholder.com/200x150/2a2a2a/ffffff?text=M4A4+Hyper', category: 'M4A4' },
        'm4a4-phobos': { name: 'M4A4 | Phobos', rarity: 'Classified', price: 135, originalPrice: 150, upgradeChance: 0.14, image: 'https://via.placeholder.com/200x150/2a2a2a/ffffff?text=M4A4+Phobos', category: 'M4A4' },
        'm4a4-basilisk': { name: 'M4A4 | Basilisk', rarity: 'Restricted', price: 95, originalPrice: 110, upgradeChance: 0.19, image: 'https://via.placeholder.com/200x150/2a2a2a/ffffff?text=M4A4+Basilisk', category: 'M4A4' },
        'm4a4-ashes': { name: 'M4A4 | Ashes', rarity: 'Mil-Spec', price: 55, originalPrice: 65, upgradeChance: 0.30, image: 'https://via.placeholder.com/200x150/2a2a2a/ffffff?text=M4A4+Ashes', category: 'M4A4' },
        'm4a4-exow': { name: 'M4A4 | Exo', rarity: 'Classified', price: 165, originalPrice: 180, upgradeChance: 0.11, image: 'https://via.placeholder.com/200x150/2a2a2a/ffffff?text=M4A4+Exo', category: 'M4A4' },
        'm4a4-execution': { name: 'M4A4 | Executioner', rarity: 'Restricted', price: 82, originalPrice: 92, upgradeChance: 0.21, image: 'https://via.placeholder.com/200x150/2a2a2a/ffffff?text=M4A4+Execution', category: 'M4A4' },
        
        // AWP skins
        'awp-dragon': { name: 'AWP | Dragon Lore', rarity: 'Covert', price: 420, originalPrice: 450, upgradeChance: 0.03, image: 'https://via.placeholder.com/200x150/2a2a2a/ffffff?text=AWP+Dragon', category: 'AWP' },
        'awp-blue': { name: 'AWP | Asiimov', rarity: 'Classified', price: 280, originalPrice: 300, upgradeChance: 0.08, image: 'https://via.placeholder.com/200x150/2a2a2a/ffffff?text=AWP+Asiimov', category: 'AWP' },
        'awp-red': { name: 'AWP | Hyper Beast', rarity: 'Mil-Spec', price: 120, originalPrice: 135, upgradeChance: 0.15, image: 'https://via.placeholder.com/200x150/2a2a2a/ffffff?text=AWP+Hyper', category: 'AWP' },
        'awp-fade': { name: 'AWP | Fade', rarity: 'Covert', price: 380, originalPrice: 400, upgradeChance: 0.04, image: 'https://via.placeholder.com/200x150/2a2a2a/ffffff?text=AWP+Fade', category: 'AWP' },
        'awp-dark': { name: 'AWP | Hyper Beast', rarity: 'Mil-Spec', price: 110, originalPrice: 125, upgradeChance: 0.16, image: 'https://via.placeholder.com/200x150/2a2a2a/ffffff?text=AWP+Dark', category: 'AWP' },
        'awp-gold': { name: 'AWP | Gold Arabel', rarity: 'Covert', price: 550, originalPrice: 600, upgradeChance: 0.02, image: 'https://via.placeholder.com/200x150/2a2a2a/ffffff?text=AWP+Gold', category: 'AWP' },
        'awp-nitro': { name: 'AWP | Mortis', rarity: 'Classified', price: 195, originalPrice: 220, upgradeChance: 0.10, image: 'https://via.placeholder.com/200x150/2a2a2a/ffffff?text=AWP+Mortis', category: 'AWP' },
        'awp-always': { name: 'AWP | Gungnir', rarity: 'Restricted', price: 115, originalPrice: 130, upgradeChance: 0.18, image: 'https://via.placeholder.com/200x150/2a2a2a/ffffff?text=AWP+Gungnir', category: 'AWP' },
        
        // Knife skins
        'karambit-fade': { name: 'Karambit | Fade', rarity: 'Covert', price: 320, originalPrice: 350, upgradeChance: 0.05, image: 'https://via.placeholder.com/200x150/2a2a2a/ffffff?text=Karambit+Fade', category: 'Knife' },
        'karambit-marble': { name: 'Karambit | Marble Fade', rarity: 'Covert', price: 260, originalPrice: 290, upgradeChance: 0.06, image: 'https://via.placeholder.com/200x150/2a2a2a/ffffff?text=Karambit+Marble', category: 'Knife' },
        'karambit-doppler': { name: 'Karambit | Doppler', rarity: 'Covert', price: 280, originalPrice: 310, upgradeChance: 0.04, image: 'https://via.placeholder.com/200x150/2a2a2a/ffffff?text=Karambit+Doppler', category: 'Knife' },
        'karambit-emerald': { name: 'Karambit | Emerald', rarity: 'Covert', price: 350, originalPrice: 380, upgradeChance: 0.03, image: 'https://via.placeholder.com/200x150/2a2a2a/ffffff?text=Karambit+Emerald', category: 'Knife' },
        'karambit-blue': { name: 'Karambit | Blue Gem', rarity: 'Covert', price: 420, originalPrice: 450, upgradeChance: 0.02, image: 'https://via.placeholder.com/200x150/2a2a2a/ffffff?text=Karambit+Blue', category: 'Knife' },
        'bayonet-fade': { name: 'Bayonet | Fade', rarity: 'Covert', price: 380, originalPrice: 420, upgradeChance: 0.05, image: 'https://via.placeholder.com/200x150/2a2a2a/ffffff?text=Bayonet+Fade', category: 'Knife' },
        'bayonet-marble': { name: 'Bayonet | Marble Fade', rarity: 'Covert', price: 310, originalPrice: 350, upgradeChance: 0.06, image: 'https://via.placeholder.com/200x150/2a2a2a/ffffff?text=Bayonet+Marble', category: 'Knife' },
        'huntsman-fade': { name: 'Huntsman Knife | Fade', rarity: 'Covert', price: 300, originalPrice: 340, upgradeChance: 0.07, image: 'https://via.placeholder.com/200x150/2a2a2a/ffffff?text=Huntsman+Fade', category: 'Knife' },
        
        // P250 skins
        'p250-asimov': { name: 'P250 | Asimov', rarity: 'Classified', price: 45, originalPrice: 52, upgradeChance: 0.20, image: 'https://via.placeholder.com/200x150/2a2a2a/ffffff?text=P250+Asimov', category: 'P250' },
        'p250-bullet': { name: 'P250 | Bullet Pant', rarity: 'Mil-Spec', price: 32, originalPrice: 38, upgradeChance: 0.25, image: 'https://via.placeholder.com/200x150/2a2a2a/ffffff?text=P250+Bullet', category: 'P250' },
        'p250-dragon': { name: 'P250 | Dragon', rarity: 'Covert', price: 110, originalPrice: 130, upgradeChance: 0.12, image: 'https://via.placeholder.com/200x150/2a2a2a/ffffff?text=P250+Dragon', category: 'P250' },
        'p250-ashes': { name: 'P250 | Ashes', rarity: 'Mil-Spec', price: 38, originalPrice: 45, upgradeChance: 0.30, image: 'https://via.placeholder.com/200x150/2a2a2a/ffffff?text=P250+Ashes', category: 'P250' },
        'p250-crimson': { name: 'P250 | Crimson Web', rarity: 'Classified', price: 65, originalPrice: 75, upgradeChance: 0.18, image: 'https://via.placeholder.com/200x150/2a2a2a/ffffff?text=P250+Crimson', category: 'P250' },
        'p250-hyper': { name: 'P250 | Hyper Beast', rarity: 'Mil-Spec', price: 50, originalPrice: 60, upgradeChance: 0.28, image: 'https://via.placeholder.com/200x150/2a2a2a/ffffff?text=P250+Hyper', category: 'P250' },
        'p250-ion': { name: 'P250 | Ion', rarity: 'Restricted', price: 85, originalPrice: 95, upgradeChance: 0.22, image: 'https://via.placeholder.com/200x150/2a2a2a/ffffff?text=P250+Ion', category: 'P250' },
        'p250-neon': { name: 'P250 | Neon Revolution', rarity: 'Mil-Spec', price: 42, originalPrice: 50, upgradeChance: 0.32, image: 'https://via.placeholder.com/200x150/2a2a2a/ffffff?text=P250+Neon', category: 'P250' },
        
        // Other weapons
        'm9-bayonet': { name: 'M9 Bayonet | Doppler', rarity: 'Covert', price: 450, originalPrice: 500, upgradeChance: 0.03, image: 'https://via.placeholder.com/200x150/2a2a2a/ffffff?text=M9+Bayonet', category: 'Knife' },
        'flip-knife': { name: 'Flip Knife | Fade', rarity: 'Covert', price: 350, originalPrice: 380, upgradeChance: 0.05, image: 'https://via.placeholder.com/200x150/2a2a2a/ffffff?text=Flip+Knife', category: 'Knife' },
        'gut-knife': { name: 'Gut Knife | Marble Fade', rarity: 'Covert', price: 290, originalPrice: 330, upgradeChance: 0.06, image: 'https://via.placeholder.com/200x150/2a2a2a/ffffff?text=Gut+Knife', category: 'Knife' },
        'toggle': { name: 'Tactical Knife | Doppler', rarity: 'Covert', price: 275, originalPrice: 300, upgradeChance: 0.04, image: 'https://via.placeholder.com/200x150/2a2a2a/ffffff?text=Tactical+Knife', category: 'Knife' },
        'm249': { name: 'M249 | Hyper Beast', rarity: 'Mil-Spec', price: 95, originalPrice: 110, upgradeChance: 0.25, image: 'https://via.placeholder.com/200x150/2a2a2a/ffffff?text=M249+Hyper', category: 'LMG' },
        'mag7': { name: 'MAG-7 | Pulse', rarity: 'Restricted', price: 65, originalPrice: 80, upgradeChance: 0.22, image: 'https://via.placeholder.com/200x150/2a2a2a/ffffff?text=MAG-7+Pulse', category: 'Shotgun' },
        'nova': { name: 'Nova | Fade', rarity: 'Mil-Spec', price: 45, originalPrice: 55, upgradeChance: 0.35, image: 'https://via.placeholder.com/200x150/2a2a2a/ffffff?text=Nova+Fade', category: 'Shotgun' },
        'xm1014': { name: 'XM1014 | Hyper Beast', rarity: 'Classified', price: 180, originalPrice: 200, upgradeChance: 0.12, image: 'https://via.placeholder.com/200x150/2a2a2a/ffffff?text=XM1014+Hyper', category: 'Shotgun' },
        'p90': { name: 'P90 | Ice Cool', rarity: 'Mil-Spec', price: 55, originalPrice: 70, upgradeChance: 0.30, image: 'https://via.placeholder.com/200x150/2a2a2a/ffffff?text=P90+Ice', category: 'SMG' },
        'mp5': { name: 'MP5 | Siegrune', rarity: 'Restricted', price: 75, originalPrice: 90, upgradeChance: 0.28, image: 'https://via.placeholder.com/200x150/2a2a2a/ffffff?text=MP5+Siegrune', category: 'SMG' },
        'ump': { name: 'UMP-45 | Fade', rarity: 'Mil-Spec', price: 68, originalPrice: 80, upgradeChance: 0.32, image: 'https://via.placeholder.com/200x150/2a2a2a/ffffff?text=UMP-45+Fade', category: 'SMG' }
    };
    
    // ==========================================
    // USER INITIALIZATION
    // ==========================================
    function getUsers() {
        const data = localStorage.getItem(USERS_KEY);
        return data ? JSON.parse(data) : {};
    }
    
    function saveUsers(users) {
        localStorage.setItem(USERS_KEY, JSON.stringify(users));
    }
    
    // Get inventory for current user
    function getInventory() {
        const storageKey = INVENTORY_PREFIX + getCurrentUser();
        const data = localStorage.getItem(storageKey);
        return data ? JSON.parse(data) : [];
    }
    
    function saveInventory(inventory) {
        const storageKey = INVENTORY_PREFIX + getCurrentUser();
        localStorage.setItem(storageKey, JSON.stringify(inventory));
    }
    
    // Get upgrade count for current user
    function getUpgradeCount() {
        const storageKey = UPGRADE_COUNT_PREFIX + getCurrentUser();
        const data = localStorage.getItem(storageKey);
        return data ? parseInt(data) : 0;
    }
    
    function saveUpgradeCount(count) {
        const storageKey = UPGRADE_COUNT_PREFIX + getCurrentUser();
        localStorage.setItem(storageKey, count.toString());
    }
    
    // Get total spent for current user
    function getTotalSpent() {
        const storageKey = TOTAL_SPENT_PREFIX + getCurrentUser();
        const data = localStorage.getItem(storageKey);
        return data ? parseInt(data) : 0;
    }
    
    function saveTotalSpent(amount) {
        const storageKey = TOTAL_SPENT_PREFIX + getCurrentUser();
        localStorage.setItem(storageKey, amount.toString());
    }
    
    // Initialize new user inventory
    function initializeNewUserInventory(inventory) {
        inventory.push(
            { id: 1, skinId: 'ak-47-redline', name: 'AK-47 | Redline', price: 125, upgraded: false, category: 'AK-47' },
            { id: 2, skinId: 'm4a4-howl', name: 'M4A4 | Howl', price: 89, upgraded: false, category: 'M4A4' },
            { id: 3, skinId: 'p250-asimov', name: 'P250 | Asimov', price: 45, upgraded: true, category: 'P250' }
        );
        saveInventory(inventory);
    }
    
    // ==========================================
    // USER INTERFACE
    // ==========================================
    function createUserInterface() {
        var users = getUsers();
        var currentUser = getCurrentUser();
        var html = '';
        
        // Login/Logout links + Register
        if (!isLoggedIn()) {
            html = `
                <div class="flex items-center gap-2">
                    <input type="text" id="reg-username" class="px-2 py-1 bg-gray-800 rounded text-white text-sm col-12 col-md-10 mb-2 col-lg-8" placeholder="Username">
                    <button id="btn-register" class="px-3 py-1 bg-rust-orange text-black text-sm rounded hover:bg-orange-600 transition-colors col-12 col-md-12 mt-2">Register</button>
                    <button id="btn-login" class="px-3 py-1 bg-white/10 rounded text-white text-sm hover:bg-white/20 transition-colors col-12 col-md-12 mt-2">Login</button>
                </div>
            `;
        } else {
            html = `
                <div class="flex items-center gap-3">
                    <span class="text-white/60 text-sm">Welcome, <strong id="user-name">${getUsername()}</strong></span>
                    <button class="px-2 py-1 bg-white/10 rounded text-white text-sm hover:bg-white/20 transition-colors" onclick="logoutUser()">Logout</button>
                </div>
            `;
        }
        
        // Insert after header brand
        var brand = document.querySelector('.rust-orange');
        if (brand) {
            brand.parentNode.insertAdjacentHTML('afterend', html);
        }
        
        // Add event listeners
        document.getElementById('btn-register').addEventListener('click', function() {
            var username = document.getElementById('reg-username').value.trim();
            if (username) {
                var result = registerUser(username);
                alert(result.message);
                if (result.success) {
                    document.getElementById('reg-username').value = '';
                    // Refresh UI
                    createUserInterface();
                }
            }
        });
        
        document.getElementById('btn-login').addEventListener('click', function() {
            var username = document.getElementById('reg-username').value.trim();
            if (username) {
                var result = loginUser(username);
                alert(result.message);
                if (result.success) {
                    document.getElementById('reg-username').value = '';
                    // Refresh UI
                    createUserInterface();
                    updateUIForUser();
                }
            }
        });
    }
    
    // ==========================================
    // APPLICATION START
    // ==========================================
    
    // Initialize users from localStorage
    var users = getUsers();
    
    // Set up current user - use existing or create default
    var currentUser = getCurrentUser();
    if (!users[currentUser]) {
        // New user - create entry
        users[currentUser] = {
            id: Date.now(),
            created: new Date().toISOString(),
            inventory: [],
            upgradeCount: 0,
            totalSpent: 0
        };
        saveUsers(users);
    }
    
    // Set up inventory
    var inventory = getInventory();
    if (inventory.length === 0) {
        initializeNewUserInventory(inventory);
    }
    
    var upgradeCount = getUpgradeCount();
    var totalSpent = getTotalSpent();
    
    // Create user interface
    createUserInterface();
    
    // Update UI for current user
    updateUIForUser();
    
    // ==========================================
    // REST OF THE SYSTEM (upgrades, achievements, etc.)
    // ... (rest of the existing script code)
    // ==========================================
    
    // For demo purposes, let's just show the user interface is set up
    console.log('Rustgrade Demo initialized with user system');
    console.log('Current user:', getCurrentUser());
    console.log('Users count:', Object.keys(users).length);
});