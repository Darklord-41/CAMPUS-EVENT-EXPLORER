// Intro banner placed above the event list.
function HeroSection() {
  return (
    <section className="hero" aria-labelledby="hero-title">
      <div className="accent-bar" aria-hidden="true" />
      <h1 id="hero-title" className="hero-title">
        Find your next big idea.
      </h1>
      <p className="hero-subtitle">
        Discover workshops, build nights, and tech talks happening across campus.
      </p>
    </section>
  )
}

export default HeroSection
