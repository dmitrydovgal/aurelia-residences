/**
 * APARTMENT DATA — single source of truth.
 *
 * Nothing in the UI hard-codes a specification. Every figure carries a `status`:
 *   'verified'     – confirmed property data (none supplied yet)
 *   'illustrative' – development placeholder. Values below were derived from the footprint of the
 *                    CONCEPT model only and must be replaced by architect-issued data.
 *   'pending'      – unknown; the UI shows "TBC" instead of a number.
 *
 * `model`: { kind:'procedural', layout:'<id>' } uses the conceptual generator in
 *          src/viewer/layouts.js. To use a real asset, replace with
 *          { kind:'glb', url:'/models/studio.glb' } – the viewer lazy-loads it (see src/viewer/glb.js).
 *
 * `callouts`: architectural annotations. `anchor` is a point in MODEL space (metres, y-up, origin at the
 *          centre of the floor slab, +z toward the default camera). It is projected to the screen every frame.
 *          `spec` is the key into `specs` that supplies the value shown beside the label.
 */
const ill = (value, unit) => ({ value, unit, status: 'illustrative' });
const pending = () => ({ value: null, unit: '', status: 'pending' });

export const STATUS_NOTE =
  'Concept model. Values marked * are illustrative placeholders pending verified architectural data.';

