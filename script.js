const themePresets = {
    light: {
        name: '浅色主题',
        colors: {
            '--primary-color': '#3b82f6',
            '--secondary-color': '#10b981',
            '--bg-color': '#ffffff',
            '--text-color': '#1f2937',
            '--card-bg': '#f9fafb',
            '--border-color': '#e5e7eb',
            '--hover-bg': '#f3f4f6',
            '--shadow': '0 2px 8px rgba(0, 0, 0, 0.1)'
        }
    },
    dark: {
        name: '深色主题',
        colors: {
            '--primary-color': '#60a5fa',
            '--secondary-color': '#34d399',
            '--bg-color': '#111827',
            '--text-color': '#f9fafb',
            '--card-bg': '#1f2937',
            '--border-color': '#374151',
            '--hover-bg': '#374151',
            '--shadow': '0 2px 8px rgba(0, 0, 0, 0.3)'
        }
    },
    contrast: {
        name: '高对比主题',
        colors: {
            '--primary-color': '#ffd700',
            '--secondary-color': '#00ff00',
            '--bg-color': '#000000',
            '--text-color': '#ffff00',
            '--card-bg': '#1a1a1a',
            '--border-color': '#ffd700',
            '--hover-bg': '#333333',
            '--shadow': '0 2px 8px rgba(255, 215, 0, 0.3)'
        }
    }
};

const themeNames = {
    light: '浅色主题',
    dark: '深色主题',
    contrast: '高对比主题',
    custom: '自定义主题'
};

class ThemeManager {
    constructor() {
        this.currentTheme = null;
        this.currentThemeData = null;
        this.customTheme = null;
        this.storageKey = 'themeTrans_theme';
        this.favoritesKey = 'themeTrans_favorites';
        this.scheduleKey = 'themeTrans_schedule';
        this.randomKey = 'themeTrans_random';
        this.recentKey = 'themeTrans_recent';
        
        this.favorites = [];
        this.recent = [];
        this.schedule = null;
        this.randomSettings = null;
        
        this.scheduleTimer = null;
        this.randomTimer = null;
        
        this.maxFavorites = 20;
        this.maxRecent = 10;
        
        this.init();
    }

    init() {
        this.loadAllFromStorage();
        this.renderFavorites();
        this.renderRecent();
        this.updateFavCount();
        this.setupEventListeners();
        this.applyInitialTheme();
        this.initSchedule();
        this.initRandom();
    }

    loadAllFromStorage() {
        this.loadThemeFromStorage();
        this.loadFavoritesFromStorage();
        this.loadScheduleFromStorage();
        this.loadRandomFromStorage();
        this.loadRecentFromStorage();
    }

    loadThemeFromStorage() {
        try {
            const saved = localStorage.getItem(this.storageKey);
            if (saved) {
                const data = JSON.parse(saved);
                this.currentTheme = data.theme;
                this.currentThemeData = data.themeData;
                this.customTheme = data.custom;
            }
        } catch (e) {
            console.error('Failed to load theme from localStorage:', e);
        }
    }

    saveThemeToStorage() {
        try {
            const data = {
                theme: this.currentTheme,
                themeData: this.currentThemeData,
                custom: this.customTheme
            };
            localStorage.setItem(this.storageKey, JSON.stringify(data));
        } catch (e) {
            console.error('Failed to save theme to localStorage:', e);
        }
    }

    loadFavoritesFromStorage() {
        try {
            const saved = localStorage.getItem(this.favoritesKey);
            if (saved) {
                this.favorites = JSON.parse(saved);
            }
        } catch (e) {
            console.error('Failed to load favorites from localStorage:', e);
            this.favorites = [];
        }
    }

    saveFavoritesToStorage() {
        try {
            localStorage.setItem(this.favoritesKey, JSON.stringify(this.favorites));
        } catch (e) {
            console.error('Failed to save favorites to localStorage:', e);
        }
    }

    loadScheduleFromStorage() {
        try {
            const saved = localStorage.getItem(this.scheduleKey);
            if (saved) {
                this.schedule = JSON.parse(saved);
            }
        } catch (e) {
            console.error('Failed to load schedule from localStorage:', e);
            this.schedule = null;
        }
    }

    saveScheduleToStorage() {
        try {
            localStorage.setItem(this.scheduleKey, JSON.stringify(this.schedule));
        } catch (e) {
            console.error('Failed to save schedule to localStorage:', e);
        }
    }

