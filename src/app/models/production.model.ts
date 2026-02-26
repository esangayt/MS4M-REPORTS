export interface ProductionRecord {
  idcs: string;
  hour: number;
  relativehour: number;
  shift: number;
  tons: number;
  haulingcategoryname: string;
  loadingequipmentname: string;
  locationdump: string;
  dim_name_material: string;
  [key: string]: unknown;
}

