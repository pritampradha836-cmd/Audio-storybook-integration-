import { Storybook, StorybookPage, StoryPlate } from "../types";

function stripInlineDataUri(value?: string): string | undefined {
  if (!value) return undefined;
  return value.startsWith("data:") ? undefined : value;
}

export interface ExportedStorybookPlate {
  plateNumberRoman: string;
  plateLabel?: string;
  title: string;
  illustrationPrompt: string;
  imageUrl?: string;
  dioramaUrl?: string;
}

export interface ExportedStorybookDialogueLine {
  speaker: string;
  speakerLabel?: string;
  voiceRoleLabel?: string;
  isDialogue?: boolean;
  voiceName: string;
  voiceStyle?: string;
  stylePrompt?: string;
  text: string;
  ttsText?: string;
  plateIndex?: number;
  startSec?: number;
  endSec?: number;
  durationSeconds?: number;
  pauseAfterSeconds?: number;
}

export interface ExportedStorybookPage {
  pageNumber: number;
  sceneIdx?: number;
  sceneLabel?: string;
  folioLabel?: string;
  chapterTitle: string;
  dropCap?: string;
  narrativeText: string;
  imageCaption: string;
  illustrationPrompt: string;
  startSec?: number;
  endSec?: number;
  durationSeconds?: number;
  imageUrl?: string;
  dioramaUrl?: string;
  audioUrl?: string;
  plates: ExportedStorybookPlate[];
  dialogueLines: ExportedStorybookDialogueLine[];
}

export interface StorybookExportPayload {
  schemaVersion: string;
  exportedAt: string;
  metadata: {
    id: string;
    roman?: string;
    title: string;
    subtitle: string;
    author: string;
    year?: string;
    sourceType?: "classic-adaptation" | "original-story";
    gutenbergId?: number;
    bookHeaderLeft?: string;
    genreFooterLeft?: string;
    settingFooterRight?: string;
    visualStyle: string;
    mood: string;
    titleCardEndSec?: number;
    totalDurationSeconds?: number;
    palette?: Storybook["palette"];
    modelsUsed: Storybook["modelsUsed"];
    assets: {
      coverImageUrl?: string;
      charSheetImageUrl?: string;
      backgroundMusicUrl?: string;
      masterAudioUrl?: string;
      fullAudiobookUrl?: string;
    };
  };
  prompts: {
    visualStyle: string;
    coverImagePrompt: string;
    charSheetPrompt?: string;
    musicPrompt: string;
    platePrompts: Array<{
      pageNumber: number;
      folioLabel?: string;
      plateNumberRoman: string;
      plateLabel?: string;
      title: string;
      illustrationPrompt: string;
    }>;
  };
  characters: Storybook["characters"];
  pages: ExportedStorybookPage[];
}

function serializePlate(plate: StoryPlate): ExportedStorybookPlate {
  return {
    plateNumberRoman: plate.plateNumberRoman,
    ...(plate.plateLabel ? { plateLabel: plate.plateLabel } : {}),
    title: plate.title,
    illustrationPrompt: plate.illustrationPrompt,
    ...(stripInlineDataUri(plate.imageUrl)
      ? { imageUrl: stripInlineDataUri(plate.imageUrl) }
      : {}),
    ...(stripInlineDataUri(plate.dioramaUrl)
      ? { dioramaUrl: stripInlineDataUri(plate.dioramaUrl) }
      : {}),
  };
}

function serializePage(page: StorybookPage): ExportedStorybookPage {
  const plates: ExportedStorybookPlate[] =
    page.plates && page.plates.length > 0
      ? page.plates.map(serializePlate)
      : [
          {
            plateNumberRoman: String(page.pageNumber),
            title: page.imageCaption,
            illustrationPrompt: page.illustrationPrompt,
            ...(stripInlineDataUri(page.imageUrl)
              ? { imageUrl: stripInlineDataUri(page.imageUrl) }
              : {}),
            ...(stripInlineDataUri(page.dioramaUrl)
              ? { dioramaUrl: stripInlineDataUri(page.dioramaUrl) }
              : {}),
          },
        ];

  return {
    pageNumber: page.pageNumber,
    ...(typeof page.sceneIdx === "number" ? { sceneIdx: page.sceneIdx } : {}),
    ...(page.sceneLabel ? { sceneLabel: page.sceneLabel } : {}),
    ...(page.folioLabel ? { folioLabel: page.folioLabel } : {}),
    chapterTitle: page.chapterTitle,
    ...(page.dropCap ? { dropCap: page.dropCap } : {}),
    narrativeText: page.narrativeText,
    imageCaption: page.imageCaption,
    illustrationPrompt: page.illustrationPrompt,
    ...(typeof page.startSec === "number" ? { startSec: page.startSec } : {}),
    ...(typeof page.endSec === "number" ? { endSec: page.endSec } : {}),
    ...(typeof page.durationSeconds === "number"
      ? { durationSeconds: page.durationSeconds }
      : {}),
    ...(stripInlineDataUri(page.imageUrl)
      ? { imageUrl: stripInlineDataUri(page.imageUrl) }
      : {}),
    ...(stripInlineDataUri(page.dioramaUrl)
      ? { dioramaUrl: stripInlineDataUri(page.dioramaUrl) }
      : {}),
    ...(stripInlineDataUri(page.audioUrl)
      ? { audioUrl: stripInlineDataUri(page.audioUrl) }
      : {}),
    plates,
    dialogueLines: (page.dialogueLines || []).map((line) => ({
      speaker: line.speaker,
      ...(line.speakerLabel ? { speakerLabel: line.speakerLabel } : {}),
      ...(line.voiceRoleLabel ? { voiceRoleLabel: line.voiceRoleLabel } : {}),
      ...(typeof line.isDialogue === "boolean"
        ? { isDialogue: line.isDialogue }
        : {}),
      voiceName: line.voiceName,
      ...(line.voiceStyle ? { voiceStyle: line.voiceStyle } : {}),
      ...(line.stylePrompt ? { stylePrompt: line.stylePrompt } : {}),
      text: line.text,
      ...(line.ttsText ? { ttsText: line.ttsText } : {}),
      ...(typeof line.plateIndex === "number"
        ? { plateIndex: line.plateIndex }
        : {}),
      ...(typeof line.startSec === "number" ? { startSec: line.startSec } : {}),
      ...(typeof line.endSec === "number" ? { endSec: line.endSec } : {}),
      ...(typeof line.durationSeconds === "number"
        ? { durationSeconds: line.durationSeconds }
        : {}),
      ...(typeof line.pauseAfterSeconds === "number"
        ? { pauseAfterSeconds: line.pauseAfterSeconds }
        : {}),
    })),
  };
}