    loadRandomFromStorage() {
        try {
            const saved = localStorage.getItem(this.randomKey);
            if (saved) {
                this.randomSettings = JSON.parse(saved);
            }
        } catch (e) {
            console.error('Failed to load random settings from localStorage:', e);
            this.randomSettings = null;
        }
    }

    saveRandomToStorage() {
        try {
            localStorage.setItem(this.randomKey, JSON.stringify(this.randomSettings));
        } catch (e) {
            console.error('Failed to save random settings to localStorage:', e);
        }
    }

    loadRecentFromStorage() {
        try {
            const saved = localStorage.getItem(this.recentKey);
            if (saved) {
                this.recent = JSON.parse(saved);
            }
        } catch (e) {
            console.error('Failed to load recent from localStorage:', e);
            this.recent = [];
        }
    }

    saveRecentToStorage() {
        try {
            localStorage.setItem(this.recentKey, JSON.stringify(this.recent));
        } catch (e) {
            console.error('Failed to save recent to localStorage:', e);
        }
    }

    getSystemTheme() {
        if (window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches) {
            return 'dark';
        }
        return 'light';
    }

    applyInitialTheme() {
        if (this.currentThemeData && this.currentThemeData.colors) {
            this.applyThemeData(this.currentThemeData);
            this.updateColorInputs(this.currentThemeData.colors);
            this.markActiveTheme(this.currentTheme);
        } else if (this.customTheme) {
            this.applyCustomTheme(this.customTheme);
            this.updateColorInputs(this.customTheme);
            this.markActiveTheme('custom');
        } else if (this.currentTheme && themePresets[this.currentTheme]) {
            this.applyPresetTheme(this.currentTheme);
            this.markActiveTheme(this.currentTheme);
        } else {
            const systemTheme = this.getSystemTheme();
            this.applyPresetTheme(systemTheme);
            this.currentTheme = systemTheme;
            this.markActiveTheme(systemTheme);
            this.saveThemeToStorage();
        }
        this.updateThemeIcon();
        this.updateFavoriteButtons();
    }

    applyPresetTheme(themeName, addToRecent = true) {
        const preset = themePresets[themeName];
        if (!preset) return false;

        this.applyThemeColors(preset.colors);
        
        this.currentTheme = themeName;
        this.currentThemeData = {
            type: 'preset',
            name: preset.name,
            colors: { ...preset.colors }
        };
        this.customTheme = null;
        
        this.updateColorInputs(preset.colors);
        
        if (addToRecent) {
            this.addToRecent(this.currentThemeData);
        }
        
        this.saveThemeToStorage();
        return true;
    }

    applyCustomTheme(theme, name = '自定义主题', addToRecent = true) {
        if (!theme) return false;

        this.applyThemeColors(theme);
        
        this.currentTheme = 'custom';
        this.currentThemeData = {
            type: 'custom',
            name: name,
            colors: { ...theme }
        };
        this.customTheme = theme;
        
        if (addToRecent) {
            this.addToRecent(this.currentThemeData);
        }
        
        return true;
    }

    applyThemeData(themeData, addToRecent = true) {
        if (!themeData || !themeData.colors) return false;
        
        this.applyThemeColors(themeData.colors);
        
        this.currentTheme = themeData.type === 'preset' ? themeData.name : 'custom';
        this.currentThemeData = { ...themeData };
        
        if (themeData.type === 'custom') {
            this.customTheme = { ...themeData.colors };
        } else {
            this.customTheme = null;
        }
        
        this.updateColorInputs(themeData.colors);
        
        if (addToRecent) {
            this.addToRecent(themeData);
        }
        
        this.saveThemeToStorage();
        return true;
    }

    applyThemeColors(colors) {
        for (const [key, value] of Object.entries(colors)) {
            document.documentElement.style.setProperty(key, value);
        }
    }

    updateColorInputs(theme) {
        const primaryInput = document.getElementById('primaryColor');
        const secondaryInput = document.getElementById('secondaryColor');
        const bgInput = document.getElementById('bgColor');
        const textInput = document.getElementById('textColor');

        if (primaryInput && theme['--primary-color']) primaryInput.value = theme['--primary-color'];
        if (secondaryInput && theme['--secondary-color']) secondaryInput.value = theme['--secondary-color'];
        if (bgInput && theme['--bg-color']) bgInput.value = theme['--bg-color'];
        if (textInput && theme['--text-color']) textInput.value = theme['--text-color'];
    }

