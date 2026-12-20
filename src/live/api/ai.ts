import { http } from "./client";

export interface AiExtractedItem {
  name: string;
  description?: string;
  price?: number | string;
  category?: string;
  [key: string]: unknown;
}

export interface AiExtractionResult {
  categories?: { name: string; items?: AiExtractedItem[] }[];
  items?: AiExtractedItem[];
  [key: string]: unknown;
}

export const aiApi = {
  /** Upload a menu image/PDF for extraction. Browser sets the multipart boundary. */
  extract: (file: File) => {
    const fd = new FormData();
    fd.append("file", file);
    return http.post<AiExtractionResult>("/api/ai-import/extract/", fd);
  },
  imageSearch: (q: string) =>
    http.get<{ results?: { url: string; thumbnail?: string }[] } & Record<string, unknown>>(
      "/api/ai-import/image-search/",
      { params: { q } }
    ),
};
