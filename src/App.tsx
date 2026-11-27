import { FormEvent, useMemo, useState } from "react";
import type { ReactNode } from "react";
import SalesModule from "./SalesModule";
import InventoryModule from "./features/inventory/InventoryModule";
import { IconBox } from "@tabler/icons-react";

type View =
  | "login"
  | "register"
  | "home"
  | "sales"
  | "suppliers"
  | "supplier-new"
  | "supplier-detail"
  | "supplier-edit"
  | "orders"
  | "order-new"
  | "products"
  | "inventory"
  | "confirm"
  | "order-detail"
  | "report"
  | "profile";

type UserProfile = {
  fullName: string;
  business: string;
  email: string;
  phone: string;
};

const initialUserProfile: UserProfile = {
  fullName: "Laura Martínez",
  business: "Tienda Centro",
  email: "laura@mercasoft.co",
  phone: "310 555 0198",
};

type Supplier = {
  id: number;
  initials: string;
  name: string;
  nit: string;
  contact: string;
  phone: string;
  email: string;
  category: string;
  active: boolean;
};

type Order = {
  id: string;
  supplier: string;
  status: "Borrador" | "Enviada" | "Recibida parcialmente" | "Cerrada";
  dates: string;
  total: string;
  note?: string;
};

const A = "/assets";
const icons = {
  logo: `${A}/2174f.svg`,
  home: `${A}/9b4d2.svg`,
  suppliers: `${A}/064dc.svg`,
  orders: `${A}/1c41b.svg`,
  inventory: `${A}/inventory-box.svg`,
  profile: `${A}/863bf.svg`,
  search: `${A}/557f2.svg`,
  arrow: `${A}/4b776.svg`,
  pencil: `${A}/8cdc6.svg`,
  back: `${A}/4cbb2.svg`,
  info: `${A}/000a3.svg`,
  send: `${A}/35531.svg`,
  calendar: `${A}/c9f72.svg`,
  check: `${A}/62bb9.svg`,
};

const initialSuppliers: Supplier[] = [
  {
    id: 1,
    initials: "DA",
    name: "Distribuciones Andina S.A.S.",
    nit: "901.245.678-3",
    contact: "Laura Martínez",
    phone: "310 456 7890",
    email: "ventas@andina.co",
    category: "Abarrotes",
    active: true,
  },
  {
    id: 2,
    initials: "LP",
    name: "Lácteos La Pradera",
    nit: "900.567.123-1",
    contact: "Carlos Rojas",
    phone: "315 678 9012",
    email: "pedidos@lapradera.co",
    category: "Lácteos",
    active: true,
  },
  {
    id: 3,
    initials: "CR",
    name: "Comercial El Roble",
    nit: "800.123.456-7",
    contact: "Diana Ortiz",
    phone: "320 234 5678",
    email: "ventas@elroble.co",
    category: "Productos de aseo",
    active: false,
  },
];

const initialOrders: Order[] = [
  {
    id: "OC-0001",
    supplier: "Distribuciones Andina S.A.S.",
    status: "Borrador",
    dates: "Solicitud 16/10 · Entrega estimada 20/10",
    total: "$ 202.800 COP",
  },
  {
    id: "OC-0002",
    supplier: "Lácteos La Pradera",
    status: "Enviada",
    dates: "Solicitud 15/10 · Entrega estimada 19/10",
    total: "$ 384.000 COP",
  },
  {
    id: "OC-0003",
    supplier: "Distribuciones Andina S.A.S.",
    status: "Recibida parcialmente",
    dates: "Solicitud 12/10 · Entrega estimada 16/10",
    total: "$ 420.000 COP",
    note: "100 solicitadas · 60 recibidas · 40 pendientes",
  },
  {
    id: "OC-0004",
    supplier: "Lácteos La Pradera",
    status: "Cerrada",
    dates: "Solicitud 08/10 · Entrega estimada 12/10",
    total: "$ 256.000 COP",
    note: "Finalizada el 12/10 · Recepción completa",
  },
];

function BrandHeader({
  title,
  onBack,
  color = "#123151",
  icon,
}: {
  title: string;
  onBack?: () => void;
  color?: string;
  icon?: ReactNode;
}) {
  return (
    <header className="brand-header" style={{ backgroundColor: color }}>
      <div className="brand">
        <img src={icons.logo} alt="" />
        <span>MERCASOFT</span>
      </div>
      <div className="page-title">
        {onBack && (
          <button className="icon-button" onClick={onBack} aria-label="Volver">
            <img src={icons.back} alt="" />
          </button>
        )}
        {icon && (
          <span className="inv-brand-icon" aria-hidden="true">
            {icon}
          </span>
        )}
        <h1>{title}</h1>
      </div>
    </header>
  );
}

