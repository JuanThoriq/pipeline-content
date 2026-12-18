import { useEffect, useRef } from 'react';

/**
 * Tilt 3D mengikuti pointer dengan requestAnimationFrame + smoothing (lerp).
 *
 * Kenapa begini: event pointermove bisa datang lebih cepat dari refresh rate
 * layar. Kalau kita set transform di setiap event, browser kerja berkali-kali
 * per frame. Di sini pointermove hanya mencatat target; satu loop rAF yang
 * menggerakkan transform sekali per frame (60fps), dan loop berhenti sendiri
 * saat posisi sudah sampai target atau pointer keluar.
 *
 * Pengaman performa & aksesibilitas:
 * - prefers-reduced-motion: tilt dimatikan total.
 * - pointer kasar (sentuh): tilt dimatikan, tidak ada hover di HP.
 * - transform hanya rotateX/rotateY (GPU-composited, tanpa layout/paint ulang).
 */
export function useTilt<T extends HTMLElement>(maxDeg = 7) {
  const ref = useRef<T | null>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    if (window.matchMedia('(pointer: coarse)').matches) return;

    let targetX = 0;
    let targetY = 0;
    let currentX = 0;
    let currentY = 0;
    let raf = 0;
    let running = false;

    const tick = () => {
      // Lerp 0.12: cukup halus terasa "melayang", cukup cepat tidak terasa lambat.
      currentX += (targetX - currentX) * 0.12;
      currentY += (targetY - currentY) * 0.12;
      el.style.transform = `rotateY(${currentX.toFixed(3)}deg) rotateX(${currentY.toFixed(3)}deg)`;
      if (Math.abs(targetX - currentX) > 0.01 || Math.abs(targetY - currentY) > 0.01) {
        raf = requestAnimationFrame(tick);
      } else {
        running = false;
        el.style.willChange = '';
      }
    };

    const start = () => {
      if (!running) {
        running = true;
        el.style.willChange = 'transform';
        raf = requestAnimationFrame(tick);
      }
    };

    const onMove = (e: PointerEvent) => {
      const r = el.getBoundingClientRect();
      targetX = ((e.clientX - r.left) / r.width - 0.5) * maxDeg * 2;
      targetY = -((e.clientY - r.top) / r.height - 0.5) * maxDeg * 2;
      start();
    };
    const onLeave = () => {
      targetX = 0;
      targetY = 0;
      start();
    };

    el.addEventListener('pointermove', onMove, { passive: true });
    el.addEventListener('pointerleave', onLeave);
    return () => {
      el.removeEventListener('pointermove', onMove);
      el.removeEventListener('pointerleave', onLeave);
      cancelAnimationFrame(raf);
    };
  }, [maxDeg]);

  return ref;
}

/**
 * Menjeda animasi CSS saat elemen di luar viewport (IntersectionObserver).
 * Animasi push-in/float yang tidak terlihat tetap membakar GPU kalau dibiarkan;
 * dengan ini hanya yang di layar yang bergerak.
 */
export function usePauseOffscreen<T extends HTMLElement>() {
  const ref = useRef<T | null>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el || typeof IntersectionObserver === 'undefined') return;
    const io = new IntersectionObserver(
      ([entry]) => el.classList.toggle('anim-paused', !entry.isIntersecting),
      { rootMargin: '80px' },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return ref;
}
