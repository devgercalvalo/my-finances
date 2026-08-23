import { describe, expect, it } from "vitest";
import { parseCsv } from "./parse-csv";

describe("parseCsv", () => {
  it("parsea filas simples separadas por comas", () => {
    expect(parseCsv("a,b,c\n1,2,3")).toEqual([
      ["a", "b", "c"],
      ["1", "2", "3"],
    ]);
  });

  it("respeta campos entre comillas con comas internas", () => {
    expect(parseCsv('a,"b, con coma",c')).toEqual([["a", "b, con coma", "c"]]);
  });

  it("des-escapa comillas dobladas dentro de un campo entre comillas", () => {
    expect(parseCsv('a,"dice ""hola""",c')).toEqual([["a", 'dice "hola"', "c"]]);
  });

  it("acepta un archivo sin salto de línea final", () => {
    expect(parseCsv("a,b")).toEqual([["a", "b"]]);
  });

  it("ignora líneas completamente vacías", () => {
    expect(parseCsv("a,b\n\n1,2\n")).toEqual([
      ["a", "b"],
      ["1", "2"],
    ]);
  });
});
