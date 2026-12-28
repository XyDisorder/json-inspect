import type { JsonValue } from "@/lib/treeBuilder";

type JsonObject = { [key: string]: JsonValue };

const isPlainObject = (value: JsonValue): value is JsonObject =>
  typeof value === "object" && value !== null && !Array.isArray(value);

const toPascalCase = (segments: string[]): string => {
  const collapsed = segments
    .map((segment) =>
      segment
        .split(/[^A-Za-z0-9]+/)
        .filter(Boolean)
        .map((token) => token.charAt(0).toUpperCase() + token.slice(1))
        .join(""),
    )
    .join("");

  const fallback = collapsed.length === 0 ? "Root" : collapsed;
  return /^[A-Za-z_]/.test(fallback.charAt(0)) ? fallback : `Type${fallback}`;
};

const IDENTIFIER = /^[\p{ID_Start}$_][\p{ID_Continue}$]*$/u;

const toPropertyName = (key: string): string => (IDENTIFIER.test(key) ? key : JSON.stringify(key));

type DefinitionMap = Map<string, string>;

/** Different paths can give the same name (`a-b` and `aB`): number the later ones. */
const reserveTypeName = (path: string[], definitions: DefinitionMap): string => {
  const base = toPascalCase(path);
  let name = base;
  for (let suffix = 2; definitions.has(name); suffix += 1) {
    name = `${base}${suffix}`;
  }
  definitions.set(name, "");
  return name;
};

/** Describes objects found at the same place as one type; a key missing from some is optional. */
const buildObjectDefinition = (
  objects: JsonObject[],
  path: string[],
  definitions: DefinitionMap,
): string => {
  const typeName = path.length === 1 ? "Root" : reserveTypeName(path, definitions);
  const samplesByKey = new Map<string, JsonValue[]>();

  objects.forEach((object) => {
    Object.entries(object).forEach(([key, child]) => {
      const samples = samplesByKey.get(key);
      if (samples) {
        samples.push(child);
      } else {
        samplesByKey.set(key, [child]);
      }
    });
  });

  if (samplesByKey.size === 0) {
    definitions.set(typeName, `type ${typeName} = Record<string, never>;`);
    return typeName;
  }

  const fields = Array.from(samplesByKey, ([key, samples]) => {
    const optional = samples.length < objects.length ? "?" : "";
    return `  ${toPropertyName(key)}${optional}: ${inferType(samples, [...path, key], definitions)};`;
  }).join("\n");

  definitions.set(typeName, `type ${typeName} = {\n${fields}\n};`);

  return typeName;
};

/** Infers one type covering every sample value found at the same place in the JSON. */
const inferType = (samples: JsonValue[], path: string[], definitions: DefinitionMap): string => {
  const types = new Set<string>();
  const arrays: JsonValue[][] = [];
  const objects: JsonObject[] = [];

  samples.forEach((sample) => {
    if (Array.isArray(sample)) {
      arrays.push(sample);
    } else if (isPlainObject(sample)) {
      objects.push(sample);
    } else {
      types.add(sample === null ? "null" : typeof sample);
    }
  });

  if (arrays.length > 0) {
    const items = arrays.flat() as JsonValue[];
    types.add(
      items.length === 0 ? "Array<never>" : `Array<${inferType(items, [...path, "Item"], definitions)}>`,
    );
  }

  if (objects.length > 0) {
    types.add(buildObjectDefinition(objects, path, definitions));
  }

  return Array.from(types).sort().join(" | ");
};

export const jsonToTs = (value: JsonValue): string => {
  // Root is reserved first so that no nested type can take its name.
  const definitions: DefinitionMap = new Map([["Root", ""]]);
  const rootType = inferType([value], ["Root"], definitions);

  if (rootType !== "Root") {
    definitions.set("Root", `type Root = ${rootType};`);
  }

  const ordered = Array.from(definitions.entries()).sort((a, b) => {
    if (a[0] === "Root") return -1;
    if (b[0] === "Root") return 1;
    return a[0].localeCompare(b[0]);
  });

  return ordered.map(([, definition]) => definition).join("\n\n");
};
