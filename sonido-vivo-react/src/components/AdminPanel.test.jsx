import { render, screen, fireEvent } from '@testing-library/react';
import { describe, it, expect } from 'vitest';
import { AdminPanel } from './AdminPanel';

const mockProductos = [
  { id: 1, nombre: 'Guitarra Acústica Yamaha F310', categoria: 'Guitarras', precio: 129990, stock: 10 },
  { id: 2, nombre: 'Guitarra Takamine GN20CE', categoria: 'Guitarras', precio: 349990, stock: 2 }
];

const mockPedidos = [
  { id: 'SV-1', cliente: 'Cliente Prueba', fecha: '15-12-2026', total: 129990, estado: 'PENDIENTE', items: [] }
];

describe('Pruebas Unitarias - Panel de Administración (AdminPanel)', () => {
  it('renderiza correctamente el título y el resumen financiero en tiempo real', () => {
    render(<AdminPanel productos={mockProductos} pedidos={mockPedidos} />);
    expect(screen.getByText(/Panel de Administración/i)).toBeInTheDocument();
    expect(screen.getByText(/Ingresos por Ventas/i)).toBeInTheDocument();
  });

  it('muestra la alerta global de stock crítico cuando hay productos con 3 o menos unidades', () => {
    render(<AdminPanel productos={mockProductos} pedidos={mockPedidos} />);
    expect(screen.getByText(/Alerta de Stock Crítico/i)).toBeInTheDocument();
  });

  it('permite cambiar a la pestaña de Inventario y listar los instrumentos', () => {
    render(<AdminPanel productos={mockProductos} pedidos={mockPedidos} />);
    const btnInventario = screen.getByRole('button', { name: /Inventario/i });
    fireEvent.click(btnInventario);
    expect(screen.getByText('Guitarra Acústica Yamaha F310')).toBeInTheDocument();
    expect(screen.getByText('Guitarra Takamine GN20CE')).toBeInTheDocument();
  });
});