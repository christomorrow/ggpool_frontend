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
}
