import OutputPanel from "@/components/inspector/OutputPanel";

const TsTypesView = ({ types }: { types: string }) => (
  <OutputPanel title="Derived TypeScript types" label="TypeScript types" text={types} fileName="types.ts" />
);

export default TsTypesView;
