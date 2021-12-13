import { Component, OnInit, Input} from '@angular/core';

@Component({
  selector: 'ngx-statements',
  styleUrls: ['./statements.component.scss'],
  templateUrl: './statements.component.html',
})
export class StatementsComponent implements OnInit {

  @Input() title = '';

  ngOnInit(): void {}
}
