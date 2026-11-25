// Hooks de React: estado, cálculos derivados, temporizador y limpieza al desmontar.
import { useEffect, useMemo, useRef, useState } from "react";
import type { FormEvent, ReactNode } from "react";
import type { InventoryMovement, InventoryProduct } from "./inventoryTypes";
import {
  ADJUSTMENT_REASONS,
  INVENTORY_CATEGORIES,
  INVENTORY_FILTERS,
} from "./inventoryTypes";
import { useInventory } from "./useInventory";
import "./inventory.css";
import {
  IconEye,
  IconPencil,
  IconBox,
  IconTrash,
  IconMilk,
  IconCopyPlus,
} from '@tabler/icons-react';

// Propiedades que Mercasoft entrega al módulo para conectarlo con el menú general.
type InventoryModuleProps = {
  /** native adapta el módulo a Mercasoft; mobile conserva la presentación de fin.html. */
  mode: "native" | "mobile";
  onExit: () => void;
  onProfile: () => void;
};

type ProductDraft = Omit<InventoryProduct, "image"> & { image?: string };

// Componente pequeño que dibuja los iconos SVG utilizados en botones y etiquetas.
function Icon({
  name,
  size = 20,
}: {
  name: "box" | "search" | "plus" | "alert" | "edit" | "close" | "store" | "bell" | "home" | "user" | "check" | "history" | "eye" | "back";
  size?: number;
}) {
  const paths: Record<typeof name, ReactNode> = {
    box: <><path d="m21 8-9 5-9-5 9-5Z" /><path d="m3 8 9 5 9-5v9l-9 5-9-5ZM12 13v9" /></>,
    search: <><circle cx="11" cy="11" r="7" /><path d="m20 20-4-4" /></>,
    plus: <path d="M12 5v14M5 12h14" />,
    alert: <><path d="M12 3 2.8 19a2 2 0 0 0 1.7 3h15a2 2 0 0 0 1.7-3Z" /><path d="M12 9v4M12 17h.01" /></>,
    edit: <><path d="M12 20h9" /><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L8 18l-4 1 1-4Z" /></>,
    close: <path d="m6 6 12 12M18 6 6 18" />,
    store: <><path d="M3 9h18l-2-5H5ZM5 9v11h14V9M9 20v-6h6v6" /><path d="M3 9a3 3 0 0 0 6 0 3 3 0 0 0 6 0 3 3 0 0 0 6 0" /></>,
    bell: <><path d="M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9M10 21h4" /></>,
    home: <><path d="m3 11 9-8 9 8" /><path d="M5 10v10h14V10M9 20v-6h6v6" /></>,
    user: <><circle cx="12" cy="8" r="4" /><path d="M4 21a8 8 0 0 1 16 0" /></>,
    check: <path d="m5 12 4 4L19 6" />,
    history: <><path d="M3 12a9 9 0 1 0 3-6.7L3 8" /><path d="M3 3v5h5M12 7v5l3 2" /></>,
    eye: <><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8Z" /><circle cx="12" cy="12" r="3" /></>,
    back: <path d="M19 12H5M12 19l-7-7 7-7" />,
  };

  return (
    <svg aria-hidden="true" width={size} height={size} viewBox="0 0 24 24" fill="none">
      <g stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
        {paths[name]}
      </g>
    </svg>
  );
}

// Convierte un precio escrito con separadores de miles a una presentación COP.
function currencyText(value: string) {
  const digits = value.replace(/[^\d]/g, "");
  if (!digits) return value;
  return `$${Number(digits).toLocaleString("es-CO")}`;
}