    getCurrentColorValues() {
        return {
            '--primary-color': document.getElementById('primaryColor')?.value,
            '--secondary-color': document.getElementById('secondaryColor')?.value,
            '--bg-color': document.getElementById('bgColor')?.value,
            '--text-color': document.getElementById('textColor')?.value
        };
    }

    markActiveTheme(themeName) {
        const options = document.querySelectorAll('.theme-option');
        options.forEach(option => {
            if (option.dataset.theme === themeName) {
                option.classList.add('active');
            } else {
                option.classList.remove('active');
            }
        });
    }

    updateThemeIcon() {
        const icon = document.querySelector('.theme-btn .icon');
        if (!icon) return;

        if (this.currentTheme === 'dark' || (this.currentThemeData && this.currentThemeData.name === '深色主题')) {
            icon.textContent = '☀️';
        } else if (this.currentTheme === 'contrast' || (this.currentThemeData && this.currentThemeData.name === '高对比主题')) {
            icon.textContent = '🔲';
        } else if (this.currentTheme === 'custom' || (this.currentThemeData && this.currentThemeData.type === 'custom')) {
            icon.textContent = '🎨';
        } else {
            icon.textContent = '🌙';
        }
    }

    togglePanel() {
        const panel = document.getElementById('themePanel');
        panel?.classList.toggle('active');
    }

    closePanel() {
        const panel = document.getElementById('themePanel');
        panel?.classList.remove('active');
    }

    toggleCustomPanel() {
        const customPanel = document.getElementById('customPanel');
        customPanel?.classList.toggle('active');
    }

    handleColorChange() {
        const colors = this.getCurrentColorValues();
        if (!colors['--primary-color']) return;

        const theme = {
            '--primary-color': colors['--primary-color'],
            '--secondary-color': colors['--secondary-color'],
            '--bg-color': colors['--bg-color'],
            '--text-color': colors['--text-color'],
            '--card-bg': colors['--bg-color'] === '#ffffff' ? '#f9fafb' : this.getCardBg(colors['--bg-color']),
            '--border-color': this.getBorderColor(colors['--text-color']),
            '--hover-bg': this.getHoverBg(colors['--bg-color']),
            '--shadow': this.getShadow(colors['--bg-color'])
        };

        this.applyCustomTheme(theme, '自定义主题', false);
        this.markActiveTheme('custom');
        this.updateThemeIcon();
    }

    getCardBg(bgColor) {
        const hex = bgColor.replace('#', '');
        if (hex.length === 3) {
            return '#' + hex.split('').map(c => c + c).join('');
        }
        
        const r = parseInt(hex.substring(0, 2), 16);
        const g = parseInt(hex.substring(2, 4), 16);
        const b = parseInt(hex.substring(4, 6), 16);
        
        const isDark = (r * 299 + g * 587 + b * 114) / 1000 < 128;
        
        if (isDark) {
            return this.adjustBrightness(bgColor, 20);
        } else {
            return this.adjustBrightness(bgColor, -5);
        }
    }

    getBorderColor(textColor) {
        return this.adjustBrightness(textColor, -50);
    }

    getHoverBg(bgColor) {
        return this.adjustBrightness(bgColor, -10);
    }

    getShadow(bgColor) {
        const hex = bgColor.replace('#', '');
        if (hex.length === 3) {
            return '#' + hex.split('').map(c => c + c).join('');
        }
        
        const r = parseInt(hex.substring(0, 2), 16);
        const g = parseInt(hex.substring(2, 4), 16);
        const b = parseInt(hex.substring(4, 6), 16);
        
        const isDark = (r * 299 + g * 587 + b * 114) / 1000 < 128;
        
        if (isDark) {
            return '0 2px 8px rgba(0, 0, 0, 0.3)';
        } else {
            return '0 2px 8px rgba(0, 0, 0, 0.1)';
        }
    }

    adjustBrightness(hex, percent) {
        const num = parseInt(hex.replace('#', ''), 16);
        const amt = Math.round(2.55 * percent);
        const R = (num >> 16) + amt;
        const G = (num >> 8 & 0x00FF) + amt;
        const B = (num & 0x0000FF) + amt;
        
        return '#' + (
            0x1000000 +
            (R < 255 ? (R < 1 ? 0 : R) : 255) * 0x10000 +
            (G < 255 ? (G < 1 ? 0 : G) : 255) * 0x100 +
            (B < 255 ? (B < 1 ? 0 : B) : 255)
        ).toString(16).slice(1);
    }

