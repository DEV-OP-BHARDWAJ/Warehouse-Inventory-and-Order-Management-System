import {
  VisitorsResponse, InventoryItem, WeeklyCategorySales, DailySale,
  CategoryAnalytic, CategoryPerformer, Sale, Product, Category,
  ProductDailySale, ProductPerformanceData, ProductOverview
} from './sales.model';

describe('Sales Models', () => {
  it('should create a VisitorsResponse', () => {
    const obj: VisitorsResponse = { id: 1, week: 1, days: ['Mon'], visitors: [100] };
    expect(obj.id).toBe(1);
    expect(obj.days.length).toBe(1);
  });

  it('should create an InventoryItem', () => {
    const obj: InventoryItem = { name: 'Item', stockValue: 50 };
    expect(obj.name).toBe('Item');
  });

  it('should create WeeklyCategorySales', () => {
    const obj: WeeklyCategorySales = { dates: ['2024-01-01'], series: [{ name: 'A', data: [10] }] };
    expect(obj.series[0].name).toBe('A');
  });

  it('should create DailySale', () => {
    const obj: DailySale = { dates: ['2024-01-01'], revenue: [200] };
    expect(obj.revenue[0]).toBe(200);
  });

  it('should create CategoryAnalytic and CategoryPerformer interchangeably', () => {
    const obj: CategoryAnalytic = { productId: '1', productName: 'P', category: 'C', value: 10 };
    const performer: CategoryPerformer = obj;
    expect(performer.value).toBe(10);
  });

  it('should create a Sale', () => {
    const obj: Sale = { id: '1', productid: 'p1', productname: 'P', category: 'C', timestamp: '2024-01-01', quantity: 5 };
    expect(obj.quantity).toBe(5);
  });

  it('should create a Product', () => {
    const obj: Product = {
      id: '1', name: 'P', zoneid: 1, categoryid: 'c1', supplierid: 1,
      quantity: 10, price: 9.99, description: 'desc', createdat: '', updatedat: ''
    };
    expect(obj.price).toBe(9.99);
  });

  it('should create a Category', () => {
    const obj: Category = { id: '1', name: 'Cat', zoneid: 1, description: 'desc' };
    expect(obj.name).toBe('Cat');
  });

  it('should create ProductDailySale', () => {
    const obj: ProductDailySale = { dates: ['2024-01-01'], quantity: [3] };
    expect(obj.quantity[0]).toBe(3);
  });

  it('should create ProductPerformanceData', () => {
    const obj: ProductPerformanceData = {
      productName: 'P', revenue: new Array(12).fill(0),
      units: new Array(12).fill(0), heatmap: Array.from({ length: 12 }, () => new Array(7).fill(0))
    };
    expect(obj.heatmap.length).toBe(12);
    expect(obj.heatmap[0].length).toBe(7);
  });

  it('should create ProductOverview', () => {
    const obj: ProductOverview = {
      revenue: 100, revenuePrev: 90, unitsSold: 50,
      unitsSoldPrev: 40, avgPrice: 2, avgPricePrev: 2.25
    };
    expect(obj.revenue).toBeGreaterThan(obj.revenuePrev);
  });
});