/** Convierte una fecha ISO (AAAA-MM-DD) a un formato legible en español. */
function displayDueDate(value?: string) {
  if (!value) return "Sin fecha";
  const parts = value.match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if (!parts) return value; // Permite mostrar datos antiguos que no estén en formato ISO.
  const localDate = new Date(Number(parts[1]), Number(parts[2]) - 1, Number(parts[3]));
  return localDate.toLocaleDateString("es-CO", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

type DueDateInfo = {
  label: string;
  tone: "expired" | "soon" | "future" | "unknown";
};

/** Clasifica una fecha como vencida, próxima (30 días) o futura. */
function getDueDateInfo(value?: string): DueDateInfo {
  if (!value) return { label: "Sin fecha", tone: "unknown" };

  const parts = value.match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if (!parts) return { label: value, tone: "unknown" };

  // Construimos una fecha local a medianoche para evitar diferencias por zona horaria.
  const year = Number(parts[1]);
  const month = Number(parts[2]) - 1;
  const day = Number(parts[3]);
  const dueDate = new Date(year, month, day);
  if (
    Number.isNaN(dueDate.getTime()) ||
    dueDate.getFullYear() !== year ||
    dueDate.getMonth() !== month ||
    dueDate.getDate() !== day
  ) {
    return { label: value, tone: "unknown" };
  }

  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const daysRemaining = Math.round((dueDate.getTime() - today.getTime()) / 86_400_000);

  if (daysRemaining < 0) {
    return { label: `Vencido hace ${Math.abs(daysRemaining)} días`, tone: "expired" };
  }
  if (daysRemaining === 0) return { label: "Vence hoy", tone: "soon" };
  if (daysRemaining <= 30) {
    return { label: `Vence en ${daysRemaining} días`, tone: "soon" };
  }
  return { label: `Vence el ${displayDueDate(value)}`, tone: "future" };
}

// Tarjeta reutilizable: presenta el mismo producto en el diseño móvil o nativo.
function ProductCard({
  product,
  onAdjust,
  onDetail,
  mobile,
}: {
  product: InventoryProduct;
  onAdjust: (product: InventoryProduct) => void;
  onDetail: (product: InventoryProduct) => void;
  mobile: boolean;
}) {
  const low = product.stock < product.minimum;
  const dueInfo = getDueDateInfo(product.due);
  return (
    <article className={mobile ? "card inv-m-product-card" : "card inv-n-product-card"}>
      <div className="inv-product-topline">
        <span className="inv-category-tag">{product.category}</span>
        <span className={low ? "inv-stock-pill low" : "inv-stock-pill"}>
          {low && <Icon name="alert" size={13} />}
          {product.stock} uds.
        </span>
      </div>
      <div className="inv-product-copy">
        {product.image ? (
          <img className="inv-product-photo" src={product.image} alt={product.name} />
        ) : (
          <div className="inv-product-glyph"><Icon name="box" size={23} /></div>
        )}
        <div className="inv-product-title">
          <h3>{product.name}</h3>
          <p>Cód. {product.code}</p>
        </div>
        <span className="inv-product-category-mobile">{product.category}</span>
      </div>
      <div className="inv-product-meta">
        <div><span>Precio</span><strong>{currencyText(product.price)}</strong></div>
        <div>
          <span>Vencimiento</span>
          <strong className={`inv-due-${dueInfo.tone}`}>{dueInfo.label}</strong>
        </div>
        {/* Acciones directas de la tarjeta: abrir detalle o ajustar existencias. */}
        <nav className="inv-product-actions" aria-label={`Acciones de ${product.name}`}>
          <button
            type="button"
            className="inv-view-button"
            onClick={() => onDetail(product)}
            title={`Ver detalle de ${product.name}`}
            aria-label={`Ver detalle de ${product.name}`}
          >
            <Icon name="eye" size={15} /> <span>Ver detalle</span>
          </button>
          <button type="button" className="inv-adjust-button" onClick={() => onAdjust(product)}>
            <IconPencil size={15} /> <span>Ajustar</span>
          </button>
        </nav>
      </div>
    </article>
  );
}
/**
 * Ficha independiente de un producto.
 * Se abre con el botón del ojo y funciona en el diseño nativo y en el móvil.
 */
function ProductDetailView({
  product,
  mobile,
  movements,
  onBack,
  onAdjust,
}: {
  product: InventoryProduct;
  mobile: boolean;
  movements: InventoryMovement[];
  onBack: () => void;
  onAdjust: (product: InventoryProduct) => void;
}) {
  // Comprueba si las existencias están por debajo de la cantidad mínima.
  const low = product.stock < product.minimum;
  // Reutiliza la regla de vencimiento que ya utiliza la tarjeta del producto.
  const dueInfo = getDueDateInfo(product.due);
  // Filtra el historial y conserva únicamente los movimientos de este producto.
  const productMovements = movements.filter((movement) => movement.code === product.code);

  return (
    <main className={`inv-product-detail-page${mobile ? " inv-product-detail-mobile" : ""}`}>
      <div className="inv-detail-heading">
        <div>
          <p className="inv-native-eyebrow">FICHA DEL PRODUCTO</p>
          <h1>Detalle del producto</h1>
          <p>Información general, existencias y trazabilidad.</p>
        </div>
        <button type="button" className="inv-detail-back" onClick={onBack}>
          <Icon name="back" size={17} /> Volver al inventario
        </button>
      </div>

      <article className="inv-detail-card">
        <div className="inv-detail-identity">
          {product.image ? (
            <img className="inv-detail-photo" src={product.image} alt={product.name} />
          ) : (
            <div className="inv-detail-placeholder"><Icon name="box" size={32} /></div>
          )}
          <div className="inv-detail-name">
            <span className="inv-category-tag">{product.category}</span>
            <h2>{product.name}</h2>
            <p>Código de producto: <strong>{product.code}</strong></p>
          </div>
        </div>

        <div className="inv-detail-status-row">
          <span>Estado de existencias</span>
          <strong className={low ? "inv-detail-status-low" : "inv-detail-status-ok"}>
            {low ? "Stock bajo" : "Stock disponible"}
          </strong>
        </div>

        <section className="inv-detail-data-grid" aria-label="Datos del producto">
          <div><span>Existencias actuales</span><strong>{product.stock} unidades</strong></div>
          <div><span>Stock mínimo</span><strong>{product.minimum} unidades</strong></div>
          <div><span>Precio de venta</span><strong>{currencyText(product.price)}</strong></div>
          <div>
            <span>Vencimiento</span>
            <strong className={`inv-due-${dueInfo.tone}`}>{dueInfo.label}</strong>
          </div>
        </section>

        <p className="inv-detail-stock-note">
          {low
            ? `La existencia actual está por debajo del mínimo de ${product.minimum} unidades. Revisa la reposición.`
            : "Las existencias actuales están en el nivel mínimo permitido o por encima de él."}
        </p>

        <div className="inv-detail-actions">
          <button type="button" className="inv-secondary-button" onClick={onBack}>Volver al listado</button>
          <button type="button" className="inv-primary-button" onClick={() => onAdjust(product)}>
            <Icon name="edit" size={16} /> Ajustar existencias
          </button>
        </div>
      </article>

      <section className="inv-detail-history">
        <div className="inv-detail-history-heading">
          <h3>Historial de movimientos</h3>
          <span>{productMovements.length} registros</span>
        </div>
        {productMovements.length === 0 ? (
          <p className="inv-detail-no-history">Este producto todavía no tiene movimientos registrados.</p>
        ) : (
          productMovements.slice(0, 5).map((movement) => (
            <article key={movement.id}>
              <div>
                <strong>{movement.reason}</strong>
                <span>{new Date(movement.createdAt).toLocaleString("es-CO")}</span>
                {movement.notes && <p>{movement.notes}</p>}
              </div>
              <b>{movement.previousStock} → {movement.newStock}</b>
            </article>
          ))
        )}
      </section>
    </main>
  );
}

// Formulario modal que captura los datos para registrar un producto nuevo.
function ProductModal({
  onClose,
  onSave,
}: {
  onClose: () => void;
  onSave: (product: ProductDraft) => void;
}) {
  const [name, setName] = useState("");
  const [code, setCode] = useState("");
  const [category, setCategory] = useState(INVENTORY_CATEGORIES[0]);
  const [stock, setStock] = useState("0");
  const [minimum, setMinimum] = useState("10");
  const [price, setPrice] = useState("");
  const [due, setDue] = useState("");
  const [image, setImage] = useState("");
  const [imageError, setImageError] = useState("");

  // Los campos numéricos deben contener enteros no negativos.
  const validStock = stock.trim() !== "" && Number.isInteger(Number(stock)) && Number(stock) >= 0;
  const validMinimum = minimum.trim() !== "" && Number.isInteger(Number(minimum)) && Number(minimum) >= 0;
  const validPrice = Number(price.replace(/[^\d]/g, "")) > 0;
  const valid =
    name.trim() !== "" &&
    code.trim() !== "" &&
    validPrice &&
    validStock &&
    validMinimum;

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!valid) return;
    onSave({
      name: name.trim(),
      code: code.trim(),
      category,
      stock: Math.max(0, Number(stock) || 0),
      minimum: Math.max(0, Number(minimum) || 0),
      price: price.trim(),
      due: due || undefined,
      image: image || undefined,
    });
  }

  return (
    <div className="inv-modal-backdrop" role="presentation" onMouseDown={(event) => event.target === event.currentTarget && onClose()}>
      <form className="inv-modal inv-product-form" onSubmit={submit} aria-modal="true" role="dialog" aria-labelledby="inv-new-title">
        <div className="inv-sheet-handle" />
        <div className="inv-modal-heading">
          <div><p className="inv-eyebrow">Nuevo registro</p><h2 id="inv-new-title">Agregar producto</h2></div>
          <button className="inv-close-button" type="button" aria-label="Cerrar" onClick={onClose}><Icon name="close" /></button>
        </div>
        <label className="inv-image-upload">
          <input
            accept="image/*"
            type="file"
            onChange={(event) => {
              const file = event.target.files?.[0];
              if (!file) return;
              if (!file.type.startsWith("image/")) {
                setImageError("Selecciona un archivo de imagen válido.");
                return;
              }
              // Una imagen de más de 1 MB podría llenar rápidamente localStorage.
              if (file.size > 1024 * 1024) {
                setImageError("La fotografía debe pesar 1 MB o menos.");
                return;
              }
              setImageError("");
              const reader = new FileReader();
              reader.onload = () => setImage(String(reader.result));
              reader.onerror = () => setImageError("No fue posible leer la fotografía.");
              reader.readAsDataURL(file);
            }}
          />
          {image ? <img src={image} alt="Vista previa del producto" /> : <Icon name="box" size={27} />}
          <span>{image ? "Cambiar fotografía" : "Agregar fotografía"}</span>
          <small>Imagen · máximo 1 MB · opcional</small>
          {imageError && <small className="inv-image-error">{imageError}</small>}
        </label>
        <div className="inv-form-grid">
          <label className="full"><span>Nombre del producto *</span><input autoFocus value={name} onChange={(e) => setName(e.target.value)} placeholder="Ej. Café molido 500g" required /></label>
          <label><span>Código *</span><input value={code} onChange={(e) => setCode(e.target.value)} placeholder="7700000" required /></label>
          <label><span>Categoría</span><select value={category} onChange={(e) => setCategory(e.target.value)}>{INVENTORY_CATEGORIES.map((item) => <option key={item}>{item}</option>)}</select></label>
          <label><span>Existencias iniciales</span><input type="number" min="0" step="1" value={stock} onChange={(e) => setStock(e.target.value)} /></label>
          <label><span>Stock mínimo</span><input type="number" min="0" step="1" value={minimum} onChange={(e) => setMinimum(e.target.value)} /></label>
          <label><span>Precio de venta *</span><input value={price} onChange={(e) => setPrice(e.target.value)} placeholder="$2.500" required /></label>
          <label><span>Fecha de vencimiento</span><input type="date" value={due} onChange={(e) => setDue(e.target.value)} /></label>
        </div>
        <div className="inv-modal-actions">
          <button type="button" className="inv-secondary-button" onClick={onClose}>Cancelar</button>
          <button type="submit" className="inv-primary-button" disabled={!valid}>Agregar producto</button>
        </div>
      </form>
    </div>
  );
}