    addToRecent(themeData) {
        if (!themeData) return;
        
        const existingIndex = this.recent.findIndex(
            item => JSON.stringify(item) === JSON.stringify(themeData)
        );
        if (existingIndex !== -1) {
            this.recent.splice(existingIndex, 1);
        }
        
        this.recent.unshift({ ...themeData, timestamp: Date.now() });
        
        if (this.recent.length > this.maxRecent) {
            this.recent = this.recent.slice(0, this.maxRecent);
        }
        
        this.saveRecentToStorage();
        this.renderRecent();
    }

    renderRecent() {
        const container = document.getElementById('recentContainer');
        if (!container) return;
        
        if (this.recent.length === 0) {
            container.innerHTML = '<div class="empty-recent">暂无历史记录</div>';
            return;
        }
        
        container.innerHTML = this.recent.map((item, index) => {
            const colors = item.colors;
            const timestamp = new Date(item.timestamp).toLocaleTimeString('zh-CN', { hour: '2-digit', minute: '2-digit' });
            return `
                <div class="recent-item" data-recent-index="${index}">
                    <div class="color-preview">
                        <span style="background-color: ${colors['--bg-color']}"></span>
                        <span style="background-color: ${colors['--primary-color']}"></span>
                        <span style="background-color: ${colors['--text-color']}"></span>
                    </div>
                    <span class="theme-name">${item.name} <small>${timestamp}</small></span>
                </div>
            `;
        }).join('');
        
        container.querySelectorAll('.recent-item').forEach(item => {
            item.addEventListener('click', (e) => {
                e.stopPropagation();
                const index = parseInt(item.dataset.recentIndex);
                if (index >= 0 && index < this.recent.length) {
                    this.applyThemeData(this.recent[index], false);
                    this.updateThemeIcon();
                    this.markActiveTheme(this.currentTheme);
                }
            });
        });
    }

    toggleFavorite(themeName) {
        const preset = themePresets[themeName];
        if (!preset) return false;
        
        const themeData = {
            type: 'preset',
            name: preset.name,
            colors: { ...preset.colors }
        };
        
        const existingIndex = this.favorites.findIndex(
            item => item.type === 'preset' && item.name === preset.name
        );
        
        if (existingIndex !== -1) {
            this.favorites.splice(existingIndex, 1);
        } else {
            if (this.favorites.length >= this.maxFavorites) {
                alert(`收藏夹已满，最多收藏 ${this.maxFavorites} 个主题`);
                return false;
            }
            this.favorites.push({ ...themeData, id: Date.now() });
        }
        
        this.saveFavoritesToStorage();
        this.renderFavorites();
        this.updateFavCount();
        this.updateFavoriteButtons();
        return true;
    }

    addCurrentToFavorites() {
        if (!this.currentThemeData) return false;
        
        const existingIndex = this.favorites.findIndex(
            item => JSON.stringify(item.colors) === JSON.stringify(this.currentThemeData.colors)
        );
        
        if (existingIndex !== -1) {
            this.favorites.splice(existingIndex, 1);
            this.saveFavoritesToStorage();
            this.renderFavorites();
            this.updateFavCount();
            this.updateFavoriteButtons();
            alert('已从收藏夹移除');
            return true;
        }
        
        if (this.favorites.length >= this.maxFavorites) {
            alert(`收藏夹已满，最多收藏 ${this.maxFavorites} 个主题`);
            return false;
        }
        
        this.favorites.push({ 
            ...this.currentThemeData, 
            id: Date.now(),
            name: this.currentThemeData.type === 'custom' ? '我的主题' : this.currentThemeData.name
        });
        
        this.saveFavoritesToStorage();
        this.renderFavorites();
        this.updateFavCount();
        this.updateFavoriteButtons();
        alert('已添加到收藏夹');
        return true;
    }

    removeFavorite(id) {
        const index = this.favorites.findIndex(item => item.id === id);
        if (index !== -1) {
            this.favorites.splice(index, 1);
            this.saveFavoritesToStorage();
            this.renderFavorites();
            this.updateFavCount();
            this.updateFavoriteButtons();
        }
    }

    updateFavCount() {
        const countEl = document.getElementById('favCount');
        if (countEl) {
            countEl.textContent = `(${this.favorites.length}/${this.maxFavorites})`;
        }
    }

