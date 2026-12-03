import React from "react";
interface YoutubeTabProps {
    youtubeUrls: string[];
    newYoutubeInput: string;
    setNewYoutubeInput: (val: string) => void;
    handleAddYoutube: () => void;
    handleRemoveYoutube: (index: number) => void;
    handleMoveYoutube: (index: number, direction: "up" | "down") => void;
    youtubeUrlsFr: string[];
    newYoutubeInputFr: string;
    setNewYoutubeInputFr: (val: string) => void;
    handleAddYoutubeFr: () => void;
    handleRemoveYoutubeFr: (index: number) => void;
    handleMoveYoutubeFr: (index: number, direction: "up" | "down") => void;
}
export declare const YoutubeTab: React.FC<YoutubeTabProps>;
export {};
