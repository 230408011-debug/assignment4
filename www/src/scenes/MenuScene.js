class MenuScene extends Phaser.Scene {
    constructor() {
        super('MenuScene');
    }

    
    
    create() {
        this.width = this.cameras.main.width;
        this.height = this.cameras.main.height;

        if (window.audioManager) {
            window.audioManager.scene = this;
            window.audioManager.playBGM('bgm', 1500);
        }

        this.input.on('gameobjectdown', () => {
            if (window.audioManager) window.audioManager.playSFX('button_click');
        });

        this.createBackground();
        this.createProfileCard();
        this.createMenuButtons();
        this.createCareerPanel();
        this.createBottomBar();

        this.cameras.main.fadeIn(1000, 0, 0, 0);
    }

    createBackground() {
        // Base Cyber Gradient Background
        const baseG = this.add.graphics();
        baseG.fillGradientStyle(0x0f051d, 0x0f051d, 0x1e0b36, 0x070f26, 1);
        baseG.fillRect(0, 0, this.width, this.height);

        let bgKey = 'bg_stadium';

        if (this.textures.exists(bgKey)) {
            const bgImage = this.add.image(this.width / 2, this.height / 2, bgKey);
            const scaleX = this.width / bgImage.width;
            const scaleY = this.height / bgImage.height;
            const scale = Math.max(scaleX, scaleY);
            bgImage.setScale(scale);
            bgImage.setAlpha(0.85); // Allow cyber gradient to shine through
        }
        
        const vignette = this.add.graphics();
        vignette.fillStyle(0x0a0515, 0.25);
        vignette.fillRect(0, 0, this.width, this.height);

        if (this.textures.exists('particle')) {
            this.add.particles(0, 0, 'particle', {
                x: { min: 0, max: this.width },
                y: { min: 0, max: this.height },
                lifespan: 4000,
                speedY: { min: -10, max: -30 },
                speedX: { min: -10, max: 10 },
                scale: { start: 1, end: 0 },
                alpha: { start: 0.5, end: 0 },
                blendMode: 'ADD',
                frequency: 300,
                maxParticles: 20,
                tint: [ 0xdb2777, 0x9333ea, 0xffffff ]
            });
        }
    }

    createProfileCard() {
        const startX = 50;
        const profile = window.gameState.player;
        const profileContainer = this.add.container(startX, 40);
        
        const cardBg = this.add.graphics();
        cardBg.fillStyle(0x07111f, 0.65); // Dark navy glass
        cardBg.fillRoundedRect(0, 0, 360, 76, 12);
        cardBg.lineStyle(1.5, 0x06b6d4, 0.8); // Glowing cyan border
        cardBg.strokeRoundedRect(0, 0, 360, 76, 12);

        const avatarGlow = this.add.circle(46, 38, 28, 0x06b6d4, 0.3);
        const avatarCircle = this.add.circle(46, 38, 25, 0x0f172a).setStrokeStyle(1.5, 0x06b6d4);
        const expressionMap = { 'neutral': '😐', 'angry': '😠', 'sad': '😢', 'crying': '😭' };
        const avatarFace = this.add.text(46, 38, expressionMap[profile.expression] || '😐', { fontSize: '23px' }).setOrigin(0.5);

        const displayUsername = (window.gameState.userProfile && window.gameState.userProfile.username) ? window.gameState.userProfile.username : profile.name;
        const nameText = this.add.text(88, 16, displayUsername, { font: '700 20px sans-serif', fill: '#ffffff' });
        const editIcon = this.add.text(88 + nameText.width + 8, 18, "✏️", { fontSize: '15px' });
        const levelText = this.add.text(88, 44, `Level ${profile.level}`, { font: '600 13px sans-serif', fill: '#94a3b8' });
        const ezText = this.add.text(158, 44, `🪙 ${window.gameState.career.ez} EZ`, { font: '700 13px sans-serif', fill: '#fbbf24' });

        profileContainer.add([cardBg, avatarGlow, avatarCircle, avatarFace, nameText, editIcon, levelText, ezText]);

        const cardHit = this.add.rectangle(0, 0, 240, 76, 0x0, 0).setOrigin(0).setInteractive({ useHandCursor: true });
        if (window.UIUtils) window.UIUtils.addClickFeedback(this, cardHit);
        profileContainer.add(cardHit);
        cardHit.on('pointerdown', () => this.openNameEditModal());
    }

    createMenuButtons() {
        const startX = 50;
        const career = window.gameState && window.gameState.career;
        const hasCareer = career && (career.started || career.careerStarted) && !!career.currentClubId;
        this.hasCareer = hasCareer;
        const careerLabel = hasCareer ? (window.Localization.translate('CONTINUE_CAREER') || "KARİYERE DEVAM ET") : (window.Localization.translate('NEW_CAREER') || "YENİ KARİYER");
        const careerSub = hasCareer ? "Kaldığın yerden devam et" : "Yolculuğunu başlat";
        
        const buttons = [
            { label: careerLabel, sub: window.Localization.translate('CAREER_SUB') || "Yolculuğunu başlat", icon: "🏆", color: 0x9333ea, action: () => this.startCareer() },
            { label: window.Localization.translate('CUSTOMIZE') || "ÖZELLEŞTİR", sub: window.Localization.translate('CUSTOMIZE_SUB') || "Tarzını belirle", icon: "👕", color: 0x06b6d4, action: () => { this.cameras.main.fadeOut(300); this.time.delayedCall(300, () => this.scene.start('CustomizationScene')); } },
            { label: window.Localization.translate('BALLS') || "TOPLAR", sub: window.Localization.translate('BALLS_SUB') || "Koleksiyonunu geliştir", icon: "⚽", color: 0xec4899, action: () => { this.cameras.main.fadeOut(300); this.time.delayedCall(300, () => this.scene.start('BallShopScene')); } },
            { label: window.Localization.translate('SETTINGS') || "AYARLAR", sub: window.Localization.translate('SETTINGS_SUB') || "Oyunu yapılandır", icon: "⚙️", color: 0x8b5cf6, action: () => this.openGameSettings() }
        ];

        buttons.forEach((btn, i) => {
            const y = 132 + (i * 84);
            const btnContainer = this.add.container(startX, y);

            const btnBg = this.add.graphics();
            btnBg.fillStyle(0x07111f, 0.75); // Deep navy glass
            btnBg.fillRoundedRect(0, 0, 360, 74, 12);
            btnBg.lineStyle(1.5, 0x1e293b, 0.8);
            btnBg.strokeRoundedRect(0, 0, 360, 74, 12);

            const glowOutline = this.add.graphics();
            glowOutline.lineStyle(2, btn.color, 1);
            glowOutline.strokeRoundedRect(0, 0, 360, 74, 12);
            glowOutline.setAlpha(0);

            const accentStripe = this.add.graphics();
            accentStripe.fillStyle(btn.color, 1);
            accentStripe.fillRoundedRect(0, 10, 4, 54, 2);

            const iconBg = this.add.circle(42, 37, 22, 0x0f172a, 0.8).setStrokeStyle(1, btn.color, 0.4);
            const iconText = this.add.text(42, 37, btn.icon, { fontSize: '21px' }).setOrigin(0.5);

            const title = this.add.text(82, 16, btn.label, { font: '800 20px sans-serif', fill: '#ffffff' });
            const subText = this.add.text(82, 42, btn.sub, { font: '600 12px sans-serif', fill: '#64748b' });
            const arrow = this.add.text(330, 37, "▶", { font: '16px sans-serif', fill: '#475569' }).setOrigin(0.5);

            btnContainer.add([btnBg, glowOutline, accentStripe, iconBg, iconText, title, subText, arrow]);

            const hitArea = this.add.rectangle(0, 0, 360, 74, 0x000000, 0).setOrigin(0).setInteractive({ useHandCursor: true });
            if (window.UIUtils) window.UIUtils.addClickFeedback(this, hitArea);
            btnContainer.add(hitArea);

            hitArea.on('pointerover', () => {
                this.tweens.add({ targets: glowOutline, alpha: 1, duration: 150 });
                this.tweens.add({ targets: btnContainer, scaleX: 1.02, scaleY: 1.02, duration: 150 });
                arrow.setFill('#ffffff');
                arrow.setX(336);
                title.setShadow(0, 0, '#ffffff', 5, true, true);
            });

            hitArea.on('pointerout', () => {
                this.tweens.add({ targets: glowOutline, alpha: 0, duration: 150 });
                this.tweens.add({ targets: btnContainer, scaleX: 1, scaleY: 1, duration: 150 });
                arrow.setFill('#475569');
                arrow.setX(330);
                title.setShadow(0, 0, '#000000', 0, false, false);
            });

            hitArea.on('pointerdown', () => {
                this.tweens.add({
                    targets: btnContainer,
                    scale: 0.96,
                    duration: 50,
                    yoyo: true,
                    onComplete: btn.action
                });
            });
        });
    }

    createCareerPanel() {
        const career = window.gameState.career;
        const turkish = window.gameState.settings.language === 'tr';
        const next = career.fixtures?.find(match => !match.completed);
        const opponent = next && window.TeamDatabase.getClub(next.home === career.currentClubId ? next.away : next.home);
        const x = this.width - 56;
        const y = 145;
        this.add.rectangle(x, y, 382, 258, 0x0e172a, 0.94)
            .setOrigin(1, 0).setStrokeStyle(1, 0x456482);
        const left = x - 354;
        this.add.text(left, y + 24, turkish ? 'KARİYER' : 'CAREER', {
            font: '800 15px sans-serif', color: '#7dd3fc'
        });
        const heading = opponent?.name || (career.started
            ? (turkish ? 'Sezon tamamlandı' : 'Season complete')
            : (turkish ? 'İlk kulübünü seç' : 'Choose your first club'));
        this.add.text(left, y + 53, heading, {
            font: '800 28px sans-serif', color: '#f1f5f9', wordWrap: { width: 322 }
        });
        const message = next ? (turkish ? `Sıradaki maç · Hafta ${next.week}` : `Next match · Week ${next.week}`)
            : (turkish ? '90 saniyelik 3’e 3 maçlar' : '90-second 3v3 matches');
        this.add.text(left, y + 124, message, { font: '600 16px sans-serif', color: '#cbd5e1' });
        const run = window.EconomyConfig.getObjectiveRunProgress(career);
        const runLabel = turkish ? `Görev serisi  ${run} / 3` : `Objective run  ${run} / 3`;
        this.add.text(left, y + 168, runLabel, { font: '700 16px sans-serif', color: '#e2e8f0' });
        for (let i = 0; i < 3; i++) {
            this.add.rectangle(left + i * 109, y + 207, 98, 7, i < run ? 0x7dd3fc : 0x334155)
                .setOrigin(0, 0.5);
        }
        this.add.text(left, y + 224, turkish ? '3 görev tamamla · +60 EZ +90 XP' : 'Complete 3 objectives · +60 EZ +90 XP', {
            font: '600 13px sans-serif', color: '#a5b4fc'
        });
    }

    createBottomBar() {
        const barHeight = 92;
        const y = this.height - barHeight;

        // ── Main black/transparent background bar ──
        const barBg = this.add.graphics();
        barBg.fillStyle(0x020208, 0.95);
        barBg.fillRect(0, y, this.width, barHeight);
        
        // Top edge glow border
        barBg.lineStyle(1.5, 0x1e1b4b, 0.6);
        barBg.lineBetween(0, y, this.width, y);

        const items = [
            { icon: '🏆', text: 'BAŞARIMLAR', color: 0xfbbf24, action: () => this._openAchievementsModal() }
        ];

        const panelW = 190;
        const gap = 8;
        const slant = 15;
        const totalW = (items.length * panelW) + ((items.length - 1) * gap);
        const startX = (this.width - totalW) / 2;

        // ── Draw Left Wing ──
        const leftWing = this.add.graphics();
        const lwEndX = startX - 12;
        leftWing.fillStyle(0x0a0a14, 0.85);
        leftWing.beginPath();
        leftWing.moveTo(0, y + 8);
        leftWing.lineTo(lwEndX + slant, y + 8);
        leftWing.lineTo(lwEndX, y + barHeight - 8);
        leftWing.lineTo(0, y + barHeight - 8);
        leftWing.closePath();
        leftWing.fillPath();
        leftWing.lineStyle(1.5, 0x1e1b4b, 0.7);
        leftWing.strokePath();

        // Left Wing Details (watermark logo and text)
        const lwEmblem = this.add.text(24, y + barHeight / 2, '⚡', { font: '700 17px sans-serif', fill: '#00ffff' }).setOrigin(0.5).setAlpha(0.25);
        const lwText = this.add.text(48, y + barHeight / 2, 'FURIO FC', { font: '700 11px sans-serif', fill: '#cbd5e1', letterSpacing: 1.5 }).setOrigin(0, 0.5).setAlpha(0.3);

        // ── Draw Right Wing ──
        const rightWing = this.add.graphics();
        const rwStartX = startX + totalW + 12;
        rightWing.fillStyle(0x0a0a14, 0.85);
        rightWing.beginPath();
        rightWing.moveTo(rwStartX + slant, y + 8);
        rightWing.lineTo(this.width, y + 8);
        rightWing.lineTo(this.width, y + barHeight - 8);
        rightWing.lineTo(rwStartX, y + barHeight - 8);
        rightWing.closePath();
        rightWing.fillPath();
        rightWing.lineStyle(1.5, 0x1e1b4b, 0.7);
        rightWing.strokePath();

        // Right Wing Details
        const rwText1 = this.add.text(this.width - 120, y + barHeight / 2 - 8, 'FURIO FC', { font: '900 8.5px sans-serif', fill: '#cbd5e1', letterSpacing: 1 }).setOrigin(0.5).setAlpha(0.2);
        const rwText2 = this.add.text(this.width - 50, y + barHeight / 2 + 8, 'FURIO FC', { font: '900 8.5px sans-serif', fill: '#cbd5e1', letterSpacing: 1 }).setOrigin(0.5).setAlpha(0.15);

        // ── Draw main buttons/panels ──
        items.forEach((item, i) => {
            const px = startX + i * (panelW + gap);
            const py = y + 8;
            const ph = barHeight - 16;

            const container = this.add.container(px, py);

            const cardBg = this.add.graphics();
            const borderG = this.add.graphics();
            const activeLine = this.add.graphics();

            // Set colors
            const themeColor = item.color;
            const darkFillColor = Phaser.Display.Color.Interpolate.ColorWithColor(
                Phaser.Display.Color.IntegerToColor(themeColor),
                Phaser.Display.Color.IntegerToColor(0x000000),
                100, 92
            ).color;

            // Draw Parallelogram fill
            const drawPanelBody = (g, fillAlpha) => {
                g.clear();
                g.fillStyle(darkFillColor, fillAlpha);
                g.beginPath();
                g.moveTo(slant, 0);
                g.lineTo(panelW + slant, 0);
                g.lineTo(panelW, ph);
                g.lineTo(0, ph);
                g.closePath();
                g.fillPath();
            };

            // Draw Parallelogram border
            const drawPanelBorder = (g, strokeAlpha, width = 1.5) => {
                g.clear();
                g.lineStyle(width, themeColor, strokeAlpha);
                g.beginPath();
                g.moveTo(slant, 0);
                g.lineTo(panelW + slant, 0);
                g.lineTo(panelW, ph);
                g.lineTo(0, ph);
                g.closePath();
                g.strokePath();
            };

            drawPanelBody(cardBg, 0.7);
            drawPanelBorder(borderG, 0.35);

            // Icon Group (circle in the upper center of parallelogram)
            const iconCx = panelW / 2 + slant / 2;
            const iconCy = ph / 2 - 10;

            const iconRing = this.add.graphics();
            iconRing.lineStyle(2, themeColor, 0.6);
            iconRing.strokeCircle(iconCx, iconCy, 20);

            const iconCircleBg = this.add.graphics();
            iconCircleBg.fillStyle(0x020208, 0.95);
            iconCircleBg.fillCircle(iconCx, iconCy, 19);

            const iconText = this.add.text(iconCx, iconCy, item.icon, { fontSize: '21px' }).setOrigin(0.5);

            // Label
            const label = this.add.text(panelW / 2 + slant / 2, ph - 16, item.text, {
                font: '900 9.5px sans-serif', fill: '#94a3b8', letterSpacing: 0.5
            }).setOrigin(0.5);

            container.add([cardBg, borderG, iconRing, iconCircleBg, iconText, label, activeLine]);

            // Notification Badge (number "1" in a matching theme circle)
            if (item.badge) {
                const badgeX = iconCx + 14;
                const badgeY = iconCy - 14;
                const badgeBgCircle = this.add.circle(badgeX, badgeY, 7.5, themeColor);
                const badgeText = this.add.text(badgeX, badgeY, '1', { font: '900 8.5px sans-serif', fill: '#ffffff' }).setOrigin(0.5);
                
                // Add soft pulse tween to the badge
                this.tweens.add({
                    targets: badgeBgCircle,
                    scaleX: 1.15,
                    scaleY: 1.15,
                    duration: 1000,
                    yoyo: true,
                    repeat: -1,
                    ease: 'Sine.easeInOut'
                });
                container.add([badgeBgCircle, badgeText]);
            }

            // Hit area (slanted)
            const hitArea = this.add.rectangle(panelW / 2 + slant / 2, ph / 2, panelW, ph, 0, 0).setInteractive({ useHandCursor: true });
            if (window.UIUtils) window.UIUtils.addClickFeedback(this, hitArea);
            container.add(hitArea);

            // Interactive Actions
            hitArea.on('pointerover', () => {
                label.setFill('#ffffff');
                label.setShadow(0, 0, this._colorToHex(themeColor), 8, true, true);
                
                drawPanelBody(cardBg, 0.85);
                drawPanelBorder(borderG, 1.0, 2);

                // Draw active bottom bar indicator
                activeLine.clear();
                activeLine.lineStyle(3, themeColor, 1.0);
                activeLine.beginPath();
                activeLine.moveTo(4, ph - 2);
                activeLine.lineTo(panelW - 4, ph - 2);
                activeLine.strokePath();

                // Rotate/scale icon circle slightly
                this.tweens.add({
                    targets: iconText,
                    scaleX: 1.15,
                    scaleY: 1.15,
                    duration: 100
                });
            });

            hitArea.on('pointerout', () => {
                label.setFill('#94a3b8');
                label.setShadow(0, 0, '#000', 0, false, false);
                
                drawPanelBody(cardBg, 0.7);
                drawPanelBorder(borderG, 0.35, 1.5);
                
                activeLine.clear();

                this.tweens.add({
                    targets: iconText,
                    scaleX: 1.0,
                    scaleY: 1.0,
                    duration: 100
                });
            });

            hitArea.on('pointerdown', () => {
                if (window.audioManager) window.audioManager.playSFX('button_click');
                this.tweens.add({
                    targets: container,
                    scaleX: 0.95,
                    scaleY: 0.95,
                    duration: 60,
                    yoyo: true,
                    onComplete: () => item.action()
                });
            });
        });
    }

    _colorToHex(num) {
        return '#' + num.toString(16).padStart(6, '0');
    }

    _openAchievementsModal() {
        const modal = this.add.container(0, 0).setDepth(200);
        this.activeModal = modal;
        const overlay = this.add.rectangle(this.width / 2, this.height / 2, this.width, this.height, 0x02040a, 0.92).setInteractive();
        modal.add(overlay);

        const bW = 860, bH = 660;
        const cx = this.width / 2, cy = this.height / 2;

        const bg = this.add.graphics();
        bg.fillStyle(0x060b18, 1);
        bg.fillRoundedRect(cx - bW / 2, cy - bH / 2, bW, bH, 16);
        bg.lineStyle(2, 0xfbbf24, 0.4); // Subtle gold border
        bg.strokeRoundedRect(cx - bW / 2, cy - bH / 2, bW, bH, 16);
        
        // Corner tech accents
        bg.lineStyle(2, 0xfbbf24, 0.8);
        bg.beginPath(); bg.moveTo(cx - bW/2 + 250, cy - bH/2); bg.lineTo(cx - bW/2 + 265, cy - bH/2 + 15); bg.strokePath();
        bg.beginPath(); bg.moveTo(cx + bW/2 - 250, cy - bH/2); bg.lineTo(cx + bW/2 - 265, cy - bH/2 + 15); bg.strokePath();
        modal.add(bg);

        const title = this.add.text(cx, cy - bH / 2 + 40, '🏆 BAŞARIMLAR', {
            font: '700 33px sans-serif', fill: '#fcd34d'
        }).setOrigin(0.5);
        title.setShadow(0, 0, '#fbbf24', 20, true, true);
        modal.add(title);
        
        // Line under title
        const titleLine = this.add.graphics();
        titleLine.fillGradientStyle(0x060b18, 0xfbbf24, 0xfbbf24, 0x060b18, 0, 1, 1, 0);
        titleLine.fillRect(cx - 150, cy - bH / 2 + 70, 300, 3);
        modal.add(titleLine);

        // Retrieve Stats safely
        const cw = window.GameStateManager && window.GameStateManager.getCareerData() ? window.GameStateManager.getCareerData() : {};
        const pStats = (window.gameState.player && window.gameState.player.stats) || {};
        const seasonStats = cw.seasonStats || { goals: 0, assists: 0 };
        const ezCoins = window.gameState.career.ez || 0;
        const careerStarted = window.gameState.career.started;

        const achievements = [
            { name: 'İlk Gol', desc: 'İlk golünü at', icon: '⚽', done: (pStats.goals || window.gameState.career.goals || 0) >= 1 },
            { name: 'Kariyer Başlangıcı', desc: 'İlk sözleşmeni imzala', icon: '📝', done: !!careerStarted },
            { name: 'Koleksiyoncu', desc: '5 top edin', icon: '⚽', done: (window.gameState.customization && window.gameState.customization.unlockedBalls ? window.gameState.customization.unlockedBalls.length : 0) >= 5 },
            { name: 'Hat-Trick', desc: 'Bir maçta 3 gol at', icon: '🎩', done: (pStats.hatTricks || 0) >= 1 },
            { name: 'Şampiyon', desc: 'Lig şampiyonu ol', icon: '🥇', done: (pStats.championships || 0) >= 1 },
            { name: 'Zenginlik', desc: '5000 EZ biriktir', icon: '💰', done: ezCoins >= 5000 },
            { name: 'Asist Ustası', desc: 'Bir sezonda 10 asist yap', icon: '👟', done: (seasonStats.assists || pStats.assists || 0) >= 10 },
            { name: 'Seri Galibiyet', desc: '5 maç üst üste kazan', icon: '🏆', done: (pStats.winStreak || pStats.maxWinStreak || 0) >= 5 },
            { name: 'Gol Kralı', desc: 'Bir sezonda 20 gol at', icon: '👑', done: (seasonStats.goals || pStats.goals || 0) >= 20 },
            { name: 'Duvar', desc: 'Bir maçta gol yeme', icon: '🛡️', done: (pStats.cleanSheets || 0) >= 1 },
            { name: 'Demir Adam', desc: '20 maç oyna', icon: '👕', done: (pStats.matches || 0) >= 20 },
            { name: 'Kupa Avcısı', desc: 'Bir kupa kazan', icon: '🏆', done: (pStats.cupsWon || 0) >= 1 }
        ];

        let completedCount = 0;

        achievements.forEach((a, i) => {
            if (a.done) completedCount++;
            const row = Math.floor(i / 3);
            const col = i % 3;
            
            const cardW = 260;
            const cardH = 90;
            const startX = cx - bW / 2 + 30;
            const startY = cy - bH / 2 + 105;
            
            const ax = startX + col * (cardW + 10) + cardW/2;
            const ay = startY + row * (cardH + 15) + cardH/2;

            const cardCont = this.add.container(ax, ay);
            
            const rowBg = this.add.graphics();
            if (a.done) {
                // Completed styling (Green)
                rowBg.fillStyle(0x022c22, 0.8);
                rowBg.fillRoundedRect(-cardW/2, -cardH/2, cardW, cardH, 12);
                rowBg.lineStyle(2, 0x22c55e, 0.8);
                rowBg.strokeRoundedRect(-cardW/2, -cardH/2, cardW, cardH, 12);
            } else {
                // Incomplete styling (Dark Blue)
                rowBg.fillStyle(0x0b1120, 0.9);
                rowBg.fillRoundedRect(-cardW/2, -cardH/2, cardW, cardH, 12);
                rowBg.lineStyle(1.5, 0x1e293b, 0.8);
                rowBg.strokeRoundedRect(-cardW/2, -cardH/2, cardW, cardH, 12);
            }
            cardCont.add(rowBg);

            // Icon background circle
            const iconBg = this.add.circle(-cardW/2 + 40, 0, 25, a.done ? 0x064e3b : 0x0f172a, 1);
            if (a.done) iconBg.setStrokeStyle(1.5, 0x22c55e);
            else iconBg.setStrokeStyle(1.5, 0x334155);
            cardCont.add(iconBg);

            cardCont.add(this.add.text(-cardW/2 + 40, 0, a.icon, { fontSize: '27px' }).setOrigin(0.5));
            
            cardCont.add(this.add.text(-cardW/2 + 80, -12, a.name, { font: '700 17px sans-serif', fill: a.done ? '#4ade80' : '#f8fafc' }).setOrigin(0, 0.5));
            cardCont.add(this.add.text(-cardW/2 + 80, 12, a.desc, { font: '600 12px sans-serif', fill: '#94a3b8' }).setOrigin(0, 0.5));
            
            if (a.done) {
                // Green checkmark
                cardCont.add(this.add.circle(cardW/2 - 25, 0, 12, 0x22c55e, 1));
                cardCont.add(this.add.text(cardW/2 - 25, 1, '✓', { font: '700 15px sans-serif', fill: '#ffffff' }).setOrigin(0.5));
            } else {
                // Empty circle
                cardCont.add(this.add.circle(cardW/2 - 25, 0, 12, 0x0b1120, 1).setStrokeStyle(1.5, 0x334155));
            }
            
            modal.add(cardCont);
        });

        // Bottom Progress Bar Area
        const bottomY = cy + bH / 2 - 40;
        
        // Left Star
        const starLeft = this.add.circle(cx - 150, bottomY, 15, 0x1e293b, 1).setStrokeStyle(1.5, 0xfbbf24);
        modal.add(starLeft);
        modal.add(this.add.text(cx - 150, bottomY, '⭐', { fontSize: '15px' }).setOrigin(0.5));
        
        // Center text
        const progBg = this.add.graphics();
        progBg.fillStyle(0x0f172a, 0.8);
        progBg.fillRoundedRect(cx - 100, bottomY - 15, 200, 30, 15);
        modal.add(progBg);
        
        const progText = this.add.text(cx, bottomY, `Tamamlanan: `, { font: '700 14px sans-serif', fill: '#94a3b8' }).setOrigin(1, 0.5);
        const progNums = this.add.text(cx, bottomY, `${completedCount} / 12`, { font: '700 15px sans-serif', fill: '#4ade80' }).setOrigin(0, 0.5);
        modal.add([progText, progNums]);
        
        // Right Star
        const starRight = this.add.circle(cx + 150, bottomY, 15, 0x1e293b, 1).setStrokeStyle(1.5, 0xfbbf24);
        modal.add(starRight);
        modal.add(this.add.text(cx + 150, bottomY, '⭐', { fontSize: '15px' }).setOrigin(0.5));


        // Close (X) button at Top Right
        const closeBtn = this.add.container(cx + bW / 2 - 35, cy - bH / 2 + 35);
        const closeBg = this.add.graphics();
        closeBg.fillStyle(0x0e051c, 0.85);
        closeBg.lineStyle(1.8, 0x334155, 1);
        closeBg.fillRoundedRect(-14, -14, 28, 28, 6);
        closeBg.strokeRoundedRect(-14, -14, 28, 28, 6);
        
        const closeX = this.add.text(0, 0, "✕", { font: '700 15px sans-serif', fill: '#94a3b8' }).setOrigin(0.5);
        closeBtn.add([closeBg, closeX]);
        modal.add(closeBtn);

        closeBtn.setSize(28, 28);
        closeBtn.setInteractive({ useHandCursor: true });
        if (window.UIUtils) window.UIUtils.addClickFeedback(this, closeBtn);
        closeBtn.on('pointerover', () => { closeBg.clear().lineStyle(2, '#ef4444').fillRoundedRect(-14, -14, 28, 28, 6).strokeRoundedRect(-14, -14, 28, 28, 6); closeX.setFill('#ef4444'); });
        closeBtn.on('pointerout', () => { closeBg.clear().lineStyle(1.8, 0x334155, 1).fillStyle(0x0e051c, 0.85).fillRoundedRect(-14, -14, 28, 28, 6).strokeRoundedRect(-14, -14, 28, 28, 6); closeX.setFill('#94a3b8'); });
        closeBtn.on('pointerdown', () => { modal.destroy(); this.activeModal = null; });
    }

    // =====================================================================
    // LEADERBOARD MODAL (placeholder)
    // =====================================================================
    updatePreviewVisual() {
        // Dummy implementation to avoid modal crash
    }

    
    openSettings(page = 0) {
        const modal = this.add.container(0, 0);
        modal.setDepth(100);

        // Dark cinematic overlay, but stadium is still very visible
        const bg = this.add.rectangle(this.width / 2, this.height / 2, this.width, this.height, 0x050510, 0.75).setInteractive();
        modal.add(bg);

        // Header
        const title = this.add.text(this.width / 2, this.height / 2 - 280, "KARAKTER ÖZELLEŞTİRME", { 
            font: '700 43px sans-serif', fill: '#ffffff', letterSpacing: 2
        }).setOrigin(0.5);
        const gradient = title.context.createLinearGradient(0, 0, 0, title.height);
        gradient.addColorStop(0, '#f9a8d4');
        gradient.addColorStop(1, '#db2777');
        title.setFill(gradient);
        title.setShadow(0, 0, "#9333ea", 20, true, true);
        
        const subtitle = this.add.text(this.width / 2, this.height / 2 - 230, "Aksesuarlar", { 
            font: '400 22px sans-serif', fill: '#cbd5e1' 
        }).setOrigin(0.5);

        modal.add([title, subtitle]);

        const accessories = [
            // Headwear
            { id: 'bandana', name: 'Bandana', price: 500, icon: '🎗️' },
            { id: 'headband', name: 'Kafa Bandı', price: 600, icon: '🎾' },
            { id: 'hat', name: 'Şapka', price: 1000, icon: '🧢' },
            { id: 'cap', name: 'Kasket', price: 1200, icon: '👲' },
            { id: 'helmet', name: 'Kask', price: 2000, icon: '🪖' },
            // Face
            { id: 'scarf', name: 'Atkı', price: 750, icon: '🧣' },
            { id: 'glasses', name: 'Gözlük', price: 600, icon: '👓' },
            { id: 'sunglasses', name: 'Güneş Gözlüğü', price: 1200, icon: '🕶️' },
            { id: 'mask', name: 'Maske', price: 1500, icon: '😷' },
            // Premium
            { id: 'headphones', name: 'Kulaklık', price: 2000, icon: '🎧' },
            { id: 'halo', name: 'Hale', price: 5000, icon: '😇' },
            { id: 'crown', name: 'Taç', price: 8000, icon: '👑' },
            // Jerseys
            { id: 'jersey_solid', name: 'Düz Forma', price: 1000, icon: '👕' },
            { id: 'jersey_halves', name: 'İki Renkli', price: 2000, icon: '👕' },
            { id: 'jersey_stripes', name: 'Çubuklu', price: 3000, icon: '👕' },
            { id: 'jersey_hoops', name: 'Enine Çizgi', price: 3000, icon: '👕' },
            { id: 'jersey_quarters', name: 'Parçalı', price: 4000, icon: '👕' },
            { id: 'jersey_sash', name: 'Çapraz Bant', price: 4000, icon: '👕' },
            { id: 'jersey_chestband', name: 'Göğüs Bant', price: 4000, icon: '👕' },
            { id: 'jersey_chevron', name: 'V Şerit', price: 5000, icon: '👕' },
            { id: 'jersey_checkered', name: 'Damalı', price: 6000, icon: '👕' }
        ];

        const itemsPerPage = 8;
        const totalPages = Math.ceil(accessories.length / itemsPerPage);
        const visibleItems = accessories.slice(page * itemsPerPage, (page + 1) * itemsPerPage);

        visibleItems.forEach((acc, i) => {
            const col = i % 2;
            const row = Math.floor(i / 2);
            
            // X positioning for 2 columns, centered
            const xBase = this.width / 2 - 190 + (col * 380);
            const y = this.height / 2 - 140 + (row * 75);

            // Container for item to easily apply hover effects
            const itemContainer = this.add.container(xBase, y);

            // Dark Panel with Purple Glow Border
            const rowBg = this.add.rectangle(0, 0, 360, 60, 0x1e1b4b, 0.6).setStrokeStyle(2, 0xa855f7);
            // postFX glow on shop row removed for performance
            
            const icon = this.add.text(-140, 0, acc.icon, { fontSize: '29px' }).setOrigin(0.5);
            const name = this.add.text(-110, 0, acc.name, { font: '20px sans-serif', fill: '#ffffff' }).setOrigin(0, 0.5);

            const isUnlocked = window.gameState.career.unlockedAccessories.includes(acc.id);
            const isEquipped = window.gameState.career.selectedAccessory === acc.id;

            let btnTextStr = isUnlocked ? (isEquipped ? "TAKILI" : "KUŞAN") : `${acc.price} EZ`;
            
            // Button colors based on state/price
            let baseColor = 0x06b6d4; // Cyan
            if(isUnlocked) baseColor = isEquipped ? 0x22c55e : 0x3b82f6; // Green / Blue
            else if(acc.price >= 2000) baseColor = 0xfacc15; // Yellow for premium

            // Hollow Glowing Button
            const btnOutline = this.add.rectangle(110, 0, 100, 40, 0x000000, 0).setStrokeStyle(3, baseColor);
            // postFX glow on buy button removed for performance

            const btnText = this.add.text(110, 0, btnTextStr, { font: '800 16px sans-serif', fill: isUnlocked ? '#ffffff' : `#${baseColor.toString(16)}` }).setOrigin(0.5);
            if(isUnlocked) btnText.setShadow(0, 0, '#ffffff', 5, true, true);

            const hitArea = this.add.rectangle(0, 0, 360, 60, 0xff0000, 0).setInteractive({ useHandCursor: true });
            if (window.UIUtils) window.UIUtils.addClickFeedback(this, hitArea);
            
            hitArea.on('pointerdown', () => {
                if (isUnlocked) {
                    window.gameState.career.selectedAccessory = isEquipped ? null : acc.id;
                } else {
                    if (window.gameState.career.ez >= acc.price) {
                        window.gameState.career.ez = Math.max(0, window.gameState.career.ez - acc.price);
                        window.gameState.career.unlockedAccessories.push(acc.id);
                        window.gameState.career.selectedAccessory = acc.id;
                    } else {
                        // Flash red if not enough money
                        this.tweens.add({
                            targets: btnOutline,
                            strokeColor: 0xef4444,
                            duration: 100,
                            yoyo: true,
                            repeat: 3,
                            onComplete: () => btnOutline.setStrokeStyle(3, baseColor)
                        });
                        return;
                    }
                }
                if (window.SaveManager) window.SaveManager.save();
                modal.destroy();
                this.openSettings(page);
                this.updatePreviewVisual();
            });

            hitArea.on('pointerover', () => {
                this.tweens.add({ targets: itemContainer, scaleX: 1.03, scaleY: 1.03, duration: 150 });
                rowBg.setStrokeStyle(3, 0xd8b4fe);
            });
            hitArea.on('pointerout', () => {
                this.tweens.add({ targets: itemContainer, scaleX: 1, scaleY: 1, duration: 150 });
                rowBg.setStrokeStyle(2, 0xa855f7);
            });

            itemContainer.add([rowBg, icon, name, btnOutline, btnText, hitArea]);
            modal.add(itemContainer);
        });

        // Pagination
        if (page > 0) {
            const prev = this.add.text(this.width/2 - 150, this.height/2 + 200, "◀ Önceki Sayfa", {font: '700 22px sans-serif', fill: '#d8b4fe'}).setOrigin(0.5).setInteractive({useHandCursor: true});
            if (window.UIUtils) window.UIUtils.addClickFeedback(this, prev);
            prev.setShadow(0, 0, '#c084fc', 10, true, true);
            prev.on('pointerdown', () => { modal.destroy(); this.openSettings(page - 1); });
            modal.add(prev);
        }
        if (page < totalPages - 1) {
            const next = this.add.text(this.width/2 + 150, this.height/2 + 200, "Sonraki Sayfa ▶", {font: '700 22px sans-serif', fill: '#d8b4fe'}).setOrigin(0.5).setInteractive({useHandCursor: true});
            if (window.UIUtils) window.UIUtils.addClickFeedback(this, next);
            next.setShadow(0, 0, '#c084fc', 10, true, true);
            next.on('pointerdown', () => { modal.destroy(); this.openSettings(page + 1); });
            modal.add(next);
        }

        // CLOSE BUTTON
        const closeBtn = this.add.text(this.width / 2, this.height / 2 + 280, "KAPAT", {
            font: '700 27px sans-serif', fill: '#ef4444'
        }).setOrigin(0.5).setInteractive({ useHandCursor: true });
        closeBtn.setShadow(0, 0, '#ef4444', 15, true, true);

        closeBtn.on('pointerdown', () => {
            modal.destroy();
        });
        
        closeBtn.on('pointerover', () => closeBtn.setScale(1.1));
        closeBtn.on('pointerout', () => closeBtn.setScale(1));

        modal.add(closeBtn);
        
        // Modal entrance animation
        modal.setAlpha(0);
        modal.y += 50;
        this.tweens.add({
            targets: modal,
            alpha: 1,
            y: 0,
            duration: 400,
            ease: 'Cubic.out'
        });
    }

    openGameSettings() {
        // First ensure any previous settings overlay is removed
        const existing = document.getElementById('cyber-settings-overlay');
        if (existing) existing.remove();

        // Inject CSS Stylesheet
        const styleId = 'cyberpunk-settings-style';
        if (!document.getElementById(styleId)) {
            const style = document.createElement('style');
            style.id = styleId;
            style.innerHTML = `
                .settings-overlay {
                    position: fixed;
                    top: 0; left: 0; width: 100%; height: 100%;
                    background: rgba(2, 4, 12, 0.65);
                    backdrop-filter: blur(8px);
                    display: flex;
                    justify-content: center;
                    align-items: center;
                    z-index: 10000;
                    font-family: 'sans-serif', sans-serif;
                    user-select: none;
                    -webkit-user-select: none;
                }

                .settings-container {
                    width: 95%;
                    max-width: 860px;
                    height: 90%;
                    max-height: 500px;
                    background: rgba(10, 11, 22, 0.95);
                    border-radius: 20px;
                    position: relative;
                    margin-top: 15px;
                    padding: 16px 20px;
                    padding-left: calc(20px + var(--sal, env(safe-area-inset-left, 25px)));
                    padding-right: calc(20px + var(--sar, env(safe-area-inset-right, 25px)));
                    box-shadow: 0 0 40px rgba(219, 39, 119, 0.3), inset 0 0 25px rgba(6, 182, 212, 0.1);
                    box-sizing: border-box;
                    display: flex;
                    flex-direction: column;
                }

                /* Rounded gradient border */
                .settings-container::before {
                    content: '';
                    position: absolute;
                    top: -2px; bottom: -2px; left: -2px; right: -2px;
                    z-index: -1;
                    border-radius: inherit;
                    background: linear-gradient(135deg, #db2777, #7c3aed, #06b6d4);
                }

                /* Header Trapezoid Title */
                .settings-header {
                    display: flex;
                    justify-content: center;
                    align-items: center;
                    position: relative;
                    margin-bottom: 12px;
                    height: 45px;
                }
                .settings-title-container {
                    background: linear-gradient(180deg, #1e1b4b 0%, #0f172a 100%);
                    border: 2px solid #db2777;
                    border-top: none;
                    padding: 6px 40px;
                    border-radius: 0 0 16px 16px;
                    box-shadow: 0 4px 15px rgba(219, 39, 119, 0.4);
                    position: absolute;
                    top: -26px;
                }
                .settings-title {
                    font-size: 24px;
                    font-weight: 900;
                    color: #fff;
                    letter-spacing: 2px;
                    text-transform: uppercase;
                    text-shadow: 0 0 10px #06b6d4, 0 0 20px #db2777;
                }

                /* Close Button (Top Right) */
                .settings-close-btn {
                    position: absolute;
                    top: -10px;
                    right: 0px;
                    width: 32px;
                    height: 32px;
                    background: #0f172a;
                    border: 2px solid #db2777;
                    border-radius: 8px;
                    color: #db2777;
                    font-weight: 900;
                    font-size: 16px;
                    display: flex;
                    justify-content: center;
                    align-items: center;
                    cursor: pointer;
                    box-shadow: 0 0 10px rgba(219, 39, 119, 0.4);
                    transition: all 0.2s ease;
                }
                .settings-close-btn:hover {
                    background: #db2777;
                    color: #fff;
                    box-shadow: 0 0 15px #db2777;
                }

                /* Cards Grid */
                .settings-grid {
                    display: grid;
                    grid-template-columns: repeat(auto-fit, minmax(280px, 1fr));
                    gap: 12px;
                    flex-grow: 1;
                    overflow-y: auto;
                    padding-right: 4px;
                }

                /* Scrollbar styling for grid */
                .settings-grid::-webkit-scrollbar {
                    width: 6px;
                }
                .settings-grid::-webkit-scrollbar-track {
                    background: rgba(15, 23, 42, 0.5);
                    border-radius: 3px;
                }
                .settings-grid::-webkit-scrollbar-thumb {
                    background: #7c3aed;
                    border-radius: 3px;
                }

                /* Individual Card (Glass panel) */
                .settings-card {
                    background: rgba(20, 25, 45, 0.6);
                    border: 1px solid rgba(124, 58, 237, 0.3);
                    border-radius: 12px;
                    padding: 10px 14px;
                    display: flex;
                    flex-direction: column;
                    position: relative;
                    box-shadow: inset 0 0 10px rgba(6, 182, 212, 0.05);
                }

                .card-title-row {
                    display: flex;
                    align-items: center;
                    margin-bottom: 10px;
                    border-bottom: 1px solid rgba(6, 182, 212, 0.2);
                    padding-bottom: 4px;
                }
                .card-icon {
                    font-size: 16px;
                    margin-right: 8px;
                    text-shadow: 0 0 8px #06b6d4;
                }
                .card-title-text {
                    font-size: 14px;
                    font-weight: 700;
                    color: #06b6d4;
                    letter-spacing: 1px;
                    text-transform: uppercase;
                    text-shadow: 0 0 5px rgba(6, 182, 212, 0.5);
                }

                /* Row elements inside cards */
                .settings-row {
                    display: flex;
                    justify-content: space-between;
                    align-items: center;
                    margin-bottom: 8px;
                }
                .settings-row:last-child {
                    margin-bottom: 0;
                }
                .settings-label {
                    font-size: 13px;
                    color: #cbd5e1;
                    font-weight: 500;
                }

                /* Sliders */
                .slider-container {
                    display: flex;
                    align-items: center;
                    gap: 8px;
                    width: 60%;
                }
                .cyber-slider {
                    -webkit-appearance: none;
                    width: 100%;
                    height: 6px;
                    background: rgba(15, 23, 42, 0.8);
                    border-radius: 3px;
                    outline: none;
                    border: 1px solid rgba(219, 39, 119, 0.3);
                    position: relative;
                }
                .cyber-slider::-webkit-slider-runnable-track {
                    width: 100%;
                    height: 6px;
                    border-radius: 3px;
                }
                .cyber-slider::-webkit-slider-thumb {
                    -webkit-appearance: none;
                    width: 14px;
                    height: 14px;
                    border-radius: 50%;
                    background: #06b6d4;
                    cursor: pointer;
                    box-shadow: 0 0 10px #06b6d4, 0 0 20px #06b6d4;
                    border: 2px solid #fff;
                    margin-top: -4px;
                    transition: transform 0.1s ease;
                }
                .cyber-slider::-webkit-slider-thumb:hover {
                    transform: scale(1.2);
                }

                /* Value display bubble */
                .slider-value {
                    font-size: 12px;
                    font-weight: 700;
                    color: #06b6d4;
                    width: 35px;
                    text-align: right;
                    text-shadow: 0 0 5px rgba(6, 182, 212, 0.5);
                }

                /* Option Button Groups */
                .btn-group {
                    display: flex;
                    gap: 6px;
                }
                .cyber-btn-option {
                    background: rgba(15, 23, 42, 0.6);
                    border: 1px solid rgba(124, 58, 237, 0.4);
                    color: #94a3b8;
                    padding: 4px 8px;
                    border-radius: 6px;
                    font-size: 10px;
                    font-weight: 700;
                    cursor: pointer;
                    transition: all 0.2s ease;
                    text-transform: uppercase;
                }
                .cyber-btn-option:hover {
                    border-color: #06b6d4;
                    color: #fff;
                }
                .cyber-btn-option.active {
                    background: rgba(6, 182, 212, 0.15);
                    border-color: #06b6d4;
                    color: #fff;
                    box-shadow: 0 0 10px rgba(6, 182, 212, 0.4);
                    text-shadow: 0 0 5px #fff;
                }

                /* Toggles (Switch) */
                .cyber-switch {
                    position: relative;
                    display: inline-block;
                    width: 44px;
                    height: 22px;
                }
                .cyber-switch input {
                    opacity: 0;
                    width: 0;
                    height: 0;
                }
                .cyber-switch-slider {
                    position: absolute;
                    cursor: pointer;
                    top: 0; left: 0; right: 0; bottom: 0;
                    background-color: rgba(15, 23, 42, 0.8);
                    border: 1px solid rgba(124, 58, 237, 0.4);
                    border-radius: 22px;
                    transition: .3s;
                }
                .cyber-switch-slider:before {
                    position: absolute;
                    content: "";
                    height: 14px;
                    width: 14px;
                    left: 3px;
                    bottom: 3px;
                    background-color: #94a3b8;
                    border-radius: 50%;
                    transition: .3s;
                }
                input:checked + .cyber-switch-slider {
                    background-color: rgba(219, 39, 119, 0.2);
                    border-color: #db2777;
                    box-shadow: 0 0 10px rgba(219, 39, 119, 0.3);
                }
                input:checked + .cyber-switch-slider:before {
                    transform: translateX(22px);
                    background-color: #db2777;
                    box-shadow: 0 0 8px #db2777;
                }

                /* ACCOUNT CARD Details */
                .account-info-container {
                    display: flex;
                    align-items: center;
                    gap: 16px;
                    margin-bottom: 12px;
                }
                .avatar-wrapper {
                    position: relative;
                    width: 50px;
                    height: 50px;
                    border-radius: 50%;
                    display: flex;
                    justify-content: center;
                    align-items: center;
                    box-shadow: 0 0 12px rgba(219, 39, 119, 0.4);
                    cursor: pointer;
                }
                .avatar-wrapper::after {
                    content: '';
                    position: absolute;
                    top: -2px; bottom: -2px; left: -2px; right: -2px;
                    border-radius: 50%;
                    border: 2px solid #db2777;
                }
                .avatar-img {
                    font-size: 24px;
                    background: linear-gradient(135deg, #1e1b4b 0%, #311042 100%);
                    width: 100%;
                    height: 100%;
                    border-radius: 50%;
                    display: flex;
                    justify-content: center;
                    align-items: center;
                }
                .account-details {
                    flex-grow: 1;
                    display: flex;
                    flex-direction: column;
                }
                .account-name-row {
                    display: flex;
                    align-items: center;
                    gap: 6px;
                }
                .account-name {
                    font-size: 15px;
                    font-weight: 700;
                    color: #fff;
                    cursor: pointer;
                }
                .account-name:hover {
                    color: #06b6d4;
                    text-shadow: 0 0 5px #06b6d4;
                }
                .account-edit-icon {
                    font-size: 11px;
                    color: #db2777;
                    cursor: pointer;
                    transition: transform 0.2s ease;
                }
                .account-edit-icon:hover {
                    transform: scale(1.2);
                }
                .account-meta {
                    font-size: 11px;
                    color: #fbbf24;
                    margin-top: 2px;
                }

                /* Link Account Button */
                .btn-link-account {
                    background: transparent;
                    border: 1.5px solid #db2777;
                    color: #db2777;
                    border-radius: 8px;
                    padding: 6px 12px;
                    font-size: 11px;
                    font-weight: 700;
                    cursor: pointer;
                    box-shadow: 0 0 8px rgba(219, 39, 119, 0.2);
                    transition: all 0.2s ease;
                }
                .btn-link-account:hover {
                    background: #db2777;
                    color: #fff;
                    box-shadow: 0 0 15px #db2777;
                }
                .btn-link-account.linked {
                    border-color: #22c55e;
                    color: #22c55e;
                    box-shadow: 0 0 8px rgba(34, 197, 94, 0.2);
                }
                .btn-link-account.linked:hover {
                    background: #22c55e;
                    color: #fff;
                    box-shadow: 0 0 15px #22c55e;
                }

                /* Cloud sync row */
                .cloud-sync-row {
                    display: flex;
                    justify-content: space-between;
                    align-items: center;
                    border-top: 1px dashed rgba(124, 58, 237, 0.2);
                    padding-top: 8px;
                    margin-top: 6px;
                }
                .cloud-status {
                    display: flex;
                    align-items: center;
                    font-size: 11px;
                    color: #22c55e;
                    gap: 4px;
                }
                .sync-btn {
                    display: flex;
                    align-items: center;
                    gap: 4px;
                    font-size: 11px;
                    color: #06b6d4;
                    cursor: pointer;
                }
                .sync-btn:hover {
                    text-shadow: 0 0 8px #06b6d4;
                }

                /* Links with arrows (Privacy, Terms, Help) */
                .clickable-row {
                    cursor: pointer;
                    transition: all 0.2s ease;
                }
                .clickable-row:hover .settings-label {
                    color: #06b6d4;
                    padding-left: 4px;
                }
                .clickable-row-arrow {
                    color: #7c3aed;
                    font-weight: bold;
                    font-size: 14px;
                    transition: transform 0.2s ease;
                }
                .clickable-row:hover .clickable-row-arrow {
                    color: #06b6d4;
                    transform: translateX(3px);
                }

                /* Bottom elements */
                .settings-footer {
                    display: flex;
                    justify-content: space-between;
                    align-items: center;
                    margin-top: 12px;
                }
                .version-text {
                    font-size: 11px;
                    color: #64748b;
                }

                /* Kapat button */
                .btn-kapat-container {
                    width: 200px;
                    height: 40px;
                    background: linear-gradient(90deg, #7c3aed 0%, #db2777 100%);
                    border-radius: 8px;
                    display: flex;
                    justify-content: center;
                    align-items: center;
                    cursor: pointer;
                    box-shadow: 0 0 20px rgba(219, 39, 119, 0.4);
                    transition: all 0.2s ease;
                    margin: 0 auto 6px auto;
                }
                .btn-kapat-container:hover {
                    transform: scale(1.05);
                    box-shadow: 0 0 30px rgba(219, 39, 119, 0.6);
                }
                .btn-kapat-text {
                    font-size: 16px;
                    font-weight: 900;
                    color: #fff;
                    letter-spacing: 2px;
                    text-transform: uppercase;
                }

                /* Username inline edit input */
                .username-edit-input {
                    background: #0f172a;
                    border: 1px solid #06b6d4;
                    color: #fff;
                    font-family: 'sans-serif', sans-serif;
                    font-size: 14px;
                    font-weight: 700;
                    padding: 2px 6px;
                    border-radius: 4px;
                    width: 120px;
                    outline: none;
                    box-shadow: 0 0 10px rgba(6, 182, 212, 0.3);
                }

                @media (max-height: 500px) {
                    .settings-container {
                        height: 96%;
                        padding: 8px 12px;
                        border-radius: 12px;
                        margin-top: 5px;
                    }
                    .settings-header {
                        height: 26px;
                        margin-bottom: 4px;
                    }
                    .settings-title-container {
                        top: -14px;
                        padding: 2px 20px;
                    }
                    .settings-title {
                        font-size: 16px;
                    }
                    .settings-close-btn {
                        top: -5px;
                        right: 0px;
                        width: 28px;
                        height: 28px;
                        font-size: 14px;
                    }
                    .settings-grid {
                        grid-template-columns: repeat(3, 1fr); /* 3 columns on landscape mobile */
                        gap: 6px;
                        overflow-y: hidden;
                    }
                    .settings-card {
                        padding: 6px 10px;
                    }
                    .card-title-row {
                        margin-bottom: 4px;
                        padding-bottom: 2px;
                    }
                    .card-title-text {
                        font-size: 11px;
                    }
                    .settings-row {
                        margin-bottom: 4px;
                    }
                    .settings-label {
                        font-size: 10px;
                    }
                    .cyber-btn-option {
                        padding: 2px 6px;
                        font-size: 9px;
                    }
                    .btn-kapat-container {
                        height: 28px;
                        width: 140px;
                        margin-top: 2px;
                        margin-bottom: 0px;
                    }
                    .btn-kapat-text {
                        font-size: 12px;
                    }
                }
                @media (max-width: 680px) and (max-height: 500px) {
                    .settings-grid {
                        grid-template-columns: repeat(2, 1fr);
                    }
                }
            `;
            document.head.appendChild(style);
        }

        // Initialize missing settings variables
        const settings = window.gameState.settings;
        if (settings.controlScheme === undefined) settings.controlScheme = 'RIGHT';
        if (settings.joystickSize === undefined) settings.joystickSize = 'MEDIUM';
        if (settings.buttonSize === undefined) settings.buttonSize = 'MEDIUM';
        if (settings.sensitivity === undefined) settings.sensitivity = 75;
        if (settings.masterVolume === undefined) settings.masterVolume = 80;
        if (settings.sfxVolume === undefined) settings.sfxVolume = 40;
        if (settings.musicVolume === undefined) settings.musicVolume = 25;
        if (settings.crowdVolume === undefined) settings.crowdVolume = 22;

        const profile = window.gameState.player;
        const career = window.gameState.career;

        // Create overlay element
        const overlay = document.createElement('div');
        overlay.id = 'cyber-settings-overlay';
        overlay.className = 'settings-overlay';

        // Render function for dynamic updates
        const render = () => {
            const isTr = (settings.language === 'tr');
            
            // Translations
            const t = {
                title: isTr ? 'OYUN AYARLARI' : 'GAME SETTINGS',
                account: isTr ? 'YEREL PROFİL' : 'LOCAL PROFILE',
                audio: isTr ? 'SES' : 'AUDIO',
                display: isTr ? 'GÖRÜNTÜ' : 'DISPLAY',
                gameplay: isTr ? 'OYUN' : 'GAMEPLAY',
                language: isTr ? 'DİL' : 'LANGUAGE',
                other: isTr ? 'DİĞER' : 'OTHER',
                masterVol: isTr ? 'Ana Ses' : 'Master Vol',
                sfx: isTr ? 'Ses Efektleri' : 'Sound Effects',
                music: isTr ? 'Müzik' : 'Music',
                crowdVol: isTr ? 'Taraftar Sesi' : 'Crowd Vol',
                brightness: isTr ? 'Parlaklık' : 'Brightness',
                sensitivity: isTr ? 'Kontrol Hassasiyeti' : 'Sensitivity',
                scheme: isTr ? 'Kontrol Şeması' : 'Control Scheme',
                joystick: isTr ? 'Joystick Boyutu' : 'Joystick Size',
                buttonSize: isTr ? 'Buton Boyutu' : 'Button Size',
                help: isTr ? 'Yardım' : 'Help',
                privacy: isTr ? 'Gizlilik' : 'Privacy',
                close: isTr ? 'KAPAT' : 'CLOSE',
                low: isTr ? 'DÜŞÜK' : 'LOW',
                medium: isTr ? 'ORTA' : 'MEDIUM',
                high: isTr ? 'YÜKSEK' : 'HIGH',
                left: isTr ? 'SOL EL' : 'LEFT HAND',
                right: isTr ? 'SAĞ EL' : 'RIGHT HAND',
                small: isTr ? 'KÜÇÜK' : 'SMALL',
                large: isTr ? 'BÜYÜK' : 'LARGE',
                level: isTr ? 'Seviye' : 'Level',
                ver: isTr ? 'Sürüm 0.9.5 (100)' : 'Version 0.9.5 (100)',
                resetCareer: isTr ? 'KARİYERİ SİL' : 'DELETE CAREER SAVE'
            };

            const expressionMap = { 'neutral': '😐', 'angry': '😠', 'sad': '😢', 'crying': '😭' };
            const currentEmoji = expressionMap[profile.expression] || '😐';

            overlay.innerHTML = `
                <div class="settings-container">
                    <div class="settings-header">
                        <div class="settings-title-container">
                            <span class="settings-title">${t.title}</span>
                        </div>
                        <div class="settings-close-btn" id="cyber-close-x">✕</div>
                    </div>
                    
                    <div class="settings-grid">
                        <!-- 1. ACCOUNT -->
                        <div class="settings-card">
                            <div class="card-title-row">
                                <span class="card-icon">👤</span>
                                <span class="card-title-text">${t.account}</span>
                            </div>
                            <div class="account-info-container">
                                <div class="avatar-wrapper" id="cyber-avatar-btn">
                                    <div class="avatar-img">${currentEmoji}</div>
                                </div>
                                <div class="account-details">
                                    <div class="account-name-row">
                                        <span class="account-name" id="cyber-username-display"></span>
                                        <span class="account-edit-icon" id="cyber-username-edit-btn">✏️</span>
                                    </div>
                                    <span class="account-meta">${t.level} ${profile.level} | <span style="color:#fbbf24; font-weight:bold">${career.ez} EZ</span></span>
                                </div>
                            </div>
                            <div class="settings-row" style="margin-top: 10px; justify-content: center;">
                                <button class="btn-link-account" id="cyber-reset-career-btn" style="background: #ef4444; border-color: #dc2626;">${t.resetCareer}</button>
                            </div>
                        </div>

                        <!-- 2. AUDIO -->
                        <div class="settings-card">
                            <div class="card-title-row">
                                <span class="card-icon">🔊</span>
                                <span class="card-title-text">${t.audio}</span>
                            </div>
                            <div class="settings-row">
                                <span class="settings-label">${t.masterVol}</span>
                                <div class="slider-container">
                                    <input type="range" min="0" max="100" step="5" value="${settings.masterVolume}" class="cyber-slider" id="slider-master-volume">
                                    <span class="slider-value" id="val-master-volume">${settings.masterVolume}%</span>
                                </div>
                            </div>
                            <div class="settings-row">
                                <span class="settings-label">${t.sfx}</span>
                                <div class="slider-container">
                                    <input type="range" min="0" max="100" step="5" value="${settings.sfxVolume}" class="cyber-slider" id="slider-sfx-volume">
                                    <span class="slider-value" id="val-sfx-volume">${settings.sfxVolume}%</span>
                                </div>
                            </div>
                            <div class="settings-row">
                                <span class="settings-label">${t.music}</span>
                                <div class="slider-container">
                                    <input type="range" min="0" max="100" step="5" value="${settings.musicVolume}" class="cyber-slider" id="slider-music-volume">
                                    <span class="slider-value" id="val-music-volume">${settings.musicVolume}%</span>
                                </div>
                            </div>
                            <div class="settings-row">
                                <span class="settings-label">${t.crowdVol}</span>
                                <div class="slider-container">
                                    <input type="range" min="0" max="100" step="5" value="${settings.crowdVolume}" class="cyber-slider" id="slider-crowd-volume">
                                    <span class="slider-value" id="val-crowd-volume">${settings.crowdVolume}%</span>
                                </div>
                            </div>
                        </div>

                        <!-- 3. DISPLAY -->
                        <div class="settings-card">
                            <div class="card-title-row">
                                <span class="card-icon">📺</span>
                                <span class="card-title-text">${t.display}</span>
                            </div>
                            <div class="settings-row">
                                <span class="settings-label">${t.brightness}</span>
                                <div class="slider-container">
                                    <input type="range" min="50" max="150" step="5" value="${settings.brightness}" class="cyber-slider" id="slider-brightness">
                                    <span class="slider-value" id="val-brightness">${settings.brightness}%</span>
                                </div>
                            </div>
                        </div>

                        <!-- 4. GAMEPLAY -->
                        <div class="settings-card">
                            <div class="card-title-row">
                                <span class="card-icon">🎮</span>
                                <span class="card-title-text">${t.gameplay}</span>
                            </div>
                            <div class="settings-row">
                                <span class="settings-label">${t.sensitivity}</span>
                                <div class="slider-container">
                                    <input type="range" min="20" max="150" step="5" value="${settings.sensitivity}" class="cyber-slider" id="slider-sensitivity">
                                    <span class="slider-value" id="val-sensitivity">${settings.sensitivity}%</span>
                                </div>
                            </div>
                            <div class="settings-row">
                                <span class="settings-label">${t.scheme}</span>
                                <div class="btn-group">
                                    <button class="cyber-btn-option ${settings.controlScheme === 'LEFT' ? 'active' : ''}" data-scheme="LEFT">${t.left}</button>
                                    <button class="cyber-btn-option ${settings.controlScheme === 'RIGHT' ? 'active' : ''}" data-scheme="RIGHT">${t.right}</button>
                                </div>
                            </div>
                            <div class="settings-row">
                                <span class="settings-label">${t.joystick}</span>
                                <div class="btn-group">
                                    <button class="cyber-btn-option ${settings.joystickSize === 'SMALL' ? 'active' : ''}" data-joystick="SMALL">${t.small}</button>
                                    <button class="cyber-btn-option ${settings.joystickSize === 'MEDIUM' ? 'active' : ''}" data-joystick="MEDIUM">${t.medium}</button>
                                    <button class="cyber-btn-option ${settings.joystickSize === 'LARGE' ? 'active' : ''}" data-joystick="LARGE">${t.large}</button>
                                </div>
                            </div>
                            <div class="settings-row">
                                <span class="settings-label">${t.buttonSize}</span>
                                <div class="btn-group">
                                    <button class="cyber-btn-option ${settings.buttonSize === 'SMALL' ? 'active' : ''}" data-buttonsize="SMALL">${t.small}</button>
                                    <button class="cyber-btn-option ${settings.buttonSize === 'MEDIUM' ? 'active' : ''}" data-buttonsize="MEDIUM">${t.medium}</button>
                                    <button class="cyber-btn-option ${settings.buttonSize === 'LARGE' ? 'active' : ''}" data-buttonsize="LARGE">${t.large}</button>
                                </div>
                            </div>
                        </div>

                        <!-- 5. LANGUAGE -->
                        <div class="settings-card">
                            <div class="card-title-row">
                                <span class="card-icon">🌐</span>
                                <span class="card-title-text">${t.language}</span>
                            </div>
                            <div class="btn-group" style="margin-top:auto; margin-bottom:auto">
                                <button class="cyber-btn-option ${settings.language === 'tr' ? 'active' : ''}" id="lang-tr-btn">TR</button>
                                <button class="cyber-btn-option ${settings.language === 'en' ? 'active' : ''}" id="lang-en-btn">EN</button>
                            </div>
                        </div>

                        <!-- 6. OTHER -->
                        <div class="settings-card">
                            <div class="card-title-row">
                                <span class="card-icon">🛸</span>
                                <span class="card-title-text">${t.other}</span>
                            </div>
                            <div class="settings-row clickable-row" id="row-help">
                                <span class="settings-label">${t.help}</span>
                                <span class="clickable-row-arrow">❯</span>
                            </div>
                            <div class="settings-row clickable-row" id="row-privacy">
                                <span class="settings-label">${t.privacy}</span>
                                <span class="clickable-row-arrow">❯</span>
                            </div>
                        </div>
                    </div>
                    
                    <div class="settings-footer">
                        <span class="version-text">${t.ver}</span>
                        <div class="btn-kapat-container" id="cyber-close-btn">
                            <span class="btn-kapat-text">${t.close}</span>
                        </div>
                        <div style="width: 80px"></div>
                    </div>
                </div>
            `;

            attachEvents();
        };

        const updateSave = () => {
            if (window.SaveManager) window.SaveManager.save();
            this.sound.mute = !settings.sfxOn;
            document.body.style.filter = `brightness(${settings.brightness}%)`;
        };

        const attachEvents = () => {
            const closeX = overlay.querySelector('#cyber-close-x');
            if (closeX) {
                const doClose = () => overlay.remove();
                closeX.onclick = doClose;
                closeX.ontouchend = (e) => { e.preventDefault(); doClose(); };
            }

            const closeBtn = overlay.querySelector('#cyber-close-btn');
            if (closeBtn) {
                const doClose = () => overlay.remove();
                closeBtn.onclick = doClose;
                closeBtn.ontouchend = (e) => { e.preventDefault(); doClose(); };
            }

            const setupSlider = (sliderId, valueId, key) => {
                const slider = overlay.querySelector('#' + sliderId);
                const valueText = overlay.querySelector('#' + valueId);
                if (slider && valueText) {
                    slider.oninput = (e) => {
                        const val = parseInt(e.target.value);
                        settings[key] = val;
                        valueText.innerText = `${val}%`;

                        if (key === 'sfxVolume') {
                            settings.sfxOn = val > 0;
                        } else if (key === 'musicVolume') {
                            settings.musicOn = val > 0;
                        }
                        updateSave();
                        if (window.audioManager) window.audioManager.loadSettings();
                    };
                }
            };

            setupSlider('slider-master-volume', 'val-master-volume', 'masterVolume');
            setupSlider('slider-sfx-volume', 'val-sfx-volume', 'sfxVolume');
            setupSlider('slider-music-volume', 'val-music-volume', 'musicVolume');
            setupSlider('slider-crowd-volume', 'val-crowd-volume', 'crowdVolume');
            setupSlider('slider-brightness', 'val-brightness', 'brightness');
            setupSlider('slider-sensitivity', 'val-sensitivity', 'sensitivity');

            const schemeBtns = overlay.querySelectorAll('[data-scheme]');
            schemeBtns.forEach(btn => {
                btn.onclick = (e) => {
                    settings.controlScheme = e.target.getAttribute('data-scheme');
                    updateSave();
                    render();
                };
            });

            const jsBtns = overlay.querySelectorAll('[data-joystick]');
            jsBtns.forEach(btn => {
                btn.onclick = (e) => {
                    settings.joystickSize = e.target.getAttribute('data-joystick');
                    updateSave();
                    render();
                };
            });

            const bSizeBtns = overlay.querySelectorAll('[data-buttonsize]');
            bSizeBtns.forEach(btn => {
                btn.onclick = (e) => {
                    settings.buttonSize = e.target.getAttribute('data-buttonsize');
                    updateSave();
                    render();
                };
            });

            const resetCareerBtn = overlay.querySelector('#cyber-reset-career-btn');
            if (resetCareerBtn) {
                resetCareerBtn.onclick = () => {
                    const isTr = (settings.language === 'tr');
                    if (confirm(isTr ? "Kariyerini ve profilini silmek istediğine emin misin? Bu işlem geri alınamaz." : "Are you sure you want to delete your career and profile? This cannot be undone.")) {
                        localStorage.removeItem('headSoccerSave');
                        localStorage.removeItem('headSoccerSave_backup');
                        if (window.audioManager) {
                            window.audioManager.playSFX('button_click');
                        }
                        alert(isTr ? "Oyun sıfırlandı. Yeniden başlatılıyor." : "Game reset. Restarting.");
                        overlay.remove();
                        window.location.reload();
                    }
                };
            }

            const avatarBtn = overlay.querySelector('#cyber-avatar-btn');
            if (avatarBtn) {
                avatarBtn.onclick = () => {
                    const picker = document.createElement('div');
                    picker.id = 'cyber-avatar-picker';
                    picker.style.position = 'absolute';
                    picker.style.top = '50%';
                    picker.style.left = '50%';
                    picker.style.transform = 'translate(-50%, -50%)';
                    picker.style.background = '#0b1120';
                    picker.style.border = '2px solid #db2777';
                    picker.style.borderRadius = '12px';
                    picker.style.padding = '20px';
                    picker.style.zIndex = '20000';
                    picker.style.boxShadow = '0 0 30px rgba(219, 39, 119, 0.5)';
                    picker.style.textAlign = 'center';
                    
                    picker.innerHTML = `
                        <div style="font-size: 18px; font-weight: 900; color: #fff; margin-bottom: 15px; font-family: sans-serif;">AVATAR SEÇ</div>
                        <div style="display: flex; gap: 15px; justify-content: center; margin-bottom: 20px;">
                            <span class="avatar-option" data-exp="neutral" style="font-size: 40px; cursor: pointer; border: 2px solid transparent; border-radius: 8px; padding: 5px;">😐</span>
                            <span class="avatar-option" data-exp="angry" style="font-size: 40px; cursor: pointer; border: 2px solid transparent; border-radius: 8px; padding: 5px;">😠</span>
                            <span class="avatar-option" data-exp="sad" style="font-size: 40px; cursor: pointer; border: 2px solid transparent; border-radius: 8px; padding: 5px;">😢</span>
                            <span class="avatar-option" data-exp="crying" style="font-size: 40px; cursor: pointer; border: 2px solid transparent; border-radius: 8px; padding: 5px;">😭</span>
                        </div>
                        <button class="btn-link-account" id="cyber-avatar-close-btn" style="background: #334155; border-color: #475569; width: 100px; color: #fff; font-weight: bold; padding: 6px 12px; cursor: pointer; border-radius: 6px;">KAPAT</button>
                    `;
                    
                    overlay.appendChild(picker);
                    
                    picker.querySelectorAll('.avatar-option').forEach(opt => {
                        const exp = opt.getAttribute('data-exp');
                        if (profile.expression === exp) {
                            opt.style.borderColor = '#db2777';
                            opt.style.background = '#1e1b4b';
                        }
                        opt.onclick = () => {
                            profile.expression = exp;
                            updateSave();
                            picker.remove();
                            render(); // Re-render settings screen to show new avatar face
                        };
                    });
                    
                    picker.querySelector('#cyber-avatar-close-btn').onclick = () => {
                        picker.remove();
                    };
                };
            }

            const trBtn = overlay.querySelector('#lang-tr-btn');
            if (trBtn) {
                trBtn.onclick = () => {
                    settings.language = 'tr';
                    if (window.Localization && typeof window.Localization.setLanguage === 'function') {
                        window.Localization.setLanguage('tr');
                    }
                    updateSave();
                    render();
                };
            }
            const enBtn = overlay.querySelector('#lang-en-btn');
            if (enBtn) {
                enBtn.onclick = () => {
                    settings.language = 'en';
                    if (window.Localization && typeof window.Localization.setLanguage === 'function') {
                        window.Localization.setLanguage('en');
                    }
                    updateSave();
                    render();
                };
            }

            const editBtn = overlay.querySelector('#cyber-username-edit-btn');
            const display = overlay.querySelector('#cyber-username-display');
            if (editBtn && display) {
                display.textContent = profile.username || profile.name;
                const startEdit = () => {
                    const input = document.createElement('input');
                    input.type = 'text';
                    input.className = 'username-edit-input';
                    input.value = profile.username || profile.name;
                    input.maxLength = 12;
                    display.parentNode.replaceChild(input, display);
                    editBtn.style.display = 'none';
                    input.focus();

                    const finishEdit = () => {
                        const val = input.value.trim().substring(0, 12);
                        if (val.length > 0) {
                            profile.username = val;
                            profile.name = val; // Also update name for fallback
                            updateSave();
                            if (this.nameText) this.nameText.setText(val + " ✏️");
                            if (this.navNameText) this.navNameText.setText(val);
                        }
                        render();
                    };

                    input.onkeydown = (e) => {
                        if (e.key === 'Enter') finishEdit();
                        if (e.key === 'Escape') render();
                    };
                    input.onblur = finishEdit;
                };

                editBtn.onclick = startEdit;
                display.onclick = startEdit;
            }

            const turkish = settings.language === 'tr';
            overlay.querySelector('#row-help').onclick = () => window.alert(turkish
                ? 'Hareket etmek için sahada joystick alanını sürükle. Şut gücünü ayarlamak için ŞUT düğmesini basılı tutup bırak. PAS ve KOŞ düğmeleri takım oyununu destekler.'
                : 'Drag in the joystick area to move. Hold and release SHOOT to control power. Use PASS and SPRINT to build your attack.');
            overlay.querySelector('#row-privacy').onclick = () => window.alert(turkish
                ? 'Takma ad, ayarlar ve kariyer kaydı cihazda saklanır. Furio FC bu bilgileri bir sunucuya göndermez. Tüm verileri silmek için Android ayarlarından uygulama verilerini temizle.'
                : 'Your nickname, settings and career save are stored on your device. Furio FC does not send them to a server. Clear app data in Android settings to delete them.');
        };

        render();
        document.body.appendChild(overlay);
    }

    openNameEditModal() {
        // 1. Phaser Background Dim
        const bg = this.add.rectangle(this.width / 2, this.height / 2, this.width, this.height, 0x000000, 0.7)
            .setInteractive(); // Block clicks below

        this.activeModal = {
            destroy: () => saveAndClose()
        };

        const title = this.add.text(this.width / 2, this.height / 2 - 80, "İSMİNİ YAZ", {
            font: '700 33px sans-serif', fill: '#fff'
        }).setOrigin(0.5);

        // 2. HTML Input Overlay
        const input = document.createElement('input');
        input.type = 'text';
        input.value = window.gameState.player.name;
        input.maxLength = 12;
        input.style.position = 'absolute';
        input.style.top = '50%';
        input.style.left = '50%';
        input.style.transform = 'translate(-50%, -50%)';
        input.style.padding = '10px 20px';
        input.style.fontSize = '24px';
        input.style.fontFamily = 'sans-serif, sans-serif';
        input.style.fontWeight = 'bold';
        input.style.color = '#fff';
        input.style.background = '#1e293b';
        input.style.border = '2px solid #38bdf8';
        input.style.borderRadius = '8px';
        input.style.textAlign = 'center';
        input.style.width = '300px';
        input.style.zIndex = '1000';

        document.body.appendChild(input);

        // Focus instantly
        setTimeout(() => input.focus(), 10);

        // Hint text declared BEFORE saveAndClose so it's in scope inside the closure
        const hint = this.add.text(this.width / 2, this.height / 2 + 60, "Kaydetmek için ENTER'a bas", {
            font: '16px sans-serif', fill: '#94a3b8'
        }).setOrigin(0.5);

        // Save Function
        const saveAndClose = () => {
            const val = input.value.trim().substring(0, 12);
            if (val.length > 0) {
                window.gameState.player.name = val;
                if (window.SaveManager) window.SaveManager.save();
                if (this.nameText) this.nameText.setText(val + " ✏️");
                if (this.navNameText) this.navNameText.setText(val);
            }
            // Cleanup
            document.body.removeChild(input);
            bg.destroy();
            title.destroy();
            hint.destroy();
            this.activeModal = null;
        };

        // Events
        input.onkeydown = (e) => {
            if (e.key === 'Enter') saveAndClose();
        };

        // Click outside (on bg) to close/save
        bg.on('pointerdown', () => saveAndClose());
    }

    showExitConfirmation() {
        if (this.activeModal) return;

        const overlay = this.add.rectangle(0, 0, this.width, this.height, 0x000000, 0.8)
            .setOrigin(0).setInteractive().setDepth(5000);
        
        const modal = this.add.container(this.width / 2, this.height / 2).setDepth(5001);
        const bg = this.add.graphics();
        bg.fillStyle(0x0f172a, 1);
        bg.lineStyle(2, 0xff00ff, 1);
        bg.fillRoundedRect(-200, -100, 400, 200, 16);
        bg.strokeRoundedRect(-200, -100, 400, 200, 16);
        
        const text = this.add.text(0, -30, 'Oyundan çıkmak istiyor musunuz?', {
            font: '700 20px sans-serif', fill: '#ffffff', align: 'center', wordWrap: { width: 360 }
        }).setOrigin(0.5);

        const btnYes = this.createButton(-100, 40, 150, 45, 'EVET', 0xef4444, () => {
            if (window.Capacitor && window.Capacitor.Plugins && window.Capacitor.Plugins.App) {
                window.Capacitor.Plugins.App.exitApp();
            }
        });

        const btnNo = this.createButton(100, 40, 150, 45, 'HAYIR', 0x3b82f6, () => {
            modal.destroy();
            overlay.destroy();
            this.activeModal = null;
        });

        modal.add([bg, text, btnYes, btnNo]);
        this.activeModal = modal;
    }

    startCareer() {
        this.scene.start('CareerWorldScene');
    }

    getMascot(league) { return '🏆'; } // Stub
}
