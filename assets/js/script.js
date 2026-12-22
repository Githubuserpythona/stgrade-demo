// Demo Rustgrade Upgrade System - Client-Side with Admin Panel & Multiplayer
// No database required - all data stored in client's localStorage

document.addEventListener('DOMContentLoaded', function() {
    // ==========================================
    // CONFIGURATION
    // ==========================================
    const CONFIG = {
        adminPassword: 'rustgrade2024',
        maxConcurrentUsers: 5,
        upgradeChanceMultiplier: 1.0,
        enableMultiplayer: true,
        defaultSkinsPerUser: 3
    };
    
    // ==========================================
    // USER MANAGEMENT (client-side only, no DB)
    // ==========================================
    const USER_KEY = 'rustgrade_current_user';
    const USERS_KEY = 'rustgrade_users';
    const SESSIONS_KEY = 'rustgrade_sessions';
    const INVENTORY_PREFIX = 'rustgrade_inventory_';
    const UPGRADE_COUNT_PREFIX = 'rustgrade_upgrades_';
    const TOTAL_SPENT_PREFIX = 'rustgrade_spent_';
    const USERNAME_DISPLAY_KEY = 'rustgrade_username';
    const CURRENT_SESSION_KEY = 'rustgrade_current_session';
    
    // Users database (stored in localStorage)
    function getUsers() {
        const data = localStorage.getItem(USERS_KEY);
        return data ? JSON.parse(data) : {};
    }
    
    function saveUsers(users) {
        localStorage.setItem(USERS_KEY, JSON.stringify(users));
    }
    
    // Sessions for multiplayer (shared skin pools)
    function getSessions() {
        const data = localStorage.getItem(SESSIONS_KEY);
        return data ? JSON.parse(data) : {};
    }
    
    function saveSessions(sessions) {
        localStorage.setItem(SESSIONS_KEY, JSON.stringify(sessions));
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
    
    // Join a multiplayer session
    function joinSession(sessionId) {
        localStorage.setItem(CURRENT_SESSION_KEY, sessionId);
        // Load session-specific data
        const sessions = getSessions();
        if (sessions[sessionId]) {
            // User shares the skin pool with others in the session
            console.log('Joined session:', sessionId);
        }
    }
    
    // Create a new multiplayer session
    function createSession() {
        const sessions = getSessions();
        const sessionId = 'session_' + Date.now();
        sessions[sessionId] = {
            created: new Date().toISOString(),
            maxUsers: CONFIG.maxConcurrentUsers,
            currentUsers: 0,
            sharedSkins: true
        };
        saveSessions(sessions);
        setCurrentSession(sessionId);
        return sessionId;
    }
    
    // Set current session
    function setCurrentSession(sessionId) {
        localStorage.setItem(CURRENT_SESSION_KEY, sessionId);
    }
    
    // Get current session
    function getCurrentSessionId() {
        return localStorage.getItem(CURRENT_SESSION_KEY);
    }
    
    // ==========================================
    // REGISTER & LOGIN
    // ==========================================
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
            totalSpent: 0,
            sessionId: getCurrentSessionId() || 'default'
        };
        saveUsers(users);
        setCurrentUser(username);
        setUsername(username);
        return { success: true, message: 'Registration successful' };
    }
    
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
            totalSpent: 0,
            sessionId: getCurrentSessionId() || 'default'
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
    
    // ==========================================
    // ADMIN PANEL
    // ==========================================
    function showAdminPanel() {
        if (prompt('Enter admin password:') !== CONFIG.adminPassword) {
            alert('Access denied');
            return;
        }
        
        const adminWindow = window.open('', '_blank', 'width=600,height=400');
        adminWindow.document.write(`
            <html><head><title>Rustgrade Admin Panel</title>
            <style>
                body { font-family: system-ui; background: #0a0a0a; color: #fff; padding: 20px; }
                .skin-entry { background: #1a1a1a; padding: 10px; margin: 10px 0; border-radius: 8; border: 1px solid #333; }
                .skin-entry img { width: 50px; height: 35px; object-fit: cover; margin-right: 10px; }
                .skin-entry .name { font-weight: bold; margin-bottom: 5px; display: block; }
                .skin-entry .price { color: #rust-orange; font-weight: bold; }
                .btn { padding: 5px 10px; border: none; border-radius: 4; cursor: pointer; font-size: 12px; }
                .btn-update { background: #rust-orange; color: black; }
                .btn-delete { background: #ff4444; color: white; }
                .btn-add { background: #44aa44; color: white; }
                .close { float: right; font-size: 24px; color: #888; cursor: pointer; }
            </style></head><body>
            <h2>Rustgrade Admin Panel</h2>
            <button class="close" onclick="window.close()">&times;</button>
            <h3>Manage Skins Database</h3>
            <div id="skin-list"></div>
            <h3>Add New Skin</h3>
            <form id="add-skin-form">
                <input type="text" id="new-skin-id" placeholder="Skin ID" required>
                <input type="text" id="new-skin-name" placeholder="Skin Name" required>
                <input type="number" id="new-skin-price" placeholder="Price" required>
                <input type="number" id="new-upgrade-chance" placeholder="Upgrade Chance (%)" step="0.01" required>
                <input type="text" id="new-skin-category" placeholder="Category" required>
                <button type="submit" class="btn btn-add">Add Skin</button>
            </form>
            <h3>Configuration</h3>
            <div>
                <label>Max Concurrent Users: <input type="number" id="max-users" value="${CONFIG.maxConcurrentUsers}"></label>
                <label>Upgrade Chance Multiplier: <input type="number" id="chance-multiplier" value="${CONFIG.upgradeChanceMultiplier}" step="0.1"></label>
                <button onclick="saveConfig()" class="btn">Save Config</button>
            </div>
            <script>
                // Load current skins
                const skinsData = ${JSON.stringify(skinsData, null, 2)};
                const skinList = document.getElementById('skin-list');
                skinList.innerHTML = '';
                Object.entries(skinsData).forEach(([id, skin]) => {
                    const div = document.createElement('div');
                    div.className = 'skin-entry';
                    div.innerHTML = \`<img src="\${skin.image}" alt="\${skin.name}"><div><div class="name">\${skin.name}</div><div class="price">\${skin.price}€</div><div>Chance: \${(skin.upgradeChance * 100).toFixed(1)}%</div></div><button class="btn btn-delete" onclick="deleteSkin('\${id}')">Delete</button></div>`;
                    skinList.appendChild(div);
                });
                
                document.getElementById('add-skin-form').addEventListener('submit', function(e) {
                    e.preventDefault();
                    const newSkinId = document.getElementById('new-skin-id').value;
                    const newSkinName = document.getElementById('new-skin-name').value;
                    const newSkinPrice = parseFloat(document.getElementById('new-skin-price').value);
                    const newUpgradeChance = parseFloat(document.getElementById('new-upgrade-chance').value) / 100;
                    const newSkinCategory = document.getElementById('new-skin-category').value;
                    
                    skinsData[newSkinId] = {
                        name: newSkinName,
                        rarity: 'Mil-Spec',
                        price: newSkinPrice,
                        originalPrice: Math.round(newSkinPrice * 1.12),
                        upgradeChance: newUpgradeChance,
                        image: 'https://via.placeholder.com/200x150/2a2a2a/ffffff?text=' + newSkinName.replace(/[^a-zA-Z0-9]/g, '+'),
                        category: newSkinCategory
                    };
                    
                    // Refresh the panel
                    adminWindow.document.body.innerHTML = '';
                    adminWindow.document.body.innerHTML = this.parentElement.parentElement.parentElement.innerHTML;
                });
                
                function deleteSkin(id) {
                    delete skinsData[id];
                    alert('Skin ' + id + ' deleted');
                    adminWindow.location.reload();
                }
                
                function saveConfig() {
                    CONFIG.maxConcurrentUsers = parseInt(document.getElementById('max-users').value) || 5;
                    CONFIG.upgradeChanceMultiplier = parseFloat(document.getElementById('chance-multiplier').value) || 1.0;
                    alert('Configuration saved!');
                    adminWindow.close();
                }
            </script>
        </body></html>
        `);
    }
    
    // ==========================================
    // ENHANCED UPGRADE SYSTEM
    // ==========================================
    function performUpgrade(skin) {
        // Apply config multiplier
        const effectiveChance = skin.upgradeChance * CONFIG.upgradeChanceMultiplier;
        const success = Math.random() < effectiveChance;
        
        upgradeCount++;
        totalSpent += skin.price;

        // Update inventory if successful
        if (success) {
            const skinEl = inventory.find(item => item.skinId === skin.id || item.name === skin.name);
            if (skinEl) {
                const upgraded = getRandomUpgradedSkin(skin);
                skinEl.name = upgraded.name;
                skinEl.price = upgraded.price;
                skinEl.upgraded = true;
            }
        }

        // Save state
        saveUpgradeCount(upgradeCount);
        saveTotalSpent(totalSpent);
        saveInventory(inventory);

        // Update achievements
        updateAchievements();

        if (success) {
            showUpgradeResult(true, skin);
        } else {
            showUpgradeResult(false, skin);
        }
    }
    
    // ==========================================
    // MULTI-PLAYER SKIN POOL
    // ==========================================
    function getSharedSkinPool() {
        const sessionId = getCurrentSessionId();
        if (!sessionId) return [];
        
        const sessions = getSessions();
        if (sessions[sessionId] && sessions[sessionId].sharedSkins) {
            // Return all inventory from session participants
            // For demo, return a mix of all users' skins
            const allSkins = [];
            for (const userId in users) {
                const userInventory = getInventoryByUser(userId);
                allSkins.push(...userInventory);
            }
            return allSkins;
        }
        return inventory;
    }
    
    // ==========================================
    // USER INTERFACE UPDATES
    // ==========================================
    // Add admin button for logged-in users
    if (isLoggedIn()) {
        const header = document.querySelector('header');
        if (header) {
            const adminBtn = document.createElement('button');
            adminBtn.className = 'px-3 py-1 bg-white/10 rounded-lg text-white text-sm hover:bg-white/20 transition-colors';
            adminBtn.innerHTML = 'Admin';
            adminBtn.onclick = showAdminPanel;
            // Insert after user name
            const userName = document.getElementById('user-name');
            if (userName) {
                userName.parentNode.insertBefore(adminBtn, userName.nextSibling);
            } else {
                // Add to header right side
                const rightSide = header.querySelector('.flex.items-center.gap-3');
                if (rightSide) {
                    rightSide.appendChild(adminBtn);
                }
            }
        }
    }
    
    // ==========================================
    // INITIALIZE & START
    // ==========================================
    
    // Create user interface
    createUserInterface();
    
    // Update UI for current user
    updateUIForUser();
    
    // ==========================================
    // RETURN PUBLIC METHODS
    // ==========================================
    window.adminPanel = { showAdminPanel };
    window CONFIG;
});