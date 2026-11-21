import { FormEvent, ReactNode, useMemo, useState } from "react";

type SalesPage =
  | "pos"
  | "checkout"
  | "sale-confirmation"
  | "customers"
  | "customer-form"
  | "receivables"
  | "receivable-detail"
  | "payment-entry"
  | "payment-confirmation"
  | "cash-close"
  | "cash-confirmation";

type PaymentMethod = "Efectivo" | "Transferencia" | "Crédito";
type CreditFilter = "todos" | "vencidos" | "aldia";
type CustomerFilter = "todos" | "activos" | "inactivos";

type Product = {
  id: number;
  name: string;
  code: string;
  price: number;
  stock: number;
  mark: string;
  category: string;
};

type CartLine = {
  productId: number;
  quantity: number;
};

type Customer = {
  id: number;
  name: string;
  identification: string;
  phone: string;
  creditLimit: number;
  balance: number;
  active: boolean;
  overdue: boolean;
};

type Invoice = {
  id: string;
  customerId: number;
  date: string;
  total: number;
  pending: number;
};

type CreditPayment = {
  id: string;
  customerId: number;
  date: string;
  amount: number;
  method: Exclude<PaymentMethod, "Crédito">;
};

type SaleReceipt = {
  id: string;
  total: number;
  method: PaymentMethod;
  received: number;
  change: number;
  customerName?: string;
  date: string;
};

type CashReceipt = {
  expected: number;
  counted: number;
  difference: number;
  observation: string;
};

const initialProducts: Product[] = [
  {
    id: 1,
    name: "Arroz blanco",
    code: "7701001",
    price: 1250,
    stock: 45,
    mark: "AR",
    category: "Abarrotes",
  },
  {
    id: 2,
    name: "Aceite vegetal",
    code: "7701002",
    price: 3500,
    stock: 12,
    mark: "AC",
    category: "Abarrotes",
  },
  {
    id: 3,
    name: "Leche entera",
    code: "7701003",
    price: 850,
    stock: 89,
    mark: "LE",
    category: "Lácteos",
  },
  {
    id: 4,
    name: "Fideos secos",
    code: "7701004",
    price: 450,
    stock: 120,
    mark: "FD",
    category: "Abarrotes",
  },
];

const initialCustomers: Customer[] = [
  {
    id: 1,
    name: "Carlos Mario Gómez",
    identification: "1.020.456.789",
    phone: "310 456 7890",
    creditLimit: 300000,
    balance: 280000,
    active: true,
    overdue: false,
  },
  {
    id: 2,
    name: "Ana Pérez",
    identification: "52.345.678",
    phone: "311 222 3344",
    creditLimit: 500000,
    balance: 100000,
    active: true,
    overdue: false,
  },
  {
    id: 3,
    name: "Luis Torres",
    identification: "79.123.456",
    phone: "320 987 6543",
    creditLimit: 200000,
    balance: 150000,
    active: true,
    overdue: true,
  },
];

const initialInvoices: Invoice[] = [
  { id: "FACT-00098", customerId: 1, date: "28 oct 2026", total: 180000, pending: 180000 },
  { id: "FACT-00104", customerId: 1, date: "05 nov 2026", total: 100000, pending: 100000 },
  { id: "FACT-00091", customerId: 2, date: "30 oct 2026", total: 100000, pending: 100000 },
  { id: "FACT-00087", customerId: 3, date: "01 oct 2026", total: 150000, pending: 150000 },
];

const initialPayments: CreditPayment[] = [
  { id: "RC-0089", customerId: 1, date: "02 nov 2026", amount: 100000, method: "Efectivo" },
];

const money = (amount: number) => `$ ${amount.toLocaleString("es-CO")} COP`;
const availableCredit = (customer: Customer) =>
  Math.max(0, customer.creditLimit - customer.balance);

function SalesHeader({ title, onBack }: { title: string; onBack?: () => void }) {
  return (
    <header className="brand-header">
      <div className="brand">
        <img src="/assets/2174f.svg" alt="" />
        <span>MERCASOFT</span>
      </div>
      <div className="page-title">
        {onBack && (
          <button className="icon-button" onClick={onBack} aria-label="Volver">
            <img src="/assets/4cbb2.svg" alt="" />
          </button>
        )}
        <h1>{title}</h1>
      </div>
    </header>
  );
}

function SalesFrame({ children }: { children: ReactNode }) {
  return <main className="page-content sales-content">{children}</main>;
}

