import React, { useState } from 'react';

export function AdminPanel({
  productos = [],
  categorias = [],
  pedidos = [],
  onUpdateStock,
  onChangeOrderStatus,
  onDeleteOrder,
  onAddProduct,
  onEditProduct,
  onDeleteProduct
}) {
  const [tabActiva, setTabActiva] = useState('finanzas');
  const [busqueda, setBusqueda] = useState('');
  const [soloCriticos, setSoloCriticos] = useState(false);

  // Estado para crear nuevo producto
  const [nuevoProd, setNuevoProd] = useState({
    nombre: '',
    precio: '',
    stock: '',
    categoriaId: 1,
    img: ''
  });

  // Estado para editar producto existente
  const [productoEditando, setProductoEditando] = useState(null);

  // --- CÁLCULOS FINANCIEROS EN TIEMPO REAL ---
  const pedidosValidos = pedidos.filter((p) => p.estado !== 'CANCELADO');
  const pedidosCancelados = pedidos.filter((p) => p.estado === 'CANCELADO');

  const ingresosTotales = pedidosValidos.reduce((acc, p) => acc + Number(p.total || 0), 0);
  // Gastos operativos estimados (costo de mercadería ~60% de ventas) + monto perdido en cancelaciones
  const costoOperativo = Math.round(ingresosTotales * 0.6);
  const montoCancelado = pedidosCancelados.reduce((acc, p) => acc + Number(p.total || 0), 0);
  const gastosTotales = costoOperativo + montoCancelado;
  const utilidadNeta = ingresosTotales - gastosTotales;
  const valorInventario = productos.reduce((acc, p) => acc + Number(p.precio) * Number(p.stock), 0);

  // Agrupación de ventas por categoría para el gráfico dinámico
  const ventasPorCategoria = {};
  pedidosValidos.forEach((ped) => {
    (ped.items || []).forEach((item) => {
      const prodMatch = productos.find((pr) => pr.nombre === item.nombre);
      const cat = prodMatch ? prodMatch.categoria : 'Otros';
      const subtotal = Number(item.precio || 0) * Number(item.cantidad || 1);
      ventasPorCategoria[cat] = (ventasPorCategoria[cat] || 0) + subtotal;
    });
  });

  const categoriasGrafico = Object.entries(ventasPorCategoria).sort((a, b) => b[1] - a[1]);
  const maxVentaCat = categoriasGrafico.length > 0 ? Math.max(...categoriasGrafico.map((c) => c[1])) : 1;

  // Filtrado de productos
  const productosCriticos = productos.filter((p) => Number(p.stock) <= 3);
  const productosFiltrados = productos.filter((p) => {
    const coincideTexto = p.nombre.toLowerCase().includes(busqueda.toLowerCase()) ||
      (p.categoria || '').toLowerCase().includes(busqueda.toLowerCase());
    const coincideCritico = soloCriticos ? Number(p.stock) <= 3 : true;
    return coincideTexto && coincideCritico;
  });

  const handleCrearSubmit = (e) => {
    e.preventDefault();
    if (!nuevoProd.nombre || !nuevoProd.precio || nuevoProd.stock === '') return;
    if (onAddProduct) {
      onAddProduct({
        ...nuevoProd,
        categoriaId: Number(nuevoProd.categoriaId),
        precio: Number(nuevoProd.precio),
        stock: Number(nuevoProd.stock)
      });
    }
    setNuevoProd({ nombre: '', precio: '', stock: '', categoriaId: categorias[0]?.id || 1, img: '' });
  };

  const abrirEdicion = (prod) => {
    const catEncontrada = categorias.find((c) => c.nombre === prod.categoria);
    setProductoEditando({
      id: prod.id,
      nombre: prod.nombre,
      precio: prod.precio,
      stock: prod.stock,
      categoriaId: prod.categoriaId || (catEncontrada ? catEncontrada.id : 1),
      img: prod.img || ''
    });
  };

  const handleGuardarEdicion = (e) => {
    e.preventDefault();
    if (!productoEditando || !onEditProduct) return;
    onEditProduct(productoEditando.id, {
      ...productoEditando,
      categoriaId: Number(productoEditando.categoriaId),
      precio: Number(productoEditando.precio),
      stock: Number(productoEditando.stock)
    });
    setProductoEditando(null);
  };

  const listaCategorias = categorias.length > 0
    ? categorias
    : [
      { id: 1, nombre: 'Guitarras' },
      { id: 2, nombre: 'Bajos' },
      { id: 3, nombre: 'Baterías' },
      { id: 4, nombre: 'Teclados' },
      { id: 5, nombre: 'Amplificadores' },
      { id: 6, nombre: 'Micrófonos' },
      { id: 7, nombre: 'Pedales' },
      { id: 8, nombre: 'Estudio' },
      { id: 9, nombre: 'Accesorios' }
    ];

  return (
    <div className="container my-4 p-4 bg-light rounded shadow-sm border">
      <div className="d-flex flex-wrap justify-content-between align-items-center border-bottom pb-3 mb-4 gap-2">
        <div>
          <h3 className="fw-bold text-dark mb-0">👑 Panel de Administración — Sonido Vivo</h3>
          <small className="text-muted">Control financiero, inventario en tiempo real y gestión de órdenes</small>
        </div>

        {/* Navegación por pestañas del Administrador */}
        <div className="btn-group" role="group">
          <button
            type="button"
            className={`btn btn-sm fw-semibold ${tabActiva === 'finanzas' ? 'btn-dark' : 'btn-outline-dark'}`}
            onClick={() => setTabActiva('finanzas')}
          >
            📊 Finanzas y Gráficos
          </button>
          <button
            type="button"
            className={`btn btn-sm fw-semibold ${tabActiva === 'inventario' ? 'btn-dark' : 'btn-outline-dark'}`}
            onClick={() => setTabActiva('inventario')}
          >
            🎸 Inventario ({productos.length})
          </button>
          <button
            type="button"
            className={`btn btn-sm fw-semibold ${tabActiva === 'pedidos' ? 'btn-dark' : 'btn-outline-dark'}`}
            onClick={() => setTabActiva('pedidos')}
          >
            📦 Pedidos ({pedidos.length})
          </button>
        </div>
      </div>

      {/* ALERTA GLOBAL DE STOCK CRÍTICO */}
      {productosCriticos.length > 0 && (
        <div className="alert alert-warning border-warning shadow-sm mb-4 d-flex flex-wrap justify-content-between align-items-center gap-2">
          <div>
            <strong>⚠️ Alerta de Stock Crítico:</strong> Hay{' '}
            <span className="badge bg-dark text-warning">{productosCriticos.length}</span>{' '}
            {productosCriticos.length === 1 ? 'producto con 3 o menos unidades' : 'productos con 3 o menos unidades'}.
          </div>
          <button
            className="btn btn-sm btn-warning fw-bold border-dark"
            onClick={() => {
              setTabActiva('inventario');
              setSoloCriticos(true);
            }}
          >
            Ver productos críticos
          </button>
        </div>
      )}

      {/* ========================================================= */}
      {/* PESTAÑA 1: DASHBOARD FINANCIERO Y GRÁFICOS EN VIVO        */}
      {/* ========================================================= */}
      {tabActiva === 'finanzas' && (
        <div>
          {/* Tarjetas KPI */}
          <div className="row g-3 mb-4">
            <div className="col-6 col-lg-3">
              <div className="card border-0 shadow-sm h-100 border-start border-4 border-success">
                <div className="card-body">
                  <small className="text-muted fw-bold text-uppercase">Ingresos por Ventas</small>
                  <h4 className="fw-bold text-success mt-1 mb-0">
                    ${ingresosTotales.toLocaleString('es-CL')}
                  </h4>
                  <small className="text-muted">{pedidosValidos.length} boletas activas</small>
                </div>
              </div>
            </div>

            <div className="col-6 col-lg-3">
              <div className="card border-0 shadow-sm h-100 border-start border-4 border-danger">
                <div className="card-body">
                  <small className="text-muted fw-bold text-uppercase">Gastos y Cancelaciones</small>
                  <h4 className="fw-bold text-danger mt-1 mb-0">
                    ${gastosTotales.toLocaleString('es-CL')}
                  </h4>
                  <small className="text-muted">
                    Costo op. ${costoOperativo.toLocaleString('es-CL')} + {pedidosCancelados.length} anuladas
                  </small>
                </div>
              </div>
            </div>

            <div className="col-6 col-lg-3">
              <div className="card border-0 shadow-sm h-100 border-start border-4 border-primary">
                <div className="card-body">
                  <small className="text-muted fw-bold text-uppercase">Utilidad Neta</small>
                  <h4 className="fw-bold text-primary mt-1 mb-0">
                    ${utilidadNeta.toLocaleString('es-CL')}
                  </h4>
                  <small className="text-muted">Margen líquido en tiempo real</small>
                </div>
              </div>
            </div>

            <div className="col-6 col-lg-3">
              <div className="card border-0 shadow-sm h-100 border-start border-4 border-warning">
                <div className="card-body">
                  <small className="text-muted fw-bold text-uppercase">Capital en Bodega</small>
                  <h4 className="fw-bold text-dark mt-1 mb-0">
                    ${valorInventario.toLocaleString('es-CL')}
                  </h4>
                  <small className="text-muted">{productos.reduce((a, b) => a + b.stock, 0)} unidades físicas</small>
                </div>
              </div>
            </div>
          </div>

          {/* Gráficos Financieros Dinámicos */}
          <div className="row g-4">
            {/* Gráfico 1: Balance Ingresos vs Gastos */}
            <div className="col-md-6">
              <div className="card border-0 shadow-sm p-3 h-100">
                <h6 className="fw-bold mb-1">📈 Balance Financiero: Ingresos vs. Gastos</h6>
                <p className="text-muted small mb-3">
                  Se actualiza automáticamente con cada compra o cancelación registrada en MySQL.
                </p>

                {ingresosTotales === 0 && gastosTotales === 0 ? (
                  <div className="text-center text-muted py-5">
                    Aún no hay movimientos financieros. Realiza una compra en la tienda para ver el gráfico en vivo.
                  </div>
                ) : (
                  <div className="d-flex flex-column gap-3 my-auto">
                    <div>
                      <div className="d-flex justify-content-between small fw-bold mb-1">
                        <span className="text-success">Ingresos Brutos (Ventas)</span>
                        <span>${ingresosTotales.toLocaleString('es-CL')} (100%)</span>
                      </div>
                      <div className="progress" style={{ height: '24px' }}>
                        <div
                          className="progress-bar bg-success fw-bold"
                          style={{ width: '100%' }}
                        >
                          +${ingresosTotales.toLocaleString('es-CL')}
                        </div>
                      </div>
                    </div>

                    <div>
                      <div className="d-flex justify-content-between small fw-bold mb-1">
                        <span className="text-danger">Gastos Operativos + Devoluciones</span>
                        <span>
                          ${gastosTotales.toLocaleString('es-CL')} (
                          {ingresosTotales > 0 ? Math.round((gastosTotales / ingresosTotales) * 100) : 100}%)
                        </span>
                      </div>
                      <div className="progress" style={{ height: '24px' }}>
                        <div
                          className="progress-bar bg-danger fw-bold"
                          style={{
                            width: `${ingresosTotales > 0
                                ? Math.min(100, Math.round((gastosTotales / ingresosTotales) * 100))
                                : 100
                              }%`
                          }}
                        >
                          -${gastosTotales.toLocaleString('es-CL')}
                        </div>
                      </div>
                    </div>

                    <div>
                      <div className="d-flex justify-content-between small fw-bold mb-1">
                        <span className="text-primary">Ganancia Neta</span>
                        <span>
                          ${utilidadNeta.toLocaleString('es-CL')} (
                          {ingresosTotales > 0 ? Math.max(0, Math.round((utilidadNeta / ingresosTotales) * 100)) : 0}%)
                        </span>
                      </div>
                      <div className="progress" style={{ height: '24px' }}>
                        <div
                          className="progress-bar bg-primary fw-bold"
                          style={{
                            width: `${ingresosTotales > 0
                                ? Math.max(0, Math.round((utilidadNeta / ingresosTotales) * 100))
                                : 0
                              }%`
                          }}
                        >
                          ${utilidadNeta.toLocaleString('es-CL')}
                        </div>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Gráfico 2: Distribución de Ingresos por Categoría */}
            <div className="col-md-6">
              <div className="card border-0 shadow-sm p-3 h-100">
                <h6 className="fw-bold mb-1">🎸 Ventas por Categoría de Instrumento</h6>
                <p className="text-muted small mb-3">
                  Rendimiento por línea de producto según boletas confirmadas.
                </p>

                {categoriasGrafico.length === 0 ? (
                  <div className="text-center text-muted py-5">
                    Sin ventas por categoría registradas todavía.
                  </div>
                ) : (
                  <div className="d-flex flex-column gap-2 my-auto">
                    {categoriasGrafico.map(([cat, monto]) => {
                      const porcentaje = Math.round((monto / maxVentaCat) * 100);
                      return (
                        <div key={cat}>
                          <div className="d-flex justify-content-between small fw-semibold mb-1">
                            <span>{cat}</span>
                            <span>${monto.toLocaleString('es-CL')}</span>
                          </div>
                          <div className="progress" style={{ height: '18px' }}>
                            <div
                              className="progress-bar bg-info text-dark fw-bold"
                              style={{ width: `${porcentaje}%` }}
                            >
                              {porcentaje}%
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ========================================================= */}
      {/* PESTAÑA 2: INVENTARIO, CREACIÓN Y EDICIÓN DE PRODUCTOS    */}
      {/* ========================================================= */}
      {tabActiva === 'inventario' && (
        <div className="row g-4">
          {/* Modal/Tarjeta de Edición cuando el admin hace clic en Editar */}
          {productoEditando && (
            <div className="col-12">
              <div className="card border-primary shadow p-3 bg-white">
                <div className="d-flex justify-content-between align-items-center border-bottom pb-2 mb-3">
                  <h5 className="fw-bold text-primary mb-0">
                    ✏️ Editando Instrumento: {productoEditando.nombre}
                  </h5>
                  <button
                    className="btn btn-sm btn-outline-secondary"
                    onClick={() => setProductoEditando(null)}
                  >
                    ✕ Cerrar
                  </button>
                </div>
                <form onSubmit={handleGuardarEdicion} className="row g-2 align-items-end">
                  <div className="col-md-3">
                    <label className="form-label small fw-bold">Nombre del Producto</label>
                    <input
                      type="text"
                      className="form-control form-control-sm"
                      value={productoEditando.nombre}
                      onChange={(e) =>
                        setProductoEditando({ ...productoEditando, nombre: e.target.value })
                      }
                      required
                    />
                  </div>
                  <div className="col-md-2">
                    <label className="form-label small fw-bold">Categoría</label>
                    <select
                      className="form-select form-select-sm"
                      value={productoEditando.categoriaId}
                      onChange={(e) =>
                        setProductoEditando({ ...productoEditando, categoriaId: e.target.value })
                      }
                    >
                      {listaCategorias.map((cat) => (
                        <option key={cat.id} value={cat.id}>
                          {cat.nombre}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div className="col-md-2">
                    <label className="form-label small fw-bold">Precio ($)</label>
                    <input
                      type="number"
                      min="0"
                      className="form-control form-control-sm"
                      value={productoEditando.precio}
                      onChange={(e) =>
                        setProductoEditando({ ...productoEditando, precio: e.target.value })
                      }
                      required
                    />
                  </div>
                  <div className="col-md-1">
                    <label className="form-label small fw-bold">Stock</label>
                    <input
                      type="number"
                      min="0"
                      className="form-control form-control-sm"
                      value={productoEditando.stock}
                      onChange={(e) =>
                        setProductoEditando({ ...productoEditando, stock: e.target.value })
                      }
                      required
                    />
                  </div>
                  <div className="col-md-2">
                    <label className="form-label small fw-bold">URL Imagen</label>
                    <input
                      type="text"
                      className="form-control form-control-sm"
                      placeholder="https://..."
                      value={productoEditando.img}
                      onChange={(e) =>
                        setProductoEditando({ ...productoEditando, img: e.target.value })
                      }
                    />
                  </div>
                  <div className="col-md-2 d-flex gap-1">
                    <button type="submit" className="btn btn-primary btn-sm w-100 fw-bold">
                      💾 Guardar
                    </button>
                    <button
                      type="button"
                      className="btn btn-outline-secondary btn-sm"
                      onClick={() => setProductoEditando(null)}
                    >
                      Cancelar
                    </button>
                  </div>
                </form>
              </div>
            </div>
          )}

          {/* Formulario Agregar Nuevo Producto */}
          <div className="col-md-4">
            <div className="card border-0 shadow-sm p-3">
              <h5 className="fw-bold mb-3">➕ Agregar Nuevo Producto</h5>
              <form onSubmit={handleCrearSubmit}>
                <div className="mb-2">
                  <label className="form-label small fw-semibold">Nombre</label>
                  <input
                    type="text"
                    className="form-control form-control-sm"
                    value={nuevoProd.nombre}
                    onChange={(e) => setNuevoProd({ ...nuevoProd, nombre: e.target.value })}
                    required
                  />
                </div>
                <div className="mb-2">
                  <label className="form-label small fw-semibold">Categoría</label>
                  <select
                    className="form-select form-select-sm"
                    value={nuevoProd.categoriaId}
                    onChange={(e) => setNuevoProd({ ...nuevoProd, categoriaId: e.target.value })}
                  >
                    {listaCategorias.map((cat) => (
                      <option key={cat.id} value={cat.id}>
                        {cat.nombre}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="row g-2 mb-2">
                  <div className="col-6">
                    <label className="form-label small fw-semibold">Precio ($)</label>
                    <input
                      type="number"
                      min="0"
                      className="form-control form-control-sm"
                      value={nuevoProd.precio}
                      onChange={(e) => setNuevoProd({ ...nuevoProd, precio: e.target.value })}
                      required
                    />
                  </div>
                  <div className="col-6">
                    <label className="form-label small fw-semibold">Stock Inicial</label>
                    <input
                      type="number"
                      min="0"
                      className="form-control form-control-sm"
                      value={nuevoProd.stock}
                      onChange={(e) => setNuevoProd({ ...nuevoProd, stock: e.target.value })}
                      required
                    />
                  </div>
                </div>
                <div className="mb-3">
                  <label className="form-label small fw-semibold">URL de Imagen (Opcional)</label>
                  <input
                    type="text"
                    className="form-control form-control-sm"
                    placeholder="https://..."
                    value={nuevoProd.img}
                    onChange={(e) => setNuevoProd({ ...nuevoProd, img: e.target.value })}
                  />
                </div>
                <button type="submit" className="btn btn-success btn-sm w-100 fw-bold">
                  + Crear Producto
                </button>
              </form>
            </div>
          </div>

          {/* Tabla de Inventario con Buscador, Edición y Stock */}
          <div className="col-md-8">
            <div className="card border-0 shadow-sm p-3">
              <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-3">
                <h5 className="fw-bold mb-0">Gestión de Inventario</h5>
                <div className="d-flex gap-2 align-items-center">
                  <input
                    type="text"
                    className="form-control form-control-sm"
                    placeholder="🔍 Buscar instrumento..."
                    value={busqueda}
                    onChange={(e) => setBusqueda(e.target.value)}
                    style={{ width: '190px' }}
                  />
                  <div className="form-check form-switch mb-0">
                    <input
                      className="form-check-input"
                      type="checkbox"
                      id="filtroCriticoSwitch"
                      checked={soloCriticos}
                      onChange={(e) => setSoloCriticos(e.target.checked)}
                    />
                    <label className="form-check-label small fw-semibold" htmlFor="filtroCriticoSwitch">
                      Solo críticos
                    </label>
                  </div>
                </div>
              </div>

              <div className="table-responsive" style={{ maxHeight: '380px' }}>
                <table className="table table-sm table-hover align-middle">
                  <thead className="table-light sticky-top">
                    <tr>
                      <th>Instrumento</th>
                      <th>Categoría</th>
                      <th>Precio</th>
                      <th>Stock</th>
                      <th className="text-center">Acciones</th>
                    </tr>
                  </thead>
                  <tbody>
                    {productosFiltrados.map((prod) => {
                      const critico = prod.stock > 0 && prod.stock <= 3;
                      return (
                        <tr key={prod.id} className={critico ? 'table-warning' : ''}>
                          <td className="fw-semibold">{prod.nombre}</td>
                          <td>
                            <span className="badge bg-secondary">{prod.categoria}</span>
                          </td>
                          <td>${Number(prod.precio).toLocaleString('es-CL')}</td>
                          <td>
                            <span
                              className={`badge ${prod.stock === 0
                                  ? 'bg-danger'
                                  : critico
                                    ? 'bg-warning text-dark'
                                    : 'bg-info text-dark'
                                }`}
                            >
                              {prod.stock} un. {critico ? '⚠️' : ''}
                            </span>
                          </td>
                          <td>
                            <div className="d-flex justify-content-center gap-1">
                              <button
                                className="btn btn-outline-secondary btn-sm py-0 px-2"
                                onClick={() => abrirEdicion(prod)}
                                title="Editar producto completo"
                              >
                                ✏️ Editar
                              </button>
                              <button
                                className="btn btn-outline-primary btn-sm py-0 px-2"
                                onClick={() => onUpdateStock(prod.id, 5)}
                                title="Sumar 5 unidades"
                              >
                                +5
                              </button>
                              <button
                                className="btn btn-outline-danger btn-sm py-0 px-2"
                                onClick={() => onDeleteProduct && onDeleteProduct(prod.id)}
                                title="Eliminar producto"
                              >
                                🗑️
                              </button>
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ========================================================= */}
      {/* PESTAÑA 3: GESTIÓN COMPLETA DE PEDIDOS                    */}
      {/* ========================================================= */}
      {tabActiva === 'pedidos' && (
        <div className="card border-0 shadow-sm p-3">
          <h5 className="fw-bold mb-3">📦 Gestión de Pedidos (Despachar / Cancelar / Eliminar)</h5>
          {pedidos.length === 0 ? (
            <p className="text-muted small mb-0">No hay pedidos registrados en el sistema.</p>
          ) : (
            <div className="table-responsive">
              <table className="table table-sm table-hover align-middle mb-0">
                <thead className="table-light">
                  <tr>
                    <th>Código</th>
                    <th>Cliente</th>
                    <th>Fecha</th>
                    <th>Total</th>
                    <th>Estado</th>
                    <th className="text-center">Acciones Admin</th>
                  </tr>
                </thead>
                <tbody>
                  {pedidos.map((ped) => (
                    <tr key={ped.id}>
                      <td className="fw-bold">{ped.id}</td>
                      <td>{ped.cliente}</td>
                      <td>{ped.fecha}</td>
                      <td>${Number(ped.total).toLocaleString('es-CL')}</td>
                      <td>
                        <span
                          className={`badge ${String(ped.estado).toUpperCase() === 'ENTREGADO'
                              ? 'bg-primary'
                              : String(ped.estado).toUpperCase() === 'DESPACHADO'
                                ? 'bg-success'
                                : String(ped.estado).toUpperCase() === 'CANCELADO'
                                  ? 'bg-danger'
                                  : 'bg-warning text-dark'
                            }`}
                        >
                          {ped.estado}
                        </span>
                      </td>
                      <td>
                        <div className="d-flex justify-content-center gap-2">
                          {ped.estado === 'PENDIENTE' && (
                            <button
                              className="btn btn-outline-success btn-sm py-0 px-2 fw-semibold"
                              onClick={() => onChangeOrderStatus && onChangeOrderStatus(ped.id, 'DESPACHADO')}
                              title="Marcar pedido como despachado"
                            >
                              🚚 Despachar
                            </button>
                          )}
                          {ped.estado !== 'CANCELADO' && (
                            <button
                              className="btn btn-outline-warning btn-sm py-0 px-2 fw-semibold"
                              onClick={() => onChangeOrderStatus && onChangeOrderStatus(ped.id, 'CANCELADO')}
                              title="Cancelar pedido y devolver stock"
                            >
                              Cancelar
                            </button>
                          )}
                          <button
                            className="btn btn-outline-danger btn-sm py-0 px-2"
                            onClick={() => onDeleteOrder && onDeleteOrder(ped.id)}
                            title="Eliminar registro del pedido"
                          >
                            🗑️ Eliminar
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}
    </div>
  );
}