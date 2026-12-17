// src/views/VendorPanel.jsx
import React, { useState } from 'react';

export const VendorPanel = ({
  productos = [],
  pedidos = [],
  onUpdateStock,
  onChangeOrderStatus
}) => {
  const [busqueda, setBusqueda] = useState('');
  const [soloCriticos, setSoloCriticos] = useState(false);

  // KPIs rápidos para el turno del vendedor
  const pedidosPendientes = pedidos.filter((p) => String(p.estado).toUpperCase() === 'PENDIENTE').length;
  const pedidosDespachados = pedidos.filter((p) =>
    ['DESPACHADO', 'ENTREGADO'].includes(String(p.estado).toUpperCase())
  ).length;
  const productosCriticos = productos.filter((p) => Number(p.stock) <= 3);

  // Filtrado en tiempo real de productos
  const productosFiltrados = productos.filter((p) => {
    const texto = busqueda.toLowerCase();
    const coincideTexto =
      p.nombre.toLowerCase().includes(texto) ||
      (p.categoria || '').toLowerCase().includes(texto);
    const coincideCritico = soloCriticos ? Number(p.stock) <= 3 : true;
    return coincideTexto && coincideCritico;
  });

  const getBadgeEstado = (estadoRaw) => {
    const estado = String(estadoRaw || '').toUpperCase();
    if (estado === 'ENTREGADO') return 'bg-primary';
    if (estado === 'DESPACHADO') return 'bg-success';
    if (estado === 'CANCELADO') return 'bg-danger';
    return 'bg-warning text-dark';
  };

  return (
    <section className="container my-5" id="panel-vendedor">
      <div className="d-flex flex-wrap justify-content-between align-items-center border-bottom pb-3 mb-4 gap-2">
        <div>
          <h2 className="fw-bold mb-0">🧑‍💼 Panel del Vendedor — Sonido Vivo</h2>
          <small className="text-muted">Control rápido de inventario, embalaje y despacho de pedidos</small>
        </div>
      </div>

      {/* KPIs rápidos del turno */}
      <div className="row g-3 mb-4">
        <div className="col-12 col-md-4">
          <div className="card border-0 shadow-sm h-100 border-start border-4 border-warning">
            <div className="card-body">
              <small className="text-muted fw-bold text-uppercase">Pedidos Pendientes</small>
              <h3 className="fw-bold text-dark mt-1 mb-0">{pedidosPendientes}</h3>
              <small className="text-muted">Por preparar y despachar</small>
            </div>
          </div>
        </div>

        <div className="col-12 col-md-4">
          <div className="card border-0 shadow-sm h-100 border-start border-4 border-success">
            <div className="card-body">
              <small className="text-muted fw-bold text-uppercase">Despachados / Entregados</small>
              <h3 className="fw-bold text-success mt-1 mb-0">{pedidosDespachados}</h3>
              <small className="text-muted">Órdenes gestionadas</small>
            </div>
          </div>
        </div>

        <div className="col-12 col-md-4">
          <div className="card border-0 shadow-sm h-100 border-start border-4 border-danger">
            <div className="card-body d-flex justify-content-between align-items-center">
              <div>
                <small className="text-muted fw-bold text-uppercase">Stock Crítico (≤ 3 un.)</small>
                <h3 className="fw-bold text-danger mt-1 mb-0">{productosCriticos.length}</h3>
                <small className="text-muted">Productos por reponer</small>
              </div>
              {productosCriticos.length > 0 && (
                <button
                  className="btn btn-sm btn-outline-danger fw-bold"
                  onClick={() => setSoloCriticos((prev) => !prev)}
                >
                  {soloCriticos ? 'Ver todos' : 'Filtrar'}
                </button>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Gestión de Pedidos */}
      <div className="card shadow-sm border-0 mb-4">
        <div className="card-header bg-dark text-white fw-bold d-flex justify-content-between align-items-center">
          <span>📦 Pedidos por Aprobar y Despachar</span>
          <span className="badge bg-light text-dark">{pedidos.length} total</span>
        </div>
        <div className="card-body">
          {pedidos.length === 0 ? (
            <p className="text-muted mb-0">No hay pedidos registrados por el momento.</p>
          ) : (
            <div className="table-responsive">
              <table className="table table-hover align-middle mb-0">
                <thead className="table-light">
                  <tr>
                    <th>Código</th>
                    <th>Cliente</th>
                    <th>Detalle / Dirección</th>
                    <th>Total</th>
                    <th>Estado</th>
                    <th className="text-center">Acciones</th>
                  </tr>
                </thead>
                <tbody>
                  {pedidos.map((p) => {
                    const estado = String(p.estado || '').toUpperCase();
                    const esCancelado = estado === 'CANCELADO';
                    const esEntregado = estado === 'ENTREGADO';
                    const esDespachado = estado === 'DESPACHADO';

                    return (
                      <tr key={p.id} className={esCancelado ? 'table-light text-muted' : ''}>
                        <td><strong>{p.id}</strong></td>
                        <td>
                          <div>{p.cliente}</div>
                          <small className="text-muted">{p.fecha}</small>
                        </td>
                        <td>
                          {p.items && p.items.length > 0 && (
                            <ul className="list-unstyled small mb-1">
                              {p.items.map((item, idx) => (
                                <li key={idx}>
                                  • {item.nombre} <strong>(x{item.cantidad})</strong>
                                </li>
                              ))}
                            </ul>
                          )}
                          <small className="text-muted">
                            📍 {p.direccion || p.transporte || 'Retiro en tienda'}
                          </small>
                        </td>
                        <td className="fw-bold">${Number(p.total).toLocaleString('es-CL')}</td>
                        <td>
                          <span className={`badge ${getBadgeEstado(estado)}`}>
                            {estado}
                          </span>
                        </td>
                        <td className="text-center">
                          {esCancelado ? (
                            <span className="small text-danger fw-semibold">Anulado</span>
                          ) : esEntregado ? (
                            <span className="small text-primary fw-semibold">Completado ✓</span>
                          ) : (
                            <div className="d-flex justify-content-center gap-1 flex-wrap">
                              {!esDespachado && (
                                <button
                                  className="btn btn-sm btn-success fw-semibold"
                                  onClick={() => onChangeOrderStatus(p.id, 'DESPACHADO')}
                                >
                                  🚚 Despachar
                                </button>
                              )}
                              <button
                                className="btn btn-sm btn-primary fw-semibold"
                                onClick={() => onChangeOrderStatus(p.id, 'ENTREGADO')}
                              >
                                ✅ Entregar
                              </button>
                            </div>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>

      {/* Gestión de Stock */}
      <div className="card shadow-sm border-0">
        <div className="card-header bg-dark text-white fw-bold d-flex flex-wrap justify-content-between align-items-center gap-2">
          <span>🎸 Gestión de Stock de Productos ({productosFiltrados.length})</span>
          <div className="d-flex align-items-center gap-3">
            <input
              type="text"
              className="form-control form-control-sm"
              placeholder="🔍 Buscar producto o categoría..."
              value={busqueda}
              onChange={(e) => setBusqueda(e.target.value)}
              style={{ width: '220px' }}
            />
            <div className="form-check form-switch mb-0">
              <input
                className="form-check-input"
                type="checkbox"
                id="vendorSoloCriticos"
                checked={soloCriticos}
                onChange={(e) => setSoloCriticos(e.target.checked)}
              />
              <label className="form-check-label small fw-normal" htmlFor="vendorSoloCriticos">
                Solo críticos
              </label>
            </div>
          </div>
        </div>
        <div className="card-body">
          <div className="table-responsive" style={{ maxHeight: '420px' }}>
            <table className="table table-hover align-middle mb-0">
              <thead className="table-light sticky-top">
                <tr>
                  <th>Producto</th>
                  <th>Categoría</th>
                  <th>Precio</th>
                  <th>Stock Actual</th>
                  <th className="text-center">Acción</th>
                </tr>
              </thead>
              <tbody>
                {productosFiltrados.map((p) => {
                  const critico = Number(p.stock) > 0 && Number(p.stock) <= 3;
                  const agotado = Number(p.stock) === 0;
                  return (
                    <tr key={p.id} className={critico ? 'table-warning' : agotado ? 'table-danger' : ''}>
                      <td className="fw-semibold">{p.nombre}</td>
                      <td><span className="badge bg-secondary">{p.categoria}</span></td>
                      <td>${Number(p.precio).toLocaleString('es-CL')}</td>
                      <td>
                        <span
                          className={`badge ${
                            agotado
                              ? 'bg-danger'
                              : critico
                              ? 'bg-warning text-dark'
                              : 'bg-success'
                          }`}
                        >
                          {p.stock} un. {critico ? '⚠️ Crítico' : agotado ? '(Agotado)' : ''}
                        </span>
                      </td>
                      <td className="text-center">
                        <button
                          className="btn btn-sm btn-outline-primary me-1 fw-bold"
                          onClick={() => onUpdateStock(p.id, 1)}
                          title="Sumar 1 unidad"
                        >
                          +1
                        </button>
                        <button
                          className="btn btn-sm btn-outline-secondary fw-bold"
                          onClick={() => onUpdateStock(p.id, -1)}
                          disabled={agotado}
                          title="Restar 1 unidad"
                        >
                          -1
                        </button>
                      </td>
                    </tr>
                  );
                })}
                {productosFiltrados.length === 0 && (
                  <tr>
                    <td colSpan="5" className="text-center text-muted py-4">
                      No se encontraron productos con ese filtro.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </section>
  );
};

export default VendorPanel;