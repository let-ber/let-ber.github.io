// Медленно падающий снег на canvas, без библиотек
(function () {
    const canvas = document.getElementById('ny-snow');
    const ctx = canvas && canvas.getContext('2d');
    if (!ctx) return;

    // не показываем движение тем, кто отключил анимации в системе
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
    let width = 0, height = 0, flakes = [], frame = 0, last = 0;

    const random = (min, max) => min + Math.random() * (max - min);

    function createFlake() {
        const r = random(1.2, 3.8);
        return {
            x: random(0, width),
            y: random(0, height),
            r: r,
            speed: 10 + r * 9,          // px в секунду: крупные падают быстрее
            sway: random(6, 18),
            phase: random(0, Math.PI * 2),
            alpha: random(0.45, 0.85)
        };
    }

    function resize() {
        const ratio = window.devicePixelRatio || 1;
        const oldWidth = width, oldHeight = height;
        width = canvas.clientWidth;
        height = canvas.clientHeight;
        canvas.width = width * ratio;
        canvas.height = height * ratio;
        ctx.setTransform(ratio, 0, 0, ratio, 0, 0);

        const count = Math.min(110, Math.max(35, Math.round(width / 12)));
        // при скрытии адресной строки на телефоне снег не должен «прыгать»
        flakes.forEach(f => {
            f.x *= width / oldWidth;
            f.y *= height / oldHeight;
        });
        while (flakes.length < count) flakes.push(createFlake());
        flakes.length = count;
    }

    function draw(time) {
        const dt = Math.min((time - (last || time)) / 1000, 0.05);
        last = time;
        ctx.clearRect(0, 0, width, height);

        for (const f of flakes) {
            f.y += f.speed * dt;
            f.phase += 0.6 * dt;
            if (f.y > height + f.r) {
                f.y = -f.r;
                f.x = random(0, width);
            }
            ctx.beginPath();
            ctx.arc(f.x + Math.sin(f.phase) * f.sway, f.y, f.r, 0, Math.PI * 2);
            // голубоватый оттенок: белый снег не виден на светлом фоне
            ctx.fillStyle = 'rgba(150, 184, 214, ' + f.alpha + ')';
            ctx.fill();
        }
        frame = requestAnimationFrame(draw);
    }

    function toggle() {
        cancelAnimationFrame(frame);
        last = 0;
        ctx.clearRect(0, 0, width, height);
        if (!reduced.matches) frame = requestAnimationFrame(draw);
    }

    window.addEventListener('resize', resize);
    if (reduced.addEventListener) reduced.addEventListener('change', toggle);

    resize();
    toggle();
})();