    updateFavoriteButtons() {
        document.querySelectorAll('.fav-btn').forEach(btn => {
            const themeName = btn.dataset.theme;
            if (themeName && themePresets[themeName]) {
                const preset = themePresets[themeName];
                const isFavorited = this.favorites.some(
                    item => item.type === 'preset' && item.name === preset.name
                );
                if (isFavorited) {
                    btn.classList.add('favorited');
                    btn.title = '取消收藏';
                } else {
                    btn.classList.remove('favorited');
                    btn.title = '收藏主题';
                }
            }
        });
    }

    renderFavorites() {
        const container = document.getElementById('favoritesContainer');
        if (!container) return;
        
        if (this.favorites.length === 0) {
            container.innerHTML = '<div class="empty-favorites">暂无收藏的主题</div>';
            return;
        }
        
        container.innerHTML = this.favorites.map(item => {
            const colors = item.colors;
            return `
                <div class="favorite-item" data-fav-id="${item.id}">
                    <div class="color-preview">
                        <span style="background-color: ${colors['--bg-color']}"></span>
                        <span style="background-color: ${colors['--primary-color']}"></span>
                        <span style="background-color: ${colors['--text-color']}"></span>
                    </div>
                    <span class="theme-name">${item.name}</span>
                    <button class="remove-btn" title="移除收藏">🗑️</button>
                </div>
            `;
        }).join('');
        
        container.querySelectorAll('.favorite-item').forEach(item => {
            item.addEventListener('click', (e) => {
                if (!e.target.classList.contains('remove-btn')) {
                    e.stopPropagation();
                    const id = parseInt(item.dataset.favId);
                    const fav = this.favorites.find(f => f.id === id);
                    if (fav) {
                        this.applyThemeData(fav);
                        this.updateThemeIcon();
                        this.markActiveTheme(this.currentTheme);
                    }
                }
            });
        });
        
        container.querySelectorAll('.remove-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                e.stopPropagation();
                const item = btn.closest('.favorite-item');
                const id = parseInt(item.dataset.favId);
                this.removeFavorite(id);
            });
        });
    }

    randomTheme() {
        let pool = [];
        
        const radios = document.querySelectorAll('input[name="randomSource"]');
        let source = 'presets';
        radios.forEach(radio => {
            if (radio.checked) {
                source = radio.value;
            }
        });
        
        if (source === 'favorites' && this.favorites.length > 0) {
            pool = [...this.favorites];
        } else {
            Object.entries(themePresets).forEach(([key, preset]) => {
                pool.push({
                    type: 'preset',
                    name: preset.name,
                    colors: { ...preset.colors },
                    presetKey: key
                });
            });
            if (this.favorites.length > 0) {
                pool = [...pool, ...this.favorites];
            }
        }
        
        if (pool.length === 0) {
            alert('没有可随机的主题');
            return;
        }
        
        const currentColors = this.currentThemeData ? JSON.stringify(this.currentThemeData.colors) : '';
        let available = pool.filter(item => JSON.stringify(item.colors) !== currentColors);
        
        if (available.length === 0 && pool.length > 1) {
            available = pool;
        }
        
        if (available.length === 0) {
            return;
        }
        
        const randomIndex = Math.floor(Math.random() * available.length);
        const selected = available[randomIndex];
        
        if (selected.presetKey && themePresets[selected.presetKey]) {
            this.applyPresetTheme(selected.presetKey);
        } else {
            this.applyThemeData(selected);
        }
        
        this.updateThemeIcon();
        this.markActiveTheme(this.currentTheme);
    }

    initRandom() {
        const autoRandom = document.getElementById('autoRandom');
        const intervalSelect = document.getElementById('randomInterval');
        
        if (this.randomSettings) {
            if (autoRandom) autoRandom.checked = this.randomSettings.enabled || false;
            if (intervalSelect) intervalSelect.value = this.randomSettings.interval || 5;
            if (intervalSelect) intervalSelect.disabled = !this.randomSettings.enabled;
        }
        
        if (this.randomSettings && this.randomSettings.enabled) {
            this.startRandomTimer();
        }
    }

    startRandomTimer() {
        this.stopRandomTimer();
        
        if (!this.randomSettings || !this.randomSettings.enabled) return;
        
        const minutes = this.randomSettings.interval || 5;
        this.randomTimer = setInterval(() => {
            this.randomTheme();
        }, minutes * 60 * 1000);
    }

    stopRandomTimer() {
        if (this.randomTimer) {
            clearInterval(this.randomTimer);
            this.randomTimer = null;
        }
    }

    initSchedule() {
        const radios = document.querySelectorAll('input[name="scheduleMode"]');
        const dayStart = document.getElementById('dayStart');
        const nightStart = document.getElementById('nightStart');
        const latitude = document.getElementById('latitude');
        const longitude = document.getElementById('longitude');
        
        if (this.schedule) {
            radios.forEach(radio => {
                if (radio.value === this.schedule.mode) {
                    radio.checked = true;
                }
            });
            
            if (dayStart && this.schedule.dayStart) dayStart.value = this.schedule.dayStart;
            if (nightStart && this.schedule.nightStart) nightStart.value = this.schedule.nightStart;
            if (latitude && this.schedule.latitude) latitude.value = this.schedule.latitude;
            if (longitude && this.schedule.longitude) longitude.value = this.schedule.longitude;
        }
        
        this.updateScheduleUI();
        this.checkSchedule();
    }

    updateScheduleUI() {
        const radios = document.querySelectorAll('input[name="scheduleMode"]');
        let mode = 'none';
        radios.forEach(radio => {
            if (radio.checked) {
                mode = radio.value;
            }
        });
        
        const customSchedule = document.getElementById('customSchedule');
        const sunriseSchedule = document.getElementById('sunriseSchedule');
        
        if (customSchedule) {
            customSchedule.classList.toggle('active', mode === 'custom');
        }
        if (sunriseSchedule) {
            sunriseSchedule.classList.toggle('active', mode === 'sunrise');
        }
        
        if (mode === 'sunrise') {
            this.updateSunInfo();
        }
    }

    saveSchedule() {
        const radios = document.querySelectorAll('input[name="scheduleMode"]');
        let mode = 'none';
        radios.forEach(radio => {
            if (radio.checked) {
                mode = radio.value;
            }
        });
        
        const dayStart = document.getElementById('dayStart')?.value || '08:00';
        const nightStart = document.getElementById('nightStart')?.value || '18:00';
        const latitude = parseFloat(document.getElementById('latitude')?.value) || 39.9042;
        const longitude = parseFloat(document.getElementById('longitude')?.value) || 116.4074;
        
        if (mode === 'none') {
            this.schedule = null;
            localStorage.removeItem(this.scheduleKey);
            this.stopScheduleTimer();
            alert('定时任务已关闭');
        } else {
            this.schedule = {
                mode,
                dayStart,
                nightStart,
                latitude,
                longitude
            };
            this.saveScheduleToStorage();
            this.checkSchedule();
            alert('定时设置已保存');
        }
    }

    checkSchedule() {
        this.stopScheduleTimer();
        
        if (!this.schedule || this.schedule.mode === 'none') {
            return;
        }
        
        this.performScheduleCheck();
        
        this.scheduleTimer = setInterval(() => {
            this.performScheduleCheck();
        }, 60000);
    }

    performScheduleCheck() {
        if (!this.schedule) return;
        
        const now = new Date();
        const currentMinutes = now.getHours() * 60 + now.getMinutes();
        
        let shouldBeDark = false;
        
        if (this.schedule.mode === 'custom') {
            const [dayHour, dayMin] = this.schedule.dayStart.split(':').map(Number);
            const [nightHour, nightMin] = this.schedule.nightStart.split(':').map(Number);
            
            const dayMinutes = dayHour * 60 + dayMin;
            const nightMinutes = nightHour * 60 + nightMin;
            
            if (dayMinutes < nightMinutes) {
                shouldBeDark = currentMinutes < dayMinutes || currentMinutes >= nightMinutes;
            } else {
                shouldBeDark = currentMinutes >= nightMinutes && currentMinutes < dayMinutes;
            }
        } else if (this.schedule.mode === 'sunrise') {
            const { sunrise, sunset } = this.calculateSunTimes(this.schedule.latitude, this.schedule.longitude);
            if (sunrise && sunset) {
                shouldBeDark = currentMinutes < sunrise || currentMinutes >= sunset;
            }
        }
        
        const shouldTheme = shouldBeDark ? 'dark' : 'light';
        const currentIsDark = this.currentTheme === 'dark' || 
            (this.currentThemeData && this.currentThemeData.name === '深色主题');
        const currentTheme = currentIsDark ? 'dark' : 'light';
        
        if (shouldTheme !== currentTheme && themePresets[shouldTheme]) {
            this.applyPresetTheme(shouldTheme);
            this.updateThemeIcon();
            this.markActiveTheme(shouldTheme);
        }
    }

    stopScheduleTimer() {
        if (this.scheduleTimer) {
            clearInterval(this.scheduleTimer);
            this.scheduleTimer = null;
        }
    }

    calculateSunTimes(lat, lng) {
        const now = new Date();
        const dayOfYear = Math.floor((now - new Date(now.getFullYear(), 0, 0)) / (1000 * 60 * 60 * 24));
        
        const declination = 23.45 * Math.sin((360 / 365) * (dayOfYear - 81) * Math.PI / 180);
        
        const latRad = lat * Math.PI / 180;
        const decRad = declination * Math.PI / 180;
        
        let hourAngle = Math.acos(-Math.tan(latRad) * Math.tan(decRad)) * 180 / Math.PI;
        if (isNaN(hourAngle)) {
            hourAngle = lat > 0 ? (dayOfYear > 81 && dayOfYear < 264 ? 180 : 0) : (dayOfYear > 81 && dayOfYear < 264 ? 0 : 180);
        }
        
        const solarNoon = 12 - lng / 15;
        const sunrise = (solarNoon - hourAngle / 15) * 60;
        const sunset = (solarNoon + hourAngle / 15) * 60;
        
        return {
            sunrise: Math.round(sunrise),
            sunset: Math.round(sunset)
        };
    }

    formatTime(minutes) {
        const hours = Math.floor(minutes / 60);
        const mins = Math.round(minutes % 60);
        return `${hours.toString().padStart(2, '0')}:${mins.toString().padStart(2, '0')}`;
    }

    updateSunInfo() {
        const sunInfo = document.getElementById('sunInfo');
        if (!sunInfo) return;
        
        if (!this.schedule || this.schedule.mode !== 'sunrise') {
            sunInfo.innerHTML = '<span>日出: --:--</span><span>日落: --:--</span>';
            return;
        }
        
        const { sunrise, sunset } = this.calculateSunTimes(this.schedule.latitude, this.schedule.longitude);
        sunInfo.innerHTML = `<span>🌅 日出: ${this.formatTime(sunrise)}</span><span>🌇 日落: ${this.formatTime(sunset)}</span>`;
    }

    getCurrentLocation() {
        if (!navigator.geolocation) {
            alert('您的浏览器不支持地理定位');
            return;
        }
        
        const btn = document.getElementById('getLocationBtn');
        if (btn) btn.textContent = '⏳ 获取中...';
        
        navigator.geolocation.getCurrentPosition(
            (position) => {
                const lat = position.coords.latitude;
                const lng = position.coords.longitude;
                
                const latInput = document.getElementById('latitude');
                const lngInput = document.getElementById('longitude');
                
                if (latInput) latInput.value = lat.toFixed(4);
                if (lngInput) lngInput.value = lng.toFixed(4);
                
                if (btn) btn.textContent = '📍 获取当前位置';
                
                if (this.schedule) {
                    this.schedule.latitude = lat;
                    this.schedule.longitude = lng;
                }
                
                this.updateSunInfo();
            },
            (error) => {
                if (btn) btn.textContent = '📍 获取当前位置';
                alert('无法获取位置：' + error.message);
            },
            { timeout: 10000 }
        );
    }

    switchTab(tabName) {
        document.querySelectorAll('.tab-btn').forEach(btn => {
            btn.classList.toggle('active', btn.dataset.tab === tabName);
        });
        
        document.querySelectorAll('.tab-content').forEach(content => {
            content.classList.toggle('active', content.dataset.tab === tabName);
        });
    }

    setupEventListeners() {
        const themeBtn = document.getElementById('themeBtn');
        const customBtn = document.getElementById('customBtn');
        const saveBtn = document.getElementById('saveBtn');
        const favCurrentBtn = document.getElementById('favCurrentBtn');
        const themeOptions = document.querySelectorAll('.theme-option');
        const colorInputs = ['primaryColor', 'secondaryColor', 'bgColor', 'textColor'].map(id => document.getElementById(id));
        const favBtns = document.querySelectorAll('.fav-btn');
        
        const saveScheduleBtn = document.getElementById('saveScheduleBtn');
        const getLocationBtn = document.getElementById('getLocationBtn');
        const scheduleRadios = document.querySelectorAll('input[name="scheduleMode"]');
        const latitudeInput = document.getElementById('latitude');
        const longitudeInput = document.getElementById('longitude');
        
        const randomBtn = document.getElementById('randomBtn');
        const autoRandom = document.getElementById('autoRandom');
        const intervalSelect = document.getElementById('randomInterval');
        const randomRadios = document.querySelectorAll('input[name="randomSource"]');
        
        const tabBtns = document.querySelectorAll('.tab-btn');

        themeBtn?.addEventListener('click', (e) => {
            e.stopPropagation();
            this.togglePanel();
        });

        customBtn?.addEventListener('click', (e) => {
            e.stopPropagation();
            this.toggleCustomPanel();
        });

        saveBtn?.addEventListener('click', () => {
            this.saveThemeToStorage();
            alert('主题已保存！下次访问时将自动应用。');
        });
        
        favCurrentBtn?.addEventListener('click', (e) => {
            e.stopPropagation();
            this.addCurrentToFavorites();
        });

        themeOptions.forEach(option => {
            option.addEventListener('click', (e) => {
                if (!e.target.classList.contains('fav-btn')) {
                    const themeName = option.dataset.theme;
                    if (themeName && themePresets[themeName]) {
                        this.applyPresetTheme(themeName);
                        this.markActiveTheme(themeName);
                        this.updateThemeIcon();
                    }
                }
            });
        });
        
        favBtns.forEach(btn => {
            btn.addEventListener('click', (e) => {
                e.stopPropagation();
                const themeName = btn.dataset.theme;
                if (themeName) {
                    this.toggleFavorite(themeName);
                }
            });
        });

        colorInputs.forEach(input => {
            input?.addEventListener('input', () => {
                this.handleColorChange();
            });
        });

        document.addEventListener('click', (e) => {
            const panel = document.getElementById('themePanel');
            const btn = document.getElementById('themeBtn');
            if (panel && !panel.contains(e.target) && btn && !btn.contains(e.target)) {
                this.closePanel();
            }
        });

        if (window.matchMedia) {
            window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', (e) => {
                if (!localStorage.getItem(this.storageKey) && (!this.schedule || this.schedule.mode === 'none')) {
                    const newTheme = e.matches ? 'dark' : 'light';
                    this.applyPresetTheme(newTheme);
                    this.currentTheme = newTheme;
                    this.markActiveTheme(newTheme);
                    this.updateThemeIcon();
                }
            });
        }
        
        tabBtns.forEach(btn => {
            btn.addEventListener('click', () => {
                this.switchTab(btn.dataset.tab);
            });
        });
        
        saveScheduleBtn?.addEventListener('click', () => {
            this.saveSchedule();
        });
        
        getLocationBtn?.addEventListener('click', () => {
            this.getCurrentLocation();
        });
        
        scheduleRadios.forEach(radio => {
            radio.addEventListener('change', () => {
                this.updateScheduleUI();
            });
        });
        
        latitudeInput?.addEventListener('input', () => {
            if (this.schedule) {
                this.schedule.latitude = parseFloat(latitudeInput.value) || 0;
                this.updateSunInfo();
            }
        });
        
        longitudeInput?.addEventListener('input', () => {
            if (this.schedule) {
                this.schedule.longitude = parseFloat(longitudeInput.value) || 0;
                this.updateSunInfo();
            }
        });
        
        randomBtn?.addEventListener('click', () => {
            this.randomTheme();
        });
        
        autoRandom?.addEventListener('change', () => {
            if (!this.randomSettings) {
                this.randomSettings = { enabled: false, interval: 5 };
            }
            this.randomSettings.enabled = autoRandom.checked;
            this.saveRandomToStorage();
            
            if (intervalSelect) {
                intervalSelect.disabled = !autoRandom.checked;
            }
            
            if (autoRandom.checked) {
                this.startRandomTimer();
            } else {
                this.stopRandomTimer();
            }
        });
        
        intervalSelect?.addEventListener('change', () => {
            if (!this.randomSettings) {
                this.randomSettings = { enabled: false, interval: 5 };
            }
            this.randomSettings.interval = parseInt(intervalSelect.value) || 5;
            this.saveRandomToStorage();
            
            if (this.randomSettings.enabled) {
                this.startRandomTimer();
            }
        });
        
        randomRadios.forEach(radio => {
            radio.addEventListener('change', () => {
                if (!this.randomSettings) {
                    this.randomSettings = { enabled: false, interval: 5 };
                }
                this.randomSettings.source = radio.value;
                this.saveRandomToStorage();
            });
        });
    }
}

document.addEventListener('DOMContentLoaded', () => {
    const themeManager = new ThemeManager();
});