function Navigation({ active, go }: { active: string; go: (view: View) => void }) {
  const entries: { key: string; view: View; label: string; icon: string }[] = [
    { key: "home", view: "home", label: "Inicio", icon: icons.home },
    { key: "sales", view: "sales", label: "Ventas", icon: icons.orders },
    { key: "suppliers", view: "suppliers", label: "Proveedores", icon: icons.suppliers },
    { key: "orders", view: "orders", label: "Compras", icon: icons.orders },
    { key: "inventory", view: "inventory", label: "Inventario", icon: icons.inventory },
    { key: "profile", view: "profile", label: "Perfil", icon: icons.profile },
  ];
  return (
    <nav className="navigation" aria-label="Navegación principal">
      <div className="nav-brand">
        <img src={icons.logo} alt="" />
        <span>MERCASOFT</span>
      </div>
      {entries.map((entry) => (
        <button
          key={entry.key}
          className={active === entry.key ? "nav-item active" : "nav-item"}
          onClick={() => go(entry.view)}
        >
          <span className="nav-icon">
            <img src={entry.icon} alt="" />
          </span>
          <span>{entry.label}</span>
        </button>
      ))}
      <button className="nav-report" onClick={() => go("report")}>
        Ver reporte de compras
      </button>
      <button className="nav-item nav-logout" onClick={() => go("login")}>
        <span className="nav-icon">
          <img src={icons.profile} alt="" />
        </span>
        <span>Cerrar sesión</span>
      </button>
    </nav>
  );
}

function Search({
  value,
  onChange,
  placeholder,
}: {
  value: string;
  onChange: (v: string) => void;
  placeholder: string;
}) {
  return (
    <label className="search">
      <img src={icons.search} alt="" />
      <input value={value} onChange={(e) => onChange(e.target.value)} placeholder={placeholder} />
    </label>
  );
}

function Status({ value }: { value: string }) {
  const slug = value.toLowerCase().replaceAll(" ", "-");
  return (
    <span className={`status status-${slug}`}>
      <i />
      {value}
    </span>
  );
}

function Tabs({
  values,
  current,
  setCurrent,
}: {
  values: string[];
  current: string;
  setCurrent: (v: string) => void;
}) {
  return (
    <div className="tabs">
      {values.map((value) => (
        <button
          key={value}
          className={current === value ? "selected" : ""}
          onClick={() => setCurrent(value)}
        >
          {value}
        </button>
      ))}
    </div>
  );
}

function SupplierCard({
  supplier,
  onDetail,
  onEdit,
}: {
  supplier: Supplier;
  onDetail: () => void;
  onEdit: () => void;
}) {
  return (
    <article className="card supplier-card">
      <div className="supplier-id">
        <div className="initials">{supplier.initials}</div>
        <div>
          <h3>{supplier.name}</h3>
          <p>NIT {supplier.nit}</p>
        </div>
      </div>
      <div className="supplier-meta">
        <div>
          <p>{supplier.phone}</p>
          <strong>{supplier.category}</strong>
        </div>
        <Status value={supplier.active ? "Activo" : "Inactivo"} />
      </div>
      <div className="card-actions">
        <button onClick={onDetail}>
          Ver detalles <img src={icons.arrow} alt="" />
        </button>
        <button onClick={onEdit}>
          <img src={icons.pencil} alt="" /> Editar
        </button>
      </div>
    </article>
  );
}

function SuppliersPage({
  suppliers,
  go,
  selectSupplier,
}: {
  suppliers: Supplier[];
  go: (view: View) => void;
  selectSupplier: (s: Supplier) => void;
}) {
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState("Todos");
  const filtered = suppliers.filter((s) => {
    const matchesQuery = `${s.name} ${s.nit}`.toLowerCase().includes(query.toLowerCase());
    return matchesQuery && (filter === "Todos" || (filter === "Activos" ? s.active : !s.active));
  });
  return (
    <>
      <BrandHeader title="Proveedores" color="#431675" />
      <main className="page-content">
        <div className="toolbar">
          <button className="button button-purple" onClick={() => go("supplier-new")}>
            + Nuevo proveedor
          </button>
          <Search value={query} onChange={setQuery} placeholder="Buscar por nombre o NIT" />
          <Tabs
            values={["Todos", "Activos", "Inactivos"]}
            current={filter}
            setCurrent={setFilter}
          />
        </div>
        <div className="section-summary">
          <strong>{filtered.length} proveedores</strong>
          <span>
            {suppliers.filter((s) => s.active).length} activos ·{" "}
            {suppliers.filter((s) => !s.active).length} inactivo
          </span>
        </div>
        <div className="responsive-grid">
          {filtered.map((supplier) => (
            <SupplierCard
              key={supplier.id}
              supplier={supplier}
              onDetail={() => {
                selectSupplier(supplier);
                go("supplier-detail");
              }}
              onEdit={() => {
                selectSupplier(supplier);
                go("supplier-edit");
              }}
            />
          ))}
        </div>
        {!filtered.length && (
          <div className="empty">No encontramos proveedores con esos criterios.</div>
        )}
      </main>
    </>
  );
}

