// Catálogo único de NORTHON23.
// Lo usan tanto la tienda (src/App.jsx) como el servidor (api/), que recalcula
// el total a partir de estos precios: el navegador nunca decide cuánto se cobra.
//
// price: null  -> "Precio a consultar": se cotiza por WhatsApp y no se puede pagar en línea.
// image: null  -> se muestra una tarjeta NORTHON23 con el color elegido hasta tener foto propia.

const UNIFORM_COLORS = ['Negro', 'Azul Navy', 'Gris', 'Vino', 'Verde Pino', 'Beige', 'Blanco', 'Rosado Viejo'];
const SIZES = ['S', 'M', 'L', 'XL'];

export const PRODUCTS = [
  // ---------- POLARES ----------
  {
    id: 'polar-hombre',
    name: 'Chaqueta Polar Hombre',
    category: 'polares',
    badge: 'Más vendido',
    price: 2500,
    image: 'https://images.unsplash.com/photo-1544441893-675973e31985?auto=format&fit=crop&q=80&w=800',
    colors: ['Verde Oliva', 'Negro', 'Gris Oscuro', 'Gris Claro', 'Beige'],
    sizes: SIZES,
    description: 'Polar de alta densidad, suave y resistente. Para el día a día, la montaña o una escapada de fin de semana.',
    features: ['Cuello alto para mayor protección', 'Bolsillo en el pecho con cierre', 'Bolsillos laterales con cierre', 'Tela polar de alta calidad'],
  },
  {
    id: 'polar-mujer',
    name: 'Chaqueta Polar Mujer',
    category: 'polares',
    price: 130000,
    image: 'https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?auto=format&fit=crop&q=80&w=800',
    colors: ['Verde Botella', 'Negro', 'Gris', 'Beige', 'Azul Marino'],
    sizes: SIZES,
    description: 'Corte femenino en polar suave y cálido, con libertad de movimiento para el día a día y la montaña.',
    features: ['Cierre completo', 'Bolsillo en el pecho con cierre', 'Bolsillos laterales con cierre', 'Tela polar de alta calidad'],
  },
  {
    id: 'polar-personalizada',
    name: 'Polar Personalizada con Bordado',
    category: 'polares',
    badge: 'Personalizable',
    price: null,
    image: null,
    colors: ['Negro', 'Azul Navy', 'Gris', 'Rojo', 'Vino', 'Verde Pino', 'Rosado Viejo', 'Beige', 'Blanco', 'Azul Rey'],
    sizes: SIZES,
    description: 'Polar con el logo de tu empresa, tu nombre o tu diseño bordado. Ideal para equipos de trabajo, clínicas, familias y eventos.',
    features: ['Bordado de logo, nombre o diseño', 'Cálida y ligera para clima frío', 'Cremallera de alta calidad', 'Bolsillos laterales', 'Colores combinables para grupos'],
  },

  // ---------- CHAQUETAS ----------
  {
    id: 'chaqueta-alaska',
    name: 'Chaqueta Alaska',
    category: 'chaquetas',
    price: 185000,
    image: 'https://images.unsplash.com/photo-1551028719-00167b16eac5?auto=format&fit=crop&q=80&w=800',
    colors: ['Azul Oscuro', 'Negro', 'Gris', 'Verde Oliva', 'Beige'],
    sizes: SIZES,
    description: 'Chaqueta funcional, cómoda y resistente con forro térmico. Lista para la ciudad y la montaña.',
    features: ['Cuello alto para mayor protección', 'Bolsillo en el pecho con cierre', 'Bolsillos laterales con cierre', 'Ajuste en puños para un mejor calce'],
  },
  {
    id: 'chaqueta-goretex',
    name: 'Chaqueta Impermeable Gore-Tex',
    category: 'chaquetas',
    badge: 'Nuevo',
    price: 210000,
    image: 'https://images.unsplash.com/photo-1608256246200-53e635b5b65f?auto=format&fit=crop&q=80&w=800',
    colors: ['Rojo', 'Negro', 'Azul Navy', 'Verde Oliva', 'Café Claro'],
    sizes: SIZES,
    description: 'Impermeable y cortavientos: te mantiene seco y protegido del frío en lluvia y clima húmedo.',
    features: ['Tecnología impermeable', 'Capucha ajustable', 'Bolsillo en el pecho con cierre', 'Ajuste en puños', 'Cierres de alta resistencia'],
  },

  // ---------- CONJUNTOS ----------
  {
    id: 'conjunto-suplex',
    name: 'Conjunto en Paño Suplex',
    category: 'conjuntos',
    price: 140000,
    image: 'https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?auto=format&fit=crop&q=80&w=800',
    colors: ['Rosado Viejo', 'Verde Pino', 'Negro', 'Beige', 'Gris', 'Vino'],
    sizes: SIZES,
    description: 'Textura acanalada suave, elástica y resistente. Se adapta al cuerpo y mantiene su forma.',
    features: ['Tela paño suplex con elongación', 'Se ajusta al cuerpo sin perder la forma', 'Cómodo y ligero', 'Ideal para clima fresco o templado'],
  },
  {
    id: 'conjunto-piel-durazno',
    name: 'Conjunto en Piel de Durazno',
    category: 'conjuntos',
    badge: 'Nuevo',
    price: null,
    image: null,
    colors: ['Verde Pino', 'Rosado Viejo', 'Negro', 'Azul Oscuro', 'Gris', 'Vino'],
    sizes: SIZES,
    description: 'Chaqueta con capucha y pantalón en piel de durazno: suave al tacto, ligera y cálida. Para salir, viajar o estar en casa.',
    features: ['Suave al tacto', 'Cómodo y flexible', 'Ideal para clima fresco', 'Resistente y duradero'],
  },

  // ---------- ACCESORIOS ----------
  {
    id: 'pashmina-chales',
    name: 'Pashminas & Chales',
    category: 'accesorios',
    price: 65000,
    image: 'https://images.unsplash.com/photo-1601924994987-69e26d50dc26?auto=format&fit=crop&q=80&w=800',
    colors: ['Café a Rayas', 'Cuadros Beige y Negro', 'Gris Texturizado'],
    sizes: ['Única'],
    description: 'Suaves, versátiles y fáciles de combinar. Para el día a día, citas y eventos, en cualquier temporada.',
    features: ['Tejido suave y abrigador', 'Fácil de combinar', 'Para cualquier temporada'],
  },

  // ---------- UNIFORMES ANTIFLUIDOS ----------
  {
    id: 'antifluido-aqua',
    name: 'Uniforme Antifluido Aqua',
    category: 'uniformes',
    price: 145000,
    image: 'https://images.unsplash.com/photo-1584820927498-cfe5211fd8bf?auto=format&fit=crop&q=80&w=800',
    colors: UNIFORM_COLORS,
    sizes: SIZES,
    description: 'Blusa de cuello redondo con bolsillo y pantalón de cintura resortada. Ligero y fresco para largas jornadas.',
    features: ['Tela antifluido que repele líquidos', 'Bolsillo funcional en el pecho', 'Cintura resortada con cordón', 'Conserva forma y color tras cada lavado'],
  },
  {
    id: 'antifluido-polo',
    name: 'Uniforme Antifluido New Polo',
    category: 'uniformes',
    badge: 'Nuevo',
    price: 155000,
    image: 'https://images.unsplash.com/photo-1629909613654-28e377c37b09?auto=format&fit=crop&q=80&w=800',
    colors: ['Beige', 'Azul Navy', 'Gris', 'Verde Pino'],
    sizes: SIZES,
    description: 'Cuello tipo polo moderno y profesional, con pantalón cargo de bolsillos laterales.',
    features: ['Cuello tipo polo', 'Bolsillos frontales', 'Pantalón cargo con cintura resortada', 'Tela antifluido ligera y fresca'],
  },
  {
    id: 'antifluido-eva',
    name: 'Uniforme Antifluido Eva',
    category: 'uniformes',
    price: null,
    image: null,
    colors: UNIFORM_COLORS,
    sizes: SIZES,
    description: 'Cuello en V con detalles en contraste y pantalón con cordón. Cómodo y práctico para toda la jornada.',
    features: ['Cuello en V', 'Diseño práctico y funcional', 'Pantalón con cordón en contraste', 'Ideal para profesionales de la salud'],
  },
  {
    id: 'antifluido-amatista',
    name: 'Uniforme Antifluido Amatista',
    category: 'uniformes',
    price: null,
    image: null,
    colors: UNIFORM_COLORS,
    sizes: SIZES,
    description: 'Cuello con abertura en V moderna, bolsillo en el pecho y pantalón de cintura resortada.',
    features: ['Tela antifluido que repele líquidos', 'Detalle moderno en el cuello', 'Bolsillo funcional en el pecho', 'Cintura resortada con cordón'],
  },
  {
    id: 'antifluido-confort',
    name: 'Uniforme Antifluido Confort',
    category: 'uniformes',
    price: null,
    image: null,
    colors: UNIFORM_COLORS,
    sizes: SIZES,
    description: 'Cuello en V, bolsillos funcionales y pantalón con ajuste en cintura y bolsillos laterales.',
    features: ['Tela antifluido ligera y fresca', 'Bolsillos funcionales', 'Cintura con ajuste y bolsillos laterales', 'Conserva forma y color tras cada lavado'],
  },
];

