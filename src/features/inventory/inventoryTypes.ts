/**
 * Define la estructura de la información que utiliza el inventario.
 * Este archivo no dibuja pantallas: solamente describe datos y valores iniciales.
 */

// Representa un producto que se muestra en la lista de inventario.
export type InventoryProduct = {
  code: string;       // Código único para identificar el producto.
  name: string;       // Nombre que verá el usuario.
  category: string;   // Grupo al que pertenece: Granos, Aseo, Bebidas, etc.
  stock: number;      // Cantidad actual disponible.
  minimum: number;    // Cantidad mínima permitida antes de generar una alerta.
  price: string;      // Precio de venta; se conserva como texto para mostrar COP.
  due?: string;       // Fecha opcional en formato AAAA-MM-DD.
  image?: string;     // Imagen opcional, guardada como URL de datos en este prototipo.
};

// Registra cada cambio realizado sobre las existencias de un producto.
export type InventoryMovement = {
  id: string;              // Identificador único del movimiento.
  code: string;            // Código del producto afectado.
  productName: string;     // Nombre guardado para que el historial siga siendo legible.
  previousStock: number;   // Cantidad antes del ajuste.
  newStock: number;        // Cantidad después del ajuste.
  reason: string;          // Motivo seleccionado por el usuario.
  notes: string;           // Observaciones opcionales.
  createdAt: string;       // Fecha y hora ISO en la que se guardó el movimiento.
};

// Claves estables usadas para guardar cada colección en localStorage.
export const INVENTORY_STORAGE_KEY = "mercasoft_inventory_products_v1";
export const MOVEMENTS_STORAGE_KEY = "mercasoft_inventory_movements_v1";

// Opciones que aparecen en el selector de categoría del formulario.
export const INVENTORY_CATEGORIES = [
  "Granos",
  "Bebidas",
  "Aseo",
  "Panadería",
  "Lácteos",
  "Otros",
];

// Filtros disponibles encima del listado de productos.
export const INVENTORY_FILTERS = [
  "Todos",
  "Granos",
  "Bebidas",
  "Aseo",
  "Stock bajo",
];

// Motivos permitidos para documentar por qué cambió el inventario.
export const ADJUSTMENT_REASONS = [
  "Rotura",
  "Vencimiento",
  "Robo",
  "Error de conteo",
];

// Productos de demostración que se cargan la primera vez que no hay datos guardados.
export const INITIAL_INVENTORY: InventoryProduct[] = [
  {
    code: "7702001",
    name: "Arroz Diana 500g",
    category: "Granos",
    stock: 5,
    minimum: 20,
    price: "$2.500",
  },
  {
    code: "7702002",
    name: "Leche Alquería 1L",
    category: "Bebidas",
    stock: 12,
    minimum: 25,
    price: "$3.500",
    due: "2026-02-15",
  },
  {
    code: "7702003",
    name: "Aceite Girasol 1L",
    category: "Granos",
    stock: 45,
    minimum: 15,
    price: "$8.900",
  },
  {
    code: "7702004",
    name: "Jabón Rey 300g",
    category: "Aseo",
    stock: 78,
    minimum: 20,
    price: "$3.200",
  },
  {
    code: "7702005",
    name: "Pan tajado Bimbo",
    category: "Panadería",
    stock: 8,
    minimum: 15,
    price: "$4.500",
    due: "2026-02-13",
  },
];
