const $ = (selector) => document.querySelector(selector);
function metrics(items) {
  $("#metrics").innerHTML = items
    .map(
      ([name, value]) =>
        `<div class='metric'><small>${name}</small><b>${value}</b></div>`,
    )
    .join("");
}
const money = (cents) =>
  "S/ " +
  (cents / 100).toLocaleString("es-PE", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
const colors = {
  Negro: "#242424",
  Azul: "#325187",
  Verde: "#548259",
  Beige: "#ead7b9",
  Rosa: "#efacbd",
  Gris: "#939393",
  Blanco: "#fff",
  Marron: "#805839",
  Rojo: "#b62936",
  Celeste: "#98c6df",
  Camel: "#c69767",
};
const normalize = (s) =>
  s
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "");
for (const c of new Set(products.map((p) => p.category)))
  $("#category").add(new Option(c, c));
let visible = [];
function update() {
  const term = normalize($("#search").value.trim()),
    cat = $("#category").value,
    stock = $("#stock").value;
  visible = products.filter(
    (p) =>
      normalize(p.name + " " + p.color).includes(term) &&
      (!cat || cat === p.category) &&
      (!stock ||
        (stock === "none" ? p.stock === 0 : p.stock > 0 && p.stock <= 10)),
  );
  metrics([
    [
      "Valor a precio de venta",
      money(visible.reduce((n, p) => n + p.price * p.stock, 0)),
    ],
    ["Unidades", visible.reduce((n, p) => n + p.stock, 0)],
    ["Modelos", visible.length],
  ]);
  $("#export").disabled = !visible.length;
  $("#catalog").innerHTML =
    visible
      .map(
        (p) =>
          `<article class="tile"><small>${p.category} · #${String(p.id).padStart(2, "0")}</small><b>${p.name}</b><div><span class="swatch" style="background:${colors[p.color] || "transparent"}"></span>${p.color}　 ·　 Talla ${p.size}</div><div class="row between"><strong class="price">${money(p.price)}</strong><span class="tag ${p.stock > 10 ? "ok" : p.stock ? "" : "out"}">${p.stock ? p.stock + " unidades" : "Agotado"}</span></div></article>`,
      )
      .join("") ||
    '<div class="empty">No hay prendas que coincidan. Prueba a limpiar los filtros.</div>';
}
$("#export").onclick = () => {
  const rows = [
    ["ID", "Categoría", "Producto", "Talla", "Color", "Precio PEN", "Stock"],
    ...visible.map((p) => [
      p.id,
      p.category,
      p.name,
      p.size,
      p.color,
      (p.price / 100).toFixed(2),
      p.stock,
    ]),
  ];
  const file = new Blob(
    [
      "\uFEFF" +
        rows
          .map((row) =>
            row
              .map((v) => '"' + String(v).replaceAll('"', '""') + '"')
              .join(","),
          )
          .join("\r\n"),
    ],
    { type: "text/csv;charset=utf-8" },
  );
  const link = document.createElement("a");
  link.href = URL.createObjectURL(file);
  link.download = "inventario.csv";
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href), 1000);
};
const filters = document.querySelectorAll("input,select");
filters.forEach((input) => (input.oninput = update));
$("#reset").onclick = () => {
  filters.forEach((f) => (f.value = ""));
  update();
};
update();
