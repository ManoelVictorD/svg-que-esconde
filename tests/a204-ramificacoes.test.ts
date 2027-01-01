// A204 (2027-01-01): ESP-08 guarda de webview no Electron e ESP-14
// cobertura de ramificacoes de analisarSvg e formatarBytes (ISTQB
// CTFL v4.0). Ramificacoes inventariadas: conteudo que nao e svg,
// faixas de tamanho absurdo, grande, acima do comum e comum; base64
// gigante, relevante, pequeno e ausente; script, foreignObject,
// manipulador de evento, referencia externa e entidade; vereditos
// perigoso, suspeito e limpo; formatarBytes em B, KiB e MiB.
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { analisarSvg, formatarBytes } from "../src/lib/core";

const LIMPO = "<svg xmlns='http://www.w3.org/2000/svg'><rect width='10' height='10'/></svg>";

describe("A204 ESP-08 guarda de webview", () => {
  const main = readFileSync(join(process.cwd(), "electron/main.ts"), "utf8");
  it("webviewTag desligado e will-attach-webview recusando", () => {
    expect(main).toContain("webviewTag: false");
    expect(main).toContain("will-attach-webview");
    expect(main).toContain("delete webPreferences.preload");
    expect(main).toContain("web-contents-created");
  });
});

describe("A204 ESP-14 ramificacoes de analisarSvg", () => {
  it("svg limpo e pequeno fica limpo", () => {
    const r = analisarSvg("logo.svg", LIMPO);
    expect(r.veredito).toBe("limpo"); expect(r.temScript).toBe(false);
  });
  it("conteudo sem tag svg e suspeito", () => {
    const r = analisarSvg("x.svg", "texto qualquer sem desenho");
    expect(r.achados.some((a) => a.titulo.includes("Nao parece"))).toBe(true);
  });
  it("script, foreignObject, evento, referencia e entidade somam perigo", () => {
    const conteudo = "<!DOCTYPE svg [<!ENTITY x 'y'>]><svg><script>1</script>" +
      "<foreignObject></foreignObject><rect onload='x()'/>" +
      '<image href="https://exemplo.invalid/a.png"/></svg>';
    const r = analisarSvg("x.svg", conteudo);
    expect(r.veredito).toBe("perigoso"); expect(r.temScript).toBe(true);
    expect(r.referenciasExternas).toBeGreaterThan(0);
  });
  it("faixas de tamanho declarado", () => {
    expect(analisarSvg("a.svg", LIMPO, 11 * 1024 * 1024).achados
      .some((a) => a.titulo.includes("absurdo"))).toBe(true);
    expect(analisarSvg("a.svg", LIMPO, 600 * 1024).achados
      .some((a) => a.titulo.includes("Grande demais"))).toBe(true);
    expect(analisarSvg("a.svg", LIMPO, 200 * 1024).achados
      .some((a) => a.titulo.includes("Acima do comum"))).toBe(true);
  });
  it("base64 pequeno, relevante e gigante", () => {
    const bloco = (n: number) => "<svg><metadata>" + "A".repeat(n) + "</metadata></svg>";
    expect(analisarSvg("a.svg", bloco(300)).maiorBlocoBase64).toBeGreaterThan(0);
    expect(analisarSvg("a.svg", bloco(6000)).achados
      .some((a) => a.titulo.includes("relevante"))).toBe(true);
    const gigante = analisarSvg("a.svg", bloco(100001));
    expect(gigante.achados.some((a) => a.titulo.includes("gigante"))).toBe(true);
    expect(gigante.veredito).toBe("suspeito");
  });
});

describe("A204 ESP-14 ramificacoes de formatarBytes", () => {
  it("B, KiB e MiB", () => {
    expect(formatarBytes(512)).toBe("512 B");
    expect(formatarBytes(2048)).toContain("KiB");
    expect(formatarBytes(3 * 1024 * 1024)).toContain("MiB");
  });
});
