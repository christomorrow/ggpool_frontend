import { Component, OnInit, OnDestroy } from '@angular/core';
import { Subscription } from 'rxjs';

@Component({
  template: '',
})
export abstract class BaseComponent implements OnInit, OnDestroy {
  ngOnInit() {}

  /**
  * Automatically unsubscribe all subscribers.
  */
  ngOnDestroy() {
    for (const key in this) {
      if (this.hasOwnProperty(key)) {
        const property = this[key];
        if (property && (typeof property['unsubscribe'] === 'function')) {
          property['unsubscribe']();
        }
      }
    }
  }

  formatTebibyte(tebibyte: number) {
    const LABELS = ['TiB', 'PiB', 'EiB'];
    const BASE = 1024;
    for (const i = 0; i < LABELS.length; i++) {
      if (tebibyte < BASE) {
        return `${tebibyte.toFixed(3)} ${LABELS[i]}`;
      }
      tebibyte = tebibyte / BASE;
    }
    return `${tebibyte.toFixed(3)} EiB`;
  }
}
