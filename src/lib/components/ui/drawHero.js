// This function also runs inline as the server-rendered header is parsed.
// Keep it self-contained and leave the DOM structure intact for hydration.
/** @param {HTMLElement & {stopHero?: () => void}} section */
export default function drawHero(section) {
	if (section.stopHero) return section.stopHero;
	const group = section.querySelector('[data-hero-group]');
	const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
	if (!group || motion.matches || !Element.prototype.animate) return;

	const duration = 3200;
	const format = new Intl.NumberFormat(document.documentElement.lang || 'es-ES');
	const counters = /** @type {NodeListOf<HTMLElement>} */ (section.querySelectorAll('[data-hero-count]'));
	/** @type {Animation[]} */
	const animations = [];
	/** @type {IntersectionObserver | undefined} */
	let observer;
	let frame = 0;
	let finished = false;
	section.stopHero = stop;
	function stop() {
		finished = true;
		observer?.disconnect();
		cancelAnimationFrame(frame);
		motion.removeEventListener('change', stop);
		for (const animation of animations) animation.cancel();
		animations.length = 0;
		delete section.dataset.heroPhase;
		for (const el of counters) el.style.removeProperty('--figure');
	}
	function start() {
		if (finished) return;
		observer?.disconnect();
		try {
			section.dataset.heroPhase = 'drawing';
			const startTime = Number(document.timeline.currentTime ?? performance.now());
			// A single connected path per figure. Move faster where the pen
			// retraces an existing line to reach the next branch.
			const lines = /** @type {NodeListOf<SVGPathElement>} */ (section.querySelectorAll('[data-hero-line]'));
			for (const line of lines) {
				const parts = (line.dataset.heroLine || '').split('|');
				let path = '';
				let length = 0;
				let weight = 0;
				const points = [{ length, weight }];
				for (const [i, part] of parts.entries()) {
					path += part;
					line.setAttribute('d', path);
					const end = line.getTotalLength();
					weight += (end - length) * (i % 2 ? 0.045 : 1);
					length = end;
					points.push({ length, weight });
				}
				const chest = line.closest('svg')?.querySelector('[data-hero-finish]');
				const span = chest ? duration - 200 : duration;
				const dash = length + 0.01;
				const frames = points.map(p => ({
					strokeDasharray: dash + ' ' + dash,
					strokeDashoffset: dash - p.length,
					offset: p.weight / weight
				}));
				const animation = line.animate(frames, {
					duration: span, easing: 'cubic-bezier(.27,.18,.23,.95)', fill: 'both'
				});
				animations.push(animation);
				animation.startTime = startTime;
				if (chest) {
					const color = chest.animate([{ opacity: 0 }, { opacity: 1 }],
						{ delay: span, duration: duration - span, fill: 'both' });
					animations.push(color);
					color.startTime = startTime;
				}
			}
			/** @param {number} now */
			function tick(now) {
				const linear = Math.max(0, Math.min(1, (now - startTime) / duration));
				if (linear >= 1) return stop();
				const progress = 1 - (1 - linear) ** 2;
				for (const el of counters) {
					// The catalog may refresh while the group is offscreen or counting.
					const target = Number(el.dataset.heroCount);
					el.style.setProperty('--figure', JSON.stringify(format.format(Math.floor(target * progress))));
				}
				frame = requestAnimationFrame(tick);
			}
			frame = requestAnimationFrame(tick);
		} catch {
			stop();
		}
	}
	const chest = section.querySelector('svg[data-hero-icon]');
	/** @param {Element} el */
	function visible(el) {
		const box = el.getBoundingClientRect();
		return box.top < window.innerHeight && box.bottom > 0;
	}
	motion.addEventListener('change', stop);
	if (visible(group) || (chest && visible(chest)) || !('IntersectionObserver' in window)) start();
	else {
		section.dataset.heroPhase = 'waiting';
		observer = new IntersectionObserver((entries) => {
			if (entries.some((entry) => entry.isIntersecting)) start();
		}, { rootMargin: '20px 0px' });
		observer.observe(group);
		if (chest) observer.observe(chest);
	}
	return stop;
}