function SalesModule() {
  const [page, setPage] = useState<SalesPage>("pos");
  const [products, setProducts] = useState(initialProducts);
  const [cart, setCart] = useState<CartLine[]>([]);
  const [customers, setCustomers] = useState(initialCustomers);
  const [invoices, setInvoices] = useState(initialInvoices);
  const [payments, setPayments] = useState(initialPayments);
  const [shiftPayments, setShiftPayments] = useState<CreditPayment[]>([]);
  const [sales, setSales] = useState<SaleReceipt[]>([]);
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("Todos");
  const [cartMessage, setCartMessage] = useState("");
  const [method, setMethod] = useState<PaymentMethod>("Efectivo");
  const [selectedCustomerId, setSelectedCustomerId] = useState<number | null>(null);
  const [cashReceived, setCashReceived] = useState("");
  const [checkoutError, setCheckoutError] = useState("");
  const [receipt, setReceipt] = useState<SaleReceipt | null>(null);
  const [customerQuery, setCustomerQuery] = useState("");
  const [customerFilter, setCustomerFilter] = useState<CustomerFilter>("todos");
  const [creditQuery, setCreditQuery] = useState("");
  const [creditFilter, setCreditFilter] = useState<CreditFilter>("todos");
  const [customerFormId, setCustomerFormId] = useState<number | null>(null);
  const [customerForm, setCustomerForm] = useState({
    name: "",
    identification: "",
    phone: "",
    creditLimit: "",
    active: true,
  });
  const [customerFormError, setCustomerFormError] = useState("");
  const [paymentCustomerId, setPaymentCustomerId] = useState<number | null>(null);
  const [paymentAmount, setPaymentAmount] = useState("");
  const [paymentMethod, setPaymentMethod] = useState<Exclude<PaymentMethod, "Crédito">>("Efectivo");
  const [paymentApplication, setPaymentApplication] = useState<"general" | "invoice">("general");
  const [paymentInvoiceId, setPaymentInvoiceId] = useState("");
  const [paymentError, setPaymentError] = useState("");
  const [paymentReceipt, setPaymentReceipt] = useState<CreditPayment | null>(null);
  const [cashCounted, setCashCounted] = useState("");
  const [cashObservation, setCashObservation] = useState("");
  const [cashError, setCashError] = useState("");
  const [cashReceipt, setCashReceipt] = useState<CashReceipt | null>(null);

  const cartDetails = useMemo(
    () =>
      cart.flatMap((line) => {
        const product = products.find((item) => item.id === line.productId);
        return product ? [{ ...product, quantity: line.quantity }] : [];
      }),
    [cart, products],
  );
  const total = cartDetails.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const categories = ["Todos", ...new Set(products.map((product) => product.category))];
  const activeCustomer = customers.find((customer) => customer.id === selectedCustomerId);
  const paymentCustomer = customers.find((customer) => customer.id === paymentCustomerId);
  const customerInvoices = invoices.filter(
    (invoice) => invoice.customerId === paymentCustomerId && invoice.pending > 0,
  );
  const selectedInvoice = invoices.find((invoice) => invoice.id === paymentInvoiceId);
  const amountToApply =
    paymentApplication === "invoice"
      ? (selectedInvoice?.pending ?? 0)
      : (paymentCustomer?.balance ?? 0);
  const amountReceivedNumber = Number(cashReceived) || 0;
  const change = Math.max(0, amountReceivedNumber - total);
  const customerDebt = customers.reduce((sum, customer) => sum + customer.balance, 0);
  const overdueDebt = customers
    .filter((customer) => customer.overdue && customer.balance > 0)
    .reduce((sum, customer) => sum + customer.balance, 0);
  const cashSales = sales
    .filter((sale) => sale.method === "Efectivo")
    .reduce((sum, sale) => sum + sale.total, 0);
  const creditSales = sales
    .filter((sale) => sale.method === "Crédito")
    .reduce((sum, sale) => sum + sale.total, 0);
  const cashPayments = shiftPayments
    .filter((payment) => payment.method === "Efectivo")
    .reduce((sum, payment) => sum + payment.amount, 0);
  const transferPayments = shiftPayments
    .filter((payment) => payment.method === "Transferencia")
    .reduce((sum, payment) => sum + payment.amount, 0);
  const baseCash = 50000;
  const expectedCash = baseCash + cashSales + cashPayments;

  function addProduct(product: Product) {
    const line = cart.find((item) => item.productId === product.id);
    if (line && line.quantity >= product.stock) {
      setCartMessage(`No hay más unidades disponibles de ${product.name}.`);
      return;
    }
    setCart((current) =>
      line
        ? current.map((item) =>
            item.productId === product.id ? { ...item, quantity: item.quantity + 1 } : item,
          )
        : [...current, { productId: product.id, quantity: 1 }],
    );
    setCartMessage("");
  }

  function updateQuantity(productId: number, amount: number) {
    setCart((current) =>
      current.flatMap((line) => {
        if (line.productId !== productId) return [line];
        const product = products.find((item) => item.id === productId);
        const quantity = Math.min(product?.stock ?? 0, line.quantity + amount);
        return quantity > 0 ? [{ ...line, quantity }] : [];
      }),
    );
  }

  function beginCheckout() {
    if (cart.length === 0) {
      setCartMessage("Agrega al menos un producto para continuar.");
      return;
    }
    setMethod("Efectivo");
    setSelectedCustomerId(null);
    setCashReceived(String(total));
    setCheckoutError("");
    setPage("checkout");
  }

  function completeSale() {
    if (cart.length === 0) return;
    if (method === "Efectivo" && amountReceivedNumber < total) {
      setCheckoutError("El dinero recibido debe cubrir el total de la venta.");
      return;
    }
    if (method === "Crédito" && !activeCustomer) {
      setCheckoutError("Selecciona un cliente para registrar la venta a crédito.");
      return;
    }
    if (method === "Crédito" && activeCustomer && availableCredit(activeCustomer) < total) {
      setCheckoutError("El cupo disponible del cliente no alcanza para esta venta.");
      return;
    }

    const nextReceipt: SaleReceipt = {
      id: `FACT-${String(105 + sales.length).padStart(5, "0")}`,
      total,
      method,
      received:
        method === "Efectivo" ? amountReceivedNumber : method === "Transferencia" ? total : 0,
      change: method === "Efectivo" ? change : 0,
      customerName: method === "Crédito" ? activeCustomer?.name : undefined,
      date: new Date().toLocaleString("es-CO"),
    };
    setProducts((current) =>
      current.map((product) => {
        const sold = cart.find((line) => line.productId === product.id);
        return sold ? { ...product, stock: product.stock - sold.quantity } : product;
      }),
    );
    if (method === "Crédito" && activeCustomer) {
      setCustomers((current) =>
        current.map((customer) =>
          customer.id === activeCustomer.id
            ? { ...customer, balance: customer.balance + total }
            : customer,
        ),
      );
      setInvoices((current) => [
        ...current,
        {
          id: nextReceipt.id,
          customerId: activeCustomer.id,
          date: new Date().toLocaleDateString("es-CO"),
          total,
          pending: total,
        },
      ]);
    }
    setSales((current) => [...current, nextReceipt]);
    setReceipt(nextReceipt);
    setCheckoutError("");
    setPage("sale-confirmation");
  }

  function startNewSale() {
    setCart([]);
    setCashReceived("");
    setCartMessage("");
    setPage("pos");
  }

  function openCustomerForm(customer?: Customer) {
    setCustomerFormId(customer?.id ?? null);
    setCustomerForm(
      customer
        ? {
            name: customer.name,
            identification: customer.identification.replace(/\./g, ""),
            phone: customer.phone,
            creditLimit: String(customer.creditLimit),
            active: customer.active,
          }
        : { name: "", identification: "", phone: "", creditLimit: "", active: true },
    );
    setCustomerFormError("");
    setPage("customer-form");
  }

  function saveCustomer(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const identification = customerForm.identification.replace(/\s/g, "");
    const duplicate = customers.some(
      (customer) =>
        customer.identification.replace(/[.\s]/g, "") === identification &&
        customer.id !== customerFormId,
    );
    if (duplicate) {
      setCustomerFormError("Ya existe un cliente con esa cédula.");
      return;
    }
    const creditLimit = Number(customerForm.creditLimit);
    const oldCustomer = customers.find((customer) => customer.id === customerFormId);
    if (!Number.isFinite(creditLimit) || creditLimit < (oldCustomer?.balance ?? 0)) {
      setCustomerFormError("El cupo no puede ser menor que el saldo pendiente.");
      return;
    }
    const nextCustomer: Customer = {
      id: customerFormId ?? Math.max(0, ...customers.map((customer) => customer.id)) + 1,
      name: customerForm.name.trim(),
      identification,
      phone: customerForm.phone.trim(),
      creditLimit,
      balance: oldCustomer?.balance ?? 0,
      active: customerForm.active,
      overdue: oldCustomer?.overdue ?? false,
    };
    setCustomers((current) =>
      customerFormId
        ? current.map((customer) => (customer.id === customerFormId ? nextCustomer : customer))
        : [...current, nextCustomer],
    );
    setPage("customers");
  }

  function openPayment(customerId: number) {
    setPaymentCustomerId(customerId);
    setPaymentAmount("");
    setPaymentMethod("Efectivo");
    setPaymentApplication("general");
    setPaymentInvoiceId("");
    setPaymentError("");
    setPage("payment-entry");
  }

  function registerPayment(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const amount = Number(paymentAmount);
    const invoice = paymentApplication === "invoice" ? selectedInvoice : undefined;
    if (!paymentCustomer || !Number.isFinite(amount) || amount <= 0 || amount > amountToApply) {
      setPaymentError("Ingresa un monto válido que no supere la deuda seleccionada.");
      return;
    }
    if (paymentApplication === "invoice" && !invoice) {
      setPaymentError("Selecciona una factura pendiente.");
      return;
    }
    const nextPayment: CreditPayment = {
      id: `RC-${String(89 + payments.length).padStart(4, "0")}`,
      customerId: paymentCustomer.id,
      date: new Date().toLocaleDateString("es-CO"),
      amount,
      method: paymentMethod,
    };
    setInvoices((current) => {
      let remaining = amount;
      return current.map((item) => {
        if (item.customerId !== paymentCustomer.id || item.pending <= 0 || remaining <= 0) {
          return item;
        }
        if (invoice && item.id !== invoice.id) return item;
        const applied = Math.min(item.pending, remaining);
        remaining -= applied;
        return { ...item, pending: item.pending - applied };
      });
    });
    setCustomers((current) =>
      current.map((customer) =>
        customer.id === paymentCustomer.id
          ? { ...customer, balance: Math.max(0, customer.balance - amount) }
          : customer,
      ),
    );
    setPayments((current) => [...current, nextPayment]);
    setShiftPayments((current) => [...current, nextPayment]);
    setPaymentReceipt(nextPayment);
    setPage("payment-confirmation");
  }

  function closeCash(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const counted = Number(cashCounted);
    if (cashCounted === "" || !Number.isFinite(counted) || counted < 0) {
      setCashError("Ingresa el efectivo contado para cerrar la caja.");
      return;
    }
    const difference = counted - expectedCash;
    if (difference !== 0 && !cashObservation.trim()) {
      setCashError("Escribe una observación para explicar la diferencia.");
      return;
    }
    setCashReceipt({
      expected: expectedCash,
      counted,
      difference,
      observation: cashObservation.trim(),
    });
    setCashError("");
    setPage("cash-confirmation");
  }

  const matchingProducts = products.filter((product) => {
    const matchesText = `${product.name} ${product.code}`
      .toLowerCase()
      .includes(search.toLowerCase());
    return matchesText && (category === "Todos" || product.category === category);
  });

  let title = "Punto de venta";
  let onBack: (() => void) | undefined;
  let content: ReactNode;

  switch (page) {
    case "pos":
      content = (
        <SalesFrame>
          <div className="sales-page-heading">
            <div>
              <span className="eyebrow">VENTAS</span>
              <h2>Registra una venta</h2>
              <p className="muted">Busca los productos y agrégalos al carrito.</p>
            </div>
            <div className="sales-tools">
              <button className="button" onClick={() => setPage("customers")}>
                Clientes
              </button>
              <button className="button" onClick={() => setPage("receivables")}>
                Cuentas por cobrar
              </button>
              <button className="button" onClick={() => setPage("cash-close")}>
                Cierre de caja
              </button>
            </div>
          </div>
          <div className="sales-workspace">
            <section className="sales-catalog">
              <label className="search">
                <img src="/assets/557f2.svg" alt="" />
                <input
                  type="search"
                  value={search}
                  onChange={(event) => setSearch(event.target.value)}
                  placeholder="Buscar producto o código..."
                  aria-label="Buscar producto o código"
                />
              </label>
              <div className="tabs sales-categories">
                {categories.map((item) => (
                  <button
                    className={category === item ? "selected" : ""}
                    key={item}
                    onClick={() => setCategory(item)}
                  >
                    {item}
                  </button>
                ))}
              </div>
              <div className="sales-product-grid">
                {matchingProducts.map((product) => {
                  const quantity =
                    cart.find((line) => line.productId === product.id)?.quantity ?? 0;
                  return (
                    <button
                      className="card sales-product-card"
                      key={product.id}
                      disabled={product.stock === 0}
                      onClick={() => addProduct(product)}
                    >
                      <span className={`sales-product-mark mark-${product.id}`}>
                        {product.mark}
                      </span>
                      <span className="sales-product-info">
                        <strong>{product.name}</strong>
                        <small>
                          Código {product.code} · Stock: {product.stock}
                        </small>
                      </span>
                      <span className="sales-product-price">
                        {money(product.price)}
                        {quantity > 0 && <small>{quantity} en carrito</small>}
                      </span>
                    </button>
                  );
                })}
                {matchingProducts.length === 0 && (
                  <p className="empty sales-empty">No encontramos productos con esa búsqueda.</p>
                )}
              </div>
            </section>
            <aside className="card sales-cart">
              <div className="sales-cart-heading">
                <div>
                  <h2>Carrito</h2>
                  <p className="muted">
                    {cart.reduce((sum, item) => sum + item.quantity, 0)} unidades
                  </p>
                </div>
                {cart.length > 0 && (
                  <button className="sales-text-button" onClick={() => setCart([])}>
                    Vaciar
                  </button>
                )}
              </div>
              {cartDetails.length === 0 ? (
                <div className="sales-cart-empty">
                  <span>+</span>
                  <p>Selecciona productos para comenzar la venta.</p>
                </div>
              ) : (
                <div className="sales-cart-lines">
                  {cartDetails.map((item) => (
                    <div className="sales-cart-line" key={item.id}>
                      <span>
                        <strong>{item.name}</strong>
                        <small>{money(item.price)} c/u</small>
                      </span>
                      <div className="sales-quantity">
                        <button
                          aria-label={`Quitar una unidad de ${item.name}`}
                          onClick={() => updateQuantity(item.id, -1)}
                        >
                          −
                        </button>
                        <strong>{item.quantity}</strong>
                        <button
                          aria-label={`Agregar una unidad de ${item.name}`}
                          disabled={item.quantity >= item.stock}
                          onClick={() => updateQuantity(item.id, 1)}
                        >
                          +
                        </button>
                      </div>
                      <strong>{money(item.price * item.quantity)}</strong>
                    </div>
                  ))}
                </div>
              )}
              {cartMessage && (
                <p className="sales-error" role="alert">
                  {cartMessage}
                </p>
              )}
              <div className="sales-cart-total">
                <span>Total a pagar</span>
                <strong>{money(total)}</strong>
              </div>
              <button
                className="button primary full"
                disabled={cart.length === 0}
                onClick={beginCheckout}
              >
                Continuar al pago
              </button>
            </aside>
          </div>
        </SalesFrame>
      );
      break;
    case "checkout":
      title = "Resumen de venta";
      onBack = () => setPage("pos");
      content = (
        <SalesFrame>
          <section className="sales-narrow">
            <div className="section-summary">
              <h2>Productos de la venta</h2>
              <span>{cartDetails.length} productos</span>
            </div>
            <div className="card sales-summary-list">
              {cartDetails.map((item) => (
                <div className="sales-summary-line" key={item.id}>
                  <span>
                    {item.name}
                    <small>
                      {item.quantity} × {money(item.price)}
                    </small>
                  </span>
                  <strong>{money(item.price * item.quantity)}</strong>
                </div>
              ))}
              <div className="sales-summary-total">
                <span>Total a pagar</span>
                <strong>{money(total)}</strong>
              </div>
            </div>

            <section className="card sales-payment-card">
              <h2>Método de pago</h2>
              <div className="tabs sales-payment-methods">
                {(["Efectivo", "Transferencia", "Crédito"] as const).map((item) => (
                  <button
                    key={item}
                    className={method === item ? "selected" : ""}
                    aria-pressed={method === item}
                    onClick={() => {
                      setMethod(item);
                      setCheckoutError("");
                    }}
                  >
                    {item}
                  </button>
                ))}
              </div>
              {method === "Efectivo" && (
                <>
                  <label className="field">
                    <span>Dinero recibido ($)</span>
                    <input
                      type="number"
                      min={total}
                      step="50"
                      value={cashReceived}
                      onChange={(event) => setCashReceived(event.target.value)}
                      required
                    />
                  </label>
                  <div className="sales-change">
                    <span>Cambio</span>
                    <strong>{money(change)}</strong>
                  </div>
                </>
              )}
              {method === "Transferencia" && (
                <div className="notice sales-info">
                  Confirma que recibiste la transferencia antes de finalizar.
                </div>
              )}
              {method === "Crédito" && (
                <>
                  <label className="field">
                    <span>Cliente</span>
                    <select
                      value={selectedCustomerId ?? ""}
                      onChange={(event) =>
                        setSelectedCustomerId(
                          event.target.value ? Number(event.target.value) : null,
                        )
                      }
                    >
                      <option value="">Selecciona un cliente</option>
                      {customers
                        .filter((customer) => customer.active)
                        .map((customer) => (
                          <option
                            key={customer.id}
                            value={customer.id}
                            disabled={availableCredit(customer) < total}
                          >
                            {customer.name} · Disponible {money(availableCredit(customer))}
                          </option>
                        ))}
                    </select>
                  </label>
                  {activeCustomer && (
                    <div className="notice sales-info">
                      Cupo disponible de {activeCustomer.name}:{" "}
                      {money(availableCredit(activeCustomer))}
                    </div>
                  )}
                </>
              )}
              {checkoutError && (
                <p className="sales-error" role="alert">
                  {checkoutError}
                </p>
              )}
            </section>
            <div className="form-actions">
              <button className="button secondary" onClick={() => setPage("pos")}>
                Volver
              </button>
              <button className="button primary" onClick={completeSale}>
                Confirmar venta
              </button>
            </div>
          </section>
        </SalesFrame>
      );
      break;
    case "sale-confirmation":
      title = "Confirmación de venta";
      onBack = () => setPage("pos");
      content = (
        <SalesFrame>
          <section className="card sales-success sales-narrow">
            <div className="sales-success-mark">✓</div>
            <span className="eyebrow">VENTA REGISTRADA</span>
            <h2>¡Venta realizada con éxito!</h2>
            <p className="muted">Factura #{receipt?.id ?? "—"}</p>
            <div className="sales-receipt-details">
              <div>
                <span>Total</span>
                <strong>{money(receipt?.total ?? 0)}</strong>
              </div>
              <div>
                <span>Método de pago</span>
                <strong>{receipt?.method ?? "—"}</strong>
              </div>
              {receipt?.customerName && (
                <div>
                  <span>Cliente</span>
                  <strong>{receipt.customerName}</strong>
                </div>
              )}
              {receipt?.method === "Efectivo" && (
                <div>
                  <span>Dinero recibido</span>
                  <strong>{money(receipt.received)}</strong>
                </div>
              )}
              {receipt?.method === "Efectivo" && (
                <div>
                  <span>Cambio</span>
                  <strong>{money(receipt.change)}</strong>
                </div>
              )}
              <div>
                <span>Fecha y hora</span>
                <strong>{receipt?.date ?? "—"}</strong>
              </div>
            </div>
            <div className="form-actions">
              <button className="button" onClick={() => window.print()}>
                Imprimir comprobante
              </button>
              <button className="button primary" onClick={startNewSale}>
                Nueva venta
              </button>
            </div>
          </section>
        </SalesFrame>
      );
      break;
    case "customers": {
      title = "Clientes a crédito";
      onBack = () => setPage("pos");
      const visibleCustomers = customers.filter((customer) => {
        const matchesText = `${customer.name} ${customer.identification} ${customer.phone}`
          .toLowerCase()
          .includes(customerQuery.toLowerCase());
        const matchesFilter =
          customerFilter === "todos" ||
          (customerFilter === "activos" && customer.active) ||
          (customerFilter === "inactivos" && !customer.active);
        return matchesText && matchesFilter;
      });
      content = (
        <SalesFrame>
          <div className="sales-page-heading">
            <div>
              <span className="eyebrow">CARTERA</span>
              <h2>Clientes</h2>
              <p className="muted">Administra cupos y saldos de crédito.</p>
            </div>
            <button className="button primary" onClick={() => openCustomerForm()}>
              + Nuevo cliente
            </button>
          </div>
          <div className="sales-metrics">
            <div className="card sales-metric">
              <span>Cupo asignado</span>
              <strong>
                {money(customers.reduce((sum, customer) => sum + customer.creditLimit, 0))}
              </strong>
            </div>
            <div className="card sales-metric">
              <span>Saldo por cobrar</span>
              <strong>{money(customerDebt)}</strong>
            </div>
            <div className="card sales-metric">
              <span>Clientes activos</span>
              <strong>{customers.filter((customer) => customer.active).length}</strong>
            </div>
          </div>
          <label className="search">
            <img src="/assets/557f2.svg" alt="" />
            <input
              value={customerQuery}
              onChange={(event) => setCustomerQuery(event.target.value)}
              placeholder="Buscar por nombre o cédula..."
              aria-label="Buscar clientes"
            />
          </label>
          <div className="tabs">
            {(["todos", "activos", "inactivos"] as const).map((item) => (
              <button
                className={customerFilter === item ? "selected" : ""}
                key={item}
                onClick={() => setCustomerFilter(item)}
              >
                {item === "todos" ? "Todos" : item === "activos" ? "Activos" : "Inactivos"}
              </button>
            ))}
          </div>
          <div className="responsive-grid sales-customer-grid">
            {visibleCustomers.map((customer) => (
              <article className="card sales-customer-card" key={customer.id}>
                <div className="sales-customer-heading">
                  <div className="initials">
                    {customer.name
                      .split(" ")
                      .map((part) => part[0])
                      .slice(0, 2)
                      .join("")}
                  </div>
                  <div>
                    <h3>{customer.name}</h3>
                    <p className="muted">CC {customer.identification}</p>
                  </div>
                  <Status value={customer.active ? "Activo" : "Inactivo"} />
                </div>
                <div className="sales-customer-info">
                  <span>
                    Teléfono<strong>{customer.phone}</strong>
                  </span>
                  <span>
                    Cupo máximo<strong>{money(customer.creditLimit)}</strong>
                  </span>
                  <span>
                    Saldo pendiente<strong>{money(customer.balance)}</strong>
                  </span>
                  <span>
                    Disponible<strong>{money(availableCredit(customer))}</strong>
                  </span>
                </div>
                <button className="button" onClick={() => openCustomerForm(customer)}>
                  Editar cliente
                </button>
              </article>
            ))}
            {visibleCustomers.length === 0 && <p className="empty">No se encontraron clientes.</p>}
          </div>
        </SalesFrame>
      );
      break;
    }
    case "customer-form": {
      const editing = customerFormId !== null;
      title = editing ? "Editar cliente" : "Nuevo cliente";
      onBack = () => setPage("customers");
      content = (
        <SalesFrame>
          <section className="card sales-form-card sales-narrow">
            <h2>{editing ? "Datos del cliente" : "Registrar cliente"}</h2>
            <p className="muted">Los datos identifican al cliente en sus ventas a crédito.</p>
            <form onSubmit={saveCustomer}>
              <div className="form-grid">
                <label className="field">
                  <span>Nombre completo</span>
                  <input
                    value={customerForm.name}
                    onChange={(event) =>
                      setCustomerForm({ ...customerForm, name: event.target.value })
                    }
                    maxLength={80}
                    required
                    placeholder="Ej. Carlos Mario Gómez"
                  />
                </label>
                <label className="field">
                  <span>Cédula</span>
                  <input
                    value={customerForm.identification}
                    onChange={(event) =>
                      setCustomerForm({ ...customerForm, identification: event.target.value })
                    }
                    maxLength={15}
                    required
                    placeholder="Ej. 1020456789"
                  />
                </label>
                <label className="field">
                  <span>Teléfono</span>
                  <input
                    type="tel"
                    value={customerForm.phone}
                    onChange={(event) =>
                      setCustomerForm({ ...customerForm, phone: event.target.value })
                    }
                    maxLength={15}
                    required
                    placeholder="Ej. 310 456 7890"
                  />
                </label>
                <label className="field">
                  <span>Cupo máximo de crédito</span>
                  <input
                    type="number"
                    min="0"
                    step="1000"
                    value={customerForm.creditLimit}
                    onChange={(event) =>
                      setCustomerForm({ ...customerForm, creditLimit: event.target.value })
                    }
                    required
                  />
                </label>
              </div>
              {editing && (
                <label className="sales-check">
                  <input
                    type="checkbox"
                    checked={customerForm.active}
                    onChange={(event) =>
                      setCustomerForm({ ...customerForm, active: event.target.checked })
                    }
                  />{" "}
                  Cliente activo
                </label>
              )}
              {customerFormError && (
                <p className="sales-error" role="alert">
                  {customerFormError}
                </p>
              )}
              <div className="form-actions">
                <button
                  type="button"
                  className="button secondary"
                  onClick={() => setPage("customers")}
                >
                  Cancelar
                </button>
                <button type="submit" className="button primary">
                  {editing ? "Guardar cambios" : "Crear cliente"}
                </button>
              </div>
            </form>
          </section>
        </SalesFrame>
      );
      break;
    }
    case "receivables": {
      title = "Cuentas por cobrar";
      onBack = () => setPage("pos");
      const visibleDebtors = customers.filter((customer) => {
        const matchesText = `${customer.name} ${customer.identification}`
          .toLowerCase()
          .includes(creditQuery.toLowerCase());
        const matchesFilter =
          creditFilter === "todos" ||
          (creditFilter === "vencidos" && customer.overdue) ||
          (creditFilter === "aldia" && !customer.overdue);
        return matchesText && customer.balance > 0 && matchesFilter;
      });
      content = (
        <SalesFrame>
          <div className="sales-page-heading">
            <div>
              <span className="eyebrow">CARTERA</span>
              <h2>Cuentas por cobrar</h2>
              <p className="muted">Consulta saldos y registra abonos de clientes.</p>
            </div>
            <button className="button" onClick={() => setPage("customers")}>
              Administrar clientes
            </button>
          </div>
          <div className="sales-metrics">
            <div className="card sales-metric">
              <span>Total por cobrar</span>
              <strong>{money(customerDebt)}</strong>
            </div>
            <div className="card sales-metric">
              <span>Clientes con deuda</span>
              <strong>{customers.filter((customer) => customer.balance > 0).length}</strong>
            </div>
            <div className="card sales-metric sales-metric-alert">
              <span>Vencido</span>
              <strong>{money(overdueDebt)}</strong>
            </div>
          </div>
          <label className="search">
            <img src="/assets/557f2.svg" alt="" />
            <input
              value={creditQuery}
              onChange={(event) => setCreditQuery(event.target.value)}
              placeholder="Buscar por nombre o cédula..."
              aria-label="Buscar cuentas por cobrar"
            />
          </label>
          <div className="tabs">
            {(["todos", "vencidos", "aldia"] as const).map((item) => (
              <button
                className={creditFilter === item ? "selected" : ""}
                key={item}
                onClick={() => setCreditFilter(item)}
              >
                {item === "todos" ? "Todos" : item === "vencidos" ? "Vencidos" : "Al día"}
              </button>
            ))}
          </div>
          <div className="sales-debtor-list">
            {visibleDebtors.map((customer) => (
              <article className="card sales-debtor-card" key={customer.id}>
                <div className="sales-debtor-main">
                  <div>
                    <h3>{customer.name}</h3>
                    <p className="muted">
                      CC {customer.identification} · {customer.phone}
                    </p>
                    <Status value={customer.overdue ? "Vencido" : "Al día"} />
                  </div>
                  <div className="sales-debtor-balance">
                    <span>Saldo pendiente</span>
                    <strong>{money(customer.balance)}</strong>
                    <small>Cupo: {money(customer.creditLimit)}</small>
                  </div>
                </div>
                <div className="sales-debtor-actions">
                  <button
                    className="button"
                    onClick={() => {
                      setPaymentCustomerId(customer.id);
                      setPage("receivable-detail");
                    }}
                  >
                    Ver detalle
                  </button>
                  <button className="button primary" onClick={() => openPayment(customer.id)}>
                    Registrar abono
                  </button>
                </div>
              </article>
            ))}
            {visibleDebtors.length === 0 && (
              <p className="empty">No hay cuentas por cobrar con ese filtro.</p>
            )}
          </div>
        </SalesFrame>
      );
      break;
    }
    case "receivable-detail": {
      title = "Detalle de cartera";
      onBack = () => setPage("receivables");
      const detailInvoices = invoices.filter((invoice) => invoice.customerId === paymentCustomerId);
      const detailPayments = payments.filter((payment) => payment.customerId === paymentCustomerId);
      content = paymentCustomer ? (
        <SalesFrame>
          <div className="sales-narrow sales-detail-stack">
            <section className="card detail-card">
              <span className="eyebrow">CLIENTE</span>
              <h2>{paymentCustomer.name}</h2>
              <p className="muted">
                CC {paymentCustomer.identification} · {paymentCustomer.phone}
              </p>
              <hr />
              <dl className="sales-credit-summary">
                <div>
                  <dt>Cupo máximo</dt>
                  <dd>{money(paymentCustomer.creditLimit)}</dd>
                </div>
                <div>
                  <dt>Saldo pendiente</dt>
                  <dd>{money(paymentCustomer.balance)}</dd>
                </div>
                <div>
                  <dt>Disponible</dt>
                  <dd>{money(availableCredit(paymentCustomer))}</dd>
                </div>
              </dl>
            </section>
            <section className="card sales-table-card">
              <h2>Facturas</h2>
              <div className="sales-table-scroll">
                <table className="sales-table">
                  <thead>
                    <tr>
                      <th>Factura</th>
                      <th>Fecha</th>
                      <th>Total</th>
                      <th>Pendiente</th>
                    </tr>
                  </thead>
                  <tbody>
                    {detailInvoices.map((invoice) => (
                      <tr key={invoice.id}>
                        <td>#{invoice.id}</td>
                        <td>{invoice.date}</td>
                        <td>{money(invoice.total)}</td>
                        <td>{money(invoice.pending)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              {detailInvoices.length === 0 && (
                <p className="empty">Este cliente todavía no tiene facturas.</p>
              )}
            </section>
            <section className="card sales-table-card">
              <h2>Abonos realizados</h2>
              <div className="sales-table-scroll">
                <table className="sales-table">
                  <thead>
                    <tr>
                      <th>Recibo</th>
                      <th>Fecha</th>
                      <th>Método</th>
                      <th>Monto</th>
                    </tr>
                  </thead>
                  <tbody>
                    {detailPayments.map((payment) => (
                      <tr key={payment.id}>
                        <td>#{payment.id}</td>
                        <td>{payment.date}</td>
                        <td>{payment.method}</td>
                        <td>{money(payment.amount)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              {detailPayments.length === 0 && (
                <p className="muted">Este cliente aún no tiene abonos.</p>
              )}
            </section>
            {paymentCustomer.balance > 0 && (
              <button
                className="button primary full"
                onClick={() => openPayment(paymentCustomer.id)}
              >
                Registrar abono
              </button>
            )}
          </div>
        </SalesFrame>
      ) : (
        <SalesFrame>
          <p className="empty">No se encontró el cliente.</p>
        </SalesFrame>
      );
      break;
    }
    case "payment-entry":
      title = "Registrar abono";
      onBack = () => setPage("receivables");
      content = paymentCustomer ? (
        <SalesFrame>
          <form
            className="card sales-form-card sales-narrow sales-detail-stack"
            onSubmit={registerPayment}
          >
            <section>
              <h2>Cliente seleccionado</h2>
              <div className="sales-credit-summary">
                <div>
                  <dt>Nombre</dt>
                  <dd>{paymentCustomer.name}</dd>
                </div>
                <div>
                  <dt>Cédula</dt>
                  <dd>{paymentCustomer.identification}</dd>
                </div>
                <div>
                  <dt>Saldo pendiente</dt>
                  <dd>{money(paymentCustomer.balance)}</dd>
                </div>
              </div>
            </section>
            <section className="sales-payment-entry">
              <h2>Detalles del abono</h2>
              <fieldset className="field sales-radio-group">
                <legend>Aplicar abono a</legend>
                <label>
                  <input
                    type="radio"
                    name="payment-application"
                    checked={paymentApplication === "general"}
                    onChange={() => setPaymentApplication("general")}
                  />{" "}
                  Abono general
                </label>
                <label>
                  <input
                    type="radio"
                    name="payment-application"
                    checked={paymentApplication === "invoice"}
                    onChange={() => setPaymentApplication("invoice")}
                  />{" "}
                  Factura específica
                </label>
              </fieldset>
              {paymentApplication === "invoice" && (
                <label className="field">
                  <span>Factura pendiente</span>
                  <select
                    value={paymentInvoiceId}
                    onChange={(event) => setPaymentInvoiceId(event.target.value)}
                    required
                  >
                    <option value="">Selecciona una factura</option>
                    {customerInvoices.map((invoice) => (
                      <option key={invoice.id} value={invoice.id}>
                        #{invoice.id} · Pendiente {money(invoice.pending)}
                      </option>
                    ))}
                  </select>
                </label>
              )}
              <label className="field">
                <span>Monto a abonar ($)</span>
                <input
                  type="number"
                  min="1"
                  max={amountToApply}
                  step="1"
                  value={paymentAmount}
                  onChange={(event) => setPaymentAmount(event.target.value)}
                  required
                  placeholder="Ej. 100000"
                />
              </label>
              <fieldset className="field sales-radio-group">
                <legend>Método de pago</legend>
                {(["Efectivo", "Transferencia"] as const).map((item) => (
                  <label key={item}>
                    <input
                      type="radio"
                      name="payment-method"
                      checked={paymentMethod === item}
                      onChange={() => setPaymentMethod(item)}
                    />{" "}
                    {item}
                  </label>
                ))}
              </fieldset>
              <div className="sales-change">
                <span>Nuevo saldo restante</span>
                <strong>
                  {money(Math.max(0, paymentCustomer.balance - (Number(paymentAmount) || 0)))}
                </strong>
              </div>
            </section>
            {paymentError && (
              <p className="sales-error" role="alert">
                {paymentError}
              </p>
            )}
            <div className="form-actions">
              <button
                type="button"
                className="button secondary"
                onClick={() => setPage("receivables")}
              >
                Cancelar
              </button>
              <button type="submit" className="button primary">
                Registrar abono
              </button>
            </div>
          </form>
        </SalesFrame>
      ) : (
        <SalesFrame>
          <p className="empty">Selecciona un cliente desde cuentas por cobrar.</p>
        </SalesFrame>
      );
      break;
    case "payment-confirmation":
      title = "Confirmación de abono";
      onBack = () => setPage("receivables");
      content = (
        <SalesFrame>
          <section className="card sales-success sales-narrow">
            <div className="sales-success-mark">✓</div>
            <span className="eyebrow">ABONO REGISTRADO</span>
            <h2>Abono registrado correctamente</h2>
            <p className="muted">Recibo de caja #{paymentReceipt?.id ?? "—"}</p>
            <div className="sales-receipt-details">
              <div>
                <span>Cliente</span>
                <strong>{paymentCustomer?.name ?? "—"}</strong>
              </div>
              <div>
                <span>Método</span>
                <strong>{paymentReceipt?.method ?? "—"}</strong>
              </div>
              <div>
                <span>Fecha</span>
                <strong>{paymentReceipt?.date ?? "—"}</strong>
              </div>
              <div>
                <span>Monto abonado</span>
                <strong>{money(paymentReceipt?.amount ?? 0)}</strong>
              </div>
              <div>
                <span>Nuevo saldo pendiente</span>
                <strong>{money(paymentCustomer?.balance ?? 0)}</strong>
              </div>
            </div>
            <button className="button primary full" onClick={() => setPage("receivables")}>
              Volver a cuentas por cobrar
            </button>
          </section>
        </SalesFrame>
      );
      break;
    case "cash-close": {
      title = "Cierre de caja";
      onBack = () => setPage("pos");
      const difference = (Number(cashCounted) || 0) - expectedCash;
      content = (
        <SalesFrame>
          <form className="sales-narrow sales-detail-stack" onSubmit={closeCash}>
            <section className="card detail-card">
              <h2>Turno actual</h2>
              <div className="sales-summary-line">
                <span>Fecha</span>
                <strong>{new Date().toLocaleDateString("es-CO")}</strong>
              </div>
              <div className="sales-summary-line">
                <span>Cajero</span>
                <strong>Laura Martínez</strong>
              </div>
              <div className="sales-summary-line">
                <span>Base inicial</span>
                <strong>{money(baseCash)}</strong>
              </div>
            </section>
            <section className="card detail-card">
              <h2>Ventas del turno</h2>
              <div className="sales-summary-line">
                <span>Ventas en efectivo</span>
                <strong>{money(cashSales)}</strong>
              </div>
              <div className="sales-summary-line">
                <span>Ventas a crédito</span>
                <strong>{money(creditSales)}</strong>
              </div>
              <div className="sales-summary-line sales-summary-total">
                <span>Total vendido</span>
                <strong>{money(sales.reduce((sum, sale) => sum + sale.total, 0))}</strong>
              </div>
              <div className="sales-summary-line">
                <span>Número de facturas</span>
                <strong>{sales.length}</strong>
              </div>
            </section>
            <section className="card detail-card">
              <h2>Abonos recibidos</h2>
              <div className="sales-summary-line">
                <span>En efectivo</span>
                <strong>{money(cashPayments)}</strong>
              </div>
              <div className="sales-summary-line">
                <span>Por transferencia</span>
                <strong>{money(transferPayments)}</strong>
              </div>
              <div className="sales-summary-line sales-summary-total">
                <span>Total de abonos</span>
                <strong>{money(cashPayments + transferPayments)}</strong>
              </div>
            </section>
            <section className="card detail-card sales-cash-expected">
              <h2>Efectivo esperado en caja</h2>
              <div className="sales-summary-line">
                <span>Base inicial + ventas en efectivo + abonos en efectivo</span>
                <strong>{money(expectedCash)}</strong>
              </div>
              <label className="field">
                <span>Efectivo contado ($)</span>
                <input
                  type="number"
                  min="0"
                  step="50"
                  value={cashCounted}
                  onChange={(event) => setCashCounted(event.target.value)}
                  required
                  placeholder="Ingresa el efectivo contado"
                />
              </label>
              <div className="sales-change">
                <span>Diferencia</span>
                <strong>{money(difference)}</strong>
              </div>
              {difference !== 0 && (
                <label className="field">
                  <span>Observación de la diferencia</span>
                  <textarea
                    rows={3}
                    maxLength={200}
                    value={cashObservation}
                    onChange={(event) => setCashObservation(event.target.value)}
                    placeholder="Explica el motivo del faltante o sobrante"
                    required
                  />
                </label>
              )}
            </section>
            {cashError && (
              <p className="sales-error" role="alert">
                {cashError}
              </p>
            )}
            <div className="form-actions">
              <button type="button" className="button secondary" onClick={() => setPage("pos")}>
                Cancelar
              </button>
              <button className="button primary">Cerrar caja</button>
            </div>
          </form>
        </SalesFrame>
      );
      break;
    }
    case "cash-confirmation":
      title = "Reporte de cierre";
      onBack = () => setPage("cash-close");
      content = (
        <SalesFrame>
          <section className="card sales-success sales-narrow">
            <div className="sales-success-mark">✓</div>
            <span className="eyebrow">CIERRE COMPLETADO</span>
            <h2>Caja cerrada</h2>
            <div className="sales-receipt-details">
              <div>
                <span>Efectivo esperado</span>
                <strong>{money(cashReceipt?.expected ?? 0)}</strong>
              </div>
              <div>
                <span>Efectivo contado</span>
                <strong>{money(cashReceipt?.counted ?? 0)}</strong>
              </div>
              <div>
                <span>Diferencia</span>
                <strong>{money(cashReceipt?.difference ?? 0)}</strong>
              </div>
              {cashReceipt?.observation && (
                <div>
                  <span>Observación</span>
                  <strong>{cashReceipt.observation}</strong>
                </div>
              )}
            </div>
            <button
              className="button primary full"
              onClick={() => {
                setCashCounted("");
                setCashObservation("");
                setPage("pos");
              }}
            >
              Volver al punto de venta
            </button>
          </section>
        </SalesFrame>
      );
      break;
  }

  return (
    <>
      <SalesHeader title={title} onBack={onBack} />
      {content}
    </>
  );
}

function Status({ value }: { value: string }) {
  return (
    <span className={`status status-${value.toLowerCase().replace(/ /g, "-")}`}>
      <i />
      {value}
    </span>
  );
}

export default SalesModule;
