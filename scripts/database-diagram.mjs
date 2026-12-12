import { chromium } from "@playwright/test";
import { writeFileSync } from "node:fs";
const W = 2320,
  H = 1790;
const colors = ["#365994", "#09634c", "#93521e", "#146b88"];
const types = {
  i: "bigint",
  s: "nvarchar",
  b: "bit",
  d: "datetimeoffset",
  q: "decimal(19,6)",
  v: "bigint · VND",
  g: "uniqueidentifier",
  h: "varbinary",
  r: "rowversion",
};
const cards = {};
let boxes = "",
  edges = "";
const escape = (s) => s.replaceAll("&", "&amp;").replaceAll("<", "&lt;");
function label(
  x,
  y,
  s,
  size = 16,
  color = "#193649",
  weight = 500,
  anchor = "start",
) {
  return (
    '<text x="' +
    x +
    '" y="' +
    y +
    '" font-size="' +
    size +
    '" fill="' +
    color +
    '" font-weight="' +
    weight +
    '" text-anchor="' +
    anchor +
    '">' +
    escape(s) +
    "</text>"
  );
}
function rect(x, y, w, h, c, r = 0) {
  return (
    '<rect x="' +
    x +
    '" y="' +
    y +
    '" width="' +
    w +
    '" height="' +
    h +
    '" rx="' +
    r +
    '" fill="' +
    c +
    '"/>'
  );
}
function table(name, col, row, group, fields, notes = [], composite = false) {
  const x = 60 + 460 * col,
    y = [175, 487, 902, 1390][row],
    color = colors[group];
  const rows = ((composite ? "" : "Id:i:PK ") + fields).split(" ");
  const h = 58 + rows.length * 27 + notes.length * 25;
  cards[name] = { x, y, h };
  boxes +=
    rect(x - 1, y - 1, 362, h + 2, "#cbd9dd", 13) +
    rect(x, y, 360, h, "white", 12) +
    rect(x, y, 360, 45, color, 12) +
    rect(x, y + 26, 360, 19, color) +
    label(x + 17, y + 30, name, 21, "white", 700);
  rows.forEach((field, i) => {
    const [key, t, tag = ""] = field.split(":"),
      a = y + 50 + i * 27;
    if (i % 2) boxes += rect(x, a, 360, 27, "#f4f7fa");
    boxes +=
      label(x + 12, a + 19, tag, 12, color, 700) +
      label(x + 65, a + 19, key, 15, "#1b3445", 600) +
      label(x + 346, a + 19, types[t], 14, "#496475", 400, "end");
  });
  notes.forEach(
    (s, i) =>
      (boxes += label(
        x + 13,
        y + h - 12 - 25 * (notes.length - i - 1),
        s,
        14,
        color,
        600,
      )),
  );
}
table("Roles", 0, 0, 0, "Code:s:UQ Name:s");
table(
  "Users",
  0,
  1,
  0,
  "RoleId:i:FK EmailNormalized:s:UQ PasswordHash:s Active:b",
);
table(
  "OrderStatusHistory",
  0,
  2,
  1,
  "OrderId:i:FK UserId:i:FK Status:s ChangedAt:d",
  ["IX   OrderId + ChangedAt"],
);
table(
  "IdempotencyKeys",
  0,
  3,
  0,
  "UserId:i:PK/FK RequestKey:g:PK PayloadHash:h OrderId:i:FK/UQ Response:s CreatedAt:d:IX",
  ["PK   UserId + RequestKey"],
  true,
);
table(
  "Addresses",
  1,
  0,
  0,
  "CustomerId:i:FK/IX Street:s Province:s IsDefault:b",
  ["UQ   CustomerId where IsDefault = 1"],
);
table(
  "Customers",
  1,
  1,
  0,
  "UserId:i:FK/UQ CustomerGroupId:i:FK Name:s Phone:s:IX",
);
table(
  "Orders",
  1,
  2,
  1,
  "CustomerId:i:FK PromotionId:i:FK? Number:s:UQ ShippingAddress:s Status:s CreatedAt:d Subtotal:v Discount:v Shipping:v Total:v",
  ["IX   Status + CreatedAt", "IX   CustomerId + CreatedAt"],
);
table(
  "Payments",
  1,
  3,
  1,
  "OrderId:i:FK/IX Reference:s:UQ SignedAmount:v PaidAt:d:IX",
);
table("CustomerGroups", 2, 0, 0, "Code:s:UQ Name:s");
table(
  "ProductPrices",
  2,
  1,
  2,
  "ProductId:i:FK CustomerGroupId:i:FK StartsAt:d Amount:v",
  ["UQ   ProductId + CustomerGroupId + StartsAt"],
);
table(
  "OrderItems",
  2,
  2,
  1,
  "OrderId:i:FK/IX ProductUnitId:i:FK ProductName:s CategoryName:s Factor:q Quantity:q UnitPrice:v",
  ["Snapshot   name, category, factor and price"],
);
table(
  "Promotions",
  2,
  3,
  1,
  "Code:s:UQ StartsAt:d EndsAt:d UsageLimit:i Used:i Active:b Kind:s Value:i Minimum:v Banner:s",
);
table("Categories", 3, 0, 2, "Name:s:UQ ImageUrl:s");
table(
  "Products",
  3,
  1,
  2,
  "CategoryId:i:FK SKU:s:UQ Name:s Active:b Cost:v BaseUnit:s",
  ["IX   CategoryId + Active"],
);
table("ProductUnits", 3, 2, 2, "ProductId:i:FK Code:s Factor:q", [
  "UQ   ProductId + Code",
  "CHECK   Factor > 0 · base factor = 1",
]);
table("Warehouses", 4, 0, 3, "Code:s:UQ Name:s");
table(
  "Inventory",
  4,
  1,
  3,
  "WarehouseId:i:PK/FK ProductId:i:PK/FK OnHand:q Reserved:q",
  ["PK   WarehouseId + ProductId", "CHECK   OnHand ≥ Reserved ≥ 0"],
  true,
);
table(
  "InventoryMovements",
  4,
  2,
  3,
  "WarehouseId:i:FK ProductId:i:FK OrderId:i:FK? UserId:i:FK Delta:q ReservedDelta:q CreatedAt:d",
  [
    "FK   WarehouseId + ProductId → Inventory",
    "IX   WarehouseId + ProductId + CreatedAt",
  ],
);
function port(name, side, n) {
  const { x, y, h } = cards[name];
  return [
    x + (side === "R" ? 360 : side === "L" ? 0 : n),
    y + (side === "T" ? 0 : side === "B" ? h : n),
  ];
}
function link(a, b, mid = [], child = "0..*", parent = "1") {
  const points = [port(...a), ...mid, port(...b)];
  const path = "M" + points.map((p) => p.join(" ")).join(" L");
  edges +=
    '<path d="' +
    path +
    '" fill="none" stroke="#f2f6f7" stroke-width="8"/><path d="' +
    path +
    '" fill="none" stroke="#688596" stroke-width="2.4"/>';
  for (const [i, j, s] of [
    [0, 1, parent],
    [points.length - 1, points.length - 2, child],
  ]) {
    const [x, y] = points[i],
      [u, v] = points[j],
      dx = Math.sign(u - x),
      dy = Math.sign(v - y);
    const tx = x + dx * 23,
      ty = y + dy * 20;
    edges +=
      rect(tx - 18, ty - 11, 36, 22, "#f2f6f7", 6) +
      label(tx, ty + 5, s, 14, "#284a5c", 700, "middle");
  }
}
const down = (a, b, n = 180, child) =>
  link([a, "B", n], [b, "T", n], [], child);
