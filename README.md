# 个人网站主题切换器

一个功能完善的个人博客主题切换系统，支持多主题、自定义主题、平滑动画和持久化存储。

## 功能特性

### 基础功能
- 🌙 **预设主题**：浅色、深色、高对比三种预设主题
- 🎨 **自定义主题**：通过颜色选择器自定义主色、辅色、背景色、文字颜色
- ✨ **平滑动画**：主题切换时所有颜色属性使用CSS过渡（transition）实现平滑变化
- 💾 **持久化存储**：用户选择的主题保存到localStorage，下次访问自动应用
- 🖥️ **系统主题跟随**：自动检测系统 `prefers-color-scheme` 设置
- 📱 **响应式设计**：完美适配各种设备尺寸

### 新增功能
- ⏰ **定时主题切换**：自定义时间段自动切换浅色/深色主题
- 🌅 **日出日落跟随**：基于地理位置或手动输入经纬度，智能计算当地日出日落时间，自动切换昼夜主题
- ⭐ **主题收藏夹**：收藏喜欢的主题（预设和自定义），最多保存20个
- 🎲 **随机换肤**：一键随机切换主题，支持从预设或收藏夹中随机
- ⏱️ **自动换肤**：设置随机间隔自动切换主题（1分钟/5分钟/10分钟/30分钟/1小时）
- 📜 **最近使用**：记录最近使用的主题，方便快速切换（最多10个）

## 项目结构

```
themeTrans/
├── index.html     # 主页面
├── styles.css     # 样式文件（包含CSS变量定义）
├── script.js      # 主题切换逻辑
└── README.md      # 项目说明文档
```

## 核心代码解析

### 1. CSS变量定义 (styles.css:1-10)

所有颜色使用CSS变量定义，便于动态修改：

```css
:root {
    --primary-color: #3b82f6;
    --secondary-color: #10b981;
    --bg-color: #ffffff;
    --text-color: #1f2937;
    --card-bg: #f9fafb;
    --border-color: #e5e7eb;
    --hover-bg: #f3f4f6;
    --shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
}
```

### 2. 过渡动画效果 (styles.css)

所有需要切换的元素都添加了 `transition` 属性，实现平滑动画：

```css
body {
    transition: background-color 0.3s ease, color 0.3s ease;
}

.feature-card {
    transition: all 0.3s ease;
}

.read-more {
    transition: color 0.3s ease;
}
```

### 3. 主题预设定义 (script.js:1-41)

预设了三种主题的完整配色方案：

```javascript
const themePresets = {
    light: { name: '浅色主题', colors: { /* ... */ } },
    dark: { name: '深色主题', colors: { /* ... */ } },
    contrast: { name: '高对比主题', colors: { /* ... */ } }
};
```

### 4. 动态切换主题 (script.js:231-297)

通过 `document.documentElement.style.setProperty` 修改CSS变量：

```javascript
applyThemeColors(colors) {
    for (const [key, value] of Object.entries(colors)) {
        document.documentElement.style.setProperty(key, value);
    }
}
```

### 5. localStorage持久化 (script.js:94-199)

所有配置自动保存到本地存储：

```javascript
// 主题配置
this.storageKey = 'themeTrans_theme';
// 收藏夹
this.favoritesKey = 'themeTrans_favorites';
// 定时设置
this.scheduleKey = 'themeTrans_schedule';
// 随机设置
this.randomKey = 'themeTrans_random';
// 最近使用
this.recentKey = 'themeTrans_recent';
```

### 6. 定时主题切换 (script.js:747-879)

支持自定义时间段和日出日落两种模式：

```javascript
// 自定义时间段模式
if (this.schedule.mode === 'custom') {
    const dayMinutes = dayHour * 60 + dayMin;
    const nightMinutes = nightHour * 60 + nightMin;
    shouldBeDark = currentMinutes < dayMinutes || currentMinutes >= nightMinutes;
}

// 日出日落模式
if (this.schedule.mode === 'sunrise') {
    const { sunrise, sunset } = this.calculateSunTimes(lat, lng);
    shouldBeDark = currentMinutes < sunrise || currentMinutes >= sunset;
}
```

### 7. 日出日落计算 (script.js:882-904)

基于经纬度和日期计算当地日出日落时间：

```javascript
calculateSunTimes(lat, lng) {
    const declination = 23.45 * Math.sin((360 / 365) * (dayOfYear - 81) * Math.PI / 180);
    const hourAngle = Math.acos(-Math.tan(latRad) * Math.tan(decRad)) * 180 / Math.PI;
    const solarNoon = 12 - lng / 15;
    const sunrise = (solarNoon - hourAngle / 15) * 60;
    const sunset = (solarNoon + hourAngle / 15) * 60;
    return { sunrise, sunset };
}
```

### 8. 主题收藏夹 (script.js:505-656)

支持收藏预设主题和自定义主题，最多20个：

