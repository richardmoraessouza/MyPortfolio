import { useState, useEffect, useRef } from "react";
import { useLanguage } from "../../hooks/LanguageContext";
import { translations } from "../../hooks/translations";
import ThemeToggle from "../../components/ThemeToggle/ThemeToggle";
import LanguageToggle from "../../components/LanguageToggle/LanguageToggle";
import styles from "./Header.module.css";
import Navegacao from "../../components/Navegacao/Navegacao";

// Dados estáticos fora do componente — não dependem de props/estado,
// então não precisam ser recriados a cada render (o efeito de "digitação"
// do nome, por ex., causa ~26 renders seguidos).
const NAV_HREFS = [
  { href: "#home", key: "home" },
  { href: "#sobre_mim", key: "about" },
  { href: "#tecnologias", key: "technologies" },
  { href: "#projetos", key: "projects" },
  { href: "#contatos", key: "contact" },
];

const DUST_PARTICLES = [
  { size:3, top:"10%", left:"20%", dur:"5s",   delay:"0s",   tx:"4px",  ty:"-6px", op:0.6, color:"rgba(255,140,40,0.8)"  },
  { size:2, top:"18%", left:"75%", dur:"6.5s", delay:"1s",   tx:"-3px", ty:"-5px", op:0.5, color:"rgba(255,100,20,0.7)"  },
  { size:4, top:"72%", left:"14%", dur:"4.5s", delay:"1.5s", tx:"5px",  ty:"4px",  op:0.6, color:"rgba(255,160,60,0.75)" },
  { size:2, top:"80%", left:"76%", dur:"7s",   delay:"0.5s", tx:"-4px", ty:"3px",  op:0.4, color:"rgba(255,80,10,0.6)"   },
  { size:5, top:"48%", left:"4%",  dur:"5.5s", delay:"2.2s", tx:"6px",  ty:"-3px", op:0.35,color:"rgba(255,120,30,0.5)"  },
  { size:2, top:"38%", left:"91%", dur:"4.8s", delay:"1.8s", tx:"-2px", ty:"-6px", op:0.5, color:"rgba(255,180,80,0.7)"  },
  { size:3, top:"90%", left:"48%", dur:"6s",   delay:"0.3s", tx:"3px",  ty:"5px",  op:0.45,color:"rgba(220,80,0,0.6)"    },
];

const NOME_COMPLETO = "Richard Moraes Souza";
const TYPING_SPEED = 100;

function Header() {
  const [nome, setNome] = useState("");
  const { language } = useLanguage();
  const t = translations[language];
  const [modal, setModal] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const scrollTicking = useRef(false);

  const abrirModal = () => setModal(prev => !prev);

  useEffect(() => {
    let index = 0;
    const interval = setInterval(() => {
      if (index < NOME_COMPLETO.length) {
        setNome(NOME_COMPLETO.slice(0, index + 1));
        index++;
      } else {
        clearInterval(interval);
      }
    }, TYPING_SPEED);
    return () => clearInterval(interval);
  }, []);

  // Scroll listener "passive" + throttle via requestAnimationFrame:
  // evita rodar a lógica de scroll dezenas de vezes por frame enquanto
  // o usuário rola a página (antes rodava sem nenhum controle).
  useEffect(() => {
    const onScroll = () => {
      if (!scrollTicking.current) {
        window.requestAnimationFrame(() => {
          setScrolled(window.scrollY > 20);
          scrollTicking.current = false;
        });
        scrollTicking.current = true;
      }
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <header id="home" className={styles.header}>
      {modal && <Navegacao />}

      {/* ── NAVBAR ── */}
      <nav className={`${styles.navegacao} ${scrolled ? styles.navegacaoScrolled : ""}`}>
        <div className={styles.navLogo}>
          <span className={styles.navLogoDot} />
          RM
        </div>

        <ul className={styles.navLinks}>
          {NAV_HREFS.map(({ href, key }) => (
            <li key={href}>
              <a href={href} className={styles.navLink}>{t[key]}</a>
            </li>
          ))}
        </ul>

        <div className={styles.navRight}>
          <div className={styles.controlsGroup}>
            <ThemeToggle />
            <LanguageToggle />
          </div>
          <button onClick={abrirModal} className={styles.hamburger} aria-label="Menu">
            <span /><span /><span />
          </button>
        </div>
      </nav>

      {/* ── HERO ── */}
      <div className={styles.apresentacao}>

        {/* esquerda: texto */}
        <section className={styles.comeco}>
          <span className={styles.badge}>
            <span className={styles.badgeDot} />
            &lt;Desenvolvedor Full Stack /&gt;
          </span>

          <h1>{nome}<span className={styles.cursor}>|</span></h1>

          <div className={styles.redes_socias}>
            <a
              href="https://www.linkedin.com/in/richard-moraes-souza/"
              target="_blank" rel="noopener noreferrer"
              className={`${styles.btn} ${styles.linkedin}`}
            >
              <i className="bi bi-linkedin" />
              LinkedIn
            </a>
            <a
              href="https://github.com/richardmoraessouza"
              target="_blank" rel="noopener noreferrer"
              className={`${styles.btn} ${styles.github}`}
            >
              <i className="bi bi-github" />
              GitHub
            </a>
            <a
              href="Richard Moraes Souza - Desenvolvedor Full Stack Júnior.pdf"
              target="_blank" rel="noopener noreferrer"
              className={`${styles.btn} ${styles.curriculo}`}
            >
              <i className="bi bi-file-earmark-pdf" />
              Currículo
            </a>
          </div>
        </section>

        {/* direita: buraco negro realista */}
        <section className={styles.orbita}>

          {/* horizonte de eventos */}
          <div className={styles.anelOrbita} />

          {/* disco de acreção achatado */}
          <div className={styles.discoAcrecao} />

          {/* foto atrás do horizonte — é a imagem LCP da página,
              então carrega com prioridade alta e sem lazy-load */}
          <div className={styles.centro}>
            <img
              src="/image/eu.jpg"
              alt="Richard Moraes Souza"
              className={styles.eu}
              width={380}
              height={380}
              loading="eager"
              fetchPriority="high"
            />
          </div>

          {/* poeira orbitando */}
          {DUST_PARTICLES.map((p, i) => (
            <div key={i} className={styles.particula} style={{
              width: p.size, height: p.size,
              top: p.top, left: p.left,
              background: p.color,
              boxShadow: `0 0 ${p.size * 3}px ${p.color}`,
              '--dur': p.dur, '--delay': p.delay,
              '--tx': p.tx, '--ty': p.ty, '--op': p.op,
            }} />
          ))}

        </section>

      </div>

      {/* scroll hint */}
      <div className={styles.scrollHint}>
        <span className={styles.scrollDot} />
      </div>
    </header>
  );
}

export default Header;