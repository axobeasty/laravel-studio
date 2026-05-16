import type { DesignerElement } from '../../types/designer'

const alertStyle: Record<string, string> = {
  info: '#dbeafe',
  success: '#dcfce7',
  warning: '#fef9c3',
  error: '#fee2e2'
}

export function ElementPreview({ element }: { element: DesignerElement }) {
  const p = element.props
  const align = p.align === 'center' ? 'center' : p.align === 'right' ? 'right' : 'left'

  switch (element.type) {
    case 'hero':
      return (
        <section
          className="preview-hero"
          style={{ background: p.bg || '#1e3a5f', textAlign: align as 'left' | 'center' | 'right' }}
        >
          <h1>{p.title}</h1>
          <p>{p.subtitle}</p>
          <span className="preview-btn preview-btn-light">{p.buttonText}</span>
        </section>
      )
    case 'section':
      return (
        <section className="preview-section" style={{ background: p.bg }}>
          {p.title && <h3>{p.title}</h3>}
        </section>
      )
    case 'heading': {
      const style = { color: p.color, textAlign: align as 'left' | 'center' | 'right' }
      const text = p.text || 'Заголовок'
      const lvl = p.level || '2'
      if (lvl === '1') return <h1 style={style}>{text}</h1>
      if (lvl === '3') return <h3 style={style}>{text}</h3>
      if (lvl === '4') return <h4 style={style}>{text}</h4>
      if (lvl === '5') return <h5 style={style}>{text}</h5>
      if (lvl === '6') return <h6 style={style}>{text}</h6>
      return <h2 style={style}>{text}</h2>
    }
    case 'paragraph':
      return (
        <p style={{ color: p.color, textAlign: align as 'left' | 'center' | 'right' }}>
          {p.text}
        </p>
      )
    case 'button':
      return (
        <div style={{ textAlign: align as 'left' | 'center' | 'right' }}>
          <span
            className={`preview-btn ${
              p.variant === 'outline' ? 'preview-btn-outline' : p.variant === 'secondary' ? 'preview-btn-secondary' : ''
            }`}
          >
            {p.text || 'Кнопка'}
          </span>
        </div>
      )
    case 'link':
      return <a className="preview-link">{p.text}</a>
    case 'image':
      return p.src ? (
        <img src={p.src} alt={p.alt} className={p.rounded === 'true' ? 'preview-img-round' : ''} />
      ) : (
        <div className="preview-img-placeholder">🖼 {p.alt || 'Изображение'}</div>
      )
    case 'input':
      return (
        <label className="preview-field">
          <span>{p.label}</span>
          <input readOnly placeholder={p.placeholder} />
        </label>
      )
    case 'textarea':
      return (
        <label className="preview-field">
          <span>{p.label}</span>
          <textarea readOnly rows={Number(p.rows) || 3} placeholder={p.placeholder} />
        </label>
      )
    case 'navbar':
      return (
        <nav className="preview-nav">
          <strong>{p.brand}</strong>
          <span>{p.link1}</span>
          <span>{p.link2}</span>
          <span>{p.link3}</span>
        </nav>
      )
    case 'footer':
      return (
        <footer className="preview-footer">
          <span>{p.text}</span>
          <span>{p.links}</span>
        </footer>
      )
    case 'card':
      return (
        <div className="preview-card">
          {p.image && <div className="preview-card-img" style={{ backgroundImage: `url(${p.image})` }} />}
          <strong>{p.title}</strong>
          <p>{p.text}</p>
        </div>
      )
    case 'columns':
      return (
        <div className="preview-cols preview-cols-2">
          <div>{p.col1}</div>
          <div>{p.col2}</div>
        </div>
      )
    case 'grid3':
      return (
        <div className="preview-cols preview-cols-3">
          <div>{p.col1}</div>
          <div>{p.col2}</div>
          <div>{p.col3}</div>
        </div>
      )
    case 'list': {
      const items = (p.items || '').split('\n').filter(Boolean)
      const Tag = p.ordered === 'true' ? 'ol' : 'ul'
      return (
        <Tag className="preview-list">
          {items.map((item, i) => (
            <li key={i}>{item}</li>
          ))}
        </Tag>
      )
    }
    case 'alert':
      return (
        <div className="preview-alert" style={{ background: alertStyle[p.variant || 'info'] }}>
          {p.message}
        </div>
      )
    case 'badge':
      return (
        <span className="preview-badge" style={{ background: p.color }}>
          {p.text}
        </span>
      )
    case 'divider':
      return <hr className={p.style === 'dashed' ? 'preview-hr-dashed' : ''} />
    case 'spacer':
      return <div style={{ height: Number(p.height) || 32 }} />
    case 'container':
      return <div className="preview-container">Контейнер</div>
    default:
      return <span className="preview-muted">{element.type}</span>
  }
}