function SupplierForm({
  supplier,
  title,
  onCancel,
  onSave,
}: {
  supplier?: Supplier;
  title: string;
  onCancel: () => void;
  onSave: (supplier: Supplier) => void;
}) {
  const [form, setForm] = useState<Supplier>(
    supplier || {
      id: Date.now(),
      initials: "",
      name: "",
      nit: "",
      contact: "",
      phone: "",
      email: "",
      category: "Abarrotes",
      active: true,
    },
  );
  const [confirmed, setConfirmed] = useState(false);
  const update = (key: keyof Supplier, value: string | boolean) =>
    setForm((old) => ({ ...old, [key]: value }));
  const submit = (e: FormEvent) => {
    e.preventDefault();
    if (!form.name || !form.nit || (!form.active && !confirmed)) return;
    const initials = form.name
      .split(" ")
      .slice(0, 2)
      .map((x) => x[0])
      .join("")
      .toUpperCase();
    onSave({ ...form, initials });
  };
  return (
    <>
      <BrandHeader title={title} onBack={onCancel} color={supplier ? "#baa602" : "#7a1e3a"} />
      <form className="page-content form-page" onSubmit={submit}>
        {!supplier && (
          <div>
            <h2>Información del proveedor</h2>
            <p className="muted">Completa los datos para registrarlo en tu directorio.</p>
          </div>
        )}
        <div className="form-grid">
          <Field
            label="Nombre o razón social"
            value={form.name}
            onChange={(v) => update("name", v)}
            placeholder="Ej. Distribuciones Andina S.A.S."
          />
          <Field
            label="NIT"
            value={form.nit}
            onChange={(v) => update("nit", v)}
            placeholder="Ej. 901.245.678-3"
          />
          <Field
            label="Nombre del contacto"
            value={form.contact}
            onChange={(v) => update("contact", v)}
            placeholder="Nombre y apellido"
          />
          <Field
            label="Teléfono"
            value={form.phone}
            onChange={(v) => update("phone", v)}
            placeholder="Ej. 310 456 7890"
          />
          <Field
            label="Correo electrónico"
            value={form.email}
            onChange={(v) => update("email", v)}
            placeholder="Ej. ventas@empresa.co"
            type="email"
          />
          <label className="field">
            <span>Tipo de productos que suministra</span>
            <select value={form.category} onChange={(e) => update("category", e.target.value)}>
              <option>Abarrotes</option>
              <option>Lácteos</option>
              <option>Productos de aseo</option>
              <option>Aceites</option>
            </select>
          </label>
        </div>
        <fieldset className="field status-field">
          <legend>Estado del proveedor</legend>
          <div className="segmented">
            <button
              type="button"
              className={form.active ? "selected" : ""}
              onClick={() => update("active", true)}
            >
              ◉ Activo
            </button>
            <button
              type="button"
              className={!form.active ? "selected blue" : ""}
              onClick={() => update("active", false)}
            >
              ○ Inactivo
            </button>
          </div>
        </fieldset>
        {!form.active && (
          <div className="warning">
            <strong>¿Inactivar este proveedor?</strong>
            <p>No podrá seleccionarse en nuevas órdenes de compra. Su historial se conservará.</p>
            <label>
              <input
                type="checkbox"
                checked={confirmed}
                onChange={(e) => setConfirmed(e.target.checked)}
              />{" "}
              Confirmo que deseo inactivarlo.
            </label>
          </div>
        )}
        {form.active && (
          <div className="notice">
            <img src={icons.info} alt="" /> Solo los proveedores activos estarán disponibles para
            nuevas órdenes de compra.
          </div>
        )}
        <div className="form-actions">
          <button type="button" className="button secondary" onClick={onCancel}>
            Cancelar
          </button>
          <button
            className="button primary"
            disabled={!form.name || !form.nit || (!form.active && !confirmed)}
          >
            {supplier ? "Guardar cambios" : "Guardar proveedor"}
          </button>
        </div>
      </form>
    </>
  );
}

function Field({
  label,
  value,
  onChange,
  placeholder,
  type = "text",
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  placeholder?: string;
  type?: string;
}) {
  return (
    <label className="field">
      <span>{label}</span>
      <input
        type={type}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
      />
    </label>
  );
}

function SupplierDetail({ supplier, go }: { supplier: Supplier; go: (view: View) => void }) {
  return (
    <>
      <BrandHeader title="Detalle del proveedor" onBack={() => go("suppliers")} color="#189922" />
      <main className="page-content">
        <section className="card detail-card">
          <div className="detail-top">
            <span className="eyebrow">PROVEEDOR</span>
            <Status value={supplier.active ? "Activo" : "Inactivo"} />
          </div>
          <h2>{supplier.name}</h2>
          <p className="muted">NIT {supplier.nit}</p>
          <hr />
          <dl className="contact-list">
            <div>
              <dt>Contacto</dt>
              <dd>{supplier.contact}</dd>
            </div>
            <div>
              <dt>Teléfono</dt>
              <dd>{supplier.phone}</dd>
            </div>
            <div>
              <dt>Correo electrónico</dt>
              <dd>{supplier.email}</dd>
            </div>
            <div>
              <dt>Tipo de productos</dt>
              <dd>{supplier.category}</dd>
            </div>
          </dl>
        </section>
        <div className="section-summary">
          <h2>Historial de compras</h2>
          <span>2 órdenes · COP</span>
        </div>
        <div className="order-history">
          <div className="card history-row">
            <span>
              OC-2026-0148<small>14 oct 2026</small>
            </span>
            <strong>
              $ 1.850.000
              <Status value="Pendiente" />
            </strong>
          </div>
          <div className="card history-row">
            <span>
              OC-2026-0126<small>02 oct 2026</small>
            </span>
            <strong>
              $ 2.340.000
              <Status value="Recibida" />
            </strong>
          </div>
        </div>
        <div className="notice green">
          <img src={icons.info} alt="" /> Los proveedores inactivos no pueden seleccionarse para
          nuevas órdenes de compra.
        </div>
        <div className="inline-actions">
          <button className="button success" onClick={() => go("supplier-edit")}>
            Editar proveedor
          </button>
          <button className="button secondary" onClick={() => go("supplier-edit")}>
            Cambiar estado
          </button>
        </div>
      </main>
    </>
  );
}

