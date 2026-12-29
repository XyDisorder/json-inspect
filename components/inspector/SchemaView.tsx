import { useMemo } from "react";
import OutputPanel from "@/components/inspector/OutputPanel";
import type { JsonSchema } from "@/lib/jsonToSchema";

const SchemaView = ({ schema }: { schema: JsonSchema }) => {
  const text = useMemo(() => JSON.stringify(schema, null, 2), [schema]);
  return <OutputPanel title="JSON Schema (draft 2020-12)" label="Schema" text={text} fileName="schema.json" />;
};

export default SchemaView;
