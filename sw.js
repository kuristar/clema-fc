'use strict';

// 캐시된 HTML, 인증 토큰 또는 운영 데이터가 남지 않도록 Cache Storage를 사용하지 않는다.
self.addEventListener('install', event => event.waitUntil(self.skipWaiting()));
self.addEventListener('activate', event => event.waitUntil(self.clients.claim()));

self.addEventListener('fetch', event => {
    const request = event.request;
    const url = new URL(request.url);

    // 프로젝트 경로 하위의 페이지 이동만 처리한다.
    // Supabase API, 인증 요청, CDN 리소스 등은 브라우저 기본 네트워크 정책을 그대로 사용한다.
    if (request.method !== 'GET' || request.mode !== 'navigate' ||
        url.origin !== self.location.origin || !url.href.startsWith(self.registration.scope)) return;

    // 업데이트된 HTML을 이용하고, 개인 데이터를 오프라인 저장하지 않는다.
    event.respondWith(fetch(request, { cache: 'no-store' }).catch(() => new Response(
        '<!doctype html><html lang="ko"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>끌레마 FC</title><style>body{background:#0b1117;color:#f1f5f9;font:16px system-ui;display:grid;place-items:center;min-height:100vh;margin:0}main{text-align:center;padding:24px}h1{font-size:24px}p{color:#cbd5e1;line-height:1.6}button{border:0;border-radius:12px;background:#047857;color:#fff;padding:12px 24px;font:bold 15px system-ui}</style></head><body><main><h1>끌레마 FC</h1><p>인터넷 연결을 확인해 주세요.<br>선수 및 경기 정보 관리는 인터넷 연결이 필요합니다.</p><button type="button" onclick="location.reload()">다시 시도</button></main></body></html>',
        { status: 503, headers: { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-store' } }
    )));
});
