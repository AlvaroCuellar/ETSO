const duration = 3200;

/** Drive the counters and every stroke from the same clock, once per page visit. */
export function drawHero(section: HTMLElement, group: HTMLElement, update: (progress: number) => void) {
	const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
	const animations: Animation[] = [];
	let frame = 0;
	let observer: IntersectionObserver | undefined;
	let finished = false;

	function stop() {
		finished = true;
		observer?.disconnect();
		cancelAnimationFrame(frame);
		animations.forEach((animation) => animation.cancel());
		motion.removeEventListener('change', finish);
	}
	function finish() {
		stop();
		update(1);
	}
	function start() {
		if (finished) return;
		observer?.disconnect();
		try {
			draw();
		} catch {
			// If a browser cannot animate SVG geometry, reveal all values and artwork.
			finish();
		}
	}
	function draw() {
		const startTime = Number(document.timeline.currentTime ?? performance.now());
		const paths = section.querySelectorAll<SVGGeometryElement>(
			'[data-hero-icon] :is(circle,line,path,polyline,rect)'
		);
		for (const shape of paths) {
			const length = shape.getTotalLength() + 1;
			const strokeDasharray = length + ' ' + length;
			const opacity = shape.hasAttribute('data-small') ? 0 : 0.45;
			const animation = shape.animate([
				{ strokeDasharray, strokeDashoffset: length, fillOpacity: 0, opacity },
				{ strokeDasharray, strokeDashoffset: 0, fillOpacity: 1, opacity: 1 }
			], { duration, easing: 'cubic-bezier(.27,.18,.23,.95)', fill: 'backwards' });
			animations.push(animation);
			animation.startTime = startTime;
		}
		const tick = (now: number) => {
			const linear = Math.max(0, Math.min(1, (now - startTime) / duration));
			if (linear >= 1) return finish();
			update(1 - (1 - linear) ** 2);
			frame = requestAnimationFrame(tick);
		};
		frame = requestAnimationFrame(tick);
	}
	if (motion.matches || !('animate' in Element.prototype)) {
		update(1);
		return;
	}
	update(0);
	motion.addEventListener('change', finish);
	if ('IntersectionObserver' in window) {
		observer = new IntersectionObserver((entries) => {
			if (entries.some((entry) => entry.isIntersecting)) start();
		});
		observer.observe(group);
		const chest = section.querySelector('svg[data-hero-icon]');
		if (chest) observer.observe(chest);
	} else start();
	return stop;
}
