import { useState, type DragEvent } from "react";

const MAX_MEGABYTES = 20;

/** Reads a file chosen or dropped by the user. It is read in the browser and never uploaded. */
export const useOpenFile = (onText: (text: string) => void) => {
  const [error, setError] = useState<string | null>(null);

  const openFile = async (file: File) => {
    if (file.size > MAX_MEGABYTES * 1024 * 1024) {
      setError(`${file.name} is too large (${MAX_MEGABYTES} MB maximum).`);
      return;
    }
    try {
      const text = await file.text();
      setError(null);
      onText(text);
    } catch {
      setError(`${file.name} could not be read.`);
    }
  };

  /** Spread on the element that accepts a dropped file. Dropped text keeps its normal behavior. */
  const dropProps = {
    onDragOver: (event: DragEvent) => {
      if (event.dataTransfer.types.includes("Files")) event.preventDefault();
    },
    onDrop: (event: DragEvent) => {
      const file = event.dataTransfer.files[0];
      if (!file) return;
      event.preventDefault();
      void openFile(file);
    },
  };

  return { error, openFile, dropProps };
};
