import { Injectable } from '@angular/core';
import { SmartTableData } from '../data/smart-table';

@Injectable()
export class SmartTableService extends SmartTableData {

  data = [
    {
      rank: 1,
      farmer: 'David\'s hash',
      plotSize: '39.530 PiB',
      difficulty: 6428,
      points: 546380,
      joined: '16 weeks ago',
    },
    {
      rank: 2,
      farmer: 'Chris\'s hash',
      plotSize: '27.136 PiB',
      difficulty: 4481,
      points: 375000,
      joined: '14 weeks ago',
    },
    {
      rank: 3,
      farmer: 'Jesus\'s hash',
      plotSize: '21.591 PiB',
      difficulty: 3361,
      points: 292123,
      joined: '13 weeks ago',
    },
    {
      rank: 4,
      farmer: 'AAAAAAAAAAA',
      plotSize: '21.591 PiB',
      difficulty: 3361,
      points: 292123,
      joined: '13 weeks ago',
    },
    {
      rank: 5,
      farmer: 'BBBBBBBBBBB',
      plotSize: '21.591 PiB',
      difficulty: 3361,
      points: 292123,
      joined: '13 weeks ago',
    },
  ];

  getData() {
    return this.data;
  }
}
