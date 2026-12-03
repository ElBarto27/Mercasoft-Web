// Espera a que todo el HTML esté cargado en el DOM antes de buscar elementos y asignar eventos
document.addEventListener('DOMContentLoaded', () => {
  // --- 1. PERSISTENCIA EN LOCALSTORAGE Y DATOS INICIALES ---
  // Carga proveedores guardados en el navegador; si no existen, usa datos de ejemplo
  let providers = JSON.parse(localStorage.getItem('mercasoft_providers')) || [
    { id: 'PROV-001', name: 'Distribuidora de Gaseosas y Bebidas', nit: '900123456-7', contact: 'Ana Torres', phone: '3001234567', email: 'gaseosas@distribuidora.com', address: 'Calle 15 # 40-20', productType: 'Gaseosas / Jugos', status: 'Activo' },
    { id: 'PROV-002', name: 'Lácteos y Quesos del Campo', nit: '901234567-8', contact: 'Carlos Pérez', phone: '3119876543', email: 'ventas@lacteoscampo.co', address: 'Carrera 80 # 12-45', productType: 'Lácteos', status: 'Activo' },
    { id: 'PROV-003', name: 'Panificadora El Maná', nit: '900987654-3', contact: 'Laura Gómez', phone: '3154567890', email: 'mana@panaderia.com', address: 'Av. Principal # 5-10', productType: 'Panadería / Arepas', status: 'Inactivo' },
    { id: 'PROV-004', name: 'Abarrotes y Granos Central', nit: '901112223-4', contact: 'Diego Rojas', phone: '3201112233', email: 'granos@central.co', address: 'Calle 22 # 10-05', productType: 'Granos', status: 'Activo' },
    { id: 'PROV-005', name: 'Comercializadora Alfa', nit: '900555666-1', contact: 'Marcela Díaz', phone: '3187778899', email: 'alfa@comercial.com', address: 'Cra 12 # 8-44', productType: 'Aseo', status: 'Activo' }
  ];

  // Carga órdenes de compra guardadas en localStorage; si no existen, crea una orden inicial
  let orders = JSON.parse(localStorage.getItem('mercasoft_orders')) || [
    {
      id: 'OC-20261121-001',
      providerId: 'PROV-002',
      providerName: 'Lácteos y Quesos del Campo',
      date: '2026-11-20',
      deliveryDate: '2026-11-24',
      items: [
        { name: 'Queso Campesino', qty: 10, unit: 'Libra', price: 6500, subtotal: 65000 },
        { name: 'Leche Deslactosada', qty: 20, unit: 'Unidad', price: 4200, subtotal: 84000 }
      ],
      total: 149000,
      status: 'Enviada'
    }
  ];

  // Catálogo de productos sugeridos según el tipo de producto del proveedor
  const categoryProductsMap = {
    'Lácteos': ['Queso Campesino', 'Leche Entera', 'Leche Deslactosada', 'Yogurt Fresa', 'Mantequilla'],
    'Huevos': ['Huevos AA (Panal x30)', 'Huevos A (Panal x30)', 'Huevos Jambo'],
    'Frutas / Hierbas': ['Banano Criollo', 'Fresa Bandeja', 'Cilantro / Perejil'],
    'Verduras / Tubérculos': ['Papa Pastusa', 'Tomate Chonto', 'Cebolla Cabezona'],
    'Carnes / Congelados': ['Pechuga de Pollo', 'Carne de Res Molida', 'Hamburguesa Congelada'],
    'Panadería / Arepas': ['Pan Tajado', 'Arepa de Maíz', 'Pan de Bono'],
    'Granos': ['Arroz Blanco', 'Frijol Rojo', 'Lenteja'],
    'Gaseosas / Jugos': ['Gaseosa Cola 1.5L', 'Jugo de Naranja 1L', 'Gaseosa Manzana 2L'],
    'Aseo': ['Detergente Líquido', 'Jabón Lava Loza', 'Cloro Desinfectante'],
    'Otro': ['Producto General']
  };

  // Variables de control de paginación de proveedores
  let currentPage = 1;
  const itemsPerPage = 4;

  // --- 2. REFERENCIAS A ELEMENTOS DEL DOM ---
  const tableBody = document.getElementById('suppliersTableBody');
  const ordersCardsGrid = document.getElementById('ordersCardsGrid');
  const searchInput = document.getElementById('searchInput');
  const alertBox = document.getElementById('alertBox');
  const suppliersView = document.getElementById('suppliersView');
  const ordersView = document.getElementById('ordersView');
  const providerFormError = document.getElementById('providerFormError');
  const orderFormError = document.getElementById('orderFormError');
  const provNitInput = document.getElementById('provNit');

  // Guarda ambos arreglos actualizados en localStorage
  function saveData() {
    localStorage.setItem('mercasoft_providers', JSON.stringify(providers));
    localStorage.setItem('mercasoft_orders', JSON.stringify(orders));
  }

  // Muestra un mensaje en la barra superior de la página principal (fuera de modales)
  function showAlert(message, type = 'success') {
    if (!alertBox) return;
    alertBox.textContent = message;
    alertBox.className = `alert-box alert-${type}`;
    alertBox.style.display = 'block';
    clearTimeout(showAlert._timer);
    showAlert._timer = setTimeout(() => {
      alertBox.style.display = 'none';
    }, 4000);
  }

  // Muestra un mensaje de error DENTRO del formulario de proveedor
  function showProviderFormError(message) {
    if (!providerFormError) return;
    providerFormError.textContent = message;
    providerFormError.style.display = 'block';
    providerFormError.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  }

  // Oculta y limpia el mensaje de error del formulario de proveedor
  function clearProviderFormError() {
    if (!providerFormError) return;
    providerFormError.textContent = '';
    providerFormError.style.display = 'none';
  }

  // Muestra un mensaje de error DENTRO del formulario de orden de compra
  function showOrderFormError(message) {
    if (!orderFormError) return;
    orderFormError.textContent = message;
    orderFormError.style.display = 'block';
    orderFormError.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  }

  // Oculta y limpia el mensaje de error del formulario de orden de compra
  function clearOrderFormError() {
    if (!orderFormError) return;
    orderFormError.textContent = '';
    orderFormError.style.display = 'none';
  }

  // --- 3. NAVEGACIÓN ENTRE PROVEEDORES Y ÓRDENES DE COMPRA ---
  function switchView(view) {
    const navItems = document.querySelectorAll('.nav-item');
    const headerSwitchBtn = document.getElementById('headerSwitchBtn');

    if (view === 'orders') {
      if (suppliersView) suppliersView.style.display = 'none';
      if (ordersView) ordersView.style.display = 'block';
      if (navItems[0]) navItems[0].classList.remove('active');
      if (navItems[1]) navItems[1].classList.add('active');
      if (headerSwitchBtn) headerSwitchBtn.innerHTML = `<i data-lucide="users" style="width:15px;height:15px;"></i><span>Ir a Proveedores</span>`;
      renderOrders();
    } else {
      if (ordersView) ordersView.style.display = 'none';
      if (suppliersView) suppliersView.style.display = 'block';
      if (navItems[1]) navItems[1].classList.remove('active');
      if (navItems[0]) navItems[0].classList.add('active');
      if (headerSwitchBtn) headerSwitchBtn.innerHTML = `<i data-lucide="shopping-cart" style="width:15px;height:15px;"></i><span>Ir a Órdenes de Compra</span>`;
      renderSuppliers();
    }
    if (window.lucide) lucide.createIcons();
  }

  document.querySelectorAll('.nav-item').forEach((item) => {
    item.addEventListener('click', (e) => {
      e.preventDefault();
      switchView(item.getAttribute('data-nav'));
    });
  });

  document.getElementById('headerSwitchBtn')?.addEventListener('click', () => {
    const isOrdersVisible = ordersView && ordersView.style.display !== 'none';
    switchView(isOrdersVisible ? 'suppliers' : 'orders');
  });

  document.getElementById('goToOrdersFromPageBtn')?.addEventListener('click', () => switchView('orders'));
  document.getElementById('backToSuppliersBtn')?.addEventListener('click', () => switchView('suppliers'));

  // --- 4. LISTADO, BÚSQUEDA Y PAGINACIÓN DE PROVEEDORES ---
  function getFilteredProviders() {
    const term = (searchInput?.value || '').toLowerCase().trim();
    if (!term) return providers;
    return providers.filter((p) =>
      p.name.toLowerCase().includes(term) ||
      p.nit.toLowerCase().includes(term) ||
      p.contact.toLowerCase().includes(term) ||
      p.id.toLowerCase().includes(term) ||
      p.productType.toLowerCase().includes(term)
    );
  }

  function renderSuppliers() {
    if (!tableBody) return;
    const filtered = getFilteredProviders();
    const totalPages = Math.max(1, Math.ceil(filtered.length / itemsPerPage));
    if (currentPage > totalPages) currentPage = totalPages;

    const start = (currentPage - 1) * itemsPerPage;
    const pageItems = filtered.slice(start, start + itemsPerPage);

    tableBody.innerHTML = '';

    if (pageItems.length === 0) {
      tableBody.innerHTML = `<tr><td colspan="8" style="text-align:center; padding:28px; color:#6B7280;">No se encontraron proveedores.</td></tr>`;
    } else {
      pageItems.forEach((prov) => {
        const realIndex = providers.findIndex((p) => p.id === prov.id);
        const badgeClass = prov.status === 'Activo' ? 'badge-activo' : 'badge-inactivo';
        const tr = document.createElement('tr');
        // Guarda el índice real para identificar el proveedor al hacer clic en la fila
        tr.dataset.index = realIndex;

        // pointer-events: none en el ícono asegura que el clic caiga directamente en .edit-btn
        tr.innerHTML = `
          <td><strong>${prov.id}</strong></td>
          <td><strong>${prov.name}</strong></td>
          <td>${prov.nit}</td>
          <td>${prov.contact}</td>
          <td>${prov.phone}</td>
          <td>${prov.productType}</td>
          <td><span class="badge ${badgeClass}">${prov.status}</span></td>
          <td style="text-align:right;">
            <button type="button" class="action-btn edit-btn" data-index="${realIndex}" title="Editar proveedor">
              <i data-lucide="pencil" style="width:16px;height:16px;pointer-events:none;"></i>
            </button>
          </td>
        `;
        tableBody.appendChild(tr);
      });
    }

    const showingCount = document.getElementById('showingCount');
    const pageIndicator = document.getElementById('pageIndicator');
    const prevPageBtn = document.getElementById('prevPageBtn');
    const nextPageBtn = document.getElementById('nextPageBtn');

    if (showingCount) {
      showingCount.textContent = filtered.length === 0
        ? 'Mostrando 0 de 0 proveedores'
        : `Mostrando ${start + 1} - ${Math.min(start + itemsPerPage, filtered.length)} de ${filtered.length} proveedores`;
    }
    if (pageIndicator) pageIndicator.textContent = `Página ${currentPage} de ${totalPages}`;
    if (prevPageBtn) prevPageBtn.disabled = currentPage <= 1;
    if (nextPageBtn) nextPageBtn.disabled = currentPage >= totalPages;

    if (window.lucide) lucide.createIcons();

    // Delegación de eventos en tableBody: prioriza el botón editar sobre el clic de la fila
    tableBody.onclick = (e) => {
      const editBtn = e.target.closest('.edit-btn');
      if (editBtn) {
        e.preventDefault();
        e.stopPropagation();
        const idx = Number(editBtn.getAttribute('data-index'));
        openEditSupplierModal(idx);
        return;
      }

      const row = e.target.closest('tr');
      if (row && row.dataset.index !== undefined) {
        openSupplierDetail(Number(row.dataset.index));
      }
    };
  }

  document.getElementById('prevPageBtn')?.addEventListener('click', () => {
    if (currentPage > 1) {
      currentPage--;
      renderSuppliers();
    }
  });

  document.getElementById('nextPageBtn')?.addEventListener('click', () => {
    const totalPages = Math.max(1, Math.ceil(getFilteredProviders().length / itemsPerPage));
    if (currentPage < totalPages) {
      currentPage++;
      renderSuppliers();
    }
  });

  searchInput?.addEventListener('input', () => {
    currentPage = 1;
    if (ordersView && ordersView.style.display !== 'none') {
      renderOrders();
    } else {
      renderSuppliers();
    }
  });

  // --- 5. FORMULARIO DE PROVEEDOR (CREAR, EDITAR Y VALIDACIONES INTERNAS) ---
  const modalOverlay = document.getElementById('modalOverlay');
  const providerForm = document.getElementById('providerForm');
  const productTypeSelect = document.getElementById('provProductType');
  const otroTipoGroup = document.getElementById('otroTipoGroup');

  productTypeSelect?.addEventListener('change', () => {
    const isOther = productTypeSelect.value === 'Otro';
    if (otroTipoGroup) otroTipoGroup.style.display = isOther ? 'flex' : 'none';
  });

  document.getElementById('openModalBtn')?.addEventListener('click', () => {
    const modalTitle = document.getElementById('modalTitle');
    const editIndexInput = document.getElementById('provEditIndex');
    if (modalTitle) modalTitle.textContent = 'Registrar Nuevo Proveedor';
    if (editIndexInput) editIndexInput.value = '';
    providerForm?.reset();
    if (otroTipoGroup) otroTipoGroup.style.display = 'none';
    clearProviderFormError();
    modalOverlay?.classList.add('active');
  });

  document.getElementById('closeModalBtn')?.addEventListener('click', () => {
    clearProviderFormError();
    modalOverlay?.classList.remove('active');
  });
  document.getElementById('cancelModalBtn')?.addEventListener('click', () => {
    clearProviderFormError();
    modalOverlay?.classList.remove('active');
  });

  // Abre el modal de proveedor precargado con los datos del proveedor seleccionado para editar
  function openEditSupplierModal(index) {
    try {
      const p = providers[index];
      if (!p) {
        showAlert('No se encontró el proveedor seleccionado para editar.', 'error');
        return;
      }

      const modalTitle = document.getElementById('modalTitle');
      const editIndexInput = document.getElementById('provEditIndex');
      const nameInput = document.getElementById('provNombre');
      const nitField = document.getElementById('provNit');
      const contactInput = document.getElementById('provContacto');
      const phoneInput = document.getElementById('provTelefono');
      const emailInput = document.getElementById('provEmail');
      const addressInput = document.getElementById('provDireccion');
      const otroTipoInput = document.getElementById('provOtroTipo');
      const statusSelect = document.getElementById('provEstado');

      if (modalTitle) modalTitle.textContent = 'Editar Proveedor';
      if (editIndexInput) editIndexInput.value = String(index);
      if (nameInput) nameInput.value = p.name || '';
      if (nitField) nitField.value = p.nit || '';
      if (contactInput) contactInput.value = p.contact || '';
      if (phoneInput) phoneInput.value = p.phone || '';
      if (emailInput) emailInput.value = p.email === 'No registrado' ? '' : (p.email || '');
      if (addressInput) addressInput.value = p.address === 'No registrada' ? '' : (p.address || '');

      if (productTypeSelect) {
        const optionValues = Array.from(productTypeSelect.options).map((o) => o.value);
        if (optionValues.includes(p.productType)) {
          productTypeSelect.value = p.productType;
          if (otroTipoGroup) otroTipoGroup.style.display = 'none';
          if (otroTipoInput) otroTipoInput.value = '';
        } else {
          productTypeSelect.value = 'Otro';
          if (otroTipoGroup) otroTipoGroup.style.display = 'flex';
          if (otroTipoInput) otroTipoInput.value = p.productType || '';
        }
      }

      if (statusSelect) statusSelect.value = p.status || 'Activo';

      clearProviderFormError();
      if (modalOverlay) {
        modalOverlay.classList.add('active');
      }
    } catch (err) {
      console.error('Error al abrir modal de editar proveedor:', err);
      showAlert('Ocurrió un error al abrir el formulario de edición.', 'error');
    }
  }

  providerForm?.addEventListener('submit', (e) => {
    e.preventDefault();
    clearProviderFormError();

    const editIdx = document.getElementById('provEditIndex')?.value ?? '';
    const nameVal = document.getElementById('provNombre')?.value.trim() || '';
    const nitVal = (document.getElementById('provNit')?.value || '').trim();
    const contactVal = document.getElementById('provContacto')?.value.trim() || '';
    const phoneVal = document.getElementById('provTelefono')?.value.trim() || '';
    const emailVal = document.getElementById('provEmail')?.value.trim() || '';

    if (!nameVal) {
      showProviderFormError('Debe ingresar el nombre del proveedor o empresa.');
      return;
    }

    const nitMatch = nitVal.match(/^(\d+)(?:-(\d))?$/);
    if (!nitMatch) {
      showProviderFormError('El NIT no es válido. Ingrese números (opcionalmente con guion y dígito de verificación).');
      return;
    }

    const nitBaseDigits = nitMatch[1];
    if (nitBaseDigits.length < 8) {
      showProviderFormError(`Faltan números en el NIT: ingresaste ${nitBaseDigits.length} dígitos y se requieren mínimo 8 números.`);
      return;
    }
    if (nitBaseDigits.length > 10) {
      showProviderFormError('El NIT excede la cantidad máxima de dígitos permitidos (máximo 10 números).');
      return;
    }

    const duplicate = providers.some((p, idx) => p.nit.trim() === nitVal && String(idx) !== String(editIdx));
    if (duplicate) {
      showProviderFormError('El NIT ya se encuentra registrado en el sistema.');
      return;
    }

    if (!contactVal) {
      showProviderFormError('Debe ingresar la persona de contacto.');
      return;
    }

    if (!/^\d+$/.test(phoneVal)) {
      showProviderFormError('El número de celular no puede contener letras ni caracteres especiales; ingrese solo números.');
      return;
    }
    if (phoneVal.length !== 10) {
      showProviderFormError(`El número de celular debe tener 10 dígitos (actualmente tiene ${phoneVal.length}).`);
      return;
    }

    if (emailVal && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emailVal)) {
      showProviderFormError('Ingrese un correo electrónico válido (ejemplo: contacto@empresa.com).');
      return;
    }

    let finalCategory = productTypeSelect?.value || '';
    if (!finalCategory) {
      showProviderFormError('Debe seleccionar un tipo de producto.');
      return;
    }
    if (finalCategory === 'Otro') {
      finalCategory = document.getElementById('provOtroTipo')?.value.trim() || '';
      if (!finalCategory) {
        showProviderFormError('Debe especificar el tipo de producto cuando selecciona "Otro".');
        return;
      }
    }

    const payload = {
      name: nameVal,
      nit: nitVal,
      contact: contactVal,
      phone: phoneVal,
      email: emailVal || 'No registrado',
      address: document.getElementById('provDireccion')?.value.trim() || 'No registrada',
      productType: finalCategory,
      status: document.getElementById('provEstado')?.value || 'Activo'
    };

    if (editIdx === '') {
      const newId = `PROV-${String(providers.length + 1).padStart(3, '0')}`;
      providers.push({ id: newId, ...payload });
      showAlert('Proveedor registrado correctamente.');
    } else {
      const idxNum = Number(editIdx);
      providers[idxNum] = { ...providers[idxNum], ...payload };
      showAlert('Información del proveedor actualizada.');
    }

    saveData();
    renderSuppliers();
    clearProviderFormError();
    modalOverlay?.classList.remove('active');
  });

  // --- 6. DETALLE Y ELIMINACIÓN DE PROVEEDOR ---
  const detailModalOverlay = document.getElementById('detailModalOverlay');

  function openSupplierDetail(index) {
    const p = providers[index];
    if (!p) return;
    document.getElementById('detailModalBody').innerHTML = `
      <p><strong>ID:</strong> ${p.id}</p>
      <p><strong>Nombre o Razón Social:</strong> ${p.name}</p>
      <p><strong>NIT:</strong> ${p.nit}</p>
      <p><strong>Persona de Contacto:</strong> ${p.contact}</p>
      <p><strong>Teléfono:</strong> ${p.phone}</p>
      <p><strong>Correo Electrónico:</strong> ${p.email}</p>
      <p><strong>Dirección:</strong> ${p.address}</p>
      <p><strong>Tipo de Productos:</strong> ${p.productType}</p>
      <p><strong>Estado:</strong> <span class="badge ${p.status === 'Activo' ? 'badge-activo' : 'badge-inactivo'}">${p.status}</span></p>
    `;

    const footerEl = document.getElementById('detailModalFooter');
    footerEl.innerHTML = `
      <button type="button" class="btn-secondary" id="detailEditBtn">Editar</button>
      <button type="button" class="btn-danger" id="detailDeleteBtn">Eliminar</button>
    `;

    detailModalOverlay?.classList.add('active');

    // Delegación limpia en el footer del modal de detalle para editar o eliminar
    footerEl.onclick = (e) => {
      if (e.target.closest('#detailEditBtn')) {
        detailModalOverlay?.classList.remove('active');
        openEditSupplierModal(index);
      } else if (e.target.closest('#detailDeleteBtn')) {
        deleteSupplier(index);
      }
    };
  }

  document.getElementById('closeDetailModalBtn')?.addEventListener('click', () => detailModalOverlay?.classList.remove('active'));

  function deleteSupplier(index) {
    const prov = providers[index];
    if (!prov) return;

    const hasRelatedOrders = orders.some((o) => o.providerId === prov.id);
    if (hasRelatedOrders) {
      prov.status = 'Inactivo';
      saveData();
      renderSuppliers();
      detailModalOverlay?.classList.remove('active');
      showAlert('No se puede eliminar un proveedor con órdenes relacionadas. Se cambió su estado a Inactivo.', 'error');
      return;
    }

    if (confirm(`¿Desea eliminar al proveedor "${prov.name}"? Esta acción no se puede deshacer.`)) {
      providers.splice(index, 1);
      saveData();
      renderSuppliers();
      detailModalOverlay?.classList.remove('active');
      showAlert('Proveedor eliminado correctamente.');
    }
  }

  // --- 7. VENTANA DE ÓRDENES DE COMPRA ---
  const orderModalOverlay = document.getElementById('orderModalOverlay');
  const orderForm = document.getElementById('orderForm');
  const orderProviderSelect = document.getElementById('orderProviderSelect');
  const orderItemsContainer = document.getElementById('orderItemsContainer');
  const catalogNotice = document.getElementById('catalogNotice');

  document.getElementById('orderStatusFilter')?.addEventListener('change', renderOrders);

  function renderOrders() {
    if (!ordersCardsGrid) return;
    const filterStatus = document.getElementById('orderStatusFilter')?.value || 'ALL';
    const term = (searchInput?.value || '').toLowerCase().trim();

    const filtered = orders.filter((ord) => {
      const statusMatch = filterStatus === 'ALL' || ord.status === filterStatus;
      const textMatch = !term ||
        ord.id.toLowerCase().includes(term) ||
        ord.providerName.toLowerCase().includes(term) ||
        ord.status.toLowerCase().includes(term);
      return statusMatch && textMatch;
    });

    ordersCardsGrid.innerHTML = '';
    if (filtered.length === 0) {
      ordersCardsGrid.innerHTML = `<div class="table-card" style="padding:28px; text-align:center; color:#6B7280;">No hay órdenes de compra registradas.</div>`;
      return;
    }

    filtered.forEach((ord) => {
      const realIndex = orders.findIndex((o) => o.id === ord.id);
      let badgeClass = 'badge-enviada';
      if (ord.status === 'Recibida') badgeClass = 'badge-recibida';
      if (ord.status === 'Cerrada') badgeClass = 'badge-cerrada';

      const card = document.createElement('div');
      card.className = 'order-card';
      card.addEventListener('click', () => openOrderDetail(realIndex));

      card.innerHTML = `
        <div class="order-card-top">
          <span class="order-id">${ord.id}</span>
          <span class="badge ${badgeClass}">${ord.status}</span>
        </div>
        <p style="font-size:14px; font-weight:600; margin-bottom:4px;">${ord.providerName}</p>
        <p style="font-size:12px; color:#6B7280;">Solicitud: ${ord.date} | Entrega est.: ${ord.deliveryDate}</p>
        <div class="order-total">$${Number(ord.total).toLocaleString()}</div>
      `;
      ordersCardsGrid.appendChild(card);
    });
  }

  function getProductsByCategory(category) {
    return categoryProductsMap[category] || categoryProductsMap['Otro'] || [];
  }

  function addOrderItemRow(category, existingItem = null) {
    if (!orderItemsContainer) return;
    const products = getProductsByCategory(category);
    const row = document.createElement('div');
    row.className = 'order-item-row';

    const optionsHtml = products.map((prod) => {
      const selected = existingItem && existingItem.name === prod ? 'selected' : '';
      return `<option value="${prod}" ${selected}>${prod}</option>`;
    }).join('');

    const extraOption = existingItem && existingItem.name && !products.includes(existingItem.name)
      ? `<option value="${existingItem.name}" selected>${existingItem.name}</option>`
      : '';

    row.innerHTML = `
      <select class="item-product">${extraOption}${optionsHtml}</select>
      <input type="number" class="item-qty" min="1" step="any" value="${existingItem ? existingItem.qty : 1}" placeholder="Cant.">
      <select class="item-unit">
        ${['Unidad', 'Libra', 'Gramo', 'Kilogramo', 'Paquete', 'Canasta'].map((u) =>
          `<option value="${u}" ${existingItem && existingItem.unit === u ? 'selected' : ''}>${u}</option>`
        ).join('')}
      </select>
      <input type="number" class="item-price" min="1" step="any" placeholder="Precio unit." value="${existingItem ? existingItem.price : ''}">
      <button type="button" class="remove-item-btn" title="Eliminar producto">&times;</button>
    `;

    orderItemsContainer.appendChild(row);

    row.querySelector('.item-qty').addEventListener('input', () => {
      clearOrderFormError();
      calculateOrderTotal();
    });
    row.querySelector('.item-price').addEventListener('input', () => {
      clearOrderFormError();
      calculateOrderTotal();
    });
    row.querySelector('.item-product').addEventListener('change', clearOrderFormError);

    row.querySelector('.remove-item-btn').addEventListener('click', () => {
      if (orderItemsContainer.children.length <= 1) {
        showOrderFormError('La orden debe tener al menos un producto. No puedes eliminar el único producto de la lista.');
        return;
      }
      clearOrderFormError();
      row.remove();
      calculateOrderTotal();
    });

    calculateOrderTotal();
  }

  function calculateOrderTotal() {
    let total = 0;
    orderItemsContainer?.querySelectorAll('.order-item-row').forEach((row) => {
      const qty = parseFloat(row.querySelector('.item-qty').value) || 0;
      const price = parseFloat(row.querySelector('.item-price').value) || 0;
      if (qty > 0 && price > 0) {
        total += qty * price;
      }
    });
    const preview = document.getElementById('orderTotalPreview');
    if (preview) preview.textContent = `Total General: $${total.toLocaleString()}`;
    return total;
  }

  document.getElementById('openOrderModalBtn')?.addEventListener('click', () => {
    clearOrderFormError();
    const activeProviders = providers.filter((p) => p.status === 'Activo');
    if (activeProviders.length === 0) {
      showAlert('No hay proveedores activos disponibles para crear una orden.', 'error');
      return;
    }

    document.getElementById('orderModalTitle').textContent = 'Crear Orden de Compra';
    document.getElementById('orderEditIndex').value = '';
    orderProviderSelect.innerHTML = activeProviders
      .map((p) => `<option value="${p.id}">${p.name} (${p.productType})</option>`)
      .join('');

    const today = new Date().toISOString().slice(0, 10);
    document.getElementById('orderDate').value = today;
    document.getElementById('orderDeliveryDate').value = today;

    orderItemsContainer.innerHTML = '';
    if (catalogNotice) catalogNotice.style.display = 'none';
    addOrderItemRow(activeProviders[0].productType);
    orderModalOverlay?.classList.add('active');
  });

  orderProviderSelect?.addEventListener('change', () => {
    clearOrderFormError();
    const prov = providers.find((p) => p.id === orderProviderSelect.value);
    orderItemsContainer.innerHTML = '';
    if (!prov) return;

    const list = getProductsByCategory(prov.productType);
    if (!list.length) {
      if (catalogNotice) {
        catalogNotice.textContent = 'El proveedor seleccionado no tiene productos registrados; debe registrar su catálogo primero.';
        catalogNotice.style.display = 'block';
      }
      calculateOrderTotal();
      return;
    }
    if (catalogNotice) catalogNotice.style.display = 'none';
    addOrderItemRow(prov.productType);
  });

  document.getElementById('addItemBtn')?.addEventListener('click', () => {
    clearOrderFormError();
    const prov = providers.find((p) => p.id === orderProviderSelect.value);
    addOrderItemRow(prov ? prov.productType : 'Otro');
  });

  document.getElementById('closeOrderModalBtn')?.addEventListener('click', () => {
    clearOrderFormError();
    orderModalOverlay?.classList.remove('active');
  });
  document.getElementById('cancelOrderModalBtn')?.addEventListener('click', () => {
    clearOrderFormError();
    orderModalOverlay?.classList.remove('active');
  });

  orderForm?.addEventListener('submit', (e) => {
    e.preventDefault();
    clearOrderFormError();

    const prov = providers.find((p) => p.id === orderProviderSelect.value);
    const date = document.getElementById('orderDate').value;
    const deliveryDate = document.getElementById('orderDeliveryDate').value;

    if (!prov) {
      showOrderFormError('Debe seleccionar un proveedor válido.');
      return;
    }

    if (!date || !deliveryDate) {
      showOrderFormError('Las fechas de solicitud y entrega estimada son obligatorias.');
      return;
    }
    if (deliveryDate < date) {
      showOrderFormError('La fecha estimada de entrega no puede ser anterior a la fecha de solicitud.');
      return;
    }

    const rows = Array.from(orderItemsContainer.querySelectorAll('.order-item-row'));
    if (!rows.length) {
      showOrderFormError('Debe agregar al menos un producto a la orden de compra.');
      return;
    }

    const items = [];
    const seenProducts = new Set();
    let total = 0;

    for (let i = 0; i < rows.length; i++) {
      const row = rows[i];
      const name = row.querySelector('.item-product').value.trim();
      const qty = parseFloat(row.querySelector('.item-qty').value);
      const unit = row.querySelector('.item-unit').value;
      const price = parseFloat(row.querySelector('.item-price').value);

      if (!name) {
        showOrderFormError(`Fila ${i + 1}: debe seleccionar un producto.`);
        return;
      }
      if (isNaN(qty) || qty <= 0) {
        showOrderFormError(`Fila ${i + 1} (${name}): la cantidad debe ser mayor que 0.`);
        return;
      }
      if (isNaN(price) || price <= 0) {
        showOrderFormError(`Fila ${i + 1} (${name}): el precio unitario debe ser mayor que $0.`);
        return;
      }

      const duplicateKey = `${name.toLowerCase()}|${unit.toLowerCase()}`;
      if (seenProducts.has(duplicateKey)) {
        showOrderFormError(`El producto "${name}" (${unit}) está repetido en la orden. Unifica la cantidad en una sola fila.`);
        return;
      }
      seenProducts.add(duplicateKey);

      const subtotal = qty * price;
      total += subtotal;
      items.push({ name, qty, unit, price, subtotal });
    }

    if (total <= 0) {
      showOrderFormError('No se puede crear ni guardar una orden de compra con saldo o total en $0. Ingrese cantidades y precios válidos.');
      return;
    }

    const editIdx = document.getElementById('orderEditIndex').value;
    if (editIdx === '') {
      const dateStamp = new Date().toISOString().slice(0, 10).replace(/-/g, '');
      const seq = String(orders.length + 1).padStart(3, '0');
      orders.push({
        id: `OC-${dateStamp}-${seq}`,
        providerId: prov.id,
        providerName: prov.name,
        date,
        deliveryDate,
        items,
        total,
        status: 'Enviada'
      });
      showAlert('Orden de compra creada correctamente.');
    } else {
      const currentOrder = orders[Number(editIdx)];
      orders[Number(editIdx)] = {
        ...currentOrder,
        providerId: prov.id,
        providerName: prov.name,
        date,
        deliveryDate,
        items,
        total
      };
      showAlert('Orden de compra actualizada correctamente.');
    }

    saveData();
    renderOrders();
    clearOrderFormError();
    orderModalOverlay?.classList.remove('active');
  });

  // --- 8. DETALLE, CAMBIO DE ESTADO Y ELIMINACIÓN DE ÓRDENES ---
  const orderDetailModalOverlay = document.getElementById('orderDetailModalOverlay');

  function openOrderDetail(index) {
    const ord = orders[index];
    if (!ord) return;

    const itemsList = ord.items.map((i) =>
      `<li>${i.qty} ${i.unit} — <strong>${i.name}</strong> ($${Number(i.price).toLocaleString()} c/u) = <strong>$${Number(i.subtotal).toLocaleString()}</strong></li>`
    ).join('');

    document.getElementById('orderDetailModalBody').innerHTML = `
      <p><strong>ID de Orden:</strong> ${ord.id}</p>
      <p><strong>Proveedor:</strong> ${ord.providerName}</p>
      <p><strong>Fecha de Solicitud:</strong> ${ord.date}</p>
      <p><strong>Fecha Estimada de Entrega:</strong> ${ord.deliveryDate}</p>
      <p><strong>Estado Actual:</strong> ${ord.status}</p>
      <hr style="border:0; border-top:1px solid var(--border-color); margin:6px 0;">
      <p><strong>Detalle de Productos:</strong></p>
      <ul style="padding-left:18px; display:flex; flex-direction:column; gap:4px; font-size:13px;">${itemsList}</ul>
      <p style="text-align:right; font-size:16px; margin-top:8px;"><strong>Total: $${Number(ord.total).toLocaleString()}</strong></p>
    `;

    let footerButtons = '';
    if (ord.status === 'Enviada') {
      footerButtons = `
        <button type="button" class="btn-secondary" id="editOrderBtn">Editar</button>
        <button type="button" class="btn-primary" id="markReceivedBtn">Marcar como Recibida</button>
        <button type="button" class="btn-danger" id="deleteOrderBtn">Eliminar</button>
      `;
    } else if (ord.status === 'Recibida') {
      footerButtons = `
        <button type="button" class="btn-primary" id="closeOrderBtn">Cerrar Orden</button>
        <button type="button" class="btn-danger" id="deleteOrderBtn">Eliminar</button>
      `;
    } else {
      footerButtons = `<span style="font-size:12px; color:#6B7280;">Orden cerrada</span>`;
    }

    document.getElementById('orderDetailFooter').innerHTML = footerButtons;
    orderDetailModalOverlay?.classList.add('active');

    document.getElementById('editOrderBtn')?.addEventListener('click', () => {
      orderDetailModalOverlay?.classList.remove('active');
      openEditOrderModal(index);
    });

    document.getElementById('markReceivedBtn')?.addEventListener('click', () => {
      orders[index].status = 'Recibida';
      saveData();
      renderOrders();
      orderDetailModalOverlay?.classList.remove('active');
      showAlert('Orden marcada como recibida.');
    });

    document.getElementById('closeOrderBtn')?.addEventListener('click', () => {
      orders[index].status = 'Cerrada';
      saveData();
      renderOrders();
      orderDetailModalOverlay?.classList.remove('active');
      showAlert('Orden cerrada correctamente.');
    });

    document.getElementById('deleteOrderBtn')?.addEventListener('click', () => {
      if (confirm('¿Desea eliminar esta orden de compra? Esta operación no se puede deshacer.')) {
        orders.splice(index, 1);
        saveData();
        renderOrders();
        orderDetailModalOverlay?.classList.remove('active');
        showAlert('Orden eliminada correctamente.');
      }
    });
  }

  function openEditOrderModal(index) {
    const ord = orders[index];
    if (!ord) return;
    if (ord.status !== 'Enviada') {
      showAlert('Solo se pueden editar órdenes en estado Enviada.', 'error');
      return;
    }

    clearOrderFormError();
    document.getElementById('orderModalTitle').textContent = `Editar Orden ${ord.id}`;
    document.getElementById('orderEditIndex').value = index;

    const activeProviders = providers.filter((p) => p.status === 'Activo' || p.id === ord.providerId);
    orderProviderSelect.innerHTML = activeProviders
      .map((p) => `<option value="${p.id}" ${p.id === ord.providerId ? 'selected' : ''}>${p.name} (${p.productType})</option>`)
      .join('');

    document.getElementById('orderDate').value = ord.date;
    document.getElementById('orderDeliveryDate').value = ord.deliveryDate;

    const prov = providers.find((p) => p.id === ord.providerId);
    orderItemsContainer.innerHTML = '';
    ord.items.forEach((item) => addOrderItemRow(prov ? prov.productType : 'Otro', item));
    orderModalOverlay?.classList.add('active');
  }

  document.getElementById('closeOrderDetailModalBtn')?.addEventListener('click', () => {
    orderDetailModalOverlay?.classList.remove('active');
  });

  // --- 9. ARRANQUE INICIAL DE LA VISTA ---
  if (window.lucide) lucide.createIcons();
  renderSuppliers();
  renderOrders();
});