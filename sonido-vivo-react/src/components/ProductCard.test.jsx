import { render, screen, fireEvent } from '@testing-library/react';
import { describe, it, expect, vi } from 'vitest';
import { ProductCard } from './ProductCard';

const productoNormal = {
    id: 1,
    nombre: 'Guitarra Acústica Folk Yamaha F310',
    categoria: 'Guitarras Acústicas',
    precio: 129990,
    stock: 10,
    img: 'https://ejemplo.com/guitarra.jpg',
};

const productoCritico = {
    id: 2,
    nombre: 'Guitarra Eléctrica SG Epiphone SG Standard',
    categoria: 'Guitarras Eléctricas',
    precio: 319990,
    stock: 2,
    img: 'https://ejemplo.com/sg.jpg',
};

describe('Pruebas Unitarias - Tarjeta de Producto (ProductCard)', () => {
    it('renderiza correctamente el nombre y la categoría del instrumento', () => {
        render(<ProductCard product={productoNormal} onAddToCart={() => { }} />);
        expect(screen.getByText('Guitarra Acústica Folk Yamaha F310')).toBeInTheDocument();
        expect(screen.getByText('Guitarras Acústicas')).toBeInTheDocument();
    });

    it('muestra el precio formateado en CLP', () => {
        render(<ProductCard product={productoNormal} onAddToCart={() => { }} />);
        expect(screen.getByText(/129\.990/)).toBeInTheDocument();
    });

    it('muestra el stock disponible correctamente', () => {
        render(<ProductCard product={productoNormal} onAddToCart={() => { }} />);
        expect(screen.getByText('10')).toBeInTheDocument();
    });

    it('muestra la alerta de stock crítico cuando quedan 3 o menos unidades', () => {
        render(<ProductCard product={productoCritico} onAddToCart={() => { }} />);
        expect(screen.getByText(/Stock crítico/i)).toBeInTheDocument();
    });

    it('no muestra alerta de stock crítico cuando hay más de 3 unidades', () => {
        render(<ProductCard product={productoNormal} onAddToCart={() => { }} />);
        expect(screen.queryByText(/Stock crítico/i)).not.toBeInTheDocument();
    });

    it('ejecuta la función al hacer clic en Agregar al carrito', () => {
        const onAddToCartMock = vi.fn();
        render(<ProductCard product={productoNormal} onAddToCart={onAddToCartMock} />);
        const btn = screen.getByRole('button', { name: /agregar/i });
        fireEvent.click(btn);
        expect(onAddToCartMock).toHaveBeenCalledTimes(1);
    });

    it('renderiza la imagen con su atributo alt correcto', () => {
        render(<ProductCard product={productoNormal} onAddToCart={() => { }} />);
        const img = screen.getByAltText('Guitarra Acústica Folk Yamaha F310');
        expect(img).toBeInTheDocument();
    });
});