import React from "react";
import { DynamicTableData, TableMode } from "./types";
interface TableTabProps {
    tableMode: TableMode;
    setTableMode: (mode: TableMode) => void;
    tableImageUrl: string;
    setTableImageUrl: (url: string) => void;
    tableImageUrlFr: string;
    setTableImageUrlFr: (url: string) => void;
    tableImageAlt: string;
    setTableImageAlt: (alt: string) => void;
    tableData: DynamicTableData;
    setTableData: React.Dispatch<React.SetStateAction<DynamicTableData>>;
    defaultPreset: DynamicTableData | null;
    hasExplicitConfig: boolean;
    onDirty: () => void;
}
export declare const TableTab: React.FC<TableTabProps>;
export {};
