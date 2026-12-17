// src/services/api.js
const API_URL = 'http://localhost:8080/api/v1';

const getAuthHeaders = () => {
  const token = localStorage.getItem('sv_token');
  return {
    'Content-Type': 'application/json',
    ...(token ? { Authorization: `Bearer ${token}` } : {})
  };
};

export const mapRolVisual = (rolBackend) => {
  if (rolBackend === 'ROLE_ADMINISTRADOR') return 'Administrador';
  if (rolBackend === 'ROLE_VENDEDOR') return 'Vendedor';
  return 'Cliente';
};

// --- AUTENTICACIÓN (JWT) ---
export const loginApi = async (email, password) => {
  const res = await fetch(`${API_URL}/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, password })
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || 'Error al iniciar sesión');

  localStorage.setItem('sv_token', data.token);
  const userFormatted = {
    id: data.id,
    nombre: data.nombre,
    email: data.email,
    rolBackend: data.rol,
    role: mapRolVisual(data.rol)
  };
  localStorage.setItem('sv_user', JSON.stringify(userFormatted));
  return userFormatted;
};

export const logoutApi = () => {
  localStorage.removeItem('sv_token');
  localStorage.removeItem('sv_user');
};

export const getStoredUser = () => {
  const data = localStorage.getItem('sv_user');
  return data ? JSON.parse(data) : null;
};

// --- PRODUCTOS Y CATEGORÍAS ---
export const fetchProductos = async () => {
  const res = await fetch(`${API_URL}/productos`);
  if (!res.ok) throw new Error('Error al cargar productos');
  const data = await res.json();

  return data.map((p) => ({
    id: p.id,
    nombre: p.nombre,
    categoria: p.categoria ? p.categoria.nombre : 'Sin categoría',
    categoriaId: p.categoria ? p.categoria.id : 1,
    precio: p.precio,
    stock: p.stock,
    img: p.imagenUrl
  }));
};

export const fetchCategorias = async () => {
  const res = await fetch(`${API_URL}/categorias`);
  if (!res.ok) return [];
  return await res.json();
};

export const apiCrearProducto = async (producto) => {
  const res = await fetch(`${API_URL}/productos`, {
    method: 'POST',
    headers: getAuthHeaders(),
    body: JSON.stringify({
      nombre: producto.nombre,
      categoria: { id: Number(producto.categoriaId || 1) },
      precio: Number(producto.precio),
      stock: Number(producto.stock),
      imagenUrl: producto.img || producto.imagenUrl || ''
    })
  });
  if (!res.ok) throw new Error('No autorizado o error al crear producto');
  return await res.json();
};

export const apiEditarProducto = async (id, producto) => {
  const res = await fetch(`${API_URL}/productos/${id}`, {
    method: 'PUT',
    headers: getAuthHeaders(),
    body: JSON.stringify({
      nombre: producto.nombre,
      categoria: { id: Number(producto.categoriaId || 1) },
      precio: Number(producto.precio),
      stock: Number(producto.stock),
      imagenUrl: producto.img || producto.imagenUrl || ''
    })
  });
  if (!res.ok) throw new Error('Error al actualizar el producto en el servidor');
  return await res.json();
};

export const apiSumarStock = async (id, cantidad) => {
  const res = await fetch(`${API_URL}/productos/${id}/stock?cantidad=${cantidad}`, {
    method: 'PATCH',
    headers: getAuthHeaders()
  });
  if (!res.ok) throw new Error('Error al actualizar stock');
  return await res.json();
};

export const apiEliminarProducto = async (id) => {
  const res = await fetch(`${API_URL}/productos/${id}`, {
    method: 'DELETE',
    headers: getAuthHeaders()
  });
  if (!res.ok) throw new Error('Error al eliminar producto');
};

// --- BOLETAS / PEDIDOS ---
const mapearBoletas = (data) =>
  data.map((b) => ({
    id: `SV-${b.id}`,
    rawId: b.id,
    cliente: b.usuario ? b.usuario.nombre : 'Cliente',
    fecha: b.fecha ? new Date(b.fecha).toLocaleDateString('es-CL') : '',
    direccion: b.direccion || 'Retiro en tienda',
    estado: b.estado,
    total: b.total,
    items: (b.detalles || []).map((d) => ({
      nombre: d.producto ? d.producto.nombre : 'Producto',
      cantidad: d.cantidad,
      precio: d.precioUnitario
    }))
  }));

export const fetchBoletas = async () => {
  const res = await fetch(`${API_URL}/boletas`, {
    headers: getAuthHeaders()
  });
  if (!res.ok) return [];
  const data = await res.json();
  return mapearBoletas(data);
};

export const fetchBoletasUsuario = async (usuarioId) => {
  const userStored = getStoredUser();

  try {
    const res = await fetch(`${API_URL}/boletas/usuario/${usuarioId}`, {
      headers: getAuthHeaders()
    });
    if (res.ok) {
      const data = await res.json();
      if (Array.isArray(data) && data.length > 0) {
        return mapearBoletas(data);
      }
    }
  } catch (e) {
    console.warn('Fallback a filtrado local de boletas del cliente:', e);
  }

  // Fallback: trae las boletas y filtra las que pertenecen al cliente conectado
  const resAll = await fetch(`${API_URL}/boletas`, {
    headers: getAuthHeaders()
  });
  if (!resAll.ok) return [];
  const allData = await resAll.json();

  const filtradas = allData.filter((b) => {
    if (!b.usuario) return false;
    if (usuarioId && Number(b.usuario.id) === Number(usuarioId)) return true;
    if (userStored?.email && b.usuario.email === userStored.email) return true;
    return false;
  });

  return mapearBoletas(filtradas);
};

export const apiCrearBoleta = async ({ usuarioId, direccion, carrito }) => {
  const res = await fetch(`${API_URL}/boletas`, {
    method: 'POST',
    headers: getAuthHeaders(),
    body: JSON.stringify({
      usuario: { id: usuarioId },
      direccion: direccion || 'Envío estándar',
      detalles: carrito.map((item) => ({
        producto: { id: item.id },
        cantidad: item.cantidad
      }))
    })
  });
  if (!res.ok) throw new Error('Error al procesar la compra en el servidor');
  return await res.json();
};

export const apiCambiarEstadoBoleta = async (idConPrefijo, nuevoEstado) => {
  const rawId = String(idConPrefijo).replace('SV-', '');
  const res = await fetch(`${API_URL}/boletas/${rawId}/estado`, {
    method: 'PATCH',
    headers: getAuthHeaders(),
    body: JSON.stringify({ estado: nuevoEstado })
  });
  if (!res.ok) throw new Error('Error al cambiar estado del pedido');
  return await res.json();
};

export const apiEliminarBoleta = async (idConPrefijo) => {
  const rawId = String(idConPrefijo).replace('SV-', '');
  const res = await fetch(`${API_URL}/boletas/${rawId}`, {
    method: 'DELETE',
    headers: getAuthHeaders()
  });
  if (!res.ok) throw new Error('Error al eliminar el pedido');
};