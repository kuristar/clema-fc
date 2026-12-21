(() => {
    'use strict';

    let pendingPrompt = null;
    let prompting = false;
    let installed = false;

    const displayMode = window.matchMedia('(display-mode: standalone)');
    const buttons = ['installGateBtn', 'installHeaderBtn'].map(id => document.getElementById(id));
    const dialog = document.getElementById('installHelpDialog');
    const isStandalone = () => installed || displayMode.matches || navigator.standalone === true;
    const isIOS = () => /iPad|iPhone|iPod/i.test(navigator.userAgent) ||
        (/Macintosh/i.test(navigator.userAgent) && navigator.maxTouchPoints > 1);
    const isAndroid = () => /Android/i.test(navigator.userAgent);
    const isFile = () => location.protocol === 'file:' || location.protocol === 'content:';
    const installableContext = () => !isFile() && window.isSecureContext;

    function updateButtons() {
        buttons.forEach(button => {
            button.hidden = isStandalone();
            button.disabled = prompting;
        });
    }

    // Chrome 및 Chromium 계열에서 브라우저가 제공한 설치 프롬프트를 준비한다.
    window.addEventListener('beforeinstallprompt', event => {
        event.preventDefault();
        pendingPrompt = event;
        updateButtons();
    });

    window.addEventListener('appinstalled', () => {
        pendingPrompt = null;
        installed = true;
        updateButtons();
        if (typeof showToast === 'function') showToast('끌레마 FC 앱이 설치되었습니다.', 'success');
    });

    if (displayMode.addEventListener) displayMode.addEventListener('change', updateButtons);
    else if (displayMode.addListener) displayMode.addListener(updateButtons);

    function showInstallHelp() {
        const msg = document.getElementById('installHelpMessage');
        const steps = document.getElementById('installHelpSteps');
        const note = document.getElementById('installHelpNote');
        let list;

        if (!installableContext()) {
            msg.textContent = '앱 설치를 위해 HTTPS 접속 주소가 필요합니다.';
            list = [
                'GitHub Pages에 업로드한 끌레마 FC 주소를 열어주세요.',
                '스마트폰에서는 Chrome 또는 Safari로 접속하세요.',
                '다시 앱 설치 버튼을 선택하세요.'
            ];
            note.textContent = '다운로드한 HTML 파일을 직접 열면 PWA 설치 기능은 동작하지 않습니다.';
        } else if (isIOS()) {
            msg.textContent = '아이폰·아이패드는 Safari의 홈 화면 추가 기능을 사용하세요.';
            list = [
                'Safari에서 현재 페이지를 여세요.',
                '공유 버튼을 누르세요.',
                '홈 화면에 추가를 선택하세요.',
                '웹 앱으로 열기 옵션이 있다면 활성화한 후 추가하세요.'
            ];
            note.textContent = '홈 화면에 추가된 끌레마 FC 아이콘으로 접속할 수 있습니다.';
        } else if (isAndroid()) {
            msg.textContent = '안드로이드에서는 Chrome의 앱 설치 기능을 사용하세요.';
            list = [
                'Chrome에서 현재 페이지를 여세요.',
                '오른쪽 위 더보기(⋮) 메뉴를 여세요.',
                '홈 화면에 추가 또는 앱 설치를 선택하세요.',
                '설치 확인을 눌러주세요.'
            ];
            note.textContent = '메뉴 이름은 기기와 브라우저 버전에 따라 다를 수 있습니다.';
        } else {
            msg.textContent = 'PC에서는 Chrome 또는 Edge에서 웹 앱으로 설치할 수 있습니다.';
            list = [
                '브라우저 주소창의 앱 설치 아이콘 또는 더보기(⋮) 메뉴를 여세요.',
                '끌레마 FC 설치 또는 이 사이트를 앱으로 설치를 선택하세요.',
                '필요한 경우 설치한 앱의 바탕화면 바로가기를 추가하세요.'
            ];
            note.textContent = '설치 메뉴가 없다면 주소창의 사이트 아이콘을 바탕화면으로 끌어 웹 바로가기를 만들 수 있습니다.';
        }

        steps.replaceChildren(...list.map(item => {
            const li = document.createElement('li');
            li.textContent = item;
            return li;
        }));
        if (!dialog.open) dialog.showModal();
    }

    async function requestInstall() {
        if (isStandalone() || prompting) return;

        if (!pendingPrompt) {
            showInstallHelp();
            return;
        }

        const promptEvent = pendingPrompt;
        pendingPrompt = null;
        prompting = true;
        updateButtons();

        try {
            await promptEvent.prompt();
            await promptEvent.userChoice;
            // 설치 완료 메시지는 실제 appinstalled 이벤트에서 표시한다.
        } catch (err) {
            console.warn('PWA install prompt:', err);
            showInstallHelp();
        } finally {
            prompting = false;
            updateButtons();
        }
    }

    buttons.forEach(button => button.addEventListener('click', requestInstall));
    document.getElementById('installHelpClose').addEventListener('click', () => dialog.close());
    updateButtons();

    // 브라우저가 설치 지원을 판단하도록 서비스 워커를 등록한다.
    // API, 인증 세션, 선수 데이터는 서비스 워커에서 캐시하지 않는다.
    if (installableContext() && 'serviceWorker' in navigator) {
        window.addEventListener('load', () => {
            navigator.serviceWorker.register('./sw.js', { scope: './' })
                .catch(err => console.warn('PWA service worker:', err));
        });
    }
})();
