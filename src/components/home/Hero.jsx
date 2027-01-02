import vguLogo from '../../assets/vgu_logo.png';
import React, { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { motion } from 'framer-motion';
import { Flame, Volume2, VolumeX, Zap } from 'lucide-react';
import img15 from '../../assets/img15.jpeg';
import img16 from '../../assets/img16.jpeg';
import burnAudioSrc from '../../assets/audio/burn.mp3';
import thunderAudioSrc from '../../assets/audio/thunderstorm.mp3';
import FireCanvas from './FireCanvas';
import './Home.css';

const STRIKE_DURATION = 0.72;
const BURN_DURATION = 5.2;

export default function Hero({ onLaunched }) {
  const [phase, setPhase] = useState('locked'); // 'locked' | 'striking' | 'burning' | 'revealed'
  const [muted, setMuted] = useState(false);

  const heroRef = useRef(null);
  const coverRef = useRef(null);
  const fireBandRef = useRef(null);
  const lightningRef = useRef(null);
  const flashRef = useRef(null);
  const impactRef = useRef(null);
  const smokeRef = useRef(null);

  const progressRef = useRef(0);
  const strikeRef = useRef(0);
  const thunderAudioRef = useRef(null);
  const burnAudioRef = useRef(null);
  const tlRef = useRef(null);

  useEffect(() => {
    const html = document.documentElement;
    const body = document.body;
    const prevHtmlOverflow = html.style.overflow;
    const prevBodyOverflow = body.style.overflow;

    const isRevealed = phase === 'revealed';
    html.dataset.panacheLaunchLocked = isRevealed ? 'false' : 'true';
    html.style.overflow = isRevealed ? prevHtmlOverflow || '' : 'hidden';
    body.style.overflow = isRevealed ? prevBodyOverflow || '' : 'hidden';

    return () => {
      delete html.dataset.panacheLaunchLocked;
      html.style.overflow = prevHtmlOverflow || '';
      body.style.overflow = prevBodyOverflow || '';
    };
  }, [phase]);

  useEffect(() => {
    return () => {
      tlRef.current?.kill();
      [thunderAudioRef.current, burnAudioRef.current].forEach((audio) => {
        if (!audio) return;
        audio.pause();
        audio.currentTime = 0;
      });
    };
  }, []);

  const stopAudio = (audioRef, duration = 0.4) => {
    const audio = audioRef.current;
    if (!audio) return;
    gsap.to(audio, {
      volume: 0,
      duration,
      onComplete: () => {
        audio.pause();
        audio.currentTime = 0;
      },
    });
  };

  const playSafe = async (audio) => {
    try {
      await audio.play();
    } catch {
      // Ignore autoplay block
    }
  };

  const handleLaunch = async () => {
    if (phase !== 'locked') return;
    setPhase('striking');

    const thunder = new Audio(thunderAudioSrc);
    thunder.loop = true;
    thunder.muted = muted;
    thunder.volume = 0.95;
    thunderAudioRef.current = thunder;

    const burn = new Audio(burnAudioSrc);
    burn.loop = true;
    burn.muted = muted;
    burn.volume = 0;
    burnAudioRef.current = burn;

    await playSafe(thunder);

    const state = { p: -0.18, strike: 0 };
    progressRef.current = 0;
    strikeRef.current = 0;

    tlRef.current = gsap.timeline({
      onComplete: () => {
        stopAudio(burnAudioRef, 0.5);
        strikeRef.current = 0;
        setPhase('revealed');
        onLaunched?.();
      },
    });

    tlRef.current
      .to(flashRef.current, { opacity: 0.72, duration: 0.035, ease: 'power4.out' }, 0.02)
      .to(flashRef.current, { opacity: 0, duration: 0.09, ease: 'power3.out' }, 0.06)
      .fromTo(
        lightningRef.current,
        { opacity: 0, scaleY: 0.35 },
        { opacity: 1, scaleY: 1, duration: 0.055, ease: 'expo.out' },
        0.03
      )
      .to(flashRef.current, { opacity: 0.42, duration: 0.03, ease: 'power2.out' }, 0.14)
      .to(flashRef.current, { opacity: 0, duration: 0.12, ease: 'power2.out' }, 0.17)
      .to(impactRef.current, { opacity: 0.85, scale: 1.25, duration: 0.12, ease: 'power3.out' }, 0.05)
      .fromTo(
        smokeRef.current,
        { opacity: 0, y: 18, scale: 0.95 },
        { opacity: 0.52, y: -42, scale: 1.22, duration: 0.65, ease: 'power1.out' },
        0.08
      )
      .to(
        state,
        {
          strike: 0.85,
          duration: 0.09,
          ease: 'power3.out',
          onUpdate: () => {
            strikeRef.current = state.strike;
          },
        },
        0.05
      )
      .to(lightningRef.current, { opacity: 0, duration: 0.16, ease: 'power2.out' }, 0.22)
      .to(impactRef.current, { opacity: 0, duration: 0.35, ease: 'power2.out' }, 0.26)
      .to(
        state,
        {
          strike: 0,
          duration: 0.38,
          ease: 'power2.out',
          onUpdate: () => {
            strikeRef.current = state.strike;
          },
        },
        0.25
      )
      .to(
        heroRef.current,
        {
          keyframes: [
            { x: -7, y: 4, duration: 0.035 },
            { x: 8, y: -4, duration: 0.035 },
            { x: -4, y: 2, duration: 0.035 },
            { x: 0, y: 0, duration: 0.05 },
          ],
          repeat: 2,
          ease: 'none',
        },
        0.05
      )
      .add(() => {
        setPhase('burning');
        playSafe(burn);
        stopAudio(thunderAudioRef, 0.55);
        gsap.to(burn, { volume: 0.92, duration: 0.55 });
      }, STRIKE_DURATION)
      .to(
        state,
        {
          p: 1.25,
          duration: BURN_DURATION,
          ease: 'power1.inOut',
          onUpdate: () => {
            const pct = `${(state.p * 100).toFixed(2)}%`;
            progressRef.current = gsap.utils.clamp(0, 1, (state.p + 0.18) / 1.43);
            if (coverRef.current) coverRef.current.style.setProperty('--burn-pos', pct);
            if (fireBandRef.current) fireBandRef.current.style.setProperty('--burn-pos', pct);
          },
        },
        STRIKE_DURATION
      )
      .to(smokeRef.current, { opacity: 0, duration: 0.8 }, STRIKE_DURATION + 0.2);
  };

  const toggleMute = (e) => {
    e.stopPropagation();
    const next = !muted;
    setMuted(next);
    if (thunderAudioRef.current) thunderAudioRef.current.muted = next;
    if (burnAudioRef.current) burnAudioRef.current.muted = next;
  };

  const isOverlayVisible = phase !== 'revealed';

  return (
    <section
      ref={heroRef}
      className={`burn-hero phase-${phase}`}
      aria-label="Panache S17 Launch Hero"
    >
      {(phase === 'striking' || phase === 'burning') && (
        <button
          type="button"
          className="audio-toggle-btn"
          onClick={toggleMute}
          aria-label={muted ? 'Unmute launch audio' : 'Mute launch audio'}
        >
          {muted ? <VolumeX size={18} /> : <Volume2 size={18} />}
        </button>
      )}

      <div
        className="hero-after-layer hp-hero hp-hero--revealed"
        id="home"
        style={{ '--hp-hero-bg': `url(${img16})` }}
      >
        <motion.div
          className="hp-hero-inner"
          initial={{ opacity: 0, y: 24, scale: 0.98 }}
          animate={
            phase === 'burning' || phase === 'revealed'
              ? { opacity: 1, y: 0, scale: 1 }
              : { opacity: 0, y: 24, scale: 0.98 }
          }
          transition={{ duration: 0.85, delay: 0.9, ease: [0.22, 1, 0.36, 1] }}
        >
          <img className="hp-logo" src={vguLogo} alt="PANACHE S17 logo" />

          <p className="hp-eyebrow">
            <i className="hp-dot" />VGU STUDENT COUNCIL PRESENTS · SEASON 17
          </p>

          <p className="hp-tagline">
            THREE REALMS. ONE CAMPUS. <span>ENDLESS ENERGY.</span>
          </p>

          <p className="hp-sub">
            A celebration of culture, sports, technology and the people who make it unforgettable.
          </p>

          <div className="hp-actions">
            <motion.a
              className="hp-btn hp-gold hp-btn--hero"
              href="#events"
              whileHover={{ scale: 1.04, y: -2 }}
              whileTap={{ scale: 0.97 }}
            >
              Explore the festival ↘
            </motion.a>
            <motion.a
              className="hp-btn hp-glass hp-btn--hero"
              href="#about"
              whileHover={{ scale: 1.04, y: -2 }}
              whileTap={{ scale: 0.97 }}
            >
              Discover Panache
            </motion.a>
          </div>

          <p className="hp-meta">✦ VGU JAIPUR · ✦ 2027 · ✦ SEASON 17</p>
        </motion.div>

        <a className="hp-scroll" href="#events" aria-label="Scroll to explore">
          <span className="hp-scroll__mouse" />
          <span className="hp-scroll__label">SCROLL</span>
        </a>
      </div>

      {isOverlayVisible && (
        <div
          ref={coverRef}
          className="hero-before-layer"
          style={{ backgroundImage: `url(${img15})` }}
        >
          <div className="before-content">
            <p className="before-kicker">Curtain Call For S16</p>
            <h1 className="before-heading">
              Panache S16 Ends.
              <span>Enter S17.</span>
            </h1>

            <motion.button
              type="button"
              className="launch-cta"
              onClick={handleLaunch}
              disabled={phase !== 'locked'}
              whileHover={phase === 'locked' ? { scale: 1.05 } : undefined}
              whileTap={phase === 'locked' ? { scale: 0.97 } : undefined}
            >
              {phase === 'striking' ? <Zap size={22} /> : <Flame size={22} />}
              <span>
                {phase === 'locked'
                  ? 'Click To Launch S17'
                  : phase === 'striking'
                    ? 'Striking...'
                    : 'Igniting S17...'}
              </span>
            </motion.button>
          </div>
        </div>
      )}

      {isOverlayVisible && (
        <>
          <div ref={flashRef} className="thunder-flash" aria-hidden="true" />
          <svg
            ref={lightningRef}
            className="lightning-bolt-svg"
            viewBox="0 0 1000 1000"
            preserveAspectRatio="none"
            aria-hidden="true"
          >
            <defs>
              <filter id="bolt-glow" x="-30%" y="-20%" width="160%" height="140%">
                <feGaussianBlur stdDeviation="6" result="blur" />
                <feMerge>
                  <feMergeNode in="blur" />
                  <feMergeNode in="SourceGraphic" />
                </feMerge>
              </filter>
            </defs>
            <path
              d="M500,0 L486,125 L522,220 L474,350 L516,470 L468,615 L528,745 L488,885 L506,1000"
              fill="none"
              stroke="rgba(165, 215, 255, 0.55)"
              strokeWidth="12"
              strokeLinecap="round"
              strokeLinejoin="round"
              filter="url(#bolt-glow)"
            />
            <path
              d="M500,0 L486,125 L522,220 L474,350 L516,470 L468,615 L528,745 L488,885 L506,1000"
              fill="none"
              stroke="#f4faff"
              strokeWidth="3.2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <path
              d="M522,220 L578,288 L602,348 M474,350 L414,412 L392,468 M516,470 L568,538 M468,615 L425,672"
              fill="none"
              stroke="rgba(195, 230, 255, 0.65)"
              strokeWidth="1.6"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
          <div ref={impactRef} className="thunder-impact-bottom" aria-hidden="true" />
          <div ref={smokeRef} className="smoke-plume-layer" aria-hidden="true" />
        </>
      )}

      {isOverlayVisible && (
        <>
          <div ref={fireBandRef} className="burn-flame-front" aria-hidden="true" />
          <FireCanvas
            active={phase === 'striking' || phase === 'burning'}
            progressRef={progressRef}
            strikeRef={strikeRef}
          />
        </>
      )}
    </section>
  );
}