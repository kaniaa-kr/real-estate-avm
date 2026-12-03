import type { FeatureValues } from "@/lib/validation";

/**
 * Spesifikasi Preset Rumah Ames untuk AVM.
 * Seluruh preset diverifikasi valid terhadap public/features.json.
 */
export interface Preset {
  id: string;
  name: string;
  badge: string;
  description: string;
  values: FeatureValues;
}

export const PRESETS: Preset[] = [
  {
    id: "starter",
    name: "Rumah Pemula",
    badge: "Terjangkau",
    description: "Hunian mungil dan praktis untuk pembeli pertama atau keluarga muda.",
    values: {
      OverallQual: "5",
      GrLivArea: "1050",
      TotalBsmtSF: "750",
      YearBuilt: "1965",
      Neighborhood: "OldTown",
      GarageCars: "1",
      FullBath: "1",
      LotArea: "6000",
      Fireplaces: "0",
      KitchenQual: "TA",
    },
  },
  {
    id: "suburban",
    name: "Keluarga Suburb",
    badge: "Populer",
    description: "Rumah keluarga modern 2 lantai di lingkungan asri dan nyaman.",
    values: {
      OverallQual: "7",
      GrLivArea: "1850",
      TotalBsmtSF: "1150",
      YearBuilt: "2004",
      Neighborhood: "CollgCr",
      GarageCars: "2",
      FullBath: "2",
      LotArea: "9800",
      Fireplaces: "1",
      KitchenQual: "Gd",
    },
  },
  {
    id: "luxury",
    name: "Vila Mewah",
    badge: "Premium",
    description: "Hunian eksekutif luas dengan arsitektur elegan dan material istimewa.",
    values: {
      OverallQual: "9",
      GrLivArea: "2850",
      TotalBsmtSF: "1750",
      YearBuilt: "2008",
      Neighborhood: "NridgHt",
      GarageCars: "3",
      FullBath: "3",
      LotArea: "14500",
      Fireplaces: "2",
      KitchenQual: "Ex",
    },
  },
  {
    id: "kecil-tua",
    name: "Rumah Mungil Tua",
    badge: "Ekonomis",
    description: "Hunian kecil berusia tua dengan fasilitas minim, cocok untuk pembeli bermodal terbatas.",
    values: {
      OverallQual: "4",
      GrLivArea: "800",
      TotalBsmtSF: "500",
      YearBuilt: "1950",
      Neighborhood: "OldTown",
      GarageCars: "0",
      FullBath: "1",
      LotArea: "6000",
      Fireplaces: "0",
      KitchenQual: "Fa",
    },
  },
  {
    id: "standar",
    name: "Rumah Standar",
    badge: "Menengah",
    description: "Rumah keluarga dengan kualitas dan luas rata-rata di lingkungan yang umum diminati.",
    values: {
      OverallQual: "6",
      GrLivArea: "1500",
      TotalBsmtSF: "1000",
      YearBuilt: "2000",
      Neighborhood: "CollgCr",
      GarageCars: "2",
      FullBath: "2",
      LotArea: "9500",
      Fireplaces: "1",
      KitchenQual: "TA",
    },
  },
  {
    id: "keluarga",
    name: "Rumah Keluarga Besar",
    badge: "Favorit",
    description: "Rumah luas dengan kualitas baik untuk keluarga besar yang butuh ruang lebih.",
    values: {
      OverallQual: "7",
      GrLivArea: "2200",
      TotalBsmtSF: "1200",
      YearBuilt: "2005",
      Neighborhood: "NAmes",
      GarageCars: "2",
      FullBath: "2",
      LotArea: "11000",
      Fireplaces: "1",
      KitchenQual: "Gd",
    },
  },
  {
    id: "premium",
    name: "Rumah Premium",
    badge: "Mewah",
    description: "Properti serba istimewa dengan kualitas tertinggi, lahan luas, dan lingkungan elite.",
    values: {
      OverallQual: "9",
      GrLivArea: "3500",
      TotalBsmtSF: "1800",
      YearBuilt: "2008",
      Neighborhood: "NridgHt",
      GarageCars: "3",
      FullBath: "3",
      LotArea: "15000",
      Fireplaces: "2",
      KitchenQual: "Ex",
    },
  },
  {
    id: "lokasi-berbeda",
    name: "Lokasi Berbeda",
    badge: "Studi Lokasi",
    description: "Spesifikasi sama dengan rumah standar, tetapi berada di lingkungan yang kurang diminati.",
    values: {
      OverallQual: "6",
      GrLivArea: "1500",
      TotalBsmtSF: "1000",
      YearBuilt: "2000",
      Neighborhood: "IDOTRR",
      GarageCars: "2",
      FullBath: "2",
      LotArea: "9500",
      Fireplaces: "1",
      KitchenQual: "TA",
    },
  },
];

export function getPreset(id: string): Preset | undefined {
  return PRESETS.find((preset) => preset.id === id);
}
