import { ComponentFixture, TestBed } from '@angular/core/testing';
import { of, BehaviorSubject } from 'rxjs';
import { ActivatedRoute, convertToParamMap, Router } from '@angular/router';

import { CategoryListComponent } from './category-list.component';
import { CategoryService } from './category.service';
import { CategoryWithDetails } from './category.model';

describe('CategoryListComponent (stock)', () => {
  let component: CategoryListComponent;
  let fixture: ComponentFixture<CategoryListComponent>;
  let serviceSpy: jasmine.SpyObj<CategoryService>;
  let routerSpy: jasmine.SpyObj<Router>;

  const sample: CategoryWithDetails[] = [
    {
      id: 'c1',
      name: 'Dairy',
      zoneid: 'z1',
      description: '',
      productCount: 5,
      zoneName: 'Cold',
    },
  ];

  beforeEach(async () => {
    serviceSpy = jasmine.createSpyObj<CategoryService>('CategoryService', [
      'getCategoryWithDetails',
    ]);
    serviceSpy.getCategoryWithDetails.and.returnValue(of(sample));
    routerSpy = jasmine.createSpyObj<Router>('Router', ['navigate']);

    const paramMap = new BehaviorSubject(convertToParamMap({ zoneid: 'z1' }));

    await TestBed.configureTestingModule({
      imports: [CategoryListComponent],
      providers: [
        { provide: CategoryService, useValue: serviceSpy },
        { provide: Router, useValue: routerSpy },
        {
          provide: ActivatedRoute,
          useValue: { paramMap: paramMap.asObservable() },
        },
      ],
    })
      .overrideComponent(CategoryListComponent, {
        set: { imports: [], template: '<div></div>' },
      })
      .compileComponents();

    fixture = TestBed.createComponent(CategoryListComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('loads categories using the route zoneid', () => {
    expect(serviceSpy.getCategoryWithDetails).toHaveBeenCalledWith('z1');
    expect(component.categories()).toEqual(sample);
  });

  it('onCategoryClick navigates relative to the current route', () => {
    component.onCategoryClick('c1');
    expect(routerSpy.navigate).toHaveBeenCalledWith(
      ['category', 'c1'],
      jasmine.objectContaining({ relativeTo: jasmine.any(Object) }),
    );
  });
});
