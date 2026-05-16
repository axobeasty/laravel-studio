import type { DesignerElement } from '../types/designer'

export interface BladeExportOptions {
  pageTitle: string
  layout: string | null
  useTailwindCdn: boolean
}

export function elementsToHtml(elements: DesignerElement[]): string {
  return elements.map(renderElement).join('\n')
}

export function buildBladeDocument(
  elements: DesignerElement[],
  options: BladeExportOptions
): string {
  const body = elementsToHtml(elements)
  const title = escapeHtml(options.pageTitle || 'Page')

  if (options.layout) {
    const layout = options.layout.replace(/\./g, '/')
    return `@extends('${layout}')

@section('title', '${title}')

@section('content')
${body}
@endsection
`
  }

  const tailwind = options.useTailwindCdn
    ? '<script src="https://cdn.tailwindcss.com"></script>'
    : ''

  return `<!DOCTYPE html>
<html lang="ru">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${title}</title>
  ${tailwind}
</head>
<body class="bg-white text-gray-900">
${body}
</body>
</html>
`
}

function renderElement(el: DesignerElement): string {
  const p = el.props
  switch (el.type) {
    case 'hero':
      return `<section class="py-20 px-6 ${alignClass(p.align)}" style="background:${escapeAttr(p.bg || '#1e3a5f')};color:#fff">
  <div class="max-w-4xl mx-auto">
    <h1 class="text-4xl md:text-5xl font-bold mb-4">${escapeHtml(p.title || '')}</h1>
    <p class="text-xl opacity-90 mb-8">${escapeHtml(p.subtitle || '')}</p>
    <a href="${escapeAttr(p.buttonHref || '#')}" class="inline-block px-8 py-3 bg-white text-gray-900 rounded-lg font-semibold">${escapeHtml(p.buttonText || '')}</a>
  </div>
</section>`
    case 'section':
      return `<section style="padding:${p.padding || '48'}px 24px;background:${escapeAttr(p.bg || '#ffffff')}">
  <div class="max-w-5xl mx-auto">
    ${p.title ? `<h2 class="text-2xl font-bold mb-6">${escapeHtml(p.title)}</h2>` : ''}
  </div>
</section>`
    case 'container':
      return `<div class="mx-auto px-4" style="max-width:${p.maxWidth || '1200'}px;padding:${p.padding || '24'}px"></div>`
    case 'heading': {
      const lvl = p.level || '2'
      return `<h${lvl} class="font-bold mb-4 ${alignClass(p.align)}" style="color:${escapeAttr(p.color || '#111827')}">${escapeHtml(p.text || 'Заголовок')}</h${lvl}>`
    }
    case 'paragraph':
      return `<p class="mb-4 leading-relaxed ${alignClass(p.align)}" style="color:${escapeAttr(p.color || '#4b5563')}">${escapeHtml(p.text || '')}</p>`
    case 'button':
      return `<div class="${alignClass(p.align)} mb-4"><a href="${escapeAttr(p.href || '#')}" class="inline-block px-6 py-2.5 rounded-lg font-medium ${buttonClass(p.variant)}">${escapeHtml(p.text || 'Кнопка')}</a></div>`
    case 'link':
      return `<a href="${escapeAttr(p.href || '#')}" class="text-blue-600 hover:underline mb-4 inline-block">${escapeHtml(p.text || 'Ссылка')}</a>`
    case 'image':
      return `<img src="${escapeAttr(p.src || '')}" alt="${escapeAttr(p.alt || '')}" class="max-w-full mb-4 ${p.rounded === 'true' ? 'rounded-lg' : ''}" />`
    case 'input':
      return `<div class="mb-4 max-w-md"><label class="block text-sm font-medium mb-1">${escapeHtml(p.label || '')}</label><input type="${escapeAttr(p.inputType || 'text')}" name="${escapeAttr(p.name || '')}" placeholder="${escapeAttr(p.placeholder || '')}" class="w-full border rounded-lg px-3 py-2" /></div>`
    case 'textarea':
      return `<div class="mb-4 max-w-md"><label class="block text-sm font-medium mb-1">${escapeHtml(p.label || '')}</label><textarea name="${escapeAttr(p.name || '')}" rows="${escapeAttr(p.rows || '4')}" placeholder="${escapeAttr(p.placeholder || '')}" class="w-full border rounded-lg px-3 py-2"></textarea></div>`
    case 'navbar':
      return `<nav class="flex flex-wrap gap-6 p-4 bg-gray-100 rounded-lg mb-6"><a href="/" class="font-bold">${escapeHtml(p.brand || '')}</a><a href="#">${escapeHtml(p.link1 || '')}</a><a href="#">${escapeHtml(p.link2 || '')}</a><a href="#">${escapeHtml(p.link3 || '')}</a></nav>`
    case 'footer':
      return `<footer class="mt-12 py-8 border-t flex justify-between text-sm text-gray-600"><span>${escapeHtml(p.text || '')}</span><span>${escapeHtml(p.links || '')}</span></footer>`
    case 'card': {
      const img = p.image
        ? `<img src="${escapeAttr(p.image)}" alt="" class="w-full h-40 object-cover" />`
        : ''
      return `<div class="border rounded-lg shadow-sm max-w-sm mb-4 overflow-hidden">${img}<div class="p-6"><h3 class="text-xl font-semibold mb-2">${escapeHtml(p.title || '')}</h3><p class="text-gray-600">${escapeHtml(p.text || '')}</p></div></div>`
    }
    case 'columns':
      return `<div class="grid grid-cols-1 md:grid-cols-2 gap-6 mb-4"><div class="p-4 bg-gray-50 rounded-lg">${escapeHtml(p.col1 || '')}</div><div class="p-4 bg-gray-50 rounded-lg">${escapeHtml(p.col2 || '')}</div></div>`
    case 'grid3':
      return `<div class="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4"><div class="p-4 bg-gray-50 rounded-lg">${escapeHtml(p.col1 || '')}</div><div class="p-4 bg-gray-50 rounded-lg">${escapeHtml(p.col2 || '')}</div><div class="p-4 bg-gray-50 rounded-lg">${escapeHtml(p.col3 || '')}</div></div>`
    case 'list': {
      const items = (p.items || '').split('\n').filter(Boolean)
      const tag = p.ordered === 'true' ? 'ol' : 'ul'
      const lis = items.map((i) => `  <li>${escapeHtml(i)}</li>`).join('\n')
      return `<${tag} class="mb-4 pl-6 ${p.ordered === 'true' ? 'list-decimal' : 'list-disc'}">\n${lis}\n</${tag}>`
    }
    case 'alert':
      return `<div class="p-4 rounded-lg border mb-4 ${alertClass(p.variant)}">${escapeHtml(p.message || '')}</div>`
    case 'badge':
      return `<span class="inline-block px-3 py-1 rounded-full text-sm text-white mb-4" style="background:${escapeAttr(p.color || '#2563eb')}">${escapeHtml(p.text || '')}</span>`
    case 'divider':
      return `<hr class="my-6 border-gray-300 ${p.style === 'dashed' ? 'border-dashed' : ''}" />`
    case 'spacer':
      return `<div style="height:${p.height || '32'}px" aria-hidden="true"></div>`
    default:
      return `<!-- ${el.type} -->`
  }
}

function escapeHtml(s: string): string {
  return s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
}

function escapeAttr(s: string): string {
  return escapeHtml(s).replace(/"/g, '&quot;')
}

function alignClass(align?: string): string {
  if (align === 'center') return 'text-center'
  if (align === 'right') return 'text-right'
  return 'text-left'
}

function buttonClass(variant?: string): string {
  if (variant === 'secondary') return 'bg-gray-600 text-white'
  if (variant === 'outline') return 'border-2 border-blue-600 text-blue-600'
  return 'bg-blue-600 text-white'
}

function alertClass(variant?: string): string {
  const m: Record<string, string> = {
    info: 'bg-blue-50 border-blue-200 text-blue-800',
    success: 'bg-green-50 border-green-200 text-green-800',
    warning: 'bg-yellow-50 border-yellow-200 text-yellow-800',
    error: 'bg-red-50 border-red-200 text-red-800'
  }
  return m[variant || 'info'] || m.info
}
