import { DynamicTableData } from "./types";
/**
 * Returns the default editable comparison table preset for categories that
 * previously used hardcoded storefront matrices, so admins can edit cells,
 * add/remove rows and columns, or replace them with an image.
 */
export declare function getDefaultCategoryTablePreset(handle?: string): DynamicTableData | null;
