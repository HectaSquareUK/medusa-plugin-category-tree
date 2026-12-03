export interface GalleryImage {
    id?: string;
    url: string;
    type?: "thumbnail" | "banner" | "image" | string;
    file_id?: string;
}
export type EditTab = "general" | "products" | "channels" | "youtube" | "table";
export type TableMode = "none" | "image" | "grid";
export interface DynamicTableData {
    title?: string;
    subtitle?: string;
    headers: string[];
    rows: string[][];
    highlight_column?: number | null;
}
export interface SaveNotification {
    type: "success" | "error";
    message: string;
}
export declare function extractYouTubeVideoId(url: string): string | null;