export const APARTMENTS = [
  {
    id: 'STUDIO',
    index: '01',
    name: 'STUDIO',
    nameRu: 'Студия',
    subtitle: 'A refined space for modern living.',
    model: { kind: 'procedural', layout: 'studio' },
    specs: {
      totalArea: ill(39, 'm²'),
      bedrooms: ill(0, ''), // open-plan sleeping zone
      bathrooms: ill(1, ''),
      livingArea: ill(34, 'm²'),
      terraceArea: null,
      ceilingHeight: pending(),
      fullHeightGlazing: ill('Full height', ''),
    },
    features: ['Open-plan sleeping, living and kitchen'],
    callouts: [
      { id: 'area', label: 'TOTAL AREA', spec: 'totalArea', anchor: [-3.35, 0.15, 2.55] },
      { id: 'living', label: 'LIVING AREA', spec: 'livingArea', anchor: [0.9, 0.55, 0.9] },
      { id: 'bath', label: 'BATHROOMS', spec: 'bathrooms', anchor: [2.5, 0.9, -1.7] },
      { id: 'glass', label: 'FLOOR-TO-CEILING WINDOWS', spec: 'fullHeightGlazing', anchor: [3.58, 1.5, 0.6] },
      { id: 'ceiling', label: 'CEILING HEIGHT', spec: 'ceilingHeight', anchor: [-3.5, 2.6, -2.62] },
    ],
  },
  {
    id: 'JUNIOR_SUITE',
    index: '02',
    name: 'JUNIOR SUITE',
    nameRu: 'Полулюкс',
    subtitle: 'More room for the moments that matter.',
    model: { kind: 'procedural', layout: 'juniorSuite' },
    specs: {
      totalArea: ill(61, 'm²'),
      bedrooms: ill(1, ''),
      bathrooms: ill(1, ''),
      livingArea: ill(41, 'm²'),
      terraceArea: null,
      ceilingHeight: pending(),
      fullHeightGlazing: ill('Full height', ''),
    },
    features: ['Separate bedroom with dressing alcove'],
    callouts: [
      { id: 'area', label: 'TOTAL AREA', spec: 'totalArea', anchor: [-4.6, 0.15, 2.75] },
      { id: 'living', label: 'LIVING AREA', spec: 'livingArea', anchor: [-2.6, 0.55, 1.3] },
      { id: 'bed', label: 'BEDROOMS', spec: 'bedrooms', anchor: [3.4, 0.7, 0.9] },
      { id: 'bath', label: 'BATHROOMS', spec: 'bathrooms', anchor: [3.6, 0.9, -1.9] },
      { id: 'glass', label: 'FLOOR-TO-CEILING WINDOWS', spec: 'fullHeightGlazing', anchor: [-0.5, 1.5, 2.88] },
      { id: 'ceiling', label: 'CEILING HEIGHT', spec: 'ceilingHeight', anchor: [-4.7, 2.6, -2.8] },
    ],
  },
  {
    id: 'SUITE',
    index: '03',
    name: 'SUITE',
    nameRu: 'Люкс',
    subtitle: 'A balanced residence with generous living space.',
    model: { kind: 'procedural', layout: 'suite' },
    specs: {
      totalArea: ill(88, 'm²'),
      bedrooms: ill(2, ''),
      bathrooms: ill(2, ''),
      livingArea: ill(59, 'm²'),
      terraceArea: ill(14, 'm²'),
      ceilingHeight: pending(),
      fullHeightGlazing: ill('Full height', ''),
    },
    features: ['Private terrace along the living room'],
    callouts: [
      { id: 'area', label: 'TOTAL AREA', spec: 'totalArea', anchor: [-5.5, 0.15, 3.6] },
      { id: 'living', label: 'LIVING AREA', spec: 'livingArea', anchor: [-2.6, 0.55, 1.5] },
      { id: 'bed', label: 'BEDROOMS', spec: 'bedrooms', anchor: [3.9, 0.7, 2.1] },
      { id: 'bath', label: 'BATHROOMS', spec: 'bathrooms', anchor: [3.9, 0.9, -0.4] },
      { id: 'terrace', label: 'TERRACE', spec: 'terraceArea', anchor: [-2.0, 0.2, 4.7] },
      { id: 'glass', label: 'FLOOR-TO-CEILING WINDOWS', spec: 'fullHeightGlazing', anchor: [4.0, 1.5, 3.78] },
      { id: 'ceiling', label: 'CEILING HEIGHT', spec: 'ceilingHeight', anchor: [-5.7, 2.6, -3.7] },
    ],
  },
  {
    id: 'PENTHOUSE',
    index: '04',
    name: 'PENTHOUSE',
    nameRu: 'Пентхаус',
    subtitle: 'A private world above the city.',
    model: { kind: 'procedural', layout: 'penthouse' },
    specs: {
      totalArea: ill(147, 'm²'),
      bedrooms: ill(3, ''),
      bathrooms: ill(3, ''),
      livingArea: ill(90, 'm²'),
      terraceArea: ill(44, 'm²'),
      ceilingHeight: pending(),
      fullHeightGlazing: ill('Full height', ''),
    },
    features: ['Wrap terrace with plunge pool and pergola'],
    callouts: [
      { id: 'area', label: 'TOTAL AREA', spec: 'totalArea', anchor: [-7.6, 0.15, 4.5] },
      { id: 'living', label: 'LIVING AREA', spec: 'livingArea', anchor: [-3.6, 0.6, 2.2] },
      { id: 'bed', label: 'BEDROOMS', spec: 'bedrooms', anchor: [4.9, 0.7, 2.6] },
      { id: 'bath', label: 'BATHROOMS', spec: 'bathrooms', anchor: [2.6, 0.9, -3.8] },
      { id: 'terrace', label: 'TERRACE', spec: 'terraceArea', anchor: [3.0, 0.4, 6.1] },
      { id: 'glass', label: 'FLOOR-TO-CEILING WINDOWS', spec: 'fullHeightGlazing', anchor: [-3.0, 1.5, 4.68] },
      { id: 'ceiling', label: 'CEILING HEIGHT', spec: 'ceilingHeight', anchor: [-7.7, 2.6, -4.6] },
    ],
  },
];

export function formatSpec(spec) {
  if (!spec || spec.status === 'pending' || spec.value === null || spec.value === undefined) {
    return { text: 'TBC', placeholder: false, pending: true };
  }
  const text = typeof spec.value === 'number' ? `${spec.value}${spec.unit ? ' ' + spec.unit : ''}` : String(spec.value);
  return { text, placeholder: spec.status !== 'verified', pending: false };
}