export function buildStorybookExportPayload(
  book: Storybook
): StorybookExportPayload {
  const pages = (book.pages || []).map(serializePage);
  const platePrompts = pages.flatMap((page) =>
    page.plates.map((plate) => ({
      pageNumber: page.pageNumber,
      ...(page.folioLabel ? { folioLabel: page.folioLabel } : {}),
      plateNumberRoman: plate.plateNumberRoman,
      ...(plate.plateLabel ? { plateLabel: plate.plateLabel } : {}),
      title: plate.title,
      illustrationPrompt: plate.illustrationPrompt,
    }))
  );

  return {
    schemaVersion: "1.0",
    exportedAt: new Date().toISOString(),
    metadata: {
      id: book.id,
      ...(book.roman ? { roman: book.roman } : {}),
      title: book.title,
      subtitle: book.subtitle,
      author: book.author,
      ...(book.year ? { year: book.year } : {}),
      ...(book.sourceType ? { sourceType: book.sourceType } : {}),
      ...(typeof book.gutenbergId === "number"
        ? { gutenbergId: book.gutenbergId }
        : {}),
      ...(book.bookHeaderLeft ? { bookHeaderLeft: book.bookHeaderLeft } : {}),
      ...(book.genreFooterLeft ? { genreFooterLeft: book.genreFooterLeft } : {}),
      ...(book.settingFooterRight
        ? { settingFooterRight: book.settingFooterRight }
        : {}),
      visualStyle: book.visualStyle,
      mood: book.mood,
      ...(typeof book.titleCardEndSec === "number"
        ? { titleCardEndSec: book.titleCardEndSec }
        : {}),
      ...(typeof book.totalDurationSeconds === "number"
        ? { totalDurationSeconds: book.totalDurationSeconds }
        : {}),
      ...(book.palette ? { palette: book.palette } : {}),
      modelsUsed: book.modelsUsed,
      assets: {
        ...(stripInlineDataUri(book.coverImageUrl)
          ? { coverImageUrl: stripInlineDataUri(book.coverImageUrl) }
          : {}),
        ...(stripInlineDataUri(book.charSheetImageUrl)
          ? { charSheetImageUrl: stripInlineDataUri(book.charSheetImageUrl) }
          : {}),
        ...(stripInlineDataUri(book.backgroundMusicUrl)
          ? { backgroundMusicUrl: stripInlineDataUri(book.backgroundMusicUrl) }
          : {}),
        ...(stripInlineDataUri(book.masterAudioUrl)
          ? { masterAudioUrl: stripInlineDataUri(book.masterAudioUrl) }
          : {}),
        ...(stripInlineDataUri(book.fullAudiobookUrl)
          ? { fullAudiobookUrl: stripInlineDataUri(book.fullAudiobookUrl) }
          : {}),
      },
    },
    prompts: {
      visualStyle: book.visualStyle,
      coverImagePrompt: book.coverImagePrompt,
      ...(book.charSheetPrompt ? { charSheetPrompt: book.charSheetPrompt } : {}),
      musicPrompt: book.musicPrompt,
      platePrompts,
    },
    characters: (book.characters || []).map((c) => ({
      id: c.id,
      name: c.name,
      role: c.role,
      description: c.description,
      voiceName: c.voiceName,
      voiceStyle: c.voiceStyle,
    })),
    pages,
  };
}

export function buildStorybookExportFilename(book: Storybook): string {
  const rawBase = (book.title || book.id || "storybook").trim().toLowerCase();
  const slug = rawBase
    .replace(/[’']/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
  return `${slug || "storybook"}-edition.json`;
}

export function downloadStorybookJson(book: Storybook): string {
  const payload = buildStorybookExportPayload(book);
  const filename = buildStorybookExportFilename(book);
  const json = JSON.stringify(payload, null, 2);
  const blob = new Blob([json], { type: "application/json;charset=utf-8" });
  const url = URL.createObjectURL(blob);

  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  link.style.display = "none";
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);

  window.setTimeout(() => {
    URL.revokeObjectURL(url);
  }, 1000);

  return filename;
}
