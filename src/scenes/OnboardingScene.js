class OnboardingScene extends Phaser.Scene {
    constructor() {
        super('OnboardingScene');
    }

    create() {
        const turkish = window.gameState.settings.language === 'tr';
        const form = document.createElement('form');
        form.className = 'career-entry';
        form.innerHTML = `
            <div class="career-entry__card">
                <h1>FURIO FC</h1>
                <p>${turkish ? 'Kulübünü seç ve ilk 3’e 3 maçına çık.' : 'Choose your club and play your first 3v3 match.'}</p>
                <label for="career-nickname">${turkish ? 'Takma ad' : 'Nickname'}</label>
                <input id="career-nickname" name="nickname" type="text" maxlength="12"
                    autocomplete="off" placeholder="${turkish ? 'Kaptan' : 'Captain'}">
                <button type="submit">${turkish ? 'KULÜBÜMÜ SEÇ' : 'CHOOSE MY CLUB'}</button>
            </div>`;
        document.body.appendChild(form);
        this.events.once('shutdown', () => form.remove());

        form.addEventListener('submit', event => {
            event.preventDefault();
            const player = window.gameState.player;
            const nickname = form.elements.nickname.value.trim() || (turkish ? 'Kaptan' : 'Captain');
            player.username = nickname;
            player.name = nickname;
            player.onboardingComplete = true;
            window.SaveManager.save();
            this.scene.start('CareerWorldScene');
        });
    }
}
