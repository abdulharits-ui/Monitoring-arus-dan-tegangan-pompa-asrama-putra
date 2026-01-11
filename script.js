const channelID = 3221854;

// ===== BATAS SISTEM (SAMA DENGAN ARDUINO) =====
const V_LOW  = 200.0;
const V_HIGH = 240.0; // (opsional)
const I_MAX  = 5.0;

// ===== GANTI JUMLAH DATA =====
function ubahData(jumlah) {
  document.getElementById("arus").src =
    `https://thingspeak.com/channels/${channelID}/charts/1?results=${jumlah}`;

  document.getElementById("tegangan").src =
    `https://thingspeak.com/channels/${channelID}/charts/2?results=${jumlah}`;

  loadTable(jumlah);
}

// ===== LOAD DATA TABEL =====
function loadTable(jumlah) {
  fetch(`https://api.thingspeak.com/channels/${channelID}/feeds.json?results=${jumlah}`)
    .then(res => res.json())
    .then(data => {
      const tbody = document.querySelector("#dataTable tbody");
      tbody.innerHTML = "";

      data.feeds.forEach((row, i) => {
        const arus = parseFloat(row.field1);
        const tegangan = parseFloat(row.field2);

        const daya = (!isNaN(arus) && !isNaN(tegangan))
          ? (arus * tegangan).toFixed(2)
          : "-";

        // ===== LOGIKA STATUS =====
        let status = "AMAN";
        let statusClass = "aman";

        if (!isNaN(arus) && arus > I_MAX) {
          status = "BAHAYA (Overcurrent)";
          statusClass = "bahaya";
        } 
        else if (!isNaN(tegangan) && tegangan < V_LOW) {
          status = "BAHAYA (Undervoltage)";
          statusClass = "bahaya";
        }

        const tr = document.createElement("tr");
        tr.innerHTML = `
          <td>${i + 1}</td>
          <td>${new Date(row.created_at).toLocaleString()}</td>
          <td>${isNaN(arus) ? "-" : arus.toFixed(2)}</td>
          <td>${isNaN(tegangan) ? "-" : tegangan.toFixed(2)}</td>
          <td>${daya}</td>
          <td class="${statusClass}">${status}</td>
        `;

        tbody.appendChild(tr);
      });
    });
}

// ===== LOAD AWAL =====
loadTable(60);
