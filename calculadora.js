import readline from "readline";

const rl = readline.createInterface({
    input: process.stdin,
    output: process.stdout
});

function question(q) {
  return new Promise(resolve => rl.question(q, ans => resolve(ans.trim())));
}


function interesSimple(capital, tasaAnualPct, años) {
  const tasa = tasaAnualPct / 100;
  const intereses = capital * tasa * años;
  return {intereses, montoFinal: capital + intereses};
}

function interesCompuesto(capital, tasaAnualPct, periodosPorAno, años) {
  const r = tasaAnualPct / 100;
  const n = periodosPorAno;
  const monto = capital * Math.pow(1 + r / n, n * años);
  return {monto, ganancia: monto - capital};
}


function tablaAmortizacion(prestamo, tasaMensualPct, cuotas) {
  const i = tasaMensualPct / 100;
  
  const cuota = (prestamo * i) / (1 - Math.pow(1 + i, -cuotas));
  let saldo = prestamo;
  const detalle = [];
  for (let m = 1; m <= cuotas; m++) {
    const interes = saldo * i;
    const abonoCapital = cuota - interes;
    saldo = Math.max(0, saldo - abonoCapital);
    detalle.push({
      mes: m,
      cuota: Number(cuota.toFixed(2)),
      interes: Number(interes.toFixed(2)),
      abonoCapital: Number(abonoCapital.toFixed(2)),
      saldo: Number(saldo.toFixed(2))
    });
  }
  return {cuota: Number(cuota.toFixed(2)), detalle};
}


function simuladorAhorro(aporteMensual, tasaAnualPct, meses) {
  const i = tasaAnualPct / 100 / 12;
  let saldo = 0;
  const cronograma = [];
  for (let m = 1; m <= meses; m++) {
    saldo = saldo * (1 + i) + aporteMensual;
    cronograma.push({mes: m, saldo: Number(saldo.toFixed(2))});
  }
  return {saldoFinal: Number(saldo.toFixed(2)), cronograma};
}

async function menu() {
  console.log('--- Calculadora Financiera Avanzada ---');
  let salir = false;
  do {
    console.log(`\nMenú:
1) Interés simple
2) Interés compuesto
3) Tabla de amortización (préstamo)
4) Simulador de ahorro
5) Comparador (2 escenarios)
6) Salir`);
    let opt = await question('Opción: ');
    switch(opt) {
      case '1': {
        const C = Number(await question('Capital: '));
        const r = Number(await question('Tasa anual (%) : '));
        const t = Number(await question('Tiempo (años): '));
        if (isNaN(C) || isNaN(r) || isNaN(t)) { console.log('Entrada inválida.'); break; }
        const res = interesSimple(C, r, t);
        console.log(`Intereses: ${res.intereses.toFixed(2)}, Monto final: ${res.montoFinal.toFixed(2)}`);
        break;
      }
      case '2': {
        const C = Number(await question('Capital inicial: '));
        const r = Number(await question('Tasa anual (%) : '));
        const n = Number(await question('Periodos por año (ej 12): '));
        const t = Number(await question('Años: '));
        if (isNaN(C) || isNaN(r) || isNaN(n) || isNaN(t)) { console.log('Entrada inválida.'); break; }
        const res = interesCompuesto(C, r, n, t);
        console.log(`Monto final: ${res.monto.toFixed(2)}, Ganancia: ${res.ganancia.toFixed(2)}`);
        break;
      }
      case '3': {
        const P = Number(await question('Préstamo (capital): '));
        const tasaMensualPct = Number(await question('Tasa mensual (%) : '));
        const cuotas = Number(await question('Número de cuotas (meses): '));
        if (isNaN(P) || isNaN(tasaMensualPct) || isNaN(cuotas)) { console.log('Entrada inválida.'); break; }
        const res = tablaAmortizacion(P, tasaMensualPct, cuotas);
        console.log(`Cuota mensual fija: ${res.cuota}`);
        console.log('Primeros 12 registros (o todos si menos de 12):');
        res.detalle.slice(0,12).forEach(d => {
          console.log(`Mes ${d.mes}: Cuota ${d.cuota}, Interés ${d.interes}, Capital ${d.abonoCapital}, Saldo ${d.saldo}`);
        });
        break;
      }
      case '4': {
        const aporte = Number(await question('Aporte mensual: '));
        const tasaAnualPct = Number(await question('Tasa anual (%) : '));
        const meses = Number(await question('Meses: '));
        if (isNaN(aporte) || isNaN(tasaAnualPct) || isNaN(meses)) { console.log('Entrada inválida.'); break; }
        const res = simuladorAhorro(aporte, tasaAnualPct, meses);
        console.log(`Saldo final después de ${meses} meses: ${res.saldoFinal}`);
        console.log('Primeros 12 meses:');
        res.cronograma.slice(0,12).forEach(r => console.log(`Mes ${r.mes}: ${r.saldo}`));
        break;
      }
      case '5': {
        console.log('Escenario A:');
        const aporteA = Number(await question('Aporte mensual A: '));
        const tasaA = Number(await question('Tasa anual A (%): '));
        const mesesA = Number(await question('Meses A: '));
        console.log('Escenario B:');
        const aporteB = Number(await question('Aporte mensual B: '));
        const tasaB = Number(await question('Tasa anual B (%): '));
        const mesesB = Number(await question('Meses B: '));
        const rA = simuladorAhorro(aporteA, tasaA, mesesA);
        const rB = simuladorAhorro(aporteB, tasaB, mesesB);
        console.log(`Resultado A: ${rA.saldoFinal}, Resultado B: ${rB.saldoFinal}`);
        if (rA.saldoFinal > rB.saldoFinal) console.log('Escenario A es más beneficioso.');
        else if (rB.saldoFinal > rA.saldoFinal) console.log('Escenario B es más beneficioso.');
        else console.log('Ambos escenarios son equivalentes.');
        break;
      }
      case '6': salir = true; break;
      default: console.log('Opción inválida.');
    }
  } while(!salir);
  rl.close();
}

menu();