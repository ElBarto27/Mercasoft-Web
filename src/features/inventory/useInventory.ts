import { useEffect, useState } from "react";
import {
  INITIAL_INVENTORY,
  INVENTORY_STORAGE_KEY,
  MOVEMENTS_STORAGE_KEY,
  type InventoryMovement,
  type InventoryProduct,
} from "./inventoryTypes";

/** Comprueba que un elemento leído del navegador tenga los campos básicos de producto. */
function isInventoryProduct(value: unknown): value is InventoryProduct {
  if (typeof value !== "object" || value === null) return false;
  const item = value as Partial<InventoryProduct>;
  return (
    typeof item.code === "string" &&
    typeof item.name === "string" &&
    typeof item.category === "string" &&
    typeof item.stock === "number" &&
    typeof item.minimum === "number" &&
    typeof item.price === "string" &&
    (item.due === undefined || typeof item.due === "string") &&
    (item.image === undefined || typeof item.image === "string")
  );
}

/** Comprueba que un elemento leído del navegador tenga la estructura de un movimiento. */
function isInventoryMovement(value: unknown): value is InventoryMovement {
  if (typeof value !== "object" || value === null) return false;
  const item = value as Partial<InventoryMovement>;
  return (
    typeof item.id === "string" &&
    typeof item.code === "string" &&
    typeof item.productName === "string" &&
    typeof item.previousStock === "number" &&
    typeof item.newStock === "number" &&
    typeof item.reason === "string" &&
    typeof item.notes === "string" &&
    typeof item.createdAt === "string"
  );
}

/**
 * Lee datos guardados. Si no existen, están dañados o no tienen la forma esperada,
 * devuelve la información de respaldo para que la pantalla pueda abrirse.
 */
function readList<T>(
  key: string,
  fallback: T[],
  isValid: (value: unknown) => value is T,
): T[] {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;

    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed) || !parsed.every(isValid)) return fallback;
    return parsed;
  } catch {
    return fallback;
  }
}

/** Hook que concentra el estado, las reglas de negocio y el guardado local. */
export function useInventory() {
  // useState inicializa los productos con lo guardado o con los ejemplos.
  const [products, setProducts] = useState<InventoryProduct[]>(() =>
    readList(INVENTORY_STORAGE_KEY, INITIAL_INVENTORY, isInventoryProduct),
  );

  // El historial comienza vacío cuando el navegador no tiene movimientos guardados.
  const [movements, setMovements] = useState<InventoryMovement[]>(() =>
    readList(MOVEMENTS_STORAGE_KEY, [], isInventoryMovement),
  );

  // Cada vez que cambia products, convertimos el arreglo a JSON y lo guardamos.
  useEffect(() => {
    try {
      window.localStorage.setItem(INVENTORY_STORAGE_KEY, JSON.stringify(products));
    } catch (error) {
      console.error("No se pudo guardar el inventario localmente.", error);
    }
  }, [products]);

  // El historial tiene su propia clave y se actualiza de forma independiente.
  useEffect(() => {
    try {
      window.localStorage.setItem(MOVEMENTS_STORAGE_KEY, JSON.stringify(movements));
    } catch (error) {
      console.error("No se pudo guardar el historial localmente.", error);
    }
  }, [movements]);

  /** Agrega un producto, siempre que su código no esté registrado. */
  function addProduct(product: InventoryProduct) {
    const normalizedCode = product.code.trim().toLowerCase();
    const duplicate = products.some(
      (existing) => existing.code.trim().toLowerCase() === normalizedCode,
    );

    if (duplicate) {
      return { ok: false as const, message: "Ya existe un producto con ese código." };
    }

    setProducts((current) => [product, ...current]);
    return { ok: true as const, message: "Producto agregado correctamente." };
  }

  /** Cambia la cantidad de un producto y agrega una entrada al historial. */
  function adjustProduct(
    product: InventoryProduct,
    newStock: number,
    reason: string,
    notes: string,
  ) {
    if (!Number.isInteger(newStock) || newStock < 0) {
      return {
        ok: false as const,
        message: "La cantidad debe ser un entero igual o mayor que cero.",
      };
    }

    // map crea un arreglo nuevo: solo cambia el producto cuyo código coincide.
    setProducts((current) =>
      current.map((item) =>
        item.code === product.code ? { ...item, stock: newStock } : item,
      ),
    );

    // El historial conserva el valor anterior y el nuevo para tener trazabilidad.
    setMovements((current) => [
      {
        id: `${Date.now()}-${Math.random().toString(16).slice(2)}`,
        code: product.code,
        productName: product.name,
        previousStock: product.stock,
        newStock,
        reason,
        notes,
        createdAt: new Date().toISOString(),
      },
      ...current,
    ]);

    return { ok: true as const, message: "Existencias actualizadas correctamente." };
  }

  // El componente visual recibe el estado y las dos operaciones disponibles.
  return { products, movements, addProduct, adjustProduct };
}
