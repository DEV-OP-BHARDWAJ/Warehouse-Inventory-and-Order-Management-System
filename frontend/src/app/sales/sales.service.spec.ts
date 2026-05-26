import { TestBed } from '@angular/core/testing';
import { of } from 'rxjs';

import { SalesService } from './sales.service';
import { SalesdaoService } from '../dao/salesdao.service';
import { sales } from './sales.model';

function mkSale(id: string, daysAgo: number): sales {
  const d = new Date();
  d.setDate(d.getDate() - daysAgo);
  return {
    id,
    productid: 'p' + id,
    productname: 'P' + id,
    categoryid: 'c1',
    category: 'Dairy',
    timestamp: d.toISOString(),
    quantity: 1,
    avgprice: 10,
  };
}

describe('SalesService', () => {
  let service: SalesService;
  let daoSpy: jasmine.SpyObj<SalesdaoService>;

  beforeEach(() => {
    daoSpy = jasmine.createSpyObj<SalesdaoService>('SalesdaoService', [
      'getsales',
      'addSale',
    ]);

    TestBed.configureTestingModule({
      providers: [
        SalesService,
        { provide: SalesdaoService, useValue: daoSpy },
      ],
    });
    service = TestBed.inject(SalesService);
  });

  it('is created', () => {
    expect(service).toBeTruthy();
  });

  it('getAllSales delegates to the DAO', () => {
    const list = [mkSale('1', 0)];
    daoSpy.getsales.and.returnValue(of(list));

    let received: sales[] | undefined;
    service.getAllSales().subscribe((s) => (received = s));
    expect(received).toBe(list);
  });

  it('submitSale forwards to the DAO', () => {
    const sale = mkSale('1', 0);
    daoSpy.addSale.and.returnValue(of(sale));

    service.submitSale(sale).subscribe();
    expect(daoSpy.addSale).toHaveBeenCalledWith(sale);
  });

  describe('filterSales', () => {
    const list = [
      mkSale('today', 0),
      mkSale('threeDaysAgo', 3),
      mkSale('twentyDaysAgo', 20),
      mkSale('twoMonthsAgo', 65),
    ];

    it('ALL returns the full list untouched', () => {
      expect(service.filterSales(list, 'ALL').length).toBe(4);
    });

    it('DAILY keeps only sales from today', () => {
      const ids = service.filterSales(list, 'DAILY').map((s) => s.id);
      expect(ids).toEqual(['today']);
    });

    it('WEEKLY keeps only sales within the current Sunday-Saturday window', () => {
      const ids = service.filterSales(list, 'WEEKLY').map((s) => s.id);
      expect(ids).toContain('today');
      expect(ids).not.toContain('twentyDaysAgo');
      expect(ids).not.toContain('twoMonthsAgo');
    });

    it('MONTHLY keeps sales within the current month', () => {
      const ids = service.filterSales(list, 'MONTHLY').map((s) => s.id);
      expect(ids).toContain('today');
      expect(ids).not.toContain('twoMonthsAgo');
    });
  });
});
