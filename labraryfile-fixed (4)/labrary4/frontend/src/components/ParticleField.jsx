export default function ParticleField({ count = 26 }) {
  const particles = Array.from({ length: count }).map((_, i) => {
    const size = Math.random() * 3 + 1
    const colors = ['#90c11e', '#38bdf8', '#f472b6', '#b0d42d']
    const color = colors[i % colors.length]
    const style = {
      width: size,
      height: size,
      top: `${Math.random() * 100}%`,
      right: `${Math.random() * 100}%`,
      background: `radial-gradient(circle, ${color}, transparent)`,
      animationDuration: `${18 + Math.random() * 20}s`,
      animationDelay: `${Math.random() * -20}s`,
      opacity: 0.35 + Math.random() * 0.4,
    }
    return <span key={i} className="particle" style={style} />
  })
  return <div className="particles">{particles}</div>
}