function OrdersPage({
  orders,
  go,
  selectOrder,
}: {
  orders: Order[];
  go: (v: View) => void;
  selectOrder: (o: Order) => void;
}) {
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState("Todos");
  const filtered = orders.filter(
    (o) =>
      `${o.id} ${o.supplier}`.toLowerCase().includes(query.toLowerCase()) &&
      (filter === "Todos" || o.status === filter),
  );
  return (
    <>
      <BrandHeader title="Órdenes de compra" />
      <main className="page-content">
        <div className="toolbar">
          <button className="button primary" onClick={() => go("order-new")}>
            + Nueva orden
          </button>
          <Search value={query} onChange={setQuery} placeholder="Buscar por número o proveedor" />
          <Tabs
            values={["Todos", "Borrador", "Enviada", "Recibida parcialmente", "Cerrada"]}
            current={filter}
            setCurrent={setFilter}
          />
        </div>
        <div className="success-banner">✓ OC-0001 guardada como borrador · 09:40</div>
        <div className="section-summary">
          <strong>{filtered.length} órdenes · COP</strong>
          <span>16 oct 2026 · Antes del envío</span>
        </div>
        <div className="responsive-grid orders-grid">
          {filtered.map((order) => (
            <article className="card order-card" key={order.id}>
              <div className="detail-top">
                <h3>{order.id}</h3>
                <Status value={order.status} />
              </div>
              <p>{order.supplier}</p>
              <small>{order.dates}</small>
              {order.note && <small className="order-note">{order.note}</small>}
              <div className="order-total">
                <strong>{order.total}</strong>
                <button
                  onClick={() => {
                    selectOrder(order);
                    go("order-detail");
                  }}
                >
                  Ver detalle →
                </button>
              </div>
              {order.status === "Borrador" && (
                <div className="card-actions">
                  <button onClick={() => go("order-new")}>Editar</button>
                  <button onClick={() => go("confirm")}>Enviar para aprobación →</button>
                </div>
              )}
            </article>
          ))}
        </div>
      </main>
    </>
  );
}

const products = [
  { name: "Arroz blanco · 1 kg", ref: "AB-001", qty: 24, price: 4200 },
  { name: "Aceite vegetal · 900 ml", ref: "AB-014", qty: 12, price: 8500 },
  { name: "Azúcar blanca · 1 kg", ref: "AB-008", qty: 0, price: 3800 },
];

function ProductRows() {
  return (
    <div className="product-summary">
      <div>
        <span>
          <strong>Arroz blanco · 1 kg</strong>
          <small>24 × $ 4.200 c/u</small>
        </span>
        <strong>$ 100.800</strong>
      </div>
      <div>
        <span>
          <strong>Aceite vegetal · 900 ml</strong>
          <small>12 × $ 8.500 c/u</small>
        </span>
        <strong>$ 102.000</strong>
      </div>
    </div>
  );
}

function Total() {
  return (
    <div className="total">
      <span>
        <strong>Total general · COP</strong>
        <small>36 unidades</small>
      </span>
      <b>$ 202.800</b>
    </div>
  );
}

function NewOrder({ suppliers, go }: { suppliers: Supplier[]; go: (v: View) => void }) {
  return (
    <>
      <BrandHeader title="Nueva orden de compra" onBack={() => go("orders")} />
      <main className="page-content">
        <div className="detail-top">
          <h2>OC-0001</h2>
          <Status value="Borrador" />
        </div>
        <label className="field">
          <span>Proveedor</span>
          <select defaultValue="Distribuciones Andina S.A.S.">
            {suppliers
              .filter((s) => s.active)
              .map((s) => (
                <option key={s.id}>{s.name}</option>
              ))}
          </select>
          <small className="valid">● Activo · Solo proveedores activos disponibles</small>
        </label>
        <div className="form-grid two">
          <Field label="Fecha de solicitud" value="16/10/2026" onChange={() => {}} />
          <Field label="Fecha estimada de entrega" value="20/10/2026" onChange={() => {}} />
        </div>
        <div className="section-summary">
          <h2>Productos de la orden</h2>
          <span>2 productos</span>
        </div>
        <ProductRows />
        <button className="button add-product" onClick={() => go("products")}>
          + Agregar producto
        </button>
        <Total />
        <div className="form-actions sticky-actions">
          <button className="button secondary" onClick={() => go("orders")}>
            Guardar borrador
          </button>
          <button className="button primary" onClick={() => go("confirm")}>
            Enviar para aprobación
          </button>
        </div>
      </main>
    </>
  );
}

