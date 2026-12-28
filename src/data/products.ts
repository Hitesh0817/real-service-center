import type { Product, ProductCategory, CatalogValidationReport } from '../types.js';
import { RAW_CATALOG_DATA } from './rawCatalog.js';
import { getProductPhotoUrl } from './productImages.js';

// Slug sanitization for safe URL paths while preserving original code in memory
export function sanitizeSlug(code: string): string {
  return encodeURIComponent(
    code
      .toLowerCase()
      .replace(/#/g, '-nw-')
      .replace(/\//g, '-sl-')
      .replace(/\s+/g, '-')
      .replace(/[()]/g, '')
      .replace(/_+/g, '-')
  );
}

export function categorizeProduct(description: string, code: string): ProductCategory {
  if (description.trim() === 'Details to be updated') {
    return 'Details to be updated';
  }
  const d = description.toUpperCase();
  const c = code.toUpperCase();

  // Solenoid Valves
  if (d.includes('SOLENOID')) {
    return 'Solenoid Valves';
  }
  // Flush Valves
  if (d.includes('FLUSH VALVE') || d.includes('DUAL FLUSH') || d.includes('FLUSH MOTOR') || c.startsWith('WH131-T1') || c.startsWith('WH132-T1') || c.startsWith('WH172A-T1')) {
    return 'Flush Valves';
  }
  // Inlet/Fill Valves
  if (d.includes('INLET VALVE') || d.includes('FILL VALVE') || d.includes('WATER SUPPLY VALVE') || d.includes('STOP VALVE') || c.startsWith('1BH500') || c.startsWith('WH131-T3') || c.startsWith('WH172A-T2')) {
    return 'Inlet/Fill Valves';
  }
  // Cartridges
  if (d.includes('CARTRIDGE') || d.includes('SPINDLE') || d.includes('SMA CARTRIDGE') || d.includes('CERAMIC CARTRIDGE') || c.startsWith('MC35') || c.startsWith('DH3021') || c.startsWith('DH383')) {
    return 'Cartridges';
  }
  // Diverters
  if (d.includes('DIVERTER') || d.includes('FLOW REDUCER DIVERTER')) {
    return 'Diverters';
  }
  // Hinges
  if (d.includes('HINGE') || d.includes('HINGES') || c.startsWith('THX70V3') || c.startsWith('SHXCE')) {
    return 'Hinges';
  }
  // Soft Close Components
  if (d.includes('SOFT CLOSE') || d.includes('SOFT CLOSING') || d.includes('SOFT-CLOSE') || d.includes('DUMPER') || c.startsWith('P711') || c.startsWith('P853') || c.startsWith('HCV') || c.startsWith('HSV') || c.startsWith('HCH08')) {
    return 'Soft Close Components';
  }
  // Seats & Covers
  if (d.includes('SEAT & COVER') || d.includes('SEAT UNIT') || d.includes('HEATED SEAT') || d.includes('LID ASSY') || d.includes('LID (COVER)') || d.includes('LID COVER') || d.includes('LID_') || c.startsWith('TC273') || c.startsWith('TC281') || c.startsWith('TC375') || c.startsWith('TC390') || c.startsWith('TC500CVK') || c.startsWith('TC504') || c.startsWith('TC880')) {
    return 'Seats & Covers';
  }
  // Sensors
  if (d.includes('SENSOR') || d.includes('HUMAN BODY') || d.includes('HUMANBODY') || d.includes('BODY DETECTION') || d.includes('BODY SENSOR') || d.includes('DETECTOR') || c.startsWith('D73246') || c.startsWith('TT520') || c.startsWith('HH54002') || c.startsWith('SHXBS08')) {
    return 'Sensors';
  }
  // Controllers
  if (d.includes('CONTROLLER') || d.includes('CONTROL CARD') || d.includes('CONTROL BOARD') || d.includes('CONTROL UNIT') || d.includes('SUBSTRATE') || d.includes('OPERATION GUIDE') || d.includes('DRIVER ASS') || d.includes('DRIVER ASSEMBLY') || c.startsWith('SHXEC') || c.startsWith('SHXB34') || c.startsWith('TCM90') || c.startsWith('TCM91') || c.startsWith('TT570')) {
    return 'Controllers';
  }
  // Nozzles
  if (d.includes('NOZZLE') || d.includes('WAND') || c.startsWith('TCM1157') || c.startsWith('TCM1568') || c.startsWith('TCM7235') || c.startsWith('TCM6852') || c.startsWith('D43800')) {
    return 'Nozzles';
  }
  // Pumps
  if (d.includes('PUMP') || c.startsWith('TCM7188') || c.startsWith('TCM7567') || c.startsWith('HH05155') || c.startsWith('HH05333')) {
    return 'Pumps';
  }
  // Water Heater Components
  if (d.includes('WATER HEATER') || d.includes('HOT WATER TANK') || d.includes('HEAT EXCHANGE') || c.startsWith('TCM1152') || c.startsWith('TCM11679') || c.startsWith('TCM7281') || c.startsWith('TCM1486') || c.startsWith('TCM2672') || c.startsWith('TCM7389') || c.startsWith('TCM7404') || c.startsWith('TCM7432')) {
    return 'Water Heater Components';
  }
  // Deodorizer Components
  if (d.includes('DEODORIZER') || d.includes('DEODRIZER') || d.includes('DEODORIZATION') || c.startsWith('TCM1160') || c.startsWith('TCM1178') || c.startsWith('TCM7230') || c.startsWith('TCM1372') || c.startsWith('TCM1395') || c.startsWith('TCM2696') || c.startsWith('TCM390') || c.includes('SHXCP530')) {
    return 'Deodorizer Components';
  }
  // Remote Controllers
  if (d.includes('REMOTE CONTROL') || d.includes('REMOTE CONTROLLER') || d.includes('IR RECEIVING') || d.includes('IR RECEIVER') || c.startsWith('D51218') || c.startsWith('TCM1140') || c.startsWith('TCM11675') || c.startsWith('TCM12047') || c.startsWith('TCM1275') || c.startsWith('TCM7242') || c.startsWith('TCM7440') || c.startsWith('TCM7818') || c.startsWith('TCM6864')) {
    return 'Remote Controllers';
  }
  // Washlet Components
  if (d.includes('WASHLET') || d.includes('WASHLET') || d.includes('NEOREST') || d.includes('DRYER UNIT') || d.includes('MULTIFUNCTION') || d.includes('MULTI FUNCTION') || d.includes('AUTO CLEAN') || d.includes('SWITCH ASS') || d.includes('BASE PLATE') || c.startsWith('TCF47360') || c.startsWith('D46573') || c.startsWith('SHXCV22') || c.startsWith('TCM1153') || c.startsWith('TCM11695') || c.startsWith('TCM12074') || c.startsWith('TCM12924') || c.startsWith('TCM1299') || c.startsWith('TCM6842')) {
    return 'Washlet Components';
  }
  // Shower Components
  if (d.includes('SHOWER') || d.includes('SPRAY') || d.includes('SLIDING RAIL') || c.startsWith('64033') || c.startsWith('TBW010') || c.startsWith('THX20MCRB') || c.startsWith('TH5C0628')) {
    return 'Shower Components';
  }
  // Faucet Components
  if (d.includes('FAUCET') || d.includes('AERATOR') || d.includes('AERTER') || d.includes('SPOUT') || d.includes('HANDLE') || d.includes('HANDEL') || d.includes('LEVER') || d.includes('KNOB') || c.startsWith('TTLR') || c.startsWith('TT210') || c.startsWith('TT310') || c.startsWith('DH20') || c.startsWith('DH22') || c.startsWith('N4000') || c.startsWith('N40400') || c.startsWith('N15511') || c.startsWith('SHXBP52N')) {
    return 'Faucet Components';
  }
  // Drainage Components
  if (d.includes('DRAIN') || d.includes('TRAP') || d.includes('DRAINAGE') || d.includes('STRAINER') || d.includes('FLANGE') || d.includes('POP UP WASTE') || c.startsWith('T6JV') || c.startsWith('T64') || c.startsWith('HA800') || c.startsWith('HH020') || c.startsWith('DH329') || c.startsWith('THX1A') || c.startsWith('U104') || c.startsWith('U370') || c.startsWith('WHP050')) {
    return 'Drainage Components';
  }
  // Mounting/Fixing Components
  if (d.includes('FIXING') || d.includes('SCREW') || d.includes('BOLT') || d.includes('BRACKET') || d.includes('HANGER') || d.includes('CLAMPING') || d.includes('BUSHING') || d.includes('FASTENER') || d.includes('WASHER') || d.includes('NUT') || d.includes('PLUG SLEEVE') || c.startsWith('611221B') || c.startsWith('HN06') || c.startsWith('HN09') || c.startsWith('HR710') || c.startsWith('S-B2041') || c.startsWith('S-K9203') || c.startsWith('S-T9RA') || c.startsWith('T9RA') || c.startsWith('TC394-L1') || c.startsWith('TC880-L1') || c.startsWith('WB9N') || c.startsWith('HH04090')) {
    return 'Mounting/Fixing Components';
  }
  // Toilet Components
  if (d.includes('TOILET') || d.includes('FLUSH TANK') || d.includes('FLUSH PANEL') || d.includes('INLET SPUD') || d.includes('GASKET') || d.includes('SEALGASKET') || d.includes('CONICAL SEAL') || d.includes('FLEXIBLE HOSE') || d.includes('COVER ASSEMBLY') || d.includes('COVER PLATE') || c.startsWith('MB00') || c.startsWith('MB174') || c.startsWith('MB718') || c.startsWith('CONICAL') || c.startsWith('CW272') || c.startsWith('D24047') || c.startsWith('HD4A104') || c.startsWith('T025005') || c.startsWith('T62-16') || c.startsWith('TX212') || c.startsWith('TX215') || c.startsWith('TX436') || c.startsWith('TX803')) {
    return 'Toilet Components';
  }

  return 'Other TOTO Spare Parts';
}

function inferMaterialType(category: ProductCategory, desc: string): Product['materialType'] {
  const d = desc.toUpperCase();
  if (category === 'Sensors' || category === 'Controllers' || category === 'Remote Controllers' || d.includes('SUBSTRATE') || d.includes('BOARD') || d.includes('BATTERY')) {
    return 'pcb';
  }
  if (category === 'Cartridges' || category === 'Solenoid Valves' || d.includes('BRASS') || d.includes('SMA') || d.includes('SPINDLE') || d.includes('VALVE UNIT') || d.includes('STOP VALVE')) {
    return 'brass';
  }
  if (category === 'Shower Components' || category === 'Faucet Components' || d.includes('CHROME') || d.includes('STAINLESS') || d.includes('HOSE') || d.includes('RAIL')) {
    return 'stainless';
  }
  if (d.includes('GASKET') || d.includes('RUBBER') || d.includes('SEAL') || d.includes('RING') || d.includes('CUSHION')) {
    return 'rubber';
  }
  if (category === 'Seats & Covers' || d.includes('DUROPLAST') || d.includes('CERAMIC') || d.includes('BOWL') || d.includes('URINAL')) {
    return 'ceramic';
  }
  return 'polymer';
}

// Generate the authoritative products array from RAW_CATALOG_DATA
export const TOTO_PRODUCTS: Product[] = RAW_CATALOG_DATA.map((rawLine) => {
  const separatorIndex = rawLine.indexOf(' - ');
  if (separatorIndex === -1) {
    throw new Error(`Malformed catalog line: ${rawLine}`);
  }

  // Preserve EXACT characters without modification
  const productCode = rawLine.substring(0, separatorIndex);
  const description = rawLine.substring(separatorIndex + 3);
  const productName =
    description.trim() === 'Details to be updated' ? 'Details to be updated' : productCode; // Preserve exact product code for existing items; mark new placeholder entries
  const category = categorizeProduct(description, productCode);
  const slug = sanitizeSlug(productCode);
  const materialType = inferMaterialType(category, description);

  return {
    productName,
    productCode,
    description,
    category,
    slug,
    image: getProductPhotoUrl(productCode) || `/assets/spares/${slug}.svg`,
    materialType,
  };
});

// Run validation report to guarantee full fidelity
export function generateCatalogValidationReport(): CatalogValidationReport {
  const sourceCount = RAW_CATALOG_DATA.length;
  const importedCount = TOTO_PRODUCTS.length;

  const codeCounts = new Map<string, { count: number; descriptions: string[] }>();
  const missingDescriptions: string[] = [];
  const missingImages: string[] = [];
  const malformedCodes: string[] = [];
  const productsWithoutCategories: string[] = [];
  const productsWithoutProductPages: string[] = [];

  for (const p of TOTO_PRODUCTS) {
    if (!p.productCode || p.productCode.trim().length === 0) {
      malformedCodes.push(p.productCode);
    }
    if (!p.description || p.description.trim().length === 0) {
      missingDescriptions.push(p.productCode);
    }
    if (!p.image) {
      missingImages.push(p.productCode);
    }
    if (!p.category) {
      productsWithoutCategories.push(p.productCode);
    }
    if (!p.slug) {
      productsWithoutProductPages.push(p.productCode);
    }

    const existing = codeCounts.get(p.productCode);
    if (existing) {
      existing.count += 1;
      existing.descriptions.push(p.description);
    } else {
      codeCounts.set(p.productCode, { count: 1, descriptions: [p.description] });
    }
  }

  const duplicateCodes: { code: string; count: number; descriptions: string[] }[] = [];
  for (const [code, info] of codeCounts.entries()) {
    if (info.count > 1) {
      duplicateCodes.push({
        code,
        count: info.count,
        descriptions: info.descriptions,
      });
    }
  }

  return {
    totalSourceEntries: sourceCount,
    totalImportedEntries: importedCount,
    totalUniqueProductCodes: codeCounts.size,
    duplicateCodes,
    missingDescriptions,
    missingImages,
    malformedCodes,
    productsWithoutCategories,
    productsWithoutProductPages,
    isValid:
      sourceCount === importedCount &&
      missingDescriptions.length === 0 &&
      missingImages.length === 0 &&
      malformedCodes.length === 0 &&
      productsWithoutCategories.length === 0 &&
      productsWithoutProductPages.length === 0,
  };
}

export const VALIDATION_REPORT = generateCatalogValidationReport();

// Featured products for homepage (as requested by prompt section 6)
export const FEATURED_PRODUCT_CODES = [
  'TC500-D1',
  'TCM1152-1SR',
  'DH817G',
  'WH131-T1',
  'THX20MCRB',
];

export const FEATURED_PRODUCTS: Product[] = FEATURED_PRODUCT_CODES.map((code) => {
  const found = TOTO_PRODUCTS.find((p) => p.productCode === code);
  if (!found) {
    throw new Error(`Featured product code ${code} not found in catalog!`);
  }
  return found;
});

// Category list
export const ALL_CATEGORIES: ProductCategory[] = [
  'Flush Valves',
  'Inlet/Fill Valves',
  'Cartridges',
  'Diverters',
  'Hinges',
  'Soft Close Components',
  'Seats & Covers',
  'Washlet Components',
  'Sensors',
  'Controllers',
  'Solenoid Valves',
  'Nozzles',
  'Pumps',
  'Water Heater Components',
  'Deodorizer Components',
  'Remote Controllers',
  'Toilet Components',
  'Faucet Components',
  'Shower Components',
  'Mounting/Fixing Components',
  'Drainage Components',
  'Other TOTO Spare Parts',
  'Details to be updated',
];