```javascript
toggleFavorite(themeName) {
    const existingIndex = this.favorites.findIndex(/* 检查是否已收藏 */);
    if (existingIndex !== -1) {
        this.favorites.splice(existingIndex, 1);  // 取消收藏
    } else {
        if (this.favorites.length >= this.maxFavorites) {
            alert(`收藏夹已满，最多收藏 ${this.maxFavorites} 个主题`);
            return false;
        }
        this.favorites.push({ ...themeData, id: Date.now() });  // 添加收藏
    }
}
```

### 9. 随机换肤 (script.js:658-745)

支持手动随机和定时自动随机：

```javascript
randomTheme() {
    // 从预设或收藏夹中获取候选主题
    let pool = source === 'favorites' ? this.favorites : presetThemes;
    // 排除当前主题
    let available = pool.filter(item => 
        JSON.stringify(item.colors) !== currentColors
    );
    // 随机选择一个
    const randomIndex = Math.floor(Math.random() * available.length);
    this.applyThemeData(available[randomIndex]);
}

// 定时自动换肤
startRandomTimer() {
    const minutes = this.randomSettings.interval || 5;
    this.randomTimer = setInterval(() => {
        this.randomTheme();
    }, minutes * 60 * 1000);
}
```

### 10. 最近使用记录 (script.js:448-503)

记录最近使用的主题，方便快速切换：

```javascript
addToRecent(themeData) {
    // 移除重复项
    const existingIndex = this.recent.findIndex(/* 检查是否已存在 */);
    if (existingIndex !== -1) {
        this.recent.splice(existingIndex, 1);
    }
    // 插入到最前面
    this.recent.unshift({ ...themeData, timestamp: Date.now() });
    // 限制数量
    if (this.recent.length > this.maxRecent) {
        this.recent = this.recent.slice(0, this.maxRecent);
    }
}
```

## 使用方法

### 启动项目

由于项目是纯静态HTML/CSS/JavaScript，无需安装任何依赖，直接在浏览器中打开即可。

**方式一：直接打开**
- 双击 `index.html` 文件，在浏览器中打开

**方式二：使用本地服务器（推荐）**

如果需要通过HTTP服务器访问，可以使用以下方式：

```bash
# 使用 Python 3
python -m http.server 8000

# 或使用 Node.js (需要先安装 http-server)
npx http-server -p 8000

# 或使用 PHP
php -S localhost:8000
```

### 访问地址

- **直接打开方式**：文件路径地址
- **本地服务器方式**：`http://localhost:8000`

## 交互说明

### 主题选项卡
1. **打开主题面板**：点击页面右上角的主题切换按钮（🌙/☀️/🔲/🎨）
2. **选择预设主题**：点击"浅色主题"、"深色主题"或"高对比主题"
3. **收藏主题**：点击主题右侧的 ⭐ 按钮收藏/取消收藏
4. **自定义主题**：
   - 点击"自定义主题"按钮
   - 使用颜色选择器设置主色调、辅助色、背景色、文字颜色
   - 修改颜色时页面会实时预览效果
   - 点击"保存"按钮保存到本地存储
   - 点击"⭐ 收藏"按钮收藏当前自定义主题

### 定时选项卡
1. **关闭自动切换**：选择"关闭自动切换"选项
2. **自定义时间段**：
   - 选择"自定义时间段"选项
   - 设置日间主题开始时间（默认08:00）
   - 设置夜间主题开始时间（默认18:00）
   - 点击"保存设置"按钮
3. **跟随日出日落**：
   - 选择"跟随日出日落"选项
   - 点击"📍 获取当前位置"按钮（需要浏览器定位权限）
   - 或手动输入纬度和经度（如北京：39.9042, 116.4074）
   - 系统会自动计算并显示当地日出日落时间
   - 点击"保存设置"按钮

### 收藏选项卡
1. **主题收藏夹**：
   - 查看已收藏的主题列表
   - 点击主题快速应用
   - 点击 🗑️ 按钮移除收藏
2. **随机换肤**：
   - 点击"🎲 随机换肤"按钮立即随机切换
   - 选择随机来源：从预设主题 或 从收藏夹
3. **自动换肤**：
   - 勾选"自动换肤"复选框
   - 选择自动换肤间隔（1分钟/5分钟/10分钟/30分钟/1小时）
4. **最近使用**：
   - 查看最近使用的主题记录
   - 点击快速应用

## 技术栈

- **HTML5**：语义化标签结构
- **CSS3**：CSS变量、Flexbox、Grid布局、Transition动画
- **JavaScript ES6+**：Class语法、模块化逻辑、事件监听
- **Web Storage API**：localStorage 持久化存储
- **MediaQueryList API**：检测系统颜色主题偏好
- **Geolocation API**：获取用户地理位置（可选）

## 浏览器兼容性

- Chrome 49+
- Firefox 31+
- Safari 9.1+
- Edge 15+

（CSS变量和localStorage均为现代浏览器广泛支持的特性）

## 扩展建议

- 添加更多预设主题（如海洋蓝、森林绿等）
- 支持字体大小调整
- 添加主题导出/导入功能
- 实现主题分享链接
- 添加主题预览功能（缩略图）
- 支持主题导入导出（JSON格式）
- 添加主题搜索和标签分类