function ProductsPage({ go }: { go: (v: View) => void }) {
  const [selected, setSelected] = useState([true, true, false]);
  return (
    <>
      <BrandHeader title="Agregar productos" onBack={() => go("order-new")} />
      <main className="page-content">
        <div>
          <strong>OC-0001 · Distribuciones Andina S.A.S.</strong>
          <p className="muted">Selecciona y ajusta cantidades y costos en COP.</p>
        </div>
        <Search value="" onChange={() => {}} placeholder="Buscar producto o referencia" />
        <div className="products-list">
          {products.map((p, i) => (
            <article
              className={selected[i] ? "card product-card selected" : "card product-card"}
              key={p.ref}
            >
              <label className="product-check">
                <input
                  type="checkbox"
                  checked={selected[i]}
                  onChange={() => setSelected((old) => old.map((x, n) => (n === i ? !x : x)))}
                />
                <span>
                  <strong>{p.name}</strong>
                  <small>Ref. {p.ref}</small>
                </span>
              </label>
              <div className="product-fields">
                <Field
                  label="Cantidad"
                  value={String(selected[i] ? p.qty : 0)}
                  onChange={() => {}}
                />
                <Field
                  label="Costo unitario acordado"
                  value={`$ ${p.price.toLocaleString("es-CO")} COP`}
                  onChange={() => {}}
                />
              </div>
              <div className="product-subtotal">
                <span>{selected[i] ? "Seleccionado" : "Sin seleccionar"}</span>
                <strong>
                  Subtotal $ {selected[i] ? (p.qty * p.price).toLocaleString("es-CO") : "0"}
                </strong>
              </div>
            </article>
          ))}
        </div>
        <Total />
        <div className="form-actions">
          <button className="button secondary" onClick={() => go("order-new")}>
            Cancelar
          </button>
          <button className="button primary" onClick={() => go("order-new")}>
            Agregar productos
          </button>
        </div>
      </main>
    </>
  );
}

function ConfirmOrder({ go, confirm }: { go: (v: View) => void; confirm: () => void }) {
  return (
    <>
      <BrandHeader title="Confirmar orden de compra" onBack={() => go("order-new")} />
      <main className="page-content confirm-page">
        <div className="confirm-intro">
          <span className="send-icon">
            <img src={icons.send} alt="" />
          </span>
          <h2>¿Deseas aprobar y enviar esta orden al proveedor?</h2>
          <p>Revisa el proveedor y el importe antes de confirmar.</p>
        </div>
        <div className="detail-top">
          <h2>OC-0001</h2>
          <Status value="Borrador" />
        </div>
        <div className="card compact-supplier">
          <span className="initials">DA</span>
          <span>
            <strong>Distribuciones Andina S.A.S.</strong>
            <small>NIT 901.245.678-3</small>
          </span>
        </div>
        <div className="dates">
          <span>Solicitud: 16/10/2026</span>
          <span>Entrega: 20/10/2026</span>
        </div>
        <ProductRows />
        <Total />
        <div className="notice">
          <img src={icons.info} alt="" /> Al confirmar, la orden pasará a Enviada y se enviará a
          Distribuciones Andina S.A.S.
        </div>
        <p className="muted centered">Aún no se ha enviado. Puedes cancelar para revisarla.</p>
        <div className="form-actions">
          <button className="button secondary" onClick={() => go("order-new")}>
            Cancelar
          </button>
          <button className="button primary" onClick={confirm}>
            Confirmar envío
          </button>
        </div>
      </main>
    </>
  );
}

function OrderDetail({ order, go }: { order: Order; go: (v: View) => void }) {
  return (
    <>
      <BrandHeader title="Detalle de la orden" onBack={() => go("orders")} />
      <main className="page-content">
        <section className="card detail-card">
          <div className="detail-top">
            <h2>{order.id}</h2>
            <Status value={order.status} />
          </div>
          <h3>{order.supplier}</h3>
          <p className="muted">NIT 901.245.678-3</p>
          <hr />
          <div className="dates">
            <span>
              Fecha de solicitud<strong>16/10/2026</strong>
            </span>
            <span>
              Entrega estimada<strong>20/10/2026</strong>
            </span>
          </div>
        </section>
        <div className="section-summary">
          <h2>Productos de la orden</h2>
          <span>2 productos · COP</span>
        </div>
        <ProductRows />
        <Total />
        <section className="card timeline">
          <h3>Historial de cambios de estado</h3>
          <div>
            <i />{" "}
            <span>
              <strong>Borrador</strong>
              <small>16 oct 2026 · 09:40 · Borrador guardado</small>
            </span>
          </div>
          <div className="blue">
            <i />{" "}
            <span>
              <strong>Enviada</strong>
              <small>16 oct 2026 · 09:45 · Envío confirmado</small>
            </span>
          </div>
        </section>
        <button
          className="button primary full"
          onClick={() => alert("Recepción registrada correctamente")}
        >
          Registrar recepción
        </button>
      </main>
    </>
  );
}

