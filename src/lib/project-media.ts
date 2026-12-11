export interface ProjectImage { src: string; alt: string; width: number; height: number }
interface MediaData {
  draft: boolean;
  cover?: string | null;
  coverAlt?: string;
  coverWidth?: number;
  coverHeight?: number;
  gallery: ProjectImage[];
}

function coverImage(data: MediaData): ProjectImage | undefined {
  if (!data.cover || !data.coverAlt || !data.coverWidth || !data.coverHeight) return;
  return { src: data.cover, alt: data.coverAlt, width: data.coverWidth, height: data.coverHeight };
}

export function projectMedia(data: MediaData, localReview = false): { cover?: ProjectImage; gallery: ProjectImage[] } {
  if (data.draft && !localReview) return { cover: undefined, gallery: [] };
  const cover = coverImage(data) ?? data.gallery[0];
  const images = data.gallery.length ? data.gallery : cover ? [cover] : [];
  const seen = new Set<string>();
  const gallery = images.filter(image => {
    if (seen.has(image.src)) return false;
    seen.add(image.src);
    return true;
  });
  return { cover, gallery };
}
