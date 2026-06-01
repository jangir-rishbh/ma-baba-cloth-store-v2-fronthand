/** Color → dropdown select; Size → checkbox ticks */
export function getVariableInputType(variableName: string): "select" | "checkbox" {
  const n = variableName.trim().toLowerCase();
  if (n.includes("size")) return "checkbox";
  if (n.includes("color") || n.includes("colour")) return "select";
  return "select";
}
