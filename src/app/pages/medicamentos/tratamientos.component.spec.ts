import { ComponentFixture, TestBed } from '@angular/core/testing';
import { TratamientosComponent } from './tratamientos.component';
import { Tratamiento, TratamientosService } from '../../services/tratamientos.service';
import { ChangeDetectorRef, PLATFORM_ID } from '@angular/core';
import { of, throwError } from 'rxjs';
import { describe, it, expect, beforeEach, vi } from 'vitest';

describe('TratamientosComponent - Pruebas Unitarias y de Integración', () => {
  let component: TratamientosComponent;
  let fixture: ComponentFixture<TratamientosComponent>;
  let tratamientosService: TratamientosService;

  const getTratamientosSpy = vi.fn(() => of({ success: true, data: [] as Tratamiento[] }));

  const mockTratamientosService = {
    getTratamientos: getTratamientosSpy
  };
  beforeEach(async () => {
    getTratamientosSpy.mockReset();
    getTratamientosSpy.mockReturnValue(of({ success: true, data: [] }));

    await TestBed.configureTestingModule({
      imports: [TratamientosComponent],
      providers: [
        { provide: TratamientosService, useValue: mockTratamientosService },
        { provide: ChangeDetectorRef, useValue: { detectChanges: () => {} } },
        { provide: PLATFORM_ID, useValue: 'browser' }
      ]
    }).compileComponents();

    fixture = TestBed.createComponent(TratamientosComponent);
    component = fixture.componentInstance;
  });

  // ✅ AUT-01: Cálculo de horarios
  it('debe calcular los horarios correctamente dada una frecuencia y hora', () => {
    const horarios = component.calcularHorarios('Cada 8 horas', '08:00');
    expect(horarios.length).toBe(3);
    expect(horarios).toEqual(['08:00', '16:00', '00:00']);
  });

  // ✅ AUT-02: Hora inválida
  it('debe retornar un arreglo vacío si la hora es inválida', () => {
    const horarios = component.calcularHorarios('Cada 8 horas', '');
    expect(horarios.length).toBe(0);
  });

  // ✅ AUT-03: Fecha pasada
  it('debe detectar si una fecha es pasada correctamente', () => {
    const fechaPasada = '2020-01-01';
    const esPasada = (component as any)['esFechaPasada'](fechaPasada);
    expect(esPasada).toBe(true);
  });

  // ✅ AUT-04: Paginación
  it('debe dividir los tratamientos en páginas de 10', () => {
    component.tratamientosFiltrados = new Array(15).fill({ id: '1', nombre: 'Test' });
    component.paginaActual = 1;
    
    const paginados = component.tratamientosPaginados;
    expect(paginados.length).toBe(10);
  });

  // ✅ AUT-05: Formato de hora 12h
  it('debe formatear la hora a 12h correctamente y manejar errores', () => {
    expect(component.formatearHora12('14:30')).toBe('2:30 PM');
    expect(component.formatearHora12('00:00')).toBe('12:00 AM');
    expect(component.formatearHora12('')).toBe('');
  });

  // ✅ AUT-06: Llamada al servicio al iniciar
  it('debe llamar al servicio getTratamientos al inicializar', () => {
    component.ngOnInit();
    expect(getTratamientosSpy).toHaveBeenCalled();
  });

  // ✅ AUT-07: Manejo de error del servidor
  it('debe manejar un error del servidor al cargar tratamientos', () => {
    getTratamientosSpy.mockReturnValue(throwError(() => new Error('Error de red')));
    const toastSpy = vi.fn();
    (component as any).showToast = toastSpy;
    
    component.cargarTratamientos();
    
    expect(component.isLoading).toBe(false);
    expect(component.errorMessage).toContain('Error al cargar los tratamientos');
    expect(toastSpy).toHaveBeenCalledWith('Error al cargar los tratamientos', 'error');
  });

  it('debe buscar tratamientos y medicamentos usando los datos ya cargados', async () => {
    const tratamiento: Tratamiento = {
      id: 'tratamiento-1',
      nombre: 'Tratamiento respiratorio',
      diagnostico: 'Infección',
      fecha_inicio: '2026-12-01',
      fecha_fin: '2026-12-10',
      estado: 'activo',
      activo: true,
      medicamentos: [{
        id: 'medicamento-1',
        nombre: 'Parecetamol ',
        concentracion: '500 mg',
        dosis: '1 cápsula',
        frecuencia: 'Cada 8 horas',
        hora_inicio: '08:00',
        duracion_dias: 7,
        activo: true
      }]
    };
    getTratamientosSpy.mockReturnValue(of({ success: true, data: [tratamiento] }));
    fixture.detectChanges();

    const searchInput: HTMLInputElement = fixture.nativeElement.querySelector('.search-box input');
    searchInput.value = 'Para';
    searchInput.dispatchEvent(new Event('input', { bubbles: true }));
    await fixture.whenStable();
    fixture.detectChanges();

    expect(component.terminoBusqueda).toBe('Para');
    expect(component.tratamientos.length).toBe(1);
    expect(component.tratamientosFiltrados.map((tratamiento: Tratamiento) => tratamiento.id))
      .toEqual(['tratamiento-1']);

    component.vistaActual = 'medicamentos';
    expect(component.medicamentosFiltrados.map(item => item.medicamento.id))
      .toEqual(['medicamento-1']);
  });
});