// Formulario modal que registra el cambio de existencias y el motivo del ajuste.
function AdjustmentModal({
  product,
  onClose,
  onSave,
}: {
  product: InventoryProduct;
  onClose: () => void;
  onSave: (newStock: number, reason: string, notes: string) => void;
}) {
  const [reason, setReason] = useState("Vencimiento");
  const [quantity, setQuantity] = useState(String(product.stock));
  const [notes, setNotes] = useState("");
  const valid = quantity.trim() !== "" && Number.isInteger(Number(quantity)) && Number(quantity) >= 0;

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (valid) onSave(Number(quantity), reason, notes.trim());
  }

  return (
    <div className="inv-modal-backdrop" role="presentation" onMouseDown={(event) => event.target === event.currentTarget && onClose()}>
      <form className="inv-modal" onSubmit={submit} aria-modal="true" role="dialog" aria-labelledby="inv-adjust-title">
        <div className="inv-sheet-handle" />
        <div className="inv-modal-heading">
          <div><p className="inv-eyebrow">Movimiento de inventario</p><h2 id="inv-adjust-title">Ajustar existencias</h2></div>
          <button className="inv-close-button" type="button" aria-label="Cerrar" onClick={onClose}><Icon name="close" /></button>
        </div>
        <div className="inv-selected-product">
          <div className="inv-product-glyph"><Icon name="box" size={22} /></div>
          <div><strong>{product.name}</strong><span>Cód. {product.code}</span></div>
        </div>
        <div className="inv-quantity-grid">
          <label><span>Cantidad actual</span><input disabled value={product.stock} /></label>
          <label><span>Nueva cantidad</span><input autoFocus type="number" min="0" step="1" value={quantity} onChange={(e) => setQuantity(e.target.value)} /></label>
        </div>
        <fieldset className="inv-reasons">
          <legend>Motivo del ajuste</legend>
          <div className="inv-reason-grid">
            {ADJUSTMENT_REASONS.map((item) => (
              <button type="button" key={item} className={reason === item ? "active" : ""} onClick={() => setReason(item)}><span />{item}</button>
            ))}
          </div>
        </fieldset>
        <label className="inv-notes-field"><span>Observaciones <small>Opcional</small></span><textarea rows={3} value={notes} onChange={(e) => setNotes(e.target.value)} placeholder="Agrega una nota sobre este ajuste" /></label>
        <div className="inv-modal-actions">
          <button type="button" className="inv-secondary-button" onClick={onClose}>Cancelar</button>
          <button type="submit" className="inv-primary-button" disabled={!valid}>Guardar ajuste</button>
        </div>
      </form>
    </div>
  );
}

