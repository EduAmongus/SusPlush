import { Component, Input, Output, EventEmitter } from '@angular/core';
import { NgIf } from '@angular/common';

@Component({
  selector: 'app-popup',
  standalone: true,
  imports: [NgIf],
  templateUrl: './popup.component.html',
  styleUrls: ['./popup.component.css']
})
export class PopupComponent {
  @Input() visible = false;
  @Input() title = '';
  @Input() content = '';

  @Output() cerrar = new EventEmitter<void>();

  close() {
    this.cerrar.emit();
  }
}