export const MAX_QTY_PER_ITEM = 20;

export const CATEGORIES = [
  { id: 'todos', label: 'Todo' },
  { id: 'polares', label: 'Polares' },
  { id: 'chaquetas', label: 'Chaquetas' },
  { id: 'uniformes', label: 'Uniformes antifluidos' },
  { id: 'conjuntos', label: 'Conjuntos' },
  { id: 'accesorios', label: 'Pashminas & chales' },
];

// Muestras de color para los puntos de las tarjetas. Si falta un color, se usa gris.
export const COLOR_HEX = {
  'Verde Oliva': '#4b5130',
  'Negro': '#111111',
  'Gris': '#8a8d91',
  'Gris Oscuro': '#4a4c4f',
  'Gris Claro': '#b9b7b2',
  'Beige': '#d8c7a6',
  'Café Claro': '#b08a5f',
  'Verde Botella': '#0f3d33',
  'Azul Marino': '#1b2a4a',
  'Azul Oscuro': '#1c2c4c',
  'Azul Navy': '#1d2b4f',
  'Azul Rey': '#2347a8',
  'Rojo': '#b3202a',
  'Verde Pino': '#1f4a3a',
  'Vino': '#6d1a2c',
  'Rosado Viejo': '#c99a9a',
  'Blanco': '#f7f7f5',
  'Café a Rayas': 'repeating-linear-gradient(90deg,#6b4a2b 0 6px,#a37b4f 6px 10px)',
  'Cuadros Beige y Negro': 'repeating-linear-gradient(0deg,#1a1a1a 0 2px,transparent 2px 8px),repeating-linear-gradient(90deg,#1a1a1a 0 2px,#e8dcc6 2px 8px)',
  'Gris Texturizado': 'linear-gradient(135deg,#7d7f82 25%,#a5a7aa 25% 50%,#7d7f82 50% 75%,#a5a7aa 75%)',
};

export const DEPARTAMENTOS = [
  'Amazonas', 'Antioquia', 'Arauca', 'Atlántico', 'Bogotá D.C.', 'Bolívar', 'Boyacá',
  'Caldas', 'Caquetá', 'Casanare', 'Cauca', 'Cesar', 'Chocó', 'Córdoba', 'Cundinamarca',
  'Guainía', 'Guaviare', 'Huila', 'La Guajira', 'Magdalena', 'Meta', 'Nariño',
  'Norte de Santander', 'Putumayo', 'Quindío', 'Risaralda', 'San Andrés y Providencia',
  'Santander', 'Sucre', 'Tolima', 'Valle del Cauca', 'Vaupés', 'Vichada'
];
