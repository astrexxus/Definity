export type Category =
  | 'Foundations'
  | 'Prompting'
  | 'Models'
  | 'Data'
  | 'Architecture';

export type ZoomLevel = 'definition' | 'function' | 'concept' | 'bigPicture';

export type ArchitectureLayerId =
  | 'application-interface'
  | 'control-generation'
  | 'model-core'
  | 'foundations-tokens'
  | 'data-knowledge';

export type AppView = 'dictionary' | 'library' | 'map' | 'guide';

export interface BigPictureContent {
  example: string;
  architectureNote: string;
}

export interface TermEntry {
  id: string;
  term: string;
  category: Category;
  tags: string[];
  architectureLayer: ArchitectureLayerId;
  definition: string;
  functionExplanation?: string;
  conceptExplanation?: string;
  bigPicture?: BigPictureContent;
  isSeeded?: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface ArchitectureLayerMeta {
  id: ArchitectureLayerId;
  altitudeLabel: string;
  name: string;
  shortRole: string;
  description: string;
}