const across = (a, b, n, child) => link([a, "R", n], [b, "L", n], [], child);
down("Roles", "Users");
across("Users", "Customers", 95, "0..1");
link(["Customers", "T", 180], ["Addresses", "B", 180]);
link(
  ["CustomerGroups", "L", 95],
  ["Customers", "R", 126],
  [
    [930, 270],
    [930, 613],
  ],
);
down("CustomerGroups", "ProductPrices", 195);
down("Customers", "Orders", 180);
down("Categories", "Products");
link(["Products", "L", 96], ["ProductPrices", "R", 96]);
down("Products", "ProductUnits", 180, "1..*");
down("Warehouses", "Inventory");
across("Products", "Inventory", 112);
down("Inventory", "InventoryMovements", 185);
down("Users", "OrderStatusHistory", 210);
link(
  ["Users", "B", 60],
  ["IdempotencyKeys", "T", 60],
  [
    [120, 790],
    [27, 790],
    [27, 1330],
    [120, 1330],
  ],
);
link(
  ["Users", "B", 300],
  ["InventoryMovements", "T", 78],
  [
    [360, 807],
    [1978, 807],
  ],
);
link(["Orders", "L", 96], ["OrderStatusHistory", "R", 96]);
link(
  ["Orders", "L", 260],
  ["IdempotencyKeys", "T", 290],
  [
    [465, 1162],
    [465, 1305],
    [350, 1305],
  ],
  "0..1",
);
down("Orders", "Payments");
across("Orders", "OrderItems", 105, "1..*");
link(["ProductUnits", "L", 105], ["OrderItems", "R", 105]);
link(
  ["Promotions", "L", 85],
  ["Orders", "R", 310],
  [
    [950, 1475],
    [950, 1212],
  ],
  "0..*",
  "0..1",
);
link(
  ["Orders", "R", 353],
  ["InventoryMovements", "B", 180],
  [
    [920, 1255],
    [920, 1324],
    [2080, 1324],
  ],
  "0..*",
  "0..1",
);
let header = rect(0, 0, W, H, "#f2f6f7") + rect(0, 0, W, 130, "#102e36");
header +=
  label(60, 58, "HG Nông Sản   /   Database architecture", 36, "white", 700) +
  label(
    60,
    98,
    "PROPOSED SQL SERVER MODEL      •      18 TABLES      /      22 RELATIONSHIPS",
    16,
    "#b3dacf",
    600,
  );