function ReportPage({ go }: { go: (v: View) => void }) {
  const [filtered, setFiltered] = useState(true);
  return (
    <main className="report-page">
      <header className="report-header">
        <button onClick={() => go("home")}>←</button>
        <div>
          <span>MERCASOFT / RF-ADM-05</span>
          <h1>Compras a proveedores</h1>
        </div>
      </header>
      <div className="report-content">
        <button className="period">
          <img src={icons.calendar} alt="" />
          <span>
            <strong>05–11 oct 2026</strong>
            <small>Última semana · Tienda Centro</small>
          </span>
          <b>⌄</b>
        </button>
        <div className="report-filter">
          {filtered ? (
            <button className="filter-selected">
              <img src={icons.check} alt="" />
              Proveedor: Andina <b>⌄</b>
            </button>
          ) : (
            <button className="filter-selected">
              Todos los proveedores <b>⌄</b>
            </button>
          )}
          <button onClick={() => setFiltered(false)}>Limpiar</button>
        </div>
        <p className="scope">● Filtro aplicado al gráfico y a la lista</p>
        <section className="metric-card">
          <p>Compras recibidas · COP</p>
          <h2>{filtered ? "$400.000" : "$1.000.000"}</h2>
          <span>2 órdenes · 1 proveedor · 40% del total</span>
          <small>Por proveedor · COP · escala máx. $400.000</small>
          {[
            ["Distribuidora Andina", "$400.000", "100%"],
            ["Aceites del Valle", "$0", "0%"],
            ["Lácteos Norte", "$0", "0%"],
          ].map((x) => (
            <div className="bar-row" key={x[0]}>
              <div>
                <span>{x[0]}</span>
                <strong>{x[1]}</strong>
              </div>
              <i>
                <b
                  style={{
                    width: filtered ? x[2] : x[0] === "Distribuidora Andina" ? "40%" : "30%",
                  }}
                />
              </i>
            </div>
          ))}
        </section>
        <div className="section-summary">
          <h2>Órdenes de compra</h2>
          <span>2 órdenes</span>
        </div>
        <section className="report-list">
          <div>
            <span>
              <strong>Distribuidora Andina</strong>
              <small>PO-2026-0040 · 09 oct</small>
            </span>
            <span>
              <strong>$217.600</strong>
              <small>Recibida</small>
            </span>
          </div>
          <div>
            <span>
              <strong>Distribuidora Andina</strong>
              <small>PO-2026-0038 · 06 oct</small>
            </span>
            <span>
              <strong>$182.400</strong>
              <small>Recibida</small>
            </span>
          </div>
          <footer>2 de 2 · total $400.000 COP</footer>
        </section>
        <div className="report-note">
          Andina suma $400.000 en 2 órdenes. Los importes de los otros proveedores no se incluyen.
        </div>
      </div>
    </main>
  );
}

function Home({
  go,
  suppliers,
  orders,
}: {
  go: (v: View) => void;
  suppliers: Supplier[];
  orders: Order[];
}) {
  return (
    <>
      <BrandHeader title="Panel principal" color="#431675" />
      <main className="page-content home-page">
        <div className="welcome">
          <span>16 de octubre de 2026</span>
          <h2>Hola, Laura</h2>
          <p>Gestiona tus proveedores y compras desde un solo lugar.</p>
        </div>
        <div className="kpi-grid">
          <button onClick={() => go("suppliers")}>
            <span>Proveedores activos</span>
            <strong>{suppliers.filter((s) => s.active).length}</strong>
            <small>Ver directorio →</small>
          </button>
          <button onClick={() => go("orders")}>
            <span>Órdenes del mes</span>
            <strong>{orders.length}</strong>
            <small>Ver compras →</small>
          </button>
          <button onClick={() => go("report")}>
            <span>Compras recibidas</span>
            <strong>$400.000</strong>
            <small>Ver reporte →</small>
          </button>
        </div>
        <h2>Acciones rápidas</h2>
        <div className="quick-actions">
          <button onClick={() => go("supplier-new")}>+ Nuevo proveedor</button>
          <button onClick={() => go("order-new")}>+ Nueva orden de compra</button>
        </div>
      </main>
    </>
  );
}

function Profile({
  profile,
  onSave,
  go,
}: {
  profile: UserProfile;
  onSave: (profile: UserProfile) => void;
  go: (v: View) => void;
}) {
  const [form, setForm] = useState(profile);
  const [profileMessage, setProfileMessage] = useState("");
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [passwordConfirmation, setPasswordConfirmation] = useState("");
  const [passwordError, setPasswordError] = useState("");
  const [passwordMessage, setPasswordMessage] = useState("");
  const initials = form.fullName
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0] ?? "")
    .join("")
    .toUpperCase();

  function saveProfile(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const updatedProfile = {
      ...form,
      fullName: form.fullName.trim(),
      business: form.business.trim(),
      email: form.email.trim(),
      phone: form.phone.trim(),
    };
    onSave(updatedProfile);
    setForm(updatedProfile);
    setProfileMessage("Los datos del perfil se guardaron en esta sesión.");
  }

  function changePassword(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (newPassword !== passwordConfirmation) {
      setPasswordError("La nueva contraseña y la confirmación no coinciden.");
      setPasswordMessage("");
      return;
    }
    setPasswordError("");
    setPasswordMessage(
      "Los campos se validaron. Para aplicar el cambio de forma permanente, conecta el servicio de autenticación.",
    );
    setCurrentPassword("");
    setNewPassword("");
    setPasswordConfirmation("");
  }

  return (
    <>
      <BrandHeader title="Perfil" color="#431675" />
      <main className="page-content">
        <section className="card profile-card">
          <div className="profile-avatar">{initials || "U"}</div>
          <h2>{form.fullName}</h2>
          <p className="muted">{form.business}</p>
          <hr />
          <form className="profile-section" onSubmit={saveProfile}>
            <h3>Datos del usuario</h3>
            <div className="form-grid">
              <label className="field">
                <span>Nombre completo</span>
                <input
                  autoComplete="name"
                  value={form.fullName}
                  onChange={(event) => setForm({ ...form, fullName: event.target.value })}
                  required
                />
              </label>
              <label className="field">
                <span>Nombre del negocio</span>
                <input
                  autoComplete="organization"
                  value={form.business}
                  onChange={(event) => setForm({ ...form, business: event.target.value })}
                  required
                />
              </label>
              <label className="field">
                <span>Correo electrónico</span>
                <input
                  type="email"
                  autoComplete="email"
                  value={form.email}
                  onChange={(event) => setForm({ ...form, email: event.target.value })}
                  required
                />
              </label>
              <label className="field">
                <span>Teléfono</span>
                <input
                  type="tel"
                  autoComplete="tel"
                  value={form.phone}
                  onChange={(event) => setForm({ ...form, phone: event.target.value })}
                  required
                />
              </label>
            </div>
            {profileMessage && (
              <p className="success-banner" role="status">{profileMessage}</p>
            )}
            <button className="button primary" type="submit">Guardar datos</button>
          </form>
        </section>
        <section className="card profile-card profile-security">
          <h2>Seguridad</h2>
          <p className="muted">Cambia la contraseña de acceso a tu cuenta.</p>
          <form className="profile-section" onSubmit={changePassword}>
            <label className="field">
              <span>Contraseña actual</span>
              <input
                type="password"
                autoComplete="current-password"
                minLength={8}
                value={currentPassword}
                onChange={(event) => setCurrentPassword(event.target.value)}
                required
              />
            </label>
            <label className="field">
              <span>Nueva contraseña</span>
              <input
                type="password"
                autoComplete="new-password"
                minLength={8}
                value={newPassword}
                onChange={(event) => setNewPassword(event.target.value)}
                required
              />
            </label>
            <label className="field">
              <span>Confirmar nueva contraseña</span>
              <input
                type="password"
                autoComplete="new-password"
                minLength={8}
                value={passwordConfirmation}
                onChange={(event) => setPasswordConfirmation(event.target.value)}
                required
              />
            </label>
            {passwordError && <p className="auth-error" role="alert">{passwordError}</p>}
            {passwordMessage && <p className="notice" role="status">{passwordMessage}</p>}
            <button className="button primary" type="submit">Cambiar contraseña</button>
          </form>
        </section>
        <button className="button profile-logout" onClick={() => go("login")}>
          Cerrar sesión
        </button>
      </main>
    </>
  );
}

