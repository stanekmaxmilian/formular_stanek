"use strict";
let zaznamy = [];
function vypocitejBody(beh60m, skokCm, hodM) {
    const bodyBeh = Math.max(0, (15 - beh60m) * 15);
    const bodySkok = skokCm * 0.2;
    const bodyHod = hodM * 1.5;
    return bodyBeh + bodySkok + bodyHod;
}
function urciKategorii(body) {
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
const formular = document.querySelector("#zavod-form");
const jmenoInput = document.querySelector("#jmeno");
const behInput = document.querySelector("#beh");
const skokInput = document.querySelector("#skok");
const hodInput = document.querySelector("#hod");
const razeniInput = document.querySelector("#razeni");
const radky = document.querySelector("#radky");
const tabulka = document.querySelector("#tabulka");
const prazdne = document.querySelector("#prazdne");
const pocet = document.querySelector("#pocet");
const stav = document.querySelector("#stav");
const vymazat = document.querySelector("#vymazat");
if (!formular || !jmenoInput || !behInput || !skokInput || !hodInput ||
    !razeniInput || !radky || !tabulka || !prazdne ||
    !pocet || !stav || !vymazat) {
    throw new Error("V HTML chybí některý požadovaný prvek.");
}
function seradZaznamy(razeni) {
    if (razeni === "body-sestupne") {
        zaznamy.sort((a, b) => b.body - a.body);
    }
    else if (razeni === "body-vzestupne") {
        zaznamy.sort((a, b) => a.body - b.body);
    }
    else {
        zaznamy.sort((a, b) => {
            return a.jmeno.localeCompare(b.jmeno, "cs", { sensitivity: "base" });
        });
    }
}
function vykresliTabulku() {
    seradZaznamy(razeniInput.value);
    radky.replaceChildren();
    zaznamy.forEach((zaznam, index) => {
        const tr = document.createElement("tr");
        const hodnoty = [
            `${index + 1}.`,
            zaznam.jmeno,
            `${zaznam.beh60m.toLocaleString("cs-CZ")} s`,
            `${zaznam.skok.toLocaleString("cs-CZ")} cm`,
            `${zaznam.hod.toLocaleString("cs-CZ")} m`,
            `${zaznam.body.toFixed(1).replace(".", ",")} b.`,
            zaznam.kategorie
        ];
        hodnoty.forEach((hodnota) => {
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
formular.addEventListener("submit", (udalost) => {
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
    const zaznam = {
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
razeniInput.addEventListener("change", () => {
    vykresliTabulku();
});
vymazat.addEventListener("click", () => {
    zaznamy = [];
    vykresliTabulku();
    stav.textContent = "Všechny záznamy byly vymazány.";
});
vykresliTabulku();
