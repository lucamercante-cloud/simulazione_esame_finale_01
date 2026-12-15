import { Injectable, signal } from '@angular/core';

export type ToastType = 'success' | 'danger' | 'info';
export interface Toast { id: number; type: ToastType; message: string; }

// Uso: toast.success('Corso creato') / toast.error('Messaggio')
@Injectable({ providedIn: 'root' })
export class ToastService {
  private nextId = 0;
  private _toasts = signal<Toast[]>([]);
  toasts = this._toasts.asReadonly();

  success(message: string) { this.show('success', message, 4000); }
  info(message: string) { this.show('info', message, 4000); }
  error(message: string) { this.show('danger', message, 6000); }

  remove(id: number) {
    this._toasts.update(list => list.filter(t => t.id !== id));
  }

  private show(type: ToastType, message: string, ms: number) {
    const id = this.nextId++;
    this._toasts.update(list => [...list, { id, type, message }]);
    setTimeout(() => this.remove(id), ms);
  }
}
