type Kategorie = "Základní limit" | "Bronzový výkon" | "Stříbrný výkon" | "Zlatý výkon";
type Razeni = "body-sestupne" | "body-vzestupne" | "jmeno";

interface ZaznamZavodnika {
  jmeno: string;
  beh60m: number;
  skok: number;
  hod: number;
  body: number;
  kategorie: Kategorie;
}

let zaznamy: ZaznamZavodnika[] = [];

function vypocitejBody(beh60m: number, skokCm: number, hodM: number): number {
  const bodyBeh = Math.max(0, (15 - beh60m) * 15);
  const bodySkok = skokCm * 0.2;
  const bodyHod = hodM * 1.5;
  return bodyBeh + bodySkok + bodyHod;
}

function urciKategorii(body: number): Kategorie {
  if (body < 160) {
    return "Základní limit";
  }
  if (body < 220) {
    return "Bronzový výkon";
  }
  if (body < 270) {
    return "Stříbrný výkon";
  }
  return "Zlatý výkon";
}

const formular = document.querySelector("#zavod-form") as HTMLFormElement;
const jmenoInput = document.querySelector("#jmeno") as HTMLInputElement;
const behInput = document.querySelector("#beh") as HTMLInputElement;
const skokInput = document.querySelector("#skok") as HTMLInputElement;
const hodInput = document.querySelector("#hod") as HTMLInputElement;
const razeniInput = document.querySelector("#razeni") as HTMLSelectElement;
const radky = document.querySelector("#radky") as HTMLTableSectionElement;
const tabulka = document.querySelector("#tabulka") as HTMLTableElement;
const prazdne = document.querySelector("#prazdne") as HTMLParagraphElement;
const pocet = document.querySelector("#pocet") as HTMLParagraphElement;
const stav = document.querySelector("#stav") as HTMLParagraphElement;
const vymazat = document.querySelector("#vymazat") as HTMLButtonElement;

if (!formular || !jmenoInput || !behInput || !skokInput || !hodInput ||
    !razeniInput || !radky || !tabulka || !prazdne ||
    !pocet || !stav || !vymazat) {
  throw new Error("V HTML chybí některý požadovaný prvek.");
}

function seradZaznamy(razeni: Razeni): void {
  if (razeni === "body-sestupne") {
    zaznamy.sort((a, b) => b.body - a.body);
  } else if (razeni === "body-vzestupne") {
    zaznamy.sort((a, b) => a.body - b.body);
  } else {
    zaznamy.sort((a, b) => {
      return a.jmeno.localeCompare(b.jmeno, "cs", { sensitivity: "base" });
    });
  }
}

function vykresliTabulku(): void {
  seradZaznamy(razeniInput.value as Razeni);
  radky.replaceChildren();

  zaznamy.forEach((zaznam: ZaznamZavodnika, index: number) => {
    const tr = document.createElement("tr");
    const hodnoty: string[] = [
      `${index + 1}.`,
      zaznam.jmeno,
      `${zaznam.beh60m.toLocaleString("cs-CZ")} s`,
      `${zaznam.skok.toLocaleString("cs-CZ")} cm`,
      `${zaznam.hod.toLocaleString("cs-CZ")} m`,
      `${zaznam.body.toFixed(1).replace(".", ",")} b.`,
      zaznam.kategorie
    ];

    hodnoty.forEach((hodnota: string) => {
      const td = document.createElement("td");
      td.textContent = hodnota;
      tr.appendChild(td);
    });

    radky.appendChild(tr);
  });

  const n = zaznamy.length;
  pocet.textContent = `${n} ${n === 1 ? "záznam" : n >= 2 && n <= 4 ? "záznamy" : "záznamů"}`;
  tabulka.hidden = n === 0;
  prazdne.hidden = n !== 0;
}

formular.addEventListener("submit", (udalost: SubmitEvent): void => {
  udalost.preventDefault();
  const jmeno = jmenoInput.value.trim();
  const beh60m = behInput.valueAsNumber;
  const skok = skokInput.valueAsNumber;
  const hod = hodInput.valueAsNumber;

  if (!jmeno || isNaN(beh60m) || isNaN(skok) || isNaN(hod) || beh60m <= 0 || skok <= 0 || hod <= 0) {
    stav.textContent = "Chyba: Vyplňte všechna pole správně.";
    return;
  }

  const body = vypocitejBody(beh60m, skok, hod);
  const kategorie = urciKategorii(body);

  const zaznam: ZaznamZavodnika = {
    jmeno,
    beh60m,
    skok,
    hod,
    body,
    kategorie
  };

  zaznamy.push(zaznam);
  stav.textContent = `${zaznam.jmeno}: celkem ${zaznam.body.toFixed(1).replace(".", ",")} bodů (${zaznam.kategorie}).`;
  vykresliTabulku();
  formular.reset();
  jmenoInput.focus();
});

razeniInput.addEventListener("change", (): void => {
  vykresliTabulku();
});

vymazat.addEventListener("click", (): void => {
  zaznamy = [];
  vykresliTabulku();
  stav.textContent = "Všechny záznamy byly vymazány.";
});

vykresliTabulku();