import OutputPanel from "@/components/inspector/OutputPanel";

type JsonPathsProps = {
  paths: string[];
  searchTerm?: string;
};

const JsonPaths = ({ paths, searchTerm = "" }: JsonPathsProps) => {
  const normalizedSearch = searchTerm.trim().toLowerCase();
  const visiblePaths = normalizedSearch
    ? paths.filter((path) => path.toLowerCase().includes(normalizedSearch))
    : paths;

  return (
    <OutputPanel
      title={`${visiblePaths.length} / ${paths.length} paths`}
      label="JSON paths"
      text={visiblePaths.join("\n")}
      fileName="paths.txt"
      copyLabel="Copy All"
    />
  );
};

export default JsonPaths;