// Componente raíz del módulo. Aquí se coordinan datos, pestañas, filtros y modales.
export default function InventoryModule({ mode, onExit, onProfile }: InventoryModuleProps) {
  const { products, movements, addProduct, adjustProduct } = useInventory();
  const [page, setPage] = useState<"inventory" | "alerts" | "history" | "detail">("inventory");
  // Guardamos el código para que el detalle siempre lea la versión más reciente del producto.
  const [selectedProductCode, setSelectedProductCode] = useState<string | null>(null);
  const [filter, setFilter] = useState("Todos");
  const [query, setQuery] = useState("");
  const [alertTab, setAlertTab] = useState<"stock" | "due">("stock");
  const [adjusting, setAdjusting] = useState<InventoryProduct | null>(null);
  const [creating, setCreating] = useState(false);
  const [toast, setToast] = useState("");
  const toastTimer = useRef<number | null>(null);


  // Evita que temporizadores anteriores borren una notificación más reciente.
  useEffect(() => {
    return () => {
      if (toastTimer.current !== null) window.clearTimeout(toastTimer.current);
    };
  }, []);

  // Listas calculadas desde el inventario: no se guardan como estados separados.
  const lowStock = useMemo(() => products.filter((product) => product.stock < product.minimum), [products]);
  const dueProducts = useMemo(() => products.filter((product) => Boolean(product.due)), [products]);
  // Busca el producto seleccionado dentro del inventario actualizado.
const selectedProduct = useMemo(
  () =>
    products.find(
      (product) => product.code === selectedProductCode
    ) ?? null,
  [products, selectedProductCode]
);

// Abre la ficha del producto seleccionado.
function openProductDetail(product: InventoryProduct) {
  setSelectedProductCode(product.code);
  setPage("detail");
}
const visibleProducts = useMemo(() => {
    const normalized = query.trim().toLowerCase();
    return products.filter((product) => {
      const matchesQuery = `${product.name} ${product.code} ${product.category}`.toLowerCase().includes(normalized);
      const matchesFilter = filter === "Todos" || product.category === filter || (filter === "Stock bajo" && product.stock < product.minimum);
      return matchesQuery && matchesFilter;
    });
  }, [products, query, filter]);

  // Muestra una notificación temporal al completar o rechazar una acción.
  function notify(message: string) {
    setToast(message);
    if (toastTimer.current !== null) window.clearTimeout(toastTimer.current);
    toastTimer.current = window.setTimeout(() => {
      setToast("");
      toastTimer.current = null;
    }, 2800);
  }

  // Conecta el formulario con la regla de negocio addProduct del hook.
  function saveNewProduct(product: ProductDraft) {
    const result = addProduct(product);
    if (!result.ok) {
      notify(result.message);
      return;
    }
    setCreating(false);
    setFilter("Todos");
    setQuery("");
    setPage("inventory");
    notify(result.message);
  }

  // Conecta el modal de ajuste con el hook y cierra el modal si la operación funciona.
  function saveAdjustment(newStock: number, reason: string, notes: string) {
    if (!adjusting) return;
    const result = adjustProduct(adjusting, newStock, reason, notes);
    if (!result.ok) {
      notify(result.message);
      return;
    }
    setAdjusting(null);
    notify(result.message);
  }

  const mobile = mode === "mobile";
  // Cuenta productos con al menos una alerta, sin duplicar los que cumplen ambas condiciones.
  const alertCount = new Set([...lowStock, ...dueProducts].map((product) => product.code)).size;

  // El modo native se usa dentro de Mercasoft; mobile conserva el diseño móvil original.
  return mobile ? (
    <div className="inv-mobile">
      <div className="inv-mobile-frame">
        <header className="inv-mobile-topbar">
          <div className="inv-mobile-brand-mark"><Icon name="store" size={22} /></div>
          <div className="inv-mobile-brand-copy"><p className="inv-eyebrow">MercaSoft</p><p className="inv-mobile-store-name">Tienda principal</p></div>
          <button className="inv-mobile-icon-button inv-mobile-notifications" type="button" aria-label="Ver alertas" onClick={() => setPage("alerts")}>
            <Icon name="bell" size={21} />{alertCount > 0 && <span>{alertCount}</span>}
          </button>
          <button className="inv-mobile-avatar" type="button" onClick={onProfile} aria-label="Abrir perfil">LM</button>
        </header>

        {page === "inventory" && (
          <main className="inv-mobile-content">
            <div className="inv-mobile-heading"><div><p className="inv-eyebrow">Control de existencias</p><h1>Inventario</h1></div><button className="inv-mobile-add" type="button" onClick={() => setCreating(true)}><Icon name="plus" size={19} /><span>Nuevo</span></button></div>
            <label className="inv-mobile-search"><Icon name="search" size={18} /><input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Buscar por producto o código" />{query && <button type="button" aria-label="Limpiar búsqueda" onClick={() => setQuery("")}><Icon name="close" size={15} /></button>}</label>
            <div className="inv-mobile-filters" aria-label="Filtrar productos">{INVENTORY_FILTERS.map((item) => <button type="button" key={item} className={filter === item ? "active" : ""} onClick={() => setFilter(item)}>{item === "Stock bajo" && <Icon name="alert" size={13} />}{item}</button>)}</div>
            <div className="inv-mobile-result-summary"><p><strong>{visibleProducts.length}</strong> productos</p><span>Actualizado ahora</span></div>
            <section className="inv-mobile-product-list">{visibleProducts.map((product) => <ProductCard key={product.code} product={product} onAdjust={setAdjusting} onDetail={openProductDetail} mobile />)}{visibleProducts.length === 0 && <div className="inv-mobile-empty"><Icon name="search" size={28} /><h3>No encontramos productos</h3><p>Prueba con otro término o filtro.</p></div>}</section>
          </main>
        )}

        {page === "detail" && selectedProduct && (
          <ProductDetailView
            product={selectedProduct}
            mobile
            movements={movements}
            onBack={() => setPage("inventory")}
            onAdjust={setAdjusting}
          />
        )}
        
        {page === "detail" && !selectedProduct && (
          <main className="inv-mobile-content">
            <p>No se encontró el producto seleccionado.</p>
            <button type="button" className="inv-secondary-button" onClick={() => setPage("inventory")}>
              Volver al inventario
            </button>
          </main>
        )}

        {page === "alerts" && (
          <main className="inv-mobile-content">
            <div className="inv-mobile-heading"><div><p className="inv-eyebrow">Atención requerida</p><h1>Alertas</h1></div><span className="inv-mobile-alert-count">{(alertTab === "stock" ? lowStock : dueProducts).length}</span></div>
            <div className="inv-mobile-segmented"><button type="button" className={alertTab === "stock" ? "active" : ""} onClick={() => setAlertTab("stock")}>Stock bajo</button><button type="button" className={alertTab === "due" ? "active" : ""} onClick={() => setAlertTab("due")}>Vencimientos</button></div>
            <section className="inv-mobile-alert-list">{(alertTab === "stock" ? lowStock : dueProducts).map((product) => {
              const isStock = alertTab === "stock";
              const percent = product.minimum > 0 ? Math.min((product.stock / product.minimum) * 100, 100) : 100;
              return <article className="inv-mobile-alert-card" key={product.code}><div className="inv-mobile-warning-icon"><Icon name="alert" size={21} /></div><div className="inv-mobile-alert-copy"><span>{product.category}</span><h3>{product.name}</h3><p>{isStock ? `${product.stock} disponibles · Mínimo ${product.minimum}` : getDueDateInfo(product.due).label}</p>{isStock && <div className="inv-mobile-stock-bar"><span style={{ width: `${percent}%` }} /></div>}<div className="inv-mobile-alert-actions"><button type="button" className="inv-secondary-button" onClick={() => { setPage("inventory"); setQuery(product.code); setFilter("Todos"); }}>Ver producto</button><button type="button" className="inv-primary-button" onClick={() => setAdjusting(product)}>{isStock ? "Ajustar" : "Revisar"}<span aria-hidden="true">›</span></button></div></div></article>;
            })}{(alertTab === "stock" ? lowStock : dueProducts).length === 0 && <div className="inv-mobile-empty"><Icon name="check" size={28} /><h3>Sin alertas</h3><p>No hay productos en esta categoría.</p></div>}</section>
          </main>
        )}

        {page === "history" && (
          <main className="inv-mobile-content"><div className="inv-mobile-heading"><div><p className="inv-eyebrow">Trazabilidad</p><h1>Movimientos</h1></div></div><section className="inv-mobile-history">{movements.length === 0 ? <div className="inv-mobile-empty"><Icon name="history" size={28} /><h3>Sin movimientos todavía</h3><p>Los ajustes que realices aparecerán aquí.</p></div> : movements.map((movement) => <article key={movement.id}><div><strong>{movement.productName}</strong><span>Cód. {movement.code} · {movement.reason}</span>{movement.notes && <p>{movement.notes}</p>}</div><b>{movement.previousStock} → {movement.newStock}</b><small>{new Date(movement.createdAt).toLocaleString("es-CO")}</small></article>)}</section></main>
        )}

        <nav className="inv-mobile-bottom-nav" aria-label="Navegación de inventario">
          <button type="button" onClick={onExit}><Icon name="home" /><span>Inicio</span></button>
          <button type="button" className={page === "inventory" ? "active" : ""} onClick={() => setPage("inventory")}><Icon name="box" /><span>Inventario</span></button>
          <button type="button" className={page === "alerts" ? "active" : ""} onClick={() => setPage("alerts")}><Icon name="alert" /><span>Alertas</span>{alertCount > 0 && <i />}</button>
          <button type="button" className={page === "history" ? "active" : ""} onClick={() => setPage("history")}><Icon name="history" /><span>Movimientos</span></button>
        </nav>
      </div>
      {creating && <ProductModal onClose={() => setCreating(false)} onSave={saveNewProduct} />}
      {adjusting && <AdjustmentModal product={adjusting} onClose={() => setAdjusting(null)} onSave={saveAdjustment} />}
      {toast && <div className={mobile ? "inv-toast inv-toast-mobile" : "inv-toast"}><span>✓</span>{toast}</div>}
    </div>
  ) : (
    <div className="inv-native">
      
      {/* ENCABEZADO PRINCIPAL DEL INVENTARIO */}
      <header className="inv-native-header">

        {/* PARTE SUPERIOR: NOMBRE, TÍTULO Y DESCRIPCIÓN */}
        <div className="inv-native-heading-copy">

          {/* NOMBRE DE LA APLICACIÓN */}
          <p className="inv-native-eyebrow">
            MERCASOFT · GESTIÓN DE TIENDA
          </p>

          {/* TÍTULO PRINCIPAL */}
          <h1>Inventario</h1>

          {/* DESCRIPCIÓN DEL INVENTARIO */}
          <p>
            Consulta existencias, controla productos y revisa alertas.
          </p>

        </div>

        {/* BOTONES QUE APARECEN DEBAJO DEL TÍTULO */}
        <div className="inv-native-header-actions">

          {/* BOTÓN PARA CONSULTAR MOVIMIENTOS */}
          <button
            type="button"
            className="inv-native-outline"
            onClick={() => setPage("history")}
          >
            <Icon name="history" size={17} />
            Movimientos ({movements.length})
          </button>

          {/* BOTÓN PARA REGISTRAR UN PRODUCTO */}
          <button
            type="button"
            className="inv-native-primary"
            onClick={() => setCreating(true)}
          >
            <IconCopyPlus size={18} />
            Nuevo producto
          </button>
        </div>
      </header>
      <div className="inv-native-tabs"><button type="button" className={page === "inventory" ? "active" : ""} onClick={() => setPage("inventory")}>Inventario <span>{products.length}</span></button><button type="button" className={page === "alerts" ? "active" : ""} onClick={() => setPage("alerts")}>Alertas <span>{alertCount}</span></button><button type="button" className={page === "history" ? "active" : ""} onClick={() => setPage("history")}>Movimientos <span>{movements.length}</span></button></div>
      {page === "detail" && selectedProduct && (
        <ProductDetailView
          product={selectedProduct}
          mobile={false}
          movements={movements}
          onBack={() => setPage("inventory")}
          onAdjust={setAdjusting}
        />
      )}
      {page === "detail" && !selectedProduct && (
        <div className="inv-native-empty">No se encontró el producto seleccionado. <button type="button" onClick={() => setPage("inventory")}>Volver al inventario</button></div>
      )}  
      
      {page === "inventory" && <>
        <div className="inv-native-toolbar"><label className="inv-native-search"><Icon name="search" size={18} /><input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Buscar por nombre, código o categoría" />{query && <button type="button" onClick={() => setQuery("")} aria-label="Limpiar búsqueda"><Icon name="close" size={15} /></button>}</label><div className="inv-native-filters">{INVENTORY_FILTERS.map((item) => <button type="button" key={item} className={filter === item ? "active" : ""} onClick={() => setFilter(item)}>{item}</button>)}</div></div>
        <div className="inv-native-summary"><span><strong>{visibleProducts.length}</strong> productos encontrados</span><span>{lowStock.length} con stock bajo</span></div>
        <section className="inv-native-grid">{visibleProducts.map((product) => <ProductCard key={product.code} product={product} onAdjust={setAdjusting} onDetail={openProductDetail} mobile={false} />)}{visibleProducts.length === 0 && <div className="inv-native-empty">No hay productos que coincidan con la búsqueda.</div>}</section>
      </>}
      {page === "alerts" && <div className="inv-native-alert-page"><div className="inv-native-subtabs"><button type="button" className={alertTab === "stock" ? "active" : ""} onClick={() => setAlertTab("stock")}>Stock bajo ({lowStock.length})</button><button type="button" className={alertTab === "due" ? "active" : ""} onClick={() => setAlertTab("due")}>Vencimientos ({dueProducts.length})</button></div>{(alertTab === "stock" ? lowStock : dueProducts).map((product) => <article className="inv-native-alert-row" key={product.code}><div><strong>{product.name}</strong><span>{product.category} · Código {product.code}</span></div><p>{alertTab === "stock" ? `${product.stock} unidades · mínimo ${product.minimum}` : getDueDateInfo(product.due).label}</p><button type="button" className="inv-native-outline" onClick={() => setAdjusting(product)}>Revisar</button></article>)}{(alertTab === "stock" ? lowStock : dueProducts).length === 0 && <div className="inv-native-empty">No hay alertas para mostrar.</div>}</div>}
      {page === "history" && <section className="inv-native-history">{movements.length === 0 ? <div className="inv-native-empty">Todavía no se han registrado ajustes.</div> : movements.map((movement) => <article key={movement.id}><div><strong>{movement.productName}</strong><span>{movement.code} · {movement.reason}</span>{movement.notes && <p>{movement.notes}</p>}</div><b>{movement.previousStock} → {movement.newStock}</b><small>{new Date(movement.createdAt).toLocaleString("es-CO")}</small></article>)}</section>}
      {creating && <ProductModal onClose={() => setCreating(false)} onSave={saveNewProduct} />}
      {adjusting && <AdjustmentModal product={adjusting} onClose={() => setAdjusting(null)} onSave={saveAdjustment} />}
      {toast && <div className="inv-toast"><span>✓</span>{toast}</div>}
    </div>
  );
}
