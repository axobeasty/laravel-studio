import type { DesignerElement, ElementDefinition, ElementType } from '../types/designer'

export const ELEMENT_DEFINITIONS: ElementDefinition[] = [
  {
    type: 'hero',
    label: 'Hero-Р±Р»РѕРє',
    icon: 'в­ђ',
    category: 'layout',
    defaultProps: {
      title: 'Р”РѕР±СЂРѕ РїРѕР¶Р°Р»РѕРІР°С‚СЊ',
      subtitle: 'РЎРѕР·РґР°Р№С‚Рµ СЃР°Р№С‚ Р±РµР· РєРѕРґР°',
      buttonText: 'РќР°С‡Р°С‚СЊ',
      buttonHref: '#',
      align: 'center',
      bg: '#1e3a5f'
    },
    propSchema: [
      { key: 'title', label: 'Р—Р°РіРѕР»РѕРІРѕРє', type: 'text' },
      { key: 'subtitle', label: 'РџРѕРґР·Р°РіРѕР»РѕРІРѕРє', type: 'textarea' },
      { key: 'buttonText', label: 'РўРµРєСЃС‚ РєРЅРѕРїРєРё', type: 'text' },
      { key: 'buttonHref', label: 'РЎСЃС‹Р»РєР° РєРЅРѕРїРєРё', type: 'text' },
      {
        key: 'align',
        label: 'Р’С‹СЂР°РІРЅРёРІР°РЅРёРµ',
        type: 'select',
        options: [
          { value: 'left', label: 'РЎР»РµРІР°' },
          { value: 'center', label: 'РџРѕ С†РµРЅС‚СЂСѓ' },
          { value: 'right', label: 'РЎРїСЂР°РІР°' }
        ]
      },
      { key: 'bg', label: 'Р¤РѕРЅ', type: 'color' }
    ]
  },
  {
    type: 'section',
    label: 'РЎРµРєС†РёСЏ',
    icon: 'в–­',
    category: 'layout',
    defaultProps: { title: 'РЎРµРєС†РёСЏ', padding: '48', bg: '#ffffff' },
    propSchema: [
      { key: 'title', label: 'Р—Р°РіРѕР»РѕРІРѕРє СЃРµРєС†РёРё', type: 'text' },
      { key: 'padding', label: 'РћС‚СЃС‚СѓРї (px)', type: 'number' },
      { key: 'bg', label: 'Р¤РѕРЅ', type: 'color' }
    ]
  },
  {
    type: 'container',
    label: 'РљРѕРЅС‚РµР№РЅРµСЂ',
    icon: 'в–ў',
    category: 'layout',
    defaultProps: { maxWidth: '1200', padding: '24' },
    propSchema: [
      { key: 'maxWidth', label: 'РњР°РєСЃ. С€РёСЂРёРЅР° (px)', type: 'number' },
      { key: 'padding', label: 'Р’РЅСѓС‚СЂ. РѕС‚СЃС‚СѓРї (px)', type: 'number' }
    ]
  },
  {
    type: 'columns',
    label: '2 РєРѕР»РѕРЅРєРё',
    icon: 'в–Ґ',
    category: 'layout',
    defaultProps: { col1: 'РљРѕР»РѕРЅРєР° 1', col2: 'РљРѕР»РѕРЅРєР° 2', gap: '24' },
    propSchema: [
      { key: 'col1', label: 'РљРѕР»РѕРЅРєР° 1', type: 'textarea' },
      { key: 'col2', label: 'РљРѕР»РѕРЅРєР° 2', type: 'textarea' },
      { key: 'gap', label: 'Р—Р°Р·РѕСЂ (px)', type: 'number' }
    ]
  },
  {
    type: 'grid3',
    label: '3 РєРѕР»РѕРЅРєРё',
    icon: 'в–¦',
    category: 'layout',
    defaultProps: { col1: 'Р‘Р»РѕРє 1', col2: 'Р‘Р»РѕРє 2', col3: 'Р‘Р»РѕРє 3', gap: '16' },
    propSchema: [
      { key: 'col1', label: 'РљРѕР»РѕРЅРєР° 1', type: 'text' },
      { key: 'col2', label: 'РљРѕР»РѕРЅРєР° 2', type: 'text' },
      { key: 'col3', label: 'РљРѕР»РѕРЅРєР° 3', type: 'text' },
      { key: 'gap', label: 'Р—Р°Р·РѕСЂ (px)', type: 'number' }
    ]
  },
  {
    type: 'spacer',
    label: 'РћС‚СЃС‚СѓРї',
    icon: 'в†•',
    category: 'layout',
    defaultProps: { height: '32' },
    propSchema: [{ key: 'height', label: 'Р’С‹СЃРѕС‚Р° (px)', type: 'number' }]
  },
  {
    type: 'divider',
    label: 'Р Р°Р·РґРµР»РёС‚РµР»СЊ',
    icon: 'вЂ”',
    category: 'layout',
    defaultProps: { style: 'solid' },
    propSchema: [
      {
        key: 'style',
        label: 'РЎС‚РёР»СЊ',
        type: 'select',
        options: [
          { value: 'solid', label: 'РЎРїР»РѕС€РЅР°СЏ' },
          { value: 'dashed', label: 'РџСѓРЅРєС‚РёСЂ' }
        ]
      }
    ]
  },
  {
    type: 'heading',
    label: 'Р—Р°РіРѕР»РѕРІРѕРє',
    icon: 'H',
    category: 'content',
    defaultProps: { text: 'Р—Р°РіРѕР»РѕРІРѕРє', level: '2', align: 'left', color: '#111827' },
    propSchema: [
      { key: 'text', label: 'РўРµРєСЃС‚', type: 'text' },
      {
        key: 'level',
        label: 'РЈСЂРѕРІРµРЅСЊ',
        type: 'select',
        options: ['1', '2', '3', '4', '5', '6'].map((v) => ({ value: v, label: `H${v}` }))
      },
      {
        key: 'align',
        label: 'Р’С‹СЂР°РІРЅРёРІР°РЅРёРµ',
        type: 'select',
        options: [
          { value: 'left', label: 'РЎР»РµРІР°' },
          { value: 'center', label: 'РџРѕ С†РµРЅС‚СЂСѓ' },
          { value: 'right', label: 'РЎРїСЂР°РІР°' }
        ]
      },
      { key: 'color', label: 'Р¦РІРµС‚', type: 'color' }
    ]
  },
  {
    type: 'paragraph',
    label: 'РўРµРєСЃС‚',
    icon: 'В¶',
    category: 'content',
    defaultProps: { text: 'Р’РІРµРґРёС‚Рµ С‚РµРєСЃС‚ РїР°СЂР°РіСЂР°С„Р°вЂ¦', align: 'left', color: '#4b5563' },
    propSchema: [
      { key: 'text', label: 'РўРµРєСЃС‚', type: 'textarea' },
      {
        key: 'align',
        label: 'Р’С‹СЂР°РІРЅРёРІР°РЅРёРµ',
        type: 'select',
        options: [
          { value: 'left', label: 'РЎР»РµРІР°' },
          { value: 'center', label: 'РџРѕ С†РµРЅС‚СЂСѓ' },
          { value: 'right', label: 'РЎРїСЂР°РІР°' }
        ]
      },
      { key: 'color', label: 'Р¦РІРµС‚', type: 'color' }
    ]
  },
  {
    type: 'list',
    label: 'РЎРїРёСЃРѕРє',
    icon: 'вЂў',
    category: 'content',
    defaultProps: { items: 'РџСѓРЅРєС‚ 1\nРџСѓРЅРєС‚ 2\nРџСѓРЅРєС‚ 3', ordered: 'false' },
    propSchema: [
      { key: 'items', label: 'РџСѓРЅРєС‚С‹ (РїРѕ СЃС‚СЂРѕРєРµ)', type: 'textarea' },
      {
        key: 'ordered',
        label: 'РќСѓРјРµСЂР°С†РёСЏ',
        type: 'select',
        options: [
          { value: 'false', label: 'РњР°СЂРєРµСЂС‹' },
          { value: 'true', label: 'Р¦РёС„СЂС‹' }
        ]
      }
    ]
  },
  {
    type: 'alert',
    label: 'РЈРІРµРґРѕРјР»РµРЅРёРµ',
    icon: '!',
    category: 'content',
    defaultProps: { message: 'Р’Р°Р¶РЅРѕРµ СЃРѕРѕР±С‰РµРЅРёРµ', variant: 'info' },
    propSchema: [
      { key: 'message', label: 'РўРµРєСЃС‚', type: 'textarea' },
      {
        key: 'variant',
        label: 'РўРёРї',
        type: 'select',
        options: [
          { value: 'info', label: 'РРЅС„Рѕ' },
          { value: 'success', label: 'РЈСЃРїРµС…' },
          { value: 'warning', label: 'РџСЂРµРґСѓРїСЂРµР¶РґРµРЅРёРµ' },
          { value: 'error', label: 'РћС€РёР±РєР°' }
        ]
      }
    ]
  },
  {
    type: 'badge',
    label: 'Р‘РµР№РґР¶',
    icon: 'в—†',
    category: 'content',
    defaultProps: { text: 'РќРѕРІРѕРµ', color: '#2563eb' },
    propSchema: [
      { key: 'text', label: 'РўРµРєСЃС‚', type: 'text' },
      { key: 'color', label: 'Р¦РІРµС‚', type: 'color' }
    ]
  },
  {
    type: 'button',
    label: 'РљРЅРѕРїРєР°',
    icon: 'в–Ј',
    category: 'content',
    defaultProps: { text: 'РќР°Р¶РјРё РјРµРЅСЏ', href: '#', variant: 'primary', align: 'left' },
    propSchema: [
      { key: 'text', label: 'РўРµРєСЃС‚', type: 'text' },
      { key: 'href', label: 'РЎСЃС‹Р»РєР°', type: 'text' },
      {
        key: 'variant',
        label: 'РЎС‚РёР»СЊ',
        type: 'select',
        options: [
          { value: 'primary', label: 'РћСЃРЅРѕРІРЅР°СЏ' },
          { value: 'secondary', label: 'Р’С‚РѕСЂРёС‡РЅР°СЏ' },
          { value: 'outline', label: 'РљРѕРЅС‚СѓСЂ' }
        ]
      },
      {
        key: 'align',
        label: 'Р’С‹СЂР°РІРЅРёРІР°РЅРёРµ',
        type: 'select',
        options: [
          { value: 'left', label: 'РЎР»РµРІР°' },
          { value: 'center', label: 'РџРѕ С†РµРЅС‚СЂСѓ' },
          { value: 'right', label: 'РЎРїСЂР°РІР°' }
        ]
      }
    ]
  },
  {
    type: 'link',
    label: 'РЎСЃС‹Р»РєР°',
    icon: 'рџ”—',
    category: 'content',
    defaultProps: { text: 'РџРѕРґСЂРѕР±РЅРµРµ', href: '#' },
    propSchema: [
      { key: 'text', label: 'РўРµРєСЃС‚', type: 'text' },
      { key: 'href', label: 'URL', type: 'text' }
    ]
  },
  {
    type: 'card',
    label: 'РљР°СЂС‚РѕС‡РєР°',
    icon: 'рџѓЏ',
    category: 'content',
    defaultProps: { title: 'Р—Р°РіРѕР»РѕРІРѕРє', text: 'РћРїРёСЃР°РЅРёРµ РєР°СЂС‚РѕС‡РєРё', image: '' },
    propSchema: [
      { key: 'title', label: 'Р—Р°РіРѕР»РѕРІРѕРє', type: 'text' },
      { key: 'text', label: 'РўРµРєСЃС‚', type: 'textarea' },
      { key: 'image', label: 'URL РёР·РѕР±СЂР°Р¶РµРЅРёСЏ', type: 'text', placeholder: 'РЅРµРѕР±СЏР·Р°С‚РµР»СЊРЅРѕ' }
    ]
  },
  {
    type: 'image',
    label: 'РР·РѕР±СЂР°Р¶РµРЅРёРµ',
    icon: 'рџ–ј',
    category: 'media',
    defaultProps: { src: 'https://placehold.co/800x400', alt: 'РР·РѕР±СЂР°Р¶РµРЅРёРµ', rounded: 'true' },
    propSchema: [
      { key: 'src', label: 'URL', type: 'text' },
      { key: 'alt', label: 'РџРѕРґРїРёСЃСЊ', type: 'text' },
      {
        key: 'rounded',
        label: 'РЎРєСЂСѓРіР»РµРЅРёРµ',
        type: 'select',
        options: [
          { value: 'true', label: 'Р”Р°' },
          { value: 'false', label: 'РќРµС‚' }
        ]
      }
    ]
  },
  {
    type: 'input',
    label: 'РџРѕР»Рµ РІРІРѕРґР°',
    icon: 'в–­',
    category: 'forms',
    defaultProps: { label: 'Email', placeholder: 'you@example.com', inputType: 'email', name: 'email' },
    propSchema: [
      { key: 'label', label: 'РџРѕРґРїРёСЃСЊ', type: 'text' },
      { key: 'name', label: 'РРјСЏ РїРѕР»СЏ', type: 'text' },
      { key: 'placeholder', label: 'РџРѕРґСЃРєР°Р·РєР°', type: 'text' },
      {
        key: 'inputType',
        label: 'РўРёРї',
        type: 'select',
        options: [
          { value: 'text', label: 'РўРµРєСЃС‚' },
          { value: 'email', label: 'Email' },
          { value: 'password', label: 'РџР°СЂРѕР»СЊ' },
          { value: 'number', label: 'Р§РёСЃР»Рѕ' }
        ]
      }
    ]
  },
  {
    type: 'textarea',
    label: 'РўРµРєСЃС‚РѕРІР°СЏ РѕР±Р»Р°СЃС‚СЊ',
    icon: 'в–¤',
    category: 'forms',
    defaultProps: { label: 'РЎРѕРѕР±С‰РµРЅРёРµ', placeholder: 'Р’Р°С€ С‚РµРєСЃС‚вЂ¦', name: 'message', rows: '4' },
    propSchema: [
      { key: 'label', label: 'РџРѕРґРїРёСЃСЊ', type: 'text' },
      { key: 'name', label: 'РРјСЏ РїРѕР»СЏ', type: 'text' },
      { key: 'placeholder', label: 'РџРѕРґСЃРєР°Р·РєР°', type: 'text' },
      { key: 'rows', label: 'РЎС‚СЂРѕРє', type: 'number' }
    ]
  },
  {
    type: 'navbar',
    label: 'РњРµРЅСЋ',
    icon: 'в°',
    category: 'navigation',
    defaultProps: { brand: 'РњРѕР№ СЃР°Р№С‚', link1: 'Р“Р»Р°РІРЅР°СЏ', link2: 'Рћ РЅР°СЃ', link3: 'РљРѕРЅС‚Р°РєС‚С‹' },
    propSchema: [
      { key: 'brand', label: 'Р‘СЂРµРЅРґ', type: 'text' },
      { key: 'link1', label: 'РЎСЃС‹Р»РєР° 1', type: 'text' },
      { key: 'link2', label: 'РЎСЃС‹Р»РєР° 2', type: 'text' },
      { key: 'link3', label: 'РЎСЃС‹Р»РєР° 3', type: 'text' }
    ]
  },
  {
    type: 'footer',
    label: 'РџРѕРґРІР°Р»',
    icon: 'в–¬',
    category: 'navigation',
    defaultProps: { text: 'В© 2026 РњРѕР№ СЃР°Р№С‚', links: 'РџРѕР»РёС‚РёРєР° | РЈСЃР»РѕРІРёСЏ' },
    propSchema: [
      { key: 'text', label: 'РўРµРєСЃС‚', type: 'text' },
      { key: 'links', label: 'РЎСЃС‹Р»РєРё', type: 'text' }
    ]
  }
]

const CATEGORY_LABELS: Record<ElementDefinition['category'], string> = {
  layout: 'РњР°РєРµС‚',
  content: 'РљРѕРЅС‚РµРЅС‚',
  media: 'РњРµРґРёР°',
  forms: 'Р¤РѕСЂРјС‹',
  navigation: 'РќР°РІРёРіР°С†РёСЏ'
}

export function getCategoryLabel(category: ElementDefinition['category']): string {
  return CATEGORY_LABELS[category]
}

export function getElementDefinition(type: ElementType): ElementDefinition | undefined {
  return ELEMENT_DEFINITIONS.find((d) => d.type === type)
}

export function getDefaultProps(type: ElementType): Record<string, string> {
  const def = getElementDefinition(type)
  return def ? { ...def.defaultProps } : {}
}
