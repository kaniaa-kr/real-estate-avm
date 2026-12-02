import featuresFile from "@/public/features.json";

/**
 * Satu-satunya sumber konfigurasi form: frontend/public/features.json.
 * Berkas itu dihasilkan oleh scripts/export_config.py dari src/config.py.
 * Jangan menyalin daftar fitur, rentang, atau kategori di komponen lain.
 */

export type FeatureType = "int" | "float" | "category";

export interface FeatureDefinition {
  name: string;
  label: string;
  type: FeatureType;
  unit: string;
  default: number | string;
  help: string;
  min?: number;
  max?: number;
  categories?: string[];
  ordinal?: boolean;
}

export interface FeaturesConfig {
  model_version: string;
  target: string;
  ref_year: number;
  engineered_features: string[];
  features: FeatureDefinition[];
}

const FEATURE_TYPES: FeatureType[] = ["int", "float", "category"];

/** Label tampilan untuk fitur turunan yang tidak ada di daftar input UI. */
const ENGINEERED_LABELS: Record<string, string> = {
  TotalSF: "Total luas bangunan",
  HouseAge: "Usia bangunan",
};

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

function invalid(message: string): never {
  throw new Error(`features.json tidak valid: ${message}`);
}

function requireString(value: unknown, field: string): string {
  if (typeof value !== "string") {
    invalid(`${field} harus berupa string.`);
  }
  return value;
}

function requireNonEmptyString(value: unknown, field: string): string {
  const text = requireString(value, field).trim();
  if (!text) {
    invalid(`${field} tidak boleh kosong.`);
  }
  return text;
}

function requireFiniteNumber(value: unknown, field: string): number {
  if (typeof value !== "number" || !Number.isFinite(value)) {
    invalid(`${field} harus berupa angka yang valid.`);
  }
  return value;
}

function readFeature(value: unknown, index: number): FeatureDefinition {
  if (!isRecord(value)) {
    invalid(`fitur ke-${index + 1} bukan objek.`);
  }

  const name = requireNonEmptyString(value.name, `fitur ke-${index + 1}.name`);
  requireNonEmptyString(value.label, `${name}.label`);
  requireString(value.unit, `${name}.unit`);
  requireString(value.help, `${name}.help`);

  const typeValue = requireNonEmptyString(value.type, `${name}.type`);
  if (!FEATURE_TYPES.includes(typeValue as FeatureType)) {
    invalid(`${name}.type harus salah satu dari ${FEATURE_TYPES.join(", ")}.`);
  }
  const type = typeValue as FeatureType;

  if (!("default" in value)) {
    invalid(`${name}.default wajib ada.`);
  }

  if (type === "category") {
    if (!Array.isArray(value.categories) || value.categories.length === 0) {
      invalid(`${name}.categories wajib berisi minimal satu kategori.`);
    }
    const categories = value.categories.map((category, categoryIndex) =>
      requireNonEmptyString(category, `${name}.categories[${categoryIndex}]`),
    );
    if (new Set(categories).size !== categories.length) {
      invalid(`${name}.categories tidak boleh berisi duplikat.`);
    }
    const defaultValue = requireNonEmptyString(value.default, `${name}.default`);
    if (!categories.includes(defaultValue)) {
      invalid(`${name}.default harus salah satu dari categories.`);
    }
  } else {
    const min = requireFiniteNumber(value.min, `${name}.min`);
    const max = requireFiniteNumber(value.max, `${name}.max`);
    if (min > max) {
      invalid(`${name}.min tidak boleh lebih besar dari max.`);
    }
    if (type === "int" && (!Number.isInteger(min) || !Number.isInteger(max))) {
      invalid(`${name}.min dan max harus bilangan bulat untuk tipe int.`);
    }
    const defaultValue = requireFiniteNumber(value.default, `${name}.default`);
    if (type === "int" && !Number.isInteger(defaultValue)) {
      invalid(`${name}.default harus bilangan bulat untuk tipe int.`);
    }
    if (defaultValue < min || defaultValue > max) {
      invalid(`${name}.default harus berada di antara min dan max.`);
    }
  }

  return value as unknown as FeatureDefinition;
}

function readConfig(value: unknown): FeaturesConfig {
  if (!isRecord(value)) {
    invalid("akar konfigurasi harus berupa objek.");
  }
  if (!Array.isArray(value.features)) {
    invalid("features wajib berupa array.");
  }
  if (value.features.length === 0) {
    invalid("features tidak boleh kosong.");
  }

  const features = value.features.map(readFeature);
  const names = features.map((feature) => feature.name);
  if (new Set(names).size !== names.length) {
    invalid("nama fitur tidak boleh duplikat.");
  }

  const modelVersion = requireNonEmptyString(value.model_version, "model_version");
  const target = requireNonEmptyString(value.target, "target");
  const refYear = requireFiniteNumber(value.ref_year, "ref_year");
  if (!Number.isInteger(refYear) || refYear <= 0) {
    invalid("ref_year harus bilangan bulat positif.");
  }

  if (!Array.isArray(value.engineered_features)) {
    invalid("engineered_features wajib berupa array.");
  }
  const engineeredFeatures = value.engineered_features.map((item, index) =>
    requireString(item, `engineered_features[${index}]`),
  );

  return {
    model_version: modelVersion,
    target,
    ref_year: refYear,
    engineered_features: engineeredFeatures,
    features,
  };
}

export const featuresConfig: FeaturesConfig = readConfig(featuresFile);

export function featureLabel(name: string, features: FeatureDefinition[]): string {
  return (
    features.find((feature) => feature.name === name)?.label ??
    ENGINEERED_LABELS[name] ??
    name
  );
}
