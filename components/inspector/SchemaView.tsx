import { useMemo } from "react";
import OutputPanel from "@/components/inspector/OutputPanel";
import type { SchemaNode } from "@/lib/jsonToSchema";

const SchemaView = ({ schema }: { schema: SchemaNode }) => {
  const text = useMemo(() => JSON.stringify(schema, null, 2), [schema]);
  return <OutputPanel title="Minimal schema" label="Schema" text={text} fileName="schema.json" />;
};

export default SchemaView;
