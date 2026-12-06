import { PORTFOLIO_DEMOS as projects } from '../data/portfolioDemos';

export function PortfolioShowcase() {
  return (
    <section
      id="projetos"
      className="editorial-section surface-alabaster portfolio-showcase"
      data-surface="alabaster"
      aria-labelledby="portfolio-showcase-title"
    >
      <div className="editorial-container">
        <span className="section-index-label">Portfólio KemaLab</span>
        <h2 id="portfolio-showcase-title" className="editorial-heading-dark">Projetos para explorar</h2>
        <div className="portfolio-showcase-grid portfolio-showcase-grid--multiple">
          {projects.map((project) => (
            <article className="portfolio-showcase-card" key={project.id}>
              <img
                src={project.image}
                alt={`Prévia do site ${project.title}`}
                loading="lazy"
              />
              <div className="portfolio-showcase-copy">
                <p className="portfolio-showcase-tag">Demonstração</p>
                <p className="portfolio-showcase-type">{project.type}</p>
                <h3>{project.title}</h3>
                <p>{project.description}</p>
                <a href={project.link}>Ver site de demonstração</a>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