function AuthScreen({
  mode,
  onModeChange,
  onComplete,
}: {
  mode: "login" | "register";
  onModeChange: (view: "login" | "register") => void;
  onComplete: (profile?: UserProfile) => void;
}) {
  const [password, setPassword] = useState("");
  const [confirmation, setConfirmation] = useState("");
  const [error, setError] = useState("");
  const isRegister = mode === "register";

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (isRegister && password !== confirmation) {
      setError("Las contraseñas no coinciden.");
      return;
    }
    setError("");
    if (isRegister) {
      const data = new FormData(event.currentTarget);
      onComplete({
        fullName: String(data.get("name") ?? "").trim(),
        business: String(data.get("business") ?? "").trim(),
        email: String(data.get("email") ?? "").trim(),
        phone: String(data.get("phone") ?? "").trim(),
      });
      return;
    }
    onComplete();
  }

  function changeMode() {
    setPassword("");
    setConfirmation("");
    setError("");
    onModeChange(isRegister ? "login" : "register");
  }

  return (
    <main className="auth-screen">
      <section className="auth-visual">
        <div className="auth-brand">
          <img src={icons.logo} alt="" />
          MERCASOFT
        </div>
        <div className="auth-pitch">
          <span className="auth-eyebrow">GESTIÓN PARA TU NEGOCIO</span>
          <h1>Tu negocio, en orden. Tus decisiones, más claras.</h1>
          <p>
            Organiza tus proveedores y lleva el control de tus compras desde un solo lugar.
          </p>
          <div className="auth-benefits">
            <span><i>✓</i> Proveedores siempre organizados</span>
            <span><i>✓</i> Órdenes de compra bajo control</span>
            <span><i>✓</i> Información clara para decidir</span>
          </div>
        </div>
        <p className="auth-caption">Una forma más simple de administrar tu negocio.</p>
      </section>

      <section className="auth-panel">
        <div className="auth-form-wrap">
          <div className="auth-mobile-brand">
            <img src={icons.logo} alt="" />
            MERCASOFT
          </div>
          <div className="auth-heading">
            <span>{isRegister ? "COMIENZA HOY" : "QUÉ BUENO TENERTE DE VUELTA"}</span>
            <h2>{isRegister ? "Crea tu cuenta" : "Inicia sesión"}</h2>
            <p>
              {isRegister
                ? "Registra tu negocio y empieza a organizar tus compras."
                : "Ingresa tus datos para continuar con tu negocio."}
            </p>
          </div>

          <form className="auth-form" onSubmit={submit}>
            {isRegister && (
              <>
                <label className="auth-field">
                  <span>Nombre completo</span>
                  <input autoComplete="name" name="name" placeholder="Ej. Laura Martínez" required />
                </label>
                <label className="auth-field">
                  <span>Nombre del negocio</span>
                  <input
                    autoComplete="organization"
                    name="business"
                    placeholder="Ej. Tienda Centro"
                    required
                  />
                </label>
                <label className="auth-field">
                  <span>Teléfono</span>
                  <input
                    autoComplete="tel"
                    name="phone"
                    type="tel"
                    placeholder="Ej. 310 456 7890"
                    required
                  />
                </label>
              </>
            )}
            <label className="auth-field">
              <span>Correo electrónico</span>
              <input
                autoComplete="email"
                name="email"
                type="email"
                placeholder="nombre@correo.com"
                required
              />
            </label>
            <label className="auth-field">
              <span>Contraseña</span>
              <input
                autoComplete={isRegister ? "new-password" : "current-password"}
                name="password"
                type="password"
                minLength={8}
                placeholder="Mínimo 8 caracteres"
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                required
              />
            </label>
            {isRegister && (
              <label className="auth-field">
                <span>Confirma tu contraseña</span>
                <input
                  autoComplete="new-password"
                  name="password-confirmation"
                  type="password"
                  minLength={8}
                  placeholder="Repite tu contraseña"
                  value={confirmation}
                  onChange={(event) => setConfirmation(event.target.value)}
                  required
                />
              </label>
            )}
            {error && <p className="auth-error" role="alert">{error}</p>}
            {!isRegister && (
              <button
                className="auth-forgot"
                type="button"
                onClick={() => setError("Contacta al administrador para recuperar tu contraseña.")}
              >
                ¿Olvidaste tu contraseña?
              </button>
            )}
            {isRegister && (
              <label className="auth-terms">
                <input type="checkbox" required />
                <span>Acepto los términos de servicio y la política de privacidad.</span>
              </label>
            )}
            <button className="auth-submit" type="submit">
              {isRegister ? "Crear cuenta" : "Iniciar sesión"}
              <span aria-hidden="true">→</span>
            </button>
          </form>

          <p className="auth-switch">
            {isRegister ? "¿Ya tienes una cuenta?" : "¿Aún no tienes cuenta?"}{" "}
            <button type="button" onClick={changeMode}>
              {isRegister ? "Inicia sesión" : "Regístrate gratis"}
            </button>
          </p>
          <p className="auth-legal">© 2026 Mercasoft · Gestión sencilla para tu negocio</p>
        </div>
      </section>
    </main>
  );
}