[
  "Identity & customers",
  "Sales & payments",
  "Product catalog",
  "Inventory",
].forEach((s, i) => {
  const x = 1260 + i * 260;
  header +=
    rect(x, 54, 14, 14, ["#91baff", "#71ddb5", "#ffc287", "#84d6ef"][i], 4) +
    label(x + 25, 68, s, 17, "white", 600);
});
boxes +=
  rect(1440, 1390, 820, 355, "#e0ecee", 14) +
  label(1467, 1432, "Reading the model", 23, "#153942", 700);
[
  "PK   Primary key      FK   Foreign key      UQ   Unique      IX   Index      ?   Nullable",
  "1   Exactly one       0..1   Optional       0..*   Many or none       1..*   One or more",
  "Endpoint counts show how many rows can relate to one opposite row.",
  "Mutable rows use rowversion. Money is stored as integer VND.",
  "Available stock = OnHand − Reserved, measured in the product’s base unit.",
  "A manual inventory movement can have no order. Refunds have negative amounts.",
  "Names and types expand the proposed schema. No SQL Server instance is required.",
].forEach(
  (s, i) =>
    (boxes += label(1467, 1474 + 37 * i, s, 17, "#244855", i < 2 ? 600 : 400)),
);
const svg =
  '<svg xmlns="http://www.w3.org/2000/svg" width="' +
  W +
  '" height="' +
  H +
  '" viewBox="0 0 ' +
  W +
  " " +
  H +
  '" font-family="Segoe UI, Arial, sans-serif"><title>HG Nông Sản proposed SQL Server entity relationship diagram</title>' +
  header +
  edges +
  boxes +
  "</svg>";
writeFileSync("docs/database-diagram.svg", svg);
const browser = await chromium.launch({ channel: "chrome" });
try {
  const page = await browser.newPage({
    viewport: { width: W, height: H },
    deviceScaleFactor: 2,
  });
  await page.setContent("<style>body{margin:0}</style>" + svg);
  await page.screenshot({ path: "docs/database-diagram.png" });
} finally {
  await browser.close();
}
