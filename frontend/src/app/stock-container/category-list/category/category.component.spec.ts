import { ComponentFixture, TestBed } from '@angular/core/testing';

import { CategoryComponent } from './category.component';
import { CategoryWithDetails } from '../category.model';

describe('CategoryComponent (stock)', () => {
  let component: CategoryComponent;
  let fixture: ComponentFixture<CategoryComponent>;

  const cat: CategoryWithDetails = {
    id: 'c1',
    name: 'Dairy',
    zoneid: 'z1',
    description: '',
    productCount: 3,
    zoneName: 'Cold',
  };

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [CategoryComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(CategoryComponent);
    fixture.componentRef.setInput('category', cat);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('emits the category id on click', () => {
    const spy = jasmine.createSpy('categoryid');
    component.categoryid.subscribe(spy);
    component.onCategoryClick();
    expect(spy).toHaveBeenCalledWith('c1');
  });
});
