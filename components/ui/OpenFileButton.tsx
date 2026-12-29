"use client";

import { useRef } from "react";
import ActionButton from "@/components/ui/ActionButton";

type OpenFileButtonProps = {
  /** Accessible name; the visible text is always "Open file". */
  label: string;
  onFile: (file: File) => void;
};

const OpenFileButton = ({ label, onFile }: OpenFileButtonProps) => {
  const inputRef = useRef<HTMLInputElement>(null);

  return (
    <>
      <input
        ref={inputRef}
        type="file"
        accept=".json,.txt,application/json,text/plain"
        aria-label={label}
        hidden
        onChange={(event) => {
          const file = event.target.files?.[0];
          // Allows opening the same file again after it changed.
          event.target.value = "";
          if (file) onFile(file);
        }}
      />
      <ActionButton aria-label={label} onClick={() => inputRef.current?.click()}>
        Open file
      </ActionButton>
    </>
  );
};

export default OpenFileButton;
