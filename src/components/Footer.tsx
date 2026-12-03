import poweredBy from '../assets/powered-by-prism-cortex.png'

export default function Footer() {
  return (
    <footer className="footer">
      <a href="https://prismcortex.net" target="_blank" rel="noopener">
        <img src={poweredBy} alt="Powered by Prism Cortex Solutions" width={360} height={85} loading="lazy" />
      </a>
    </footer>
  )
}
