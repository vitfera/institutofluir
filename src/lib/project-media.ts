export interface ProjectImage { src: string; alt: string; width: number; height: number }
interface MediaData {
  draft: boolean;
  cover?: string | null;
  coverAlt?: string;
  coverWidth?: number;
  coverHeight?: number;
  gallery: ProjectImage[];
}
interface Project { id: string; data: MediaData & { gallerySources?: string[] } }
interface Related { id: string; data: MediaData & { relatedProjects: string[] } }

function coverImage(data: MediaData): ProjectImage | undefined {
  if (!data.cover || !data.coverAlt || !data.coverWidth || !data.coverHeight) return;
  return { src: data.cover, alt: data.coverAlt, width: data.coverWidth, height: data.coverHeight };
}

export function projectMedia(project: Project, entries: Related[], localReview = false): { cover?: ProjectImage; gallery: ProjectImage[] } {
  if (project.data.draft && !localReview) return { cover: undefined, gallery: [] };
  const related = entries.filter(entry => (localReview || !entry.data.draft) && entry.data.relatedProjects.includes(project.id));
  const ownCover = coverImage(project.data);
  const imagesFrom = (entries: Related[]) => entries.flatMap(entry => {
    const cover = coverImage(entry.data);
    return [...(cover ? [cover] : []), ...entry.data.gallery];
  });
  const selected = (project.data.gallerySources ?? []).flatMap(id => related.filter(entry => entry.id === id));
  const selectedImages = imagesFrom(selected);
  const images = project.data.gallery.length ? project.data.gallery : [...(ownCover ? [ownCover] : []), ...selectedImages];
  const seen = new Set<string>();
  return {
    cover: ownCover ?? project.data.gallery[0] ?? selectedImages[0] ?? imagesFrom(related)[0],
    gallery: images.filter(image => {
      if (seen.has(image.src)) return false;
      seen.add(image.src);
      return true;
    }),
  };
}