export default function App() {
  const [view, setView] = useState<View>("login");
  const [profile, setProfile] = useState(initialUserProfile);
  const [suppliers, setSuppliers] = useState(initialSuppliers);
  const [orders, setOrders] = useState(initialOrders);
  const [selectedSupplier, setSelectedSupplier] = useState(initialSuppliers[0]);
  const [selectedOrder, setSelectedOrder] = useState(initialOrders[0]);
  const active = view.startsWith("supplier")
    ? "suppliers"
    : view.startsWith("order") || view === "products" || view === "confirm"
      ? "orders"
      : view;
  const screen = useMemo(() => {
    if (view === "home") return <Home go={setView} suppliers={suppliers} orders={orders} />;
    if (view === "suppliers")
      return (
        <SuppliersPage suppliers={suppliers} go={setView} selectSupplier={setSelectedSupplier} />
      );
    if (view === "supplier-new")
      return (
        <SupplierForm
          title="Nuevo proveedor"
          onCancel={() => setView("suppliers")}
          onSave={(s) => {
            setSuppliers((old) => [...old, s]);
            setSelectedSupplier(s);
            setView("supplier-detail");
          }}
        />
      );
    if (view === "supplier-detail")
      return <SupplierDetail supplier={selectedSupplier} go={setView} />;
    if (view === "supplier-edit")
      return (
        <SupplierForm
          title="Editar proveedor"
          supplier={selectedSupplier}
          onCancel={() => setView("supplier-detail")}
          onSave={(s) => {
            setSuppliers((old) => old.map((x) => (x.id === s.id ? s : x)));
            setSelectedSupplier(s);
            setView("supplier-detail");
          }}
        />
      );
    if (view === "orders")
      return <OrdersPage orders={orders} go={setView} selectOrder={setSelectedOrder} />;
    if (view === "order-new") return <NewOrder suppliers={suppliers} go={setView} />;
    if (view === "products") return <ProductsPage go={setView} />;
    if (view === "inventory") {
      return (
        <>
          {/* Encabezado compartido con las demás ventanas */}
          <BrandHeader
            title="Inventario"
            icon={<IconBox size={22} stroke={1.8} aria-hidden="true" />}
          />

          {/* Contenido funcional del módulo de inventario */}
          <InventoryModule
            mode="native"
            onExit={() => setView("home")}
            onProfile={() => setView("profile")}
          />
        </>
      );
    }
    if (view === "confirm")
      return (
        <ConfirmOrder
          go={setView}
          confirm={() => {
            const updated = { ...orders[0], status: "Enviada" as const };
            setOrders((old) => old.map((o, i) => (i === 0 ? updated : o)));
            setSelectedOrder(updated);
            setView("order-detail");
          }}
        />
      );
    if (view === "order-detail") return <OrderDetail order={selectedOrder} go={setView} />;
    if (view === "report") return <ReportPage go={setView} />;
    return <Profile profile={profile} onSave={setProfile} go={setView} />;
  }, [view, suppliers, orders, selectedSupplier, selectedOrder, profile]);
  if (view === "login" || view === "register") {
    return (
      <AuthScreen
        mode={view}
        onModeChange={setView}
        onComplete={(registeredProfile) => {
          if (registeredProfile) setProfile(registeredProfile);
          setView("home");
        }}
      />
    );
  }
  return (
    <div className="app-shell">
      {view !== "report" && <Navigation active={active} go={setView} />}
      <div className={view === "report" ? "screen report-screen" : "screen"}>
        <div className={view === "sales" ? "sales-host" : "sales-host sales-host-hidden"}>
          <SalesModule />
        </div>
        {view !== "sales" && screen}
      </div>
    </div>
  );